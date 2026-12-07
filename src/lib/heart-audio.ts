import type { HeartSoundEntry } from "@/data/heart-sounds";

export interface HeartAudioPlaybackOptions {
  bpm: number;
  inspiration: boolean;
  modeFilter: "diaphragm" | "bell";
}

export interface HeartAudioController {
  stop: () => void;
  updateOptions: (next: Partial<HeartAudioPlaybackOptions>) => void;
}

function createNoiseBuffer(ctx: AudioContext, durationSec = 2.0): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  // Pink-ish smoothed noise for realistic blood flow turbulence
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.099;
    b1 = 0.963 * b1 + white * 0.296;
    b2 = 0.57 * b2 + white * 1.052;
    data[i] = (b0 + b1 + b2 + white * 0.18) * 0.22;
  }
  return buffer;
}

function scheduleValveThump(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  baseFreq: number,
  amp: number,
  duration = 0.058
): void {
  if (amp <= 0.01) return;
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(baseFreq * 1.35, when);
  osc.frequency.exponentialRampToValueAtTime(Math.max(24, baseFreq * 0.68), when + duration);

  sub.type = "triangle";
  sub.frequency.setValueAtTime(baseFreq * 0.85, when);
  sub.frequency.exponentialRampToValueAtTime(Math.max(20, baseFreq * 0.52), when + duration);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(baseFreq * 2.6, when);
  filter.Q.setValueAtTime(1.1, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(amp * 0.55, when + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  osc.start(when);
  sub.start(when);
  osc.stop(when + duration + 0.015);
  sub.stop(when + duration + 0.015);
}

function scheduleSharpClick(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  freq = 250,
  amp = 0.45
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, when);
  osc.frequency.exponentialRampToValueAtTime(110, when + 0.022);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(amp * 0.42, when + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.024);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + 0.03);
}

function scheduleMurmur(
  ctx: AudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  beatStart: number,
  systoleDur: number,
  cycleDur: number,
  spec: NonNullable<HeartSoundEntry["synth"]["murmur"]>,
  inspiration: boolean
): void {
  const peakGain = (inspiration ? spec.gainInsp : spec.gainExp) * 0.75;
  if (peakGain <= 0.01) return;

  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(spec.centerHz, beatStart);
  bandpass.Q.setValueAtTime(spec.q, beatStart);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, beatStart);

  const s1Time = beatStart + 0.07;
  const s2Time = s1Time + systoleDur;
  const nextS1Time = beatStart + cycleDur + 0.065;
  let stopAt = nextS1Time;

  if (spec.envelope === "holosystolic") {
    const start = s1Time + 0.01;
    const end = s2Time + 0.01;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain, start + 0.025);
    env.gain.setValueAtTime(peakGain * 0.96, Math.max(start + 0.03, end - 0.025));
    env.gain.linearRampToValueAtTime(0.0001, end);
    stopAt = end + 0.03;
  } else if (spec.envelope === "crescendo_decrescendo") {
    const start = s1Time + 0.04;
    const mid = s1Time + systoleDur * 0.52;
    const end = s2Time - 0.018;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain, mid);
    env.gain.linearRampToValueAtTime(0.0001, Math.max(mid + 0.03, end));
    stopAt = end + 0.03;
  } else if (spec.envelope === "late_systolic") {
    const start = s1Time + systoleDur * 0.48;
    const end = s2Time + 0.008;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain, start + (end - start) * 0.65);
    env.gain.linearRampToValueAtTime(0.0001, end);
    stopAt = end + 0.03;
  } else if (spec.envelope === "early_diastolic_decrescendo") {
    const start = s2Time + 0.015;
    const diastoleDur = Math.max(0.22, nextS1Time - s2Time);
    const end = s2Time + diastoleDur * 0.72;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain, start + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    stopAt = end + 0.03;
  } else if (spec.envelope === "mid_diastolic_rumble") {
    const diastoleDur = Math.max(0.25, nextS1Time - s2Time);
    const start = s2Time + 0.095;
    const mid = s2Time + diastoleDur * 0.52;
    const preSys = nextS1Time - 0.045;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain * 0.75, start + 0.05);
    env.gain.linearRampToValueAtTime(peakGain * 0.52, mid);
    env.gain.linearRampToValueAtTime(peakGain * 0.98, Math.max(mid + 0.03, preSys));
    env.gain.linearRampToValueAtTime(0.0001, nextS1Time);
    stopAt = nextS1Time + 0.02;
  } else if (spec.envelope === "continuous_machinery") {
    const start = s1Time + 0.03;
    const peak = s2Time;
    const end = nextS1Time - 0.04;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain * 1.05, peak);
    env.gain.linearRampToValueAtTime(peakGain * 0.28, Math.max(peak + 0.08, end - 0.05));
    env.gain.linearRampToValueAtTime(0.0001, end);
    stopAt = end + 0.03;
  }

  src.connect(bandpass);
  bandpass.connect(env);
  env.connect(dest);

  src.start(beatStart);
  src.stop(stopAt);
}

