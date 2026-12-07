import type {
  AuscultationSiteId,
  HeartSoundEntry,
  PatientBodyPositionId
} from "@/data/heart-sounds";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

function resolveHeartAudioUrl(fileName: string): string {
  const clean = fileName.replace(/^\/+/, "");
  const path = `/audio/heart/${clean}`;
  if (BASE_PATH && !path.startsWith(`${BASE_PATH}/`)) {
    return `${BASE_PATH}${path}`;
  }
  return path;
}

export interface HeartAudioPlaybackOptions {
  site: AuscultationSiteId;
  posture: PatientBodyPositionId;
  inspiration: boolean;
  modeFilter: "diaphragm" | "bell";
  playbackRate?: number;
}

export interface ComputedAuscultationAcoustics {
  pathologyGain: number;
  normalFillGain: number;
  audibilityPct: number;
  audibilityTier: "Optimal" | "Jelas" | "Samar" | "Sangat Redup";
  activeFile: string;
}

export interface HeartAudioController {
  stop: () => void;
  updateOptions: (
    sound: HeartSoundEntry,
    next: HeartAudioPlaybackOptions
  ) => ComputedAuscultationAcoustics;
  readWaveformSamples: (target: Uint8Array) => boolean;
}

const bufferCache = new Map<string, Promise<AudioBuffer>>();

