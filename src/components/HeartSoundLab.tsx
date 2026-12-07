"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AUSCULTATION_SITES,
  AuscultationSiteId,
  CORE_CONCEPTS_CHEATSHEET,
  getHeartSoundById,
  HEART_QUIZ_QUESTIONS,
  HEART_SOUNDS_DATA,
  HeartSoundCategory,
  HeartSoundEntry,
  HeartSoundId,
  PATIENT_BODY_POSITIONS,
  PatientBodyPositionId
} from "@/data/heart-sounds";
import {
  computeAuscultationAcoustics,
  HeartAudioController,
  startRealHeartSoundLoop
} from "@/lib/heart-audio";
import { applyDocumentTheme, loadTheme, saveTheme, ThemeMode } from "@/lib/storage";

type LabTab = "simulator" | "quiz" | "table";
type QuizMode = "blind_bedside" | "vignette_why" | "osce_report";
type CategoryFilter = "ALL" | HeartSoundCategory;

interface BlindRound {
  target: HeartSoundEntry;
  options: HeartSoundEntry[];
}

function buildBlindRound(excludeId?: HeartSoundId): BlindRound {
  const pool = HEART_SOUNDS_DATA.filter((s) => s.id !== excludeId);
  const target = pool[Math.floor(Math.random() * pool.length)] || HEART_SOUNDS_DATA[0];
  const others = HEART_SOUNDS_DATA.filter((s) => s.id !== target.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const options = [target, ...others].sort(() => Math.random() - 0.5);
  return { target, options };
}

function evaluateOsceHeartReport(studentText: string, target: HeartSoundEntry): {
  scorePct: number;
  checks: Array<{ label: string; ok: boolean; hint: string }>;
} {
  const lower = studentText.toLowerCase();
  const mentionedS1S2 = /\bs1\b|\bs2\b|bunyi jantung\s*[12i]/i.test(lower);

  const isMurmurCondition =
    target.id !== "normal" && target.id !== "s3_gallop" && target.id !== "s4_gallop";
  const mentionedMurmurState = isMurmurCondition
    ? /\b(murmur|bising|split|click|klik)\b/i.test(lower) &&
      !/\b(tidak ada|tanpa)\s+(murmur|bising)\b/i.test(lower)
    : /\b(tidak ada|tanpa|negatif)\b.*\b(murmur|bising)\b|\b(murmur|bising)\s*(\(-?\)|-|negatif|tidak ada)/i.test(
        lower
      );

  const timingKeywords: Record<HeartSoundId, RegExp> = {
    normal: /\b(reguler|normal|fisiologis)\b/i,
    aortic_regurgitation: /\b(diastolik|decrescendo|aorta|erb)\b/i,
    pulmonic_stenosis: /\b(sistolik|ejeksi|pulmonal|inspirasi)\b/i,
    mitral_stenosis: /\b(diastolik|rumbling|gemuruh|opening snap|mitral|apeks)\b/i,
    holosystolic: /\b(holosistolik|pansistolik|sistolik|mitral|aksila)\b/i,
    mid_systolic_as: /\b(mid[- ]?sistolik|sistolik|crescendo|aorta|karotis)\b/i,
    s3_gallop: /\b(s3|gallop|diastolik awal|kentucky)\b/i,
    s4_gallop: /\b(s4|gallop|presistolik|atrial|tennessee)\b/i,
    systolic_click_mvp: /\b(klik|click|prolaps|sistolik akhir|late systolic)\b/i,
    asd: /\b(fixed split|split|menetap|pulmonal|asd)\b/i,
    pda: /\b(kontinu|continuous|machinery|infraklavikula|pda)\b/i,
    vsd: /\b(holosistolik|pansistolik|kasar|thrill|parasternal|vsd)\b/i,
    tricuspid_regurgitation: /\b(holosistolik|pansistolik|trikuspid|inspirasi|carvallo)\b/i,
    hocm: /\b(sistolik|ejeksi|valsalva|berdiri|hocm|hipertrofik)\b/i
  };
  const mentionedSpecific = timingKeywords[target.id].test(lower);

  const isGallopCase = target.id === "s3_gallop" || target.id === "s4_gallop";
  const mentionedGallopState = isGallopCase
    ? /\b(s3|s4|gallop)\b/i.test(lower)
    : /\bgallop\b/i.test(lower);

  const checks = [
    {
      label: "Menyebutkan bunyi dasar S1 & S2",
      ok: mentionedS1S2,
      hint: "Wajib laporkan kondisi S1 dan S2 (reguler/normal/mengeras/melemah/fixed split)."
    },
    {
      label: isMurmurCondition
        ? "Mengidentifikasi adanya murmur / klik / kelainan split"
        : "Menyatakan murmur tidak ada (-)",
      ok: mentionedMurmurState,
      hint: isMurmurCondition
        ? "Sebutkan adanya murmur beserta fase dan lokasinya."
        : "Sebutkan secara eksplisit bahwa murmur tidak ada (-)."
    },
    {
      label: "Menyebutkan ciri khas / fase / lokasi / manuver kelainan",
      ok: mentionedSpecific,
      hint: `Kata kunci kasus ini: ${target.timingLabel} di ${target.bestValveArea}.`
    },
    {
      label: "Menyebutkan evaluasi S3 / S4 gallop",
      ok: mentionedGallopState,
      hint: "Sesuai tilik FKUI, selalu tutup laporan auskultasi dengan ada/tidaknya S3 atau S4 gallop."
    }
  ];

  const passedCount = checks.filter((c) => c.ok).length;
  return {
    scorePct: Math.round((passedCount / checks.length) * 100),
    checks
  };
}

interface ThoraxAuscultationMapProps {
  activeSite: AuscultationSiteId;
  onSelectSite: (site: AuscultationSiteId) => void;
  sound?: HeartSoundEntry;
  blindMode?: boolean;
  posture: PatientBodyPositionId;
  modeFilter: "diaphragm" | "bell";
}

function ThoraxAuscultationMap({
  activeSite,
  onSelectSite,
  sound,
  blindMode = false,
  posture,
  modeFilter
}: ThoraxAuscultationMapProps): React.JSX.Element {
  return (
    <div
      style={{
        background: "var(--bg-canvas)",
        border: "1px solid var(--border-strong)",
        borderRadius: "var(--radius-md)",
        padding: "10px 12px"
      }}
    >
      <div className="spread" style={{ marginBottom: 6, flexWrap: "wrap", gap: 6 }}>
        <span className="section-label">PETA TITIK STETOSKOP DINDING TORAKS (KLIK TITIK)</span>
        <span className="pill pill-neutral mono">
          {PATIENT_BODY_POSITIONS.find((p) => p.id === posture)?.shortLabel} |{" "}
          {modeFilter === "bell" ? "Bell" : "Diafragma"}
        </span>
      </div>

      <svg
        viewBox="0 0 100 84"
        style={{ width: "100%", maxWidth: 340, margin: "0 auto", display: "block" }}
        role="group"
        aria-label="Peta titik auskultasi toraks, karotis, dan aksila"
      >
        {/* Neck & Torso Silhouette */}
        <path
          d="M 40,4 L 40,16 C 28,18 16,23 13,34 L 11,80 L 89,80 L 87,34 C 84,23 72,18 60,16 L 60,4 Z"
          fill="rgba(148, 163, 184, 0.06)"
          stroke="var(--border-strong)"
          strokeWidth="0.7"
        />

        {/* Clavicles */}
        <path
          d="M 47,21 C 37,20 26,22 18,26 M 53,21 C 63,20 74,22 82,26"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Sternum (Manubrium + Body + Xiphoid) */}
        <path
          d="M 47,21 L 53,21 L 52,29 L 51.8,60 L 50,65 L 48.2,60 L 48,29 Z"
          fill="rgba(148, 163, 184, 0.14)"
          stroke="var(--border-strong)"
          strokeWidth="0.6"
        />

        {/* Subtle Rib Pairs ICS I-V */}
        {[28, 36, 45, 54, 63].map((ry, i) => (
          <g key={ry} opacity="0.42">
            <path
              d={`M 48,${ry} C 36,${ry} 27,${ry + 2} 20,${ry + 6}`}
              fill="none"
              stroke="var(--border-control)"
              strokeWidth="0.7"
            />
            <path
              d={`M 52,${ry} C 64,${ry} 73,${ry + 2} 80,${ry + 6}`}
              fill="none"
              stroke="var(--border-control)"
              strokeWidth="0.7"
            />
            <text x="49.1" y={ry + 3.8} fontSize="2.3" fill="var(--text-muted)" textAnchor="middle">
              {i + 1}
            </text>
          </g>
        ))}

        {/* Cardiac Silhouette Subtle Outline */}
        <path
          d="M 43,33 C 39,43 40,56 45,62 C 52,66 64,68 69,63 C 72,58 67,43 57,33 Z"
          fill="rgba(239, 68, 68, 0.09)"
          stroke="rgba(239, 68, 68, 0.32)"
          strokeWidth="0.6"
          strokeDasharray="1.5,1"
        />

        {/* Carotid Vessel Line */}
        <path
          d="M 44,21 L 43,7"
          fill="none"
          stroke="rgba(239, 68, 68, 0.5)"
          strokeWidth="0.8"
        />

        {/* Right / Left Anatomical Orientation Labels */}
        <text x="16" y="15" fontSize="3" fontWeight="700" fill="var(--text-muted)">
          KANAN (R)
        </text>
        <text x="72" y="15" fontSize="3" fontWeight="700" fill="var(--text-muted)">
          KIRI (L)
        </text>

        {/* Interactive Auscultation Hotspots */}
        {AUSCULTATION_SITES.map((site) => {
          const isSelected = activeSite === site.id;
          const siteWeight =
            !blindMode && sound ? sound.acoustics.siteWeights[site.id] ?? 0.3 : 0.5;
          const isOptimalSpot = !blindMode && sound && sound.optimalSite === site.id;

          return (
            <g
              key={site.id}
              style={{ cursor: "pointer" }}
              onClick={() => onSelectSite(site.id)}
              role="button"
              tabIndex={0}
              aria-label={`Dengarkan di ${site.shortLabel}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectSite(site.id);
                }
              }}
            >
              {/* Audibility Halo in Guided/Summary Mode */}
              {!blindMode && sound && siteWeight >= 0.65 && (
                <circle
                  cx={site.x}
                  cy={site.y}
                  r={isOptimalSpot ? 6.2 : 4.8}
                  fill="none"
                  stroke={isOptimalSpot ? "var(--warn)" : "var(--accent)"}
                  strokeWidth="0.55"
                  strokeDasharray={isOptimalSpot ? "none" : "1.2,1"}
                  opacity="0.75"
                />
              )}

              {/* Stethoscope Chestpiece Target */}
              <circle
                cx={site.x}
                cy={site.y}
                r={isSelected ? 4.2 : 3.1}
                fill={isSelected ? "var(--accent)" : "var(--bg-surface)"}
                stroke={isSelected ? "#FFFFFF" : "var(--accent)"}
                strokeWidth={isSelected ? "0.9" : "0.7"}
              />
              {isSelected && (
                <circle cx={site.x} cy={site.y} r="1.4" fill="var(--accent-on-primary)" />
              )}

              {/* Compact Label */}
              <text
                x={site.x <= 45 ? site.x - 5 : site.x + 5}
                y={site.y + 1}
                textAnchor={site.x <= 45 ? "end" : "start"}
                fontSize="2.75"
                fontWeight={isSelected ? "700" : "600"}
                fill={isSelected ? "var(--accent)" : "var(--text-primary)"}
              >
                {site.id === "karotis"
                  ? "Karotis"
                  : site.id === "infraklavikula"
                    ? "Infraklav."
                    : site.id === "aorta"
                      ? "Aorta (ICS 2)"
                      : site.id === "pulmonal"
                        ? "Pulm (ICS 2)"
                        : site.id === "erb"
                          ? "Erb (ICS 3)"
                          : site.id === "trikuspid"
                            ? "Trikusp (ICS 4)"
                            : site.id === "mitral"
                              ? "Mitral (ICS 5)"
                              : "Aksila"}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ fontSize: "0.77rem", color: "var(--text-secondary)", marginTop: 6 }}>
        <strong style={{ color: "var(--text-primary)" }}>
          Titik aktif:{" "}
          {AUSCULTATION_SITES.find((s) => s.id === activeSite)?.anatomicLabel}
        </strong>{" "}
        - {AUSCULTATION_SITES.find((s) => s.id === activeSite)?.clinicalRole}
      </div>
    </div>
  );
}

export interface HeartSoundLabProps {
  embedded?: boolean;
  onCloseEmbedded?: () => void;
}

export function HeartSoundLab({
  embedded = false,
  onCloseEmbedded
}: HeartSoundLabProps): React.JSX.Element {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [activeTab, setActiveTab] = useState<LabTab>("simulator");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [selectedId, setSelectedId] = useState<HeartSoundId>("normal");

  // Multi-Position Stethoscope State
  const [site, setSite] = useState<AuscultationSiteId>("pulmonal");
  const [posture, setPosture] = useState<PatientBodyPositionId>("supine");
  const [inspiration, setInspiration] = useState<boolean>(false);
  const [modeFilter, setModeFilter] = useState<"diaphragm" | "bell">("diaphragm");
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);

  // Audio playback & real oscilloscope state
  const [playingId, setPlayingId] = useState<HeartSoundId | null>(null);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string>("");
  const [oscPath, setOscPath] = useState<string>("0,30 100,30");

  const audioCtrlRef = useRef<HeartAudioController | null>(null);
  const waveHistoryRef = useRef<number[]>(new Array(160).fill(0));

  // Quiz state
  const [quizMode, setQuizMode] = useState<QuizMode>("blind_bedside");
  const [blindRound, setBlindRound] = useState<BlindRound>(() => buildBlindRound());
  const [blindChoiceId, setBlindChoiceId] = useState<HeartSoundId | null>(null);
  const [blindScore, setBlindScore] = useState<{ correct: number; total: number }>({
    correct: 0,
    total: 0
  });

  const [vignetteIdx, setVignetteIdx] = useState<number>(0);
  const [vignetteChoice, setVignetteChoice] = useState<number | null>(null);
  const [vignetteScore, setVignetteScore] = useState<{ correct: number; total: number }>({
    correct: 0,
    total: 0
  });

  const [reportTarget, setReportTarget] = useState<HeartSoundEntry>(() => HEART_SOUNDS_DATA[3]);
  const [reportText, setReportText] = useState<string>("");
  const [reportEval, setReportEval] = useState<ReturnType<typeof evaluateOsceHeartReport> | null>(
    null
  );

  useEffect(() => {
    const t = loadTheme();
    setTheme(t);
    if (!embedded) {
      applyDocumentTheme(t);
    }
  }, [embedded]);

  const stopAudio = useCallback(() => {
    if (audioCtrlRef.current) {
      audioCtrlRef.current.stop();
      audioCtrlRef.current = null;
    }
    setPlayingId(null);
    setAudioLoading(false);
    waveHistoryRef.current = new Array(160).fill(0);
    setOscPath("0,30 100,30");
  }, []);

  useEffect(() => {
    return () => {
      if (audioCtrlRef.current) {
        audioCtrlRef.current.stop();
      }
    };
  }, []);

  // Real-time oscilloscope loop sampling decoded human stethoscope audio
  useEffect(() => {
    if (!playingId) return;
    const sampleBuf = new Uint8Array(512);
    let raf = 0;

    const renderWave = () => {
      const ctrl = audioCtrlRef.current;
      if (ctrl && ctrl.readWaveformSamples(sampleBuf)) {
        // Compute peak signed excursion in current frame for rolling strip chart
        let peak = 0;
        for (let i = 0; i < sampleBuf.length; i += 2) {
          const centered = (sampleBuf[i] - 128) / 128;
          if (Math.abs(centered) > Math.abs(peak)) {
            peak = centered;
          }
        }
        const hist = waveHistoryRef.current;
        hist.shift();
        hist.push(peak);

        const pts: string[] = [];
        for (let i = 0; i < hist.length; i += 1) {
          const x = ((i / (hist.length - 1)) * 100).toFixed(2);
          const y = Math.max(3, Math.min(57, 30 - hist[i] * 34)).toFixed(2);
          pts.push(`${x},${y}`);
        }
        setOscPath(pts.join(" "));
      }
      raf = window.requestAnimationFrame(renderWave);
    };

    raf = window.requestAnimationFrame(renderWave);
    return () => window.cancelAnimationFrame(raf);
  }, [playingId]);

  const selectedEntry = useMemo(() => getHeartSoundById(selectedId), [selectedId]);

  // Determine which sound entry is currently driving live parameter updates
  const activeSoundForAudio = useMemo(() => {
    if (!playingId) return selectedEntry;
    return getHeartSoundById(playingId);
  }, [playingId, selectedEntry]);

  useEffect(() => {
    if (audioCtrlRef.current && playingId) {
      audioCtrlRef.current.updateOptions(activeSoundForAudio, {
        site,
        posture,
        inspiration,
        modeFilter,
        playbackRate
      });
    }
  }, [activeSoundForAudio, inspiration, modeFilter, playingId, playbackRate, posture, site]);

  const applyOptimalPreset = useCallback((entry: HeartSoundEntry) => {
    setSite(entry.optimalSite);
    setPosture(entry.optimalPosture);
    setInspiration(entry.optimalBreath === "inspirasi");
    setModeFilter(entry.stethoscopePiece === "Sungkup (Bell)" ? "bell" : "diaphragm");
  }, []);

  const togglePlaySound = useCallback(
    (entry: HeartSoundEntry, snapToOptimal = false) => {
      if (playingId === entry.id) {
        stopAudio();
        return;
      }
      if (audioCtrlRef.current) {
        audioCtrlRef.current.stop();
        audioCtrlRef.current = null;
      }

      const targetSite = snapToOptimal ? entry.optimalSite : site;
      const targetPosture = snapToOptimal ? entry.optimalPosture : posture;
      const targetInsp = snapToOptimal ? entry.optimalBreath === "inspirasi" : inspiration;
      const targetPiece: "diaphragm" | "bell" = snapToOptimal
        ? entry.stethoscopePiece === "Sungkup (Bell)"
          ? "bell"
          : "diaphragm"
        : modeFilter;

      if (snapToOptimal) {
        setSite(targetSite);
        setPosture(targetPosture);
        setInspiration(targetInsp);
        setModeFilter(targetPiece);
      }

      setAudioError("");
      setAudioLoading(true);
      const ctrl = startRealHeartSoundLoop(
        entry,
        {
          site: targetSite,
          posture: targetPosture,
          inspiration: targetInsp,
          modeFilter: targetPiece,
          playbackRate
        },
        (ready, errMsg) => {
          setAudioLoading(!ready && !errMsg);
          if (errMsg) setAudioError(errMsg);
        }
      );
      audioCtrlRef.current = ctrl;
      setPlayingId(entry.id);
    },
    [inspiration, modeFilter, playbackRate, playingId, posture, site, stopAudio]
  );

  const liveAcoustics = useMemo(
    () =>
      computeAuscultationAcoustics(selectedEntry, {
        site,
        posture,
        inspiration,
        modeFilter,
        playbackRate
      }),
    [inspiration, modeFilter, playbackRate, posture, selectedEntry, site]
  );

  const blindAcoustics = useMemo(
    () =>
      computeAuscultationAcoustics(blindRound.target, {
        site,
        posture,
        inspiration,
        modeFilter,
        playbackRate
      }),
    [blindRound.target, inspiration, modeFilter, playbackRate, posture, site]
  );

  const filteredEntries = useMemo(() => {
    if (categoryFilter === "ALL") return HEART_SOUNDS_DATA;
    return HEART_SOUNDS_DATA.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const handleSelectEntry = (entry: HeartSoundEntry) => {
    setSelectedId(entry.id);
    applyOptimalPreset(entry);
    if (playingId && playingId !== entry.id) {
      if (audioCtrlRef.current) {
        audioCtrlRef.current.stop();
      }
      const nextPiece: "diaphragm" | "bell" =
        entry.stethoscopePiece === "Sungkup (Bell)" ? "bell" : "diaphragm";
      const ctrl = startRealHeartSoundLoop(entry, {
        site: entry.optimalSite,
        posture: entry.optimalPosture,
        inspiration: entry.optimalBreath === "inspirasi",
        modeFilter: nextPiece,
        playbackRate
      });
      audioCtrlRef.current = ctrl;
      setPlayingId(entry.id);
    }
  };

  const handleBlindPick = (choiceId: HeartSoundId) => {
    if (blindChoiceId) return;
    setBlindChoiceId(choiceId);
    const isCorrect = choiceId === blindRound.target.id;
    setBlindScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
  };

  const handleNextBlindRound = () => {
    stopAudio();
    const next = buildBlindRound(blindRound.target.id);
    setBlindRound(next);
    setBlindChoiceId(null);
    // Start neutral in Supine + Erb/Mitral so the student actively explores positions!
    setPosture("supine");
    setSite("erb");
    setInspiration(false);
    setModeFilter("diaphragm");
  };

  const activeVignette = HEART_QUIZ_QUESTIONS[vignetteIdx] || HEART_QUIZ_QUESTIONS[0];

  const handleVignettePick = (idx: number) => {
    if (vignetteChoice !== null) return;
    setVignetteChoice(idx);
    const ok = idx === activeVignette.correctIndex;
    setVignetteScore((prev) => ({
      correct: prev.correct + (ok ? 1 : 0),
      total: prev.total + 1
    }));
  };

  const handleNextVignette = () => {
    stopAudio();
    setVignetteIdx((prev) => (prev + 1) % HEART_QUIZ_QUESTIONS.length);
    setVignetteChoice(null);
  };

  const handleNextReportCase = () => {
    stopAudio();
    const others = HEART_SOUNDS_DATA.filter((s) => s.id !== reportTarget.id);
    const next = others[Math.floor(Math.random() * others.length)] || HEART_SOUNDS_DATA[0];
    setReportTarget(next);
    setReportText("");
    setReportEval(null);
  };

  const handleThemeToggle = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
  };

  const activePostureMeta =
    PATIENT_BODY_POSITIONS.find((p) => p.id === posture) || PATIENT_BODY_POSITIONS[0];

  return (
    <div className={embedded ? "hsl-embedded-wrap" : "page-shell"}>
      {!embedded && (
        <header className="topbar">
          <div className="container topbar-inner">
            <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
              <Link href="/" className="btn btn-sm">
                Beranda 12 Stasiun
              </Link>
              <Link href="/station/pf-prekordial" className="btn btn-sm btn-primary">
                Masuk Stasiun 02 (PF Prekordial 3D)
              </Link>
            </div>
            <div className="row" style={{ gap: 8 }}>
              <span className="pill pill-accent">Rekaman Stetoskop Asli + Multi-Posisi</span>
              <button type="button" className="btn btn-sm" onClick={handleThemeToggle}>
                Tema: {theme === "dark" ? "Gelap" : "Terang"}
              </button>
            </div>
          </div>
        </header>
      )}

      <div
        className={embedded ? "" : "container"}
        style={{ padding: embedded ? 0 : "20px 16px 56px" }}
      >
        {/* Top Control & Mode Bar */}
        <section
          className="surface-elevated"
          style={{ padding: "16px 18px", marginBottom: 16, display: "grid", gap: 12 }}
        >
          <div className="spread" style={{ flexWrap: "wrap", gap: 12 }}>
            <div>
              <div className="section-label">
                LABORATORIUM REKAMAN STETOSKOP KLINIS ASLI &amp; MANUVER MULTI-POSISI
              </div>
              <h1 style={{ margin: "4px 0", fontSize: embedded ? "1.15rem" : "1.4rem" }}>
                Simulator Auskultasi 8 Titik Toraks, 5 Posisi Tubuh, Rangkuman &quot;Apa &amp; Kenapa&quot;, dan Mode Tes
              </h1>
              <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.86rem" }}>
                Menggunakan rekaman fonokardiogram stetoskop pasien asli: geser stetoskop antar-katup
                (termasuk Karotis &amp; Aksila) dan ubah posisi tubuh pasien (Supine, Miring Kiri LLD,
                Duduk Condong Depan, Berdiri/Valsalva, Jongkok) untuk mendengar langsung perubahan
                intensitas dan penjalarannya.
              </p>
            </div>
            {embedded && onCloseEmbedded && (
              <button type="button" className="btn btn-sm" onClick={onCloseEmbedded}>
                Tutup Panel
              </button>
            )}
          </div>

          {/* Primary Navigation Tabs */}
          <div className="spread" style={{ flexWrap: "wrap", gap: 10 }}>
            <div className="segmented" role="tablist" aria-label="Mode Modul Bunyi Jantung">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "simulator"}
                data-active={activeTab === "simulator"}
                onClick={() => {
                  stopAudio();
                  setActiveTab("simulator");
                }}
              >
                1. Simulator Multi-Posisi &amp; Rangkuman (14)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "quiz"}
                data-active={activeTab === "quiz"}
                onClick={() => {
                  stopAudio();
                  setActiveTab("quiz");
                  setPosture("supine");
                  setSite("erb");
                }}
              >
                2. Mode Tes Pasien Buta &amp; Variasi
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "table"}
                data-active={activeTab === "table"}
                onClick={() => {
                  stopAudio();
                  setActiveTab("table");
                }}
              >
                3. Tabel Komparasi Cepat
              </button>
            </div>

            {/* Global Breath, Chestpiece & Tempo Controls */}
            <div className="row" style={{ flexWrap: "wrap", gap: 6 }}>
              <div className="segmented" aria-label="Fase Napas">
                <button
                  type="button"
                  data-active={!inspiration}
                  onClick={() => setInspiration(false)}
                >
                  Ekspirasi
                </button>
                <button
                  type="button"
                  data-active={inspiration}
                  onClick={() => setInspiration(true)}
                >
                  Inspirasi Dalam
                </button>
              </div>

              <div className="segmented" aria-label="Sisi Stetoskop">
                <button
                  type="button"
                  data-active={modeFilter === "diaphragm"}
                  onClick={() => setModeFilter("diaphragm")}
                >
                  Diafragma
                </button>
                <button
                  type="button"
                  data-active={modeFilter === "bell"}
                  onClick={() => setModeFilter("bell")}
                >
                  Sungkup (Bell)
                </button>
              </div>

              <div className="segmented" aria-label="Tempo Detak">
                {[
                  { rate: 0.85, label: "Lambat" },
                  { rate: 1.0, label: "Normal" },
                  { rate: 1.18, label: "Takikardia" }
                ].map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    data-active={playbackRate === t.rate}
                    onClick={() => setPlaybackRate(t.rate)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5 Body Postures & Hemodynamic Maneuvers Selector */}
          <div
            style={{
              background: "var(--bg-canvas)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-sm)",
              padding: "10px 12px",
              display: "grid",
              gap: 8
            }}
          >
            <div className="spread" style={{ flexWrap: "wrap", gap: 8 }}>
              <span className="section-label">
                POSISI TUBUH &amp; MANUVER HEMODINAMIK PASIEN (BERLAKU LANGSUNG KE AUDIO)
              </span>
              <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                Efek posisi ini: <strong style={{ color: "var(--text-primary)" }}>{activePostureMeta.hemodynamicEffect}</strong>
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {PATIENT_BODY_POSITIONS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  className="btn btn-sm"
                  style={{
                    borderColor: posture === pos.id ? "var(--accent)" : "var(--border-subtle)",
                    background: posture === pos.id ? "var(--accent-soft)" : "var(--bg-surface)",
                    color: posture === pos.id ? "var(--badge-core-fg)" : "var(--text-primary)"
                  }}
                  onClick={() => setPosture(pos.id)}
                >
                  {pos.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {audioError && (
            <div style={{ color: "var(--danger)", fontSize: "0.82rem" }}>{audioError}</div>
          )}
        </section>

        {/* ==================================================================
            TAB 1: MULTI-POSITION REAL AUDIO SIMULATOR & SUMMARY
            ================================================================== */}
        {activeTab === "simulator" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(250px, 310px) minmax(0, 1fr)",
                gap: 16,
                alignItems: "start"
              }}
              className="hsl-master-detail"
            >
              {/* Left Column: 14 Real Stethoscope Recordings */}
              <aside className="surface-card" style={{ padding: 12, display: "grid", gap: 9 }}>
                <div className="section-label">PILIH KASUS REKAMAN STETOSKOP ASLI</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {(
                    [
                      "ALL",
                      "Normal & Bunyi Tambahan",
                      "Bising Sistolik",
                      "Bising Diastolik",
                      "Penyakit Jantung Bawaan"
                    ] as CategoryFilter[]
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className="btn btn-sm"
                      style={{
                        fontSize: "0.72rem",
                        padding: "3px 7px",
                        borderColor:
                          categoryFilter === cat ? "var(--accent)" : "var(--border-subtle)",
                        background:
                          categoryFilter === cat ? "var(--accent-soft)" : "transparent"
                      }}
                      onClick={() => setCategoryFilter(cat)}
                    >
                      {cat === "ALL" ? "Semua (14)" : cat}
                    </button>
                  ))}
                </div>

                <div style={{ display: "grid", gap: 5 }}>
                  {filteredEntries.map((item) => {
                    const isSelected = item.id === selectedEntry.id;
                    const isPlaying = playingId === item.id;
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          gap: 6,
                          alignItems: "center",
                          padding: "7px 9px",
                          borderRadius: "var(--radius-sm)",
                          border: `1px solid ${
                            isSelected ? "var(--accent)" : "var(--border-subtle)"
                          }`,
                          background: isSelected ? "var(--accent-soft)" : "var(--bg-canvas)",
                          cursor: "pointer"
                        }}
                        onClick={() => handleSelectEntry(item)}
                      >
                        <div>
                          <div style={{ fontSize: "0.83rem", fontWeight: 600 }}>
                            <span
                              className="mono"
                              style={{ color: "var(--text-muted)", marginRight: 5 }}
                            >
                              #{String(item.fkuiNumber).padStart(2, "0")}
                            </span>
                            {item.shortName}
                          </div>
                          <div style={{ fontSize: "0.73rem", color: "var(--text-secondary)" }}>
                            {item.timingLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm ${isPlaying ? "btn-danger" : "btn-primary"}`}
                          style={{ padding: "3px 8px", fontSize: "0.74rem" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(item.id);
                            togglePlaySound(item, !isSelected);
                          }}
                        >
                          {isPlaying ? "Stop" : "Putar"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </aside>

              {/* Right Column: Interactive Chest Map + Real Waveform + What & Why */}
              <div className="surface-elevated" style={{ padding: "16px 18px", display: "grid", gap: 14 }}>
                <div className="spread" style={{ flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div className="row" style={{ gap: 6, marginBottom: 5, flexWrap: "wrap" }}>
                      <span className="pill pill-accent">
                        {selectedEntry.isEnrichment
                          ? `Variasi Manuver #${selectedEntry.fkuiNumber}`
                          : `Pustaka FKUI #${String(selectedEntry.fkuiNumber).padStart(2, "0")}`}
                      </span>
                      <span className="pill pill-neutral">{selectedEntry.category}</span>
                      <span className="pill pill-warn">
                        Rekomendasi: {selectedEntry.stethoscopePiece}
                      </span>
                    </div>
                    <h2 style={{ margin: 0, fontSize: "1.18rem" }}>{selectedEntry.name}</h2>
                  </div>

                  <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => applyOptimalPreset(selectedEntry)}
                    >
                      Setel ke Titik &amp; Posisi Optimal
                    </button>
                    <button
                      type="button"
                      className={`btn ${
                        playingId === selectedEntry.id ? "btn-danger" : "btn-primary"
                      }`}
                      onClick={() => togglePlaySound(selectedEntry, false)}
                    >
                      {playingId === selectedEntry.id
                        ? "Hentikan Stetoskop"
                        : audioLoading
                          ? "Memuat Rekaman..."
                          : "Putar Rekaman di Posisi Ini"}
                    </button>
                  </div>
                </div>

                {/* Two-column Interactive Thorax Map + Real Oscilloscope & Position Feedback */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(260px, 340px) minmax(0, 1fr)",
                    gap: 14,
                    alignItems: "stretch"
                  }}
                  className="hsl-master-detail"
                >
                  <ThoraxAuscultationMap
                    activeSite={site}
                    onSelectSite={setSite}
                    sound={selectedEntry}
                    posture={posture}
                    modeFilter={modeFilter}
                  />

                  <div style={{ display: "grid", gap: 10, alignContent: "start" }}>
                    {/* Audibility Meter at Current Site & Posture */}
                    <div
                      style={{
                        background: "var(--bg-canvas)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "var(--radius-md)",
                        padding: "11px 13px",
                        display: "grid",
                        gap: 7
                      }}
                    >
                      <div className="spread" style={{ flexWrap: "wrap", gap: 6 }}>
                        <span className="section-label">
                          KEJELASAN TEMUAN DI TITIK &amp; POSISI SAAT INI
                        </span>
                        <span
                          className={`pill mono ${
                            liveAcoustics.audibilityPct >= 75
                              ? "pill-accent"
                              : liveAcoustics.audibilityPct >= 45
                                ? "pill-warn"
                                : "pill-neutral"
                          }`}
                        >
                          {liveAcoustics.audibilityPct}% ({liveAcoustics.audibilityTier})
                        </span>
                      </div>

                      <div
                        style={{
                          height: 8,
                          borderRadius: 999,
                          background: "var(--bg-elevated)",
                          overflow: "hidden"
                        }}
                      >
                        <div
                          style={{
                            width: `${liveAcoustics.audibilityPct}%`,
                            height: "100%",
                            background:
                              liveAcoustics.audibilityPct >= 75
                                ? "var(--accent)"
                                : liveAcoustics.audibilityPct >= 45
                                  ? "var(--warn)"
                                  : "var(--danger)",
                            transition: "width 180ms ease"
                          }}
                        />
                      </div>

                      <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                        {selectedEntry.acoustics.postureNotes[posture] ||
                          (liveAcoustics.audibilityPct < 45
                            ? `Di titik ${
                                AUSCULTATION_SITES.find((s) => s.id === site)?.shortLabel
                              } pada posisi ${activePostureMeta.shortLabel}, bising spesifik meredup dan didominasi bunyi S1-S2 dasar. Pindahkan ke ${
                                AUSCULTATION_SITES.find((s) => s.id === selectedEntry.optimalSite)
                                  ?.shortLabel
                              } (${
                                PATIENT_BODY_POSITIONS.find(
                                  (p) => p.id === selectedEntry.optimalPosture
                                )?.shortLabel
                              } + ${selectedEntry.stethoscopePiece}) untuk intensitas puncak!`
                            : `Kombinasi titik ${
                                AUSCULTATION_SITES.find((s) => s.id === site)?.shortLabel
                              } dan posisi ${activePostureMeta.shortLabel} menyalurkan gelombang akustik dengan jelas.`)}
                      </div>
                    </div>

                    {/* Live Real-Audio Phonocardiogram Oscilloscope */}
                    <div
                      style={{
                        background: "var(--bg-canvas)",
                        border: "1px solid var(--border-subtle)",
                        borderRadius: "var(--radius-md)",
                        padding: "10px 12px"
                      }}
                    >
                      <div className="spread" style={{ marginBottom: 4, flexWrap: "wrap", gap: 6 }}>
                        <span className="section-label">
                          OSILOSKOP FONOKARDIOGRAM REKAMAN ASLI
                        </span>
                        <span className="mono" style={{ fontSize: "0.76rem", color: "var(--accent)" }}>
                          {selectedEntry.onomatopoeia}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 100 60"
                        style={{ width: "100%", height: 92, display: "block" }}
                        aria-label="Gelombang suara rekaman jantung"
                      >
                        <line
                          x1="0"
                          y1="30"
                          x2="100"
                          y2="30"
                          stroke="var(--border-subtle)"
                          strokeWidth="0.35"
                        />
                        <polyline
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="0.85"
                          points={oscPath}
                        />
                      </svg>
                      <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                        {playingId === selectedEntry.id
                          ? "Menampilkan amplitudo akustik waktu-nyata langsung dari rekaman stetoskop."
                          : "Tekan 'Putar Rekaman di Posisi Ini' untuk mengamati gelombang akustik waktu-nyata."}
                      </div>
                    </div>
                  </div>
                </div>

                {/* APA vs KENAPA Breakdown */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                    gap: 12
                  }}
                >
                  <div
                    style={{
                      padding: "12px 14px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-subtle)",
                      background: "var(--bg-canvas)"
                    }}
                  >
                    <div className="section-label" style={{ color: "var(--accent)", marginBottom: 5 }}>
                      APA YANG TERDENGAR &amp; KE MANA MENJALARNYA
                    </div>
                    <p style={{ margin: "0 0 6px", fontSize: "0.86rem", lineHeight: 1.5 }}>
                      {selectedEntry.whatYouHear}
                    </p>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                      <strong>Penjalaran:</strong> {selectedEntry.radiation}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "12px 14px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-subtle)",
                      background: "var(--bg-canvas)"
                    }}
                  >
                    <div className="section-label" style={{ color: "var(--warn)", marginBottom: 5 }}>
                      KENAPA BISA MUNCUL &amp; KENAPA BERUBAH SAAT PINDAH POSISI
                    </div>
                    <p style={{ margin: 0, fontSize: "0.86rem", lineHeight: 1.5 }}>
                      {selectedEntry.whyItHappens}
                    </p>
                  </div>
                </div>

                {/* OSCE Report Box */}
                <div
                  style={{
                    padding: "11px 14px",
                    borderRadius: "var(--radius-sm)",
                    borderLeft: "3px solid var(--accent)",
                    background: "var(--accent-soft)"
                  }}
                >
                  <div className="section-label" style={{ marginBottom: 3 }}>
                    CONTOH KALIMAT PELAPORAN LISAN DI RUANG OSCE FKUI
                  </div>
                  <p style={{ margin: 0, fontSize: "0.86rem", fontWeight: 500 }}>
                    &quot;{selectedEntry.osceReportExample}&quot;
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Fundamental Cheat Cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 12
              }}
            >
              {CORE_CONCEPTS_CHEATSHEET.map((c) => (
                <article key={c.title} className="surface-card" style={{ padding: "13px 15px" }}>
                  <h3 style={{ margin: "0 0 5px", fontSize: "0.92rem", color: "var(--accent)" }}>
                    {c.title}
                  </h3>
                  <p style={{ margin: "0 0 6px", fontSize: "0.82rem", fontWeight: 600 }}>
                    Apa:{" "}
                    <span style={{ fontWeight: 400, color: "var(--text-secondary)" }}>{c.what}</span>
                  </p>
                  <p style={{ margin: 0, fontSize: "0.81rem", color: "var(--text-secondary)" }}>
                    <strong style={{ color: "var(--text-primary)" }}>Kenapa:</strong> {c.why}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================================
            TAB 2: MULTI-POSITION BLIND BEDSIDE EXAM & VARIATION QUIZZES
            ================================================================== */}
        {activeTab === "quiz" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div
              className="spread surface-card"
              style={{ padding: "12px 16px", flexWrap: "wrap", gap: 10 }}
            >
              <div className="segmented" aria-label="Pilih Variasi Mode Tes">
                <button
                  type="button"
                  data-active={quizMode === "blind_bedside"}
                  onClick={() => {
                    stopAudio();
                    setQuizMode("blind_bedside");
                  }}
                >
                  Mode A: Pasien Buta Multi-Posisi (Eksplorasi Stetoskop)
                </button>
                <button
                  type="button"
                  data-active={quizMode === "vignette_why"}
                  onClick={() => {
                    stopAudio();
                    setQuizMode("vignette_why");
                  }}
                >
                  Mode B: Kuis Posisi, Manuver &amp; &quot;Kenapa&quot; ({HEART_QUIZ_QUESTIONS.length})
                </button>
                <button
                  type="button"
                  data-active={quizMode === "osce_report"}
                  onClick={() => {
                    stopAudio();
                    setQuizMode("osce_report");
                  }}
                >
                  Mode C: Latihan Kalimat Laporan OSCE
                </button>
              </div>

              <div className="row" style={{ gap: 8 }}>
                {quizMode === "blind_bedside" && (
                  <span className="pill pill-accent mono">
                    Skor Pasien Buta: {blindScore.correct}/{blindScore.total}
                  </span>
                )}
                {quizMode === "vignette_why" && (
                  <span className="pill pill-accent mono">
                    Skor Konsep: {vignetteScore.correct}/{vignetteScore.total}
                  </span>
                )}
              </div>
            </div>

            {/* MODE A: BLIND MULTI-POSITION BEDSIDE CHALLENGE */}
            {quizMode === "blind_bedside" && (
              <section
                className="surface-elevated"
                style={{ padding: "18px", display: "grid", gap: 16 }}
              >
                <div className="spread" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div className="section-label">
                      UJIAN AUSKULTASI BEDSIDE TANPA BOCORAN TITIK OPTIMAL
                    </div>
                    <h2 style={{ margin: "4px 0", fontSize: "1.12rem" }}>
                      Pindahkan stetoskop ke berbagai katup/karotis/aksila dan ubah posisi tubuh
                      pasien di atas untuk mencari kelainan utamanya!
                    </h2>
                    <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                      Sama seperti pasien sungguhan: bila Anda menempelkan stetoskop di katup atau
                      posisi yang kurang tepat, bising mungkin terdengar samar!
                    </p>
                  </div>

                  <div className="row" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className={`btn ${
                        playingId === blindRound.target.id ? "btn-danger" : "btn-primary"
                      }`}
                      onClick={() => togglePlaySound(blindRound.target, false)}
                    >
                      {playingId === blindRound.target.id
                        ? "Stop Stetoskop"
                        : "Nyalakan Stetoskop Pasien Buta"}
                    </button>
                    <button type="button" className="btn" onClick={handleNextBlindRound}>
                      Pasien Berikutnya
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(260px, 330px) minmax(0, 1fr)",
                    gap: 16,
                    alignItems: "start"
                  }}
                  className="hsl-master-detail"
                >
                  <ThoraxAuscultationMap
                    activeSite={site}
                    onSelectSite={setSite}
                    sound={blindRound.target}
                    blindMode={!blindChoiceId}
                    posture={posture}
                    modeFilter={modeFilter}
                  />

                  <div style={{ display: "grid", gap: 12 }}>
                    <div className="surface-card" style={{ padding: "10px 12px" }}>
                      <span className="section-label">STATUS PEMERIKSAAN ANDA SAAT INI</span>
                      <div style={{ fontSize: "0.85rem", marginTop: 4 }}>
                        Titik: <strong>{AUSCULTATION_SITES.find((s) => s.id === site)?.shortLabel}</strong>{" "}
                        | Posisi: <strong>{activePostureMeta.shortLabel}</strong> | Napas:{" "}
                        <strong>{inspiration ? "Inspirasi" : "Ekspirasi"}</strong> | Stetoskop:{" "}
                        <strong>{modeFilter === "bell" ? "Sungkup (Bell)" : "Diafragma"}</strong>
                      </div>
                    </div>

                    <div className="section-label">PILIH DIAGNOSIS BUNYI JANTUNG PASIEN INI:</div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: 9
                      }}
                    >
                      {blindRound.options.map((opt) => {
                        const picked = blindChoiceId === opt.id;
                        const isRight = opt.id === blindRound.target.id;
                        let border = "var(--border-subtle)";
                        let bg = "var(--bg-canvas)";
                        if (blindChoiceId) {
                          if (isRight) {
                            border = "var(--accent)";
                            bg = "var(--accent-soft)";
                          } else if (picked) {
                            border = "var(--danger)";
                            bg = "rgba(239, 68, 68, 0.12)";
                          }
                        }
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleBlindPick(opt.id)}
                            style={{
                              textAlign: "left",
                              padding: "11px 13px",
                              borderRadius: "var(--radius-sm)",
                              border: `1px solid ${border}`,
                              background: bg,
                              color: "var(--text-primary)",
                              cursor: blindChoiceId ? "default" : "pointer"
                            }}
                          >
                            <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{opt.name}</div>
                          </button>
                        );
                      })}
                    </div>

                    {blindChoiceId && (
                      <div
                        className="surface-card"
                        style={{
                          padding: "14px 16px",
                          borderColor:
                            blindChoiceId === blindRound.target.id
                              ? "var(--accent)"
                              : "var(--danger)",
                          display: "grid",
                          gap: 8
                        }}
                      >
                        <div className="spread" style={{ flexWrap: "wrap", gap: 8 }}>
                          <strong
                            style={{
                              color:
                                blindChoiceId === blindRound.target.id
                                  ? "var(--accent)"
                                  : "var(--danger)"
                            }}
                          >
                            {blindChoiceId === blindRound.target.id
                              ? "Tepat! Diagnosis auskultasi Anda benar."
                              : `Kurang tepat. Pasien ini mengalami: ${blindRound.target.name}`}
                          </strong>
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => togglePlaySound(blindRound.target, true)}
                          >
                            Dengar di Titik &amp; Posisi Optimal ({blindAcoustics.audibilityPct}%)
                          </button>
                        </div>
                        <p style={{ margin: 0, fontSize: "0.84rem" }}>
                          <strong>Titik &amp; Manuver Optimal:</strong>{" "}
                          {blindRound.target.bestValveArea} -{" "}
                          {blindRound.target.optimalPositionAndBreath}
                        </p>
                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.84rem",
                            color: "var(--text-secondary)"
                          }}
                        >
                          <strong style={{ color: "var(--text-primary)" }}>Kenapa:</strong>{" "}
                          {blindRound.target.whyItHappens}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* MODE B: VIGNETTE & MANEUVER QUIZ */}
            {quizMode === "vignette_why" && (
              <section
                className="surface-elevated"
                style={{ padding: "18px", display: "grid", gap: 14 }}
              >
                <div className="spread" style={{ flexWrap: "wrap", gap: 10 }}>
                  <span className="pill pill-neutral mono">
                    Soal {vignetteIdx + 1} / {HEART_QUIZ_QUESTIONS.length}
                  </span>
                  <div className="row" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() =>
                        togglePlaySound(getHeartSoundById(activeVignette.soundId), true)
                      }
                    >
                      {playingId === activeVignette.soundId
                        ? "Stop Rekaman Terkait"
                        : "Dengar Rekaman Asli Soal Ini"}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={handleNextVignette}>
                      Soal Berikutnya
                    </button>
                  </div>
                </div>

                <h3 style={{ margin: 0, fontSize: "1.02rem", lineHeight: 1.5 }}>
                  {activeVignette.prompt}
                </h3>

                <div style={{ display: "grid", gap: 8 }}>
                  {activeVignette.options.map((optText, idx) => {
                    const isPicked = vignetteChoice === idx;
                    const isCorrect = idx === activeVignette.correctIndex;
                    let border = "var(--border-subtle)";
                    let bg = "var(--bg-canvas)";
                    if (vignetteChoice !== null) {
                      if (isCorrect) {
                        border = "var(--accent)";
                        bg = "var(--accent-soft)";
                      } else if (isPicked) {
                        border = "var(--danger)";
                        bg = "rgba(239, 68, 68, 0.12)";
                      }
                    }
                    return (
                      <button
                        key={optText}
                        type="button"
                        onClick={() => handleVignettePick(idx)}
                        style={{
                          textAlign: "left",
                          padding: "11px 14px",
                          borderRadius: "var(--radius-sm)",
                          border: `1px solid ${border}`,
                          background: bg,
                          color: "var(--text-primary)",
                          fontSize: "0.87rem",
                          lineHeight: 1.45,
                          cursor: vignetteChoice !== null ? "default" : "pointer"
                        }}
                      >
                        <strong className="mono" style={{ marginRight: 8 }}>
                          {String.fromCharCode(65 + idx)}.
                        </strong>
                        {optText}
                      </button>
                    );
                  })}
                </div>

                {vignetteChoice !== null && (
                  <div className="surface-card" style={{ padding: "13px 15px" }}>
                    <div
                      style={{
                        fontWeight: 700,
                        marginBottom: 5,
                        color:
                          vignetteChoice === activeVignette.correctIndex
                            ? "var(--accent)"
                            : "var(--danger)"
                      }}
                    >
                      {vignetteChoice === activeVignette.correctIndex
                        ? "Jawaban Tepat!"
                        : "Kurang Tepat - Pembahasan Mekanisme:"}
                    </div>
                    <p style={{ margin: 0, fontSize: "0.86rem", lineHeight: 1.5 }}>
                      {activeVignette.explanation}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* MODE C: FREE-TEXT OSCE REPORT DRILL */}
            {quizMode === "osce_report" && (
              <section
                className="surface-elevated"
                style={{ padding: "18px", display: "grid", gap: 14 }}
              >
                <div className="spread" style={{ flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div className="section-label">LATIHAN KALIMAT PELAPORAN LISAN KE PENGUJI</div>
                    <h2 style={{ margin: "4px 0", fontSize: "1.1rem" }}>
                      Putar rekaman stetoskop berikut lalu tulis laporan lisan sesuai standar FKUI!
                    </h2>
                    <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                      Titik stetoskop optimal: <strong>{reportTarget.bestValveArea}</strong> | Posisi:{" "}
                      <strong>{reportTarget.optimalPositionAndBreath}</strong>
                    </p>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className={`btn ${
                        playingId === reportTarget.id ? "btn-danger" : "btn-primary"
                      }`}
                      onClick={() => togglePlaySound(reportTarget, true)}
                    >
                      {playingId === reportTarget.id ? "Stop Rekaman" : "Putar Rekaman Kasus"}
                    </button>
                    <button type="button" className="btn" onClick={handleNextReportCase}>
                      Ganti Kasus Acak
                    </button>
                  </div>
                </div>

                <textarea
                  className="textarea"
                  rows={3}
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="Tuliskan laporan auskultasi Anda (wajib mencakup S1-S2, ada/tidaknya murmur beserta ciri/lokasi, dan ada/tidaknya S3/S4 gallop)..."
                />

                <div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!reportText.trim()}
                    onClick={() => setReportEval(evaluateOsceHeartReport(reportText, reportTarget))}
                  >
                    Nilai Laporan Auskultasi Saya
                  </button>
                </div>

                {reportEval && (
                  <div
                    className="surface-card"
                    style={{ padding: "14px 16px", display: "grid", gap: 9 }}
                  >
                    <div className="spread">
                      <strong>Kasus: {reportTarget.name}</strong>
                      <span className="pill pill-accent mono">
                        Kelengkapan: {reportEval.scorePct}%
                      </span>
                    </div>
                    <div style={{ display: "grid", gap: 6 }}>
                      {reportEval.checks.map((ch) => (
                        <div
                          key={ch.label}
                          style={{
                            fontSize: "0.84rem",
                            padding: "7px 10px",
                            borderRadius: "var(--radius-sm)",
                            background: "var(--bg-canvas)",
                            border: `1px solid ${ch.ok ? "var(--accent)" : "var(--warn)"}`
                          }}
                        >
                          <strong style={{ color: ch.ok ? "var(--accent)" : "var(--warn)" }}>
                            [{ch.ok ? "LENGKAP" : "BELUM DISEBUT"}]
                          </strong>{" "}
                          {ch.label}
                          {!ch.ok && (
                            <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>
                              Saran: {ch.hint}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div
                      style={{
                        padding: "9px 12px",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--accent-soft)",
                        fontSize: "0.84rem"
                      }}
                    >
                      <strong>Contoh Kunci Penguji:</strong> &quot;{reportTarget.osceReportExample}&quot;
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* ==================================================================
            TAB 3: COMPACT COMPARISON TABLE OF ALL 14 REAL RECORDINGS
            ================================================================== */}
        {activeTab === "table" && (
          <section className="surface-elevated" style={{ padding: "14px", overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.81rem",
                minWidth: 900
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: "1px solid var(--border-strong)",
                    textAlign: "left",
                    color: "var(--text-secondary)"
                  }}
                >
                  <th style={{ padding: "9px 8px" }}>#</th>
                  <th style={{ padding: "9px 8px" }}>Kelainan</th>
                  <th style={{ padding: "9px 8px" }}>Titik &amp; Penjalaran</th>
                  <th style={{ padding: "9px 8px" }}>Posisi, Napas &amp; Stetoskop</th>
                  <th style={{ padding: "9px 8px" }}>Apa yang Terdengar</th>
                  <th style={{ padding: "9px 8px" }}>Kenapa Terjadi</th>
                  <th style={{ padding: "9px 8px" }}>Rekaman</th>
                </tr>
              </thead>
              <tbody>
                {HEART_SOUNDS_DATA.map((row) => (
                  <tr
                    key={row.id}
                    style={{ borderBottom: "1px solid var(--border-subtle)", verticalAlign: "top" }}
                  >
                    <td className="mono" style={{ padding: "9px 8px", color: "var(--text-muted)" }}>
                      {String(row.fkuiNumber).padStart(2, "0")}
                    </td>
                    <td style={{ padding: "9px 8px", fontWeight: 700 }}>{row.shortName}</td>
                    <td style={{ padding: "9px 8px" }}>
                      <div style={{ color: "var(--accent)", fontWeight: 600 }}>
                        {row.bestValveArea}
                      </div>
                      <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>
                        {row.radiation}
                      </div>
                    </td>
                    <td style={{ padding: "9px 8px" }}>
                      <strong>{row.stethoscopePiece}</strong>
                      <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>
                        {row.optimalPositionAndBreath}
                      </div>
                    </td>
                    <td style={{ padding: "9px 8px" }}>{row.whatYouHear}</td>
                    <td style={{ padding: "9px 8px", color: "var(--text-secondary)" }}>
                      {row.whyItHappens}
                    </td>
                    <td style={{ padding: "9px 8px" }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          playingId === row.id ? "btn-danger" : "btn-primary"
                        }`}
                        onClick={() => togglePlaySound(row, true)}
                      >
                        {playingId === row.id ? "Stop" : "Putar"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>

      <style jsx>{`
        @media (max-width: 920px) {
          .hsl-master-detail {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