export function startHeartSoundLoop(
  sound: HeartSoundEntry,
  initialOptions: HeartAudioPlaybackOptions,
  onBeatProgress?: (phase01: number) => void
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

  const options: HeartAudioPlaybackOptions = { ...initialOptions };
  const noiseBuf = createNoiseBuffer(ctx, 2.4);

  // Stethoscope chestpiece acoustic filter (Bell emphasizes 30-160Hz, Diaphragm emphasizes 85-900Hz)
  const chestpieceFilter = ctx.createBiquadFilter();
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.92;

  const applyChestpieceMode = (mode: "diaphragm" | "bell") => {
    if (mode === "bell") {
      chestpieceFilter.type = "lowpass";
      chestpieceFilter.frequency.value = 210;
      chestpieceFilter.Q.value = 0.9;
    } else {
      chestpieceFilter.type = "highpass";
      chestpieceFilter.frequency.value = 62;
      chestpieceFilter.Q.value = 0.7;
    }
  };
  applyChestpieceMode(options.modeFilter);

  chestpieceFilter.connect(masterGain);
  masterGain.connect(ctx.destination);

  let stopped = false;
  let nextBeatTime = ctx.currentTime + 0.05;
  let currentBeatStart = nextBeatTime;
  let currentCycleDur = 60 / Math.max(45, Math.min(130, options.bpm));

  const scheduleSingleBeat = (beatStart: number, cycleDur: number) => {
    const systoleDur = Math.min(0.34, Math.max(0.24, cycleDur * 0.36));
    const s1Time = beatStart + 0.07;
    const s2A2Time = s1Time + systoleDur;
    const splitSec = options.inspiration
      ? sound.synth.splitInspSec
      : sound.synth.splitExpSec;
    const s2P2Time = s2A2Time + splitSec;

    // Optional S4 presystolic low-pitched gallop (attenuated if diaphragm pressed firmly)
    if (sound.synth.s4Amp) {
      const bellBoost = options.modeFilter === "bell" ? 1.15 : 0.42;
      scheduleValveThump(ctx, chestpieceFilter, beatStart + 0.012, 36, sound.synth.s4Amp * bellBoost, 0.052);
    }

    // S1 (M1 + slight T1)
    scheduleValveThump(ctx, chestpieceFilter, s1Time, 56, sound.synth.s1Amp, 0.064);
    scheduleValveThump(ctx, chestpieceFilter, s1Time + 0.014, 52, sound.synth.s1Amp * 0.55, 0.05);

    // Clicks
    if (sound.synth.clickPhase === "ejection") {
      scheduleSharpClick(ctx, chestpieceFilter, s1Time + 0.048, 240, 0.52);
    } else if (sound.synth.clickPhase === "mid_systolic") {
      scheduleSharpClick(ctx, chestpieceFilter, s1Time + systoleDur * 0.46, 290, 0.62);
    } else if (sound.synth.clickPhase === "opening_snap") {
      scheduleSharpClick(ctx, chestpieceFilter, s2A2Time + 0.072, 265, 0.58);
    }

    // S2 (A2 + P2)
    scheduleValveThump(ctx, chestpieceFilter, s2A2Time, 78, sound.synth.s2A2Amp, 0.046);
    scheduleValveThump(ctx, chestpieceFilter, s2P2Time, 70, sound.synth.s2P2Amp, 0.046);

    // Optional S3 early diastolic low-pitched gallop
    if (sound.synth.s3Amp) {
      const bellBoost = options.modeFilter === "bell" ? 1.15 : 0.42;
      scheduleValveThump(ctx, chestpieceFilter, s2P2Time + 0.135, 34, sound.synth.s3Amp * bellBoost, 0.056);
    }

    // Murmur envelope
    if (sound.synth.murmur) {
      scheduleMurmur(
        ctx,
        chestpieceFilter,
        noiseBuf,
        beatStart,
        systoleDur,
        cycleDur,
        sound.synth.murmur,
        options.inspiration
      );
    }
  };

  const schedulerId = window.setInterval(() => {
    if (stopped) return;
    const cycleDur = 60 / Math.max(45, Math.min(130, options.bpm));
    while (nextBeatTime < ctx.currentTime + 0.24) {
      currentBeatStart = nextBeatTime;
      currentCycleDur = cycleDur;
      scheduleSingleBeat(nextBeatTime, cycleDur);
      nextBeatTime += cycleDur;
    }
  }, 60);

  let rafId = 0;
  if (onBeatProgress) {
    const tick = () => {
      if (stopped) return;
      const elapsed = ctx.currentTime - currentBeatStart;
      const norm = ((elapsed % currentCycleDur) + currentCycleDur) % currentCycleDur;
      onBeatProgress(norm / currentCycleDur);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
  }

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      window.clearInterval(schedulerId);
      if (rafId) window.cancelAnimationFrame(rafId);
      ctx.close().catch(() => {});
    },
    updateOptions: (next) => {
      if (typeof next.bpm === "number") options.bpm = next.bpm;
      if (typeof next.inspiration === "boolean") options.inspiration = next.inspiration;
      if (next.modeFilter) {
        options.modeFilter = next.modeFilter;
        applyChestpieceMode(next.modeFilter);
      }
    }
  };
}