function loadDecodedBuffer(ctx: AudioContext, fileName: string): Promise<AudioBuffer> {
  const url = resolveHeartAudioUrl(fileName);
  const key = `${ctx.sampleRate}:${url}`;
  const cached = bufferCache.get(key);
  if (cached) return cached;

  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Gagal memuat rekaman stetoskop: ${url}`);
      return res.arrayBuffer();
    })
    .then((arr) => ctx.decodeAudioData(arr));

  bufferCache.set(key, promise);
  return promise;
}

export function computeAuscultationAcoustics(
  sound: HeartSoundEntry,
  opts: HeartAudioPlaybackOptions
): ComputedAuscultationAcoustics {
  const ac = sound.acoustics;
  const siteW = ac.siteWeights[opts.site] ?? 0.5;
  const postureM = ac.postureMultipliers[opts.posture] ?? 1.0;
  const breathM = opts.inspiration ? ac.inspirationMultiplier : ac.expirationMultiplier;
  const pieceM = opts.modeFilter === "bell" ? ac.bellMultiplier : ac.diaphragmMultiplier;

  // Normal heart sound special case: switch to real physiological split recording at pulmonic site on inspiration
  if (sound.id === "normal") {
    const useSplit =
      opts.inspiration &&
      (opts.site === "pulmonal" || opts.site === "erb") &&
      Boolean(sound.inspirationPulmonicAudioFile);
    const activeFile = useSplit
      ? sound.inspirationPulmonicAudioFile!
      : sound.audioFile;
    const rawGain = Math.min(1.2, siteW * postureM * pieceM);
    const pct = Math.max(15, Math.min(100, Math.round(rawGain * 95)));
    return {
      pathologyGain: rawGain,
      normalFillGain: 0,
      audibilityPct: pct,
      audibilityTier:
        pct >= 82 ? "Optimal" : pct >= 55 ? "Jelas" : pct >= 30 ? "Samar" : "Sangat Redup",
      activeFile
    };
  }

  const rawPathGain = Math.max(0, Math.min(1.45, siteW * postureM * breathM * pieceM));
  // Distant chest sites still transmit normal S1-S2 heart sounds even when localized murmur/gallop fades out
  const baselineChestPresence =
    opts.site === "karotis" ? 0.16 : opts.site === "aksila" ? 0.32 : 0.76;
  const normalFillGain = Math.max(0, baselineChestPresence * (1 - Math.min(1, siteW * 1.25)));

  const pct = Math.max(5, Math.min(100, Math.round((rawPathGain / 1.15) * 100)));
  const audibilityTier: ComputedAuscultationAcoustics["audibilityTier"] =
    pct >= 80 ? "Optimal" : pct >= 52 ? "Jelas" : pct >= 26 ? "Samar" : "Sangat Redup";

  return {
    pathologyGain: rawPathGain,
    normalFillGain,
    audibilityPct: pct,
    audibilityTier,
    activeFile: sound.audioFile
  };
}

export function startRealHeartSoundLoop(
  initialSound: HeartSoundEntry,
  initialOptions: HeartAudioPlaybackOptions,
  onReadyChange?: (ready: boolean, errorMsg?: string) => void
): HeartAudioController | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  let stopped = false;
  let currentSound = initialSound;
  let currentOpts: HeartAudioPlaybackOptions = { ...initialOptions };

  // Acoustic chestpiece EQ chain (models Littmann Bell vs Diaphragm membrane acoustics on real recordings)
  const lowShelf = ctx.createBiquadFilter();
  lowShelf.type = "lowshelf";
  lowShelf.frequency.value = 115;

  const highPass = ctx.createBiquadFilter();
  highPass.type = "highpass";

  const lowPass = ctx.createBiquadFilter();
  lowPass.type = "lowpass";

  const presencePeak = ctx.createBiquadFilter();
  presencePeak.type = "peaking";
  presencePeak.frequency.value = 340;
  presencePeak.Q.value = 0.9;

  const masterGain = ctx.createGain();
  masterGain.gain.value = 1.05;

  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.2;

  const pathGainNode = ctx.createGain();
  const normalFillGainNode = ctx.createGain();

  pathGainNode.connect(lowShelf);
  normalFillGainNode.connect(lowShelf);
  lowShelf.connect(highPass);
  highPass.connect(lowPass);
  lowPass.connect(presencePeak);
  presencePeak.connect(masterGain);
  masterGain.connect(analyser);
  analyser.connect(ctx.destination);

  let activePathFile = "";
  let pathSource: AudioBufferSourceNode | null = null;
  let normalSource: AudioBufferSourceNode | null = null;

  const applyChestpieceFilter = (mode: "diaphragm" | "bell", site: AuscultationSiteId) => {
    const now = ctx.currentTime;
    if (mode === "bell") {
      lowShelf.gain.setTargetAtTime(5.5, now, 0.04);
      highPass.frequency.setTargetAtTime(24, now, 0.04);
      lowPass.frequency.setTargetAtTime(site === "karotis" ? 340 : 410, now, 0.04);
      presencePeak.gain.setTargetAtTime(-3.0, now, 0.04);
    } else {
      lowShelf.gain.setTargetAtTime(-2.5, now, 0.04);
      highPass.frequency.setTargetAtTime(68, now, 0.04);
      lowPass.frequency.setTargetAtTime(site === "karotis" ? 780 : 1380, now, 0.04);
      presencePeak.gain.setTargetAtTime(2.8, now, 0.04);
    }
  };

  const stopSources = () => {
    if (pathSource) {
      try {
        pathSource.stop();
        pathSource.disconnect();
      } catch {
        // Ignore stopped node
      }
      pathSource = null;
    }
    if (normalSource) {
      try {
        normalSource.stop();
        normalSource.disconnect();
      } catch {
        // Ignore stopped node
      }
      normalSource = null;
    }
  };

  const mountAudioBuffers = async (targetFile: string) => {
    try {
      onReadyChange?.(false);
      const [pathBuf, normBuf] = await Promise.all([
        loadDecodedBuffer(ctx, targetFile),
        loadDecodedBuffer(ctx, "normal.mp3")
      ]);
      if (stopped || activePathFile !== targetFile) return;

      stopSources();

      const pSrc = ctx.createBufferSource();
      pSrc.buffer = pathBuf;
      pSrc.loop = true;
      pSrc.playbackRate.value = currentOpts.playbackRate ?? 1.0;
      pSrc.connect(pathGainNode);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = normBuf;
      nSrc.loop = true;
      nSrc.playbackRate.value = currentOpts.playbackRate ?? 1.0;
      nSrc.connect(normalFillGainNode);

      const startAt = ctx.currentTime + 0.02;
      pSrc.start(startAt);
      nSrc.start(startAt);

      pathSource = pSrc;
      normalSource = nSrc;
      onReadyChange?.(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal memutar audio stetoskop";
      onReadyChange?.(false, msg);
    }
  };

  const syncAcoustics = (
    sound: HeartSoundEntry,
    opts: HeartAudioPlaybackOptions
  ): ComputedAuscultationAcoustics => {
    currentSound = sound;
    currentOpts = { ...opts };
    const computed = computeAuscultationAcoustics(sound, opts);
    const now = ctx.currentTime;

    applyChestpieceFilter(opts.modeFilter, opts.site);
    pathGainNode.gain.setTargetAtTime(computed.pathologyGain, now, 0.05);
    normalFillGainNode.gain.setTargetAtTime(computed.normalFillGain, now, 0.05);

    const rate = opts.playbackRate ?? 1.0;
    if (pathSource) pathSource.playbackRate.setTargetAtTime(rate, now, 0.05);
    if (normalSource) normalSource.playbackRate.setTargetAtTime(rate, now, 0.05);

    if (computed.activeFile !== activePathFile) {
      activePathFile = computed.activeFile;
      void mountAudioBuffers(computed.activeFile);
    }

    return computed;
  };

  syncAcoustics(currentSound, currentOpts);

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      stopSources();
      ctx.close().catch(() => {});
    },
    updateOptions: (sound, next) => syncAcoustics(sound, next),
    readWaveformSamples: (target: Uint8Array) => {
      if (stopped) return false;
      analyser.getByteTimeDomainData(target as Uint8Array<ArrayBuffer>);
      return true;
    }
  };
}