/**
 * Generates deterministic SVG polyline points (0..100 x, 0..60 y) for a Phonocardiogram (PCG) trace
 */
export function buildPhonocardiogramPath(
  sound: HeartSoundEntry,
  inspiration: boolean
): string {
  const pts: string[] = [];
  const totalSamples = 180;
  const s1Center = 0.12;
  const s2A2Center = 0.46;
  const splitNorm = (inspiration ? sound.synth.splitInspSec : sound.synth.splitExpSec) / 0.8;
  const s2P2Center = s2A2Center + splitNorm;

  for (let i = 0; i <= totalSamples; i += 1) {
    const t = i / totalSamples;
    let amp = 0;

    // S4 presystolic
    if (sound.synth.s4Amp) {
      const d = (t - 0.045) / 0.016;
      amp += Math.exp(-d * d) * sound.synth.s4Amp * 0.55 * Math.sin(t * 210);
    }

    // S1
    {
      const d = (t - s1Center) / 0.02;
      amp += Math.exp(-d * d) * sound.synth.s1Amp * Math.sin(t * 320);
    }

    // Clicks
    if (sound.synth.clickPhase === "ejection") {
      const d = (t - (s1Center + 0.055)) / 0.007;
      amp += Math.exp(-d * d) * 0.7 * Math.sin(t * 520);
    } else if (sound.synth.clickPhase === "mid_systolic") {
      const d = (t - 0.29) / 0.007;
      amp += Math.exp(-d * d) * 0.78 * Math.sin(t * 540);
    } else if (sound.synth.clickPhase === "opening_snap") {
      const d = (t - (s2A2Center + 0.085)) / 0.007;
      amp += Math.exp(-d * d) * 0.72 * Math.sin(t * 520);
    }

    // S2 (A2 + P2)
    {
      const dA = (t - s2A2Center) / 0.015;
      const dP = (t - s2P2Center) / 0.015;
      amp += Math.exp(-dA * dA) * sound.synth.s2A2Amp * Math.sin(t * 380);
      amp += Math.exp(-dP * dP) * sound.synth.s2P2Amp * Math.sin(t * 360 + 1.1);
    }

    // S3
    if (sound.synth.s3Amp) {
      const d = (t - (s2P2Center + 0.14)) / 0.018;
      amp += Math.exp(-d * d) * sound.synth.s3Amp * 0.58 * Math.sin(t * 200);
    }

    // Murmurs
    const m = sound.synth.murmur;
    if (m) {
      const baseGain = inspiration ? m.gainInsp : m.gainExp;
      const carrier = Math.sin(t * 790) * 0.6 + Math.cos(t * 1130) * 0.4;
      if (m.envelope === "holosystolic" && t > s1Center + 0.015 && t < s2A2Center) {
        amp += carrier * baseGain * 0.78;
      } else if (m.envelope === "crescendo_decrescendo" && t > s1Center + 0.035 && t < s2A2Center - 0.015) {
        const u = (t - (s1Center + 0.035)) / (s2A2Center - 0.015 - (s1Center + 0.035));
        amp += carrier * baseGain * Math.sin(Math.PI * u) * 0.92;
      } else if (m.envelope === "late_systolic" && t > 0.3 && t < s2A2Center) {
        const u = (t - 0.3) / (s2A2Center - 0.3);
        amp += carrier * baseGain * (0.35 + 0.65 * u) * 0.85;
      } else if (m.envelope === "early_diastolic_decrescendo" && t > s2A2Center + 0.015 && t < 0.86) {
        const u = (t - (s2A2Center + 0.015)) / (0.86 - (s2A2Center + 0.015));
        amp += carrier * baseGain * Math.pow(1 - u, 1.8) * 0.9;
      } else if (m.envelope === "mid_diastolic_rumble" && t > s2A2Center + 0.095 && t < 0.98) {
        const u = (t - (s2A2Center + 0.095)) / (0.98 - (s2A2Center + 0.095));
        const rumbleShape = u < 0.72 ? 0.52 : 0.52 + ((u - 0.72) / 0.28) * 0.48;
        amp += Math.sin(t * 430) * baseGain * rumbleShape * 0.72;
      } else if (m.envelope === "continuous_machinery" && t > s1Center + 0.02 && t < 0.94) {
        const distFromS2 = Math.abs(t - s2A2Center);
        const envShape = Math.max(0.22, 1 - distFromS2 * 1.65);
        amp += carrier * baseGain * envShape * 0.9;
      }
    }

    const x = (t * 100).toFixed(2);
    const y = Math.max(4, Math.min(56, 30 - amp * 22)).toFixed(2);
    pts.push(`${x},${y}`);
  }

  return pts.join(" ");
}
