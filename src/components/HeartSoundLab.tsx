"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CORE_CONCEPTS_CHEATSHEET,
  getHeartSoundById,
  HEART_QUIZ_QUESTIONS,
  HEART_SOUNDS_DATA,
  HeartSoundCategory,
  HeartSoundEntry,
  HeartSoundId,
  VALVE_AREAS_SUMMARY
} from "@/data/heart-sounds";
import {
  buildPhonocardiogramPath,
  HeartAudioController,
  startHeartSoundLoop
} from "@/lib/heart-audio";
import { applyDocumentTheme, loadTheme, saveTheme, ThemeMode } from "@/lib/storage";

type LabTab = "summary" | "quiz" | "table";
type QuizMode = "blind_audio" | "vignette_why" | "osce_report";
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

  const hasMurmur = Boolean(target.synth.murmur);
  const mentionedMurmurState = hasMurmur
    ? /\b(murmur|bising)\b/i.test(lower) && !/\b(tidak ada|tanpa)\s+(murmur|bising)\b/i.test(lower)
    : /\b(tidak ada|tanpa|negatif)\b.*\b(murmur|bising)\b|\b(murmur|bising)\s*(-|negatif|tidak ada)/i.test(
        lower
      );

  const timingKeywords: Record<HeartSoundId, RegExp> = {
    normal: /\b(reguler|normal|fisiologis)\b/i,
    aortic_regurgitation: /\b(diastolik|decrescendo|aorta|erb)\b/i,
    pulmonic_stenosis: /\b(sistolik|ejeksi|pulmonal|inspirasi)\b/i,
    mitral_stenosis: /\b(diastolik|rumbling|gemuruh|opening snap|mitral|apeks)\b/i,
    holosystolic: /\b(holosistolik|pansistolik|sistolik|mitral|trikuspid|aksila)\b/i,
    mid_systolic_as: /\b(mid[- ]?sistolik|sistolik|crescendo|aorta|karotis)\b/i,
    s3_gallop: /\b(s3|gallop|diastolik awal|kentucky)\b/i,
    s4_gallop: /\b(s4|gallop|presistolik|atrial|tennessee)\b/i,
    systolic_click_mvp: /\b(klik|click|prolaps|sistolik akhir|late systolic)\b/i,
    asd: /\b(fixed split|split|menetap|pulmonal|asd)\b/i,
    pda: /\b(kontinu|continuous|machinery|infraklavikula|pda)\b/i,
    vsd: /\b(holosistolik|pansistolik|kasar|thrill|parasternal|vsd)\b/i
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
      label: hasMurmur
        ? "Mengidentifikasi adanya murmur/bising"
        : "Menyatakan tidak ada murmur patologis",
      ok: mentionedMurmurState,
      hint: hasMurmur
        ? "Sebutkan adanya murmur beserta fase dan lokasinya."
        : "Sebutkan secara eksplisit bahwa murmur tidak ada (-)."
    },
    {
      label: "Menyebutkan ciri khas / fase / lokasi kelainan",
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

export interface HeartSoundLabProps {
  embedded?: boolean;
  onCloseEmbedded?: () => void;
}

export function HeartSoundLab({
  embedded = false,
  onCloseEmbedded
}: HeartSoundLabProps): React.JSX.Element {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [activeTab, setActiveTab] = useState<LabTab>("summary");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [selectedId, setSelectedId] = useState<HeartSoundId>("normal");

  // Audio playback controls
  const [playingId, setPlayingId] = useState<HeartSoundId | null>(null);
  const [bpm, setBpm] = useState<number>(72);
  const [inspiration, setInspiration] = useState<boolean>(false);
  const [modeFilter, setModeFilter] = useState<"diaphragm" | "bell">("diaphragm");
  const [beatPhase, setBeatPhase] = useState<number>(0);

  const audioCtrlRef = useRef<HeartAudioController | null>(null);

  // Quiz state
  const [quizMode, setQuizMode] = useState<QuizMode>("blind_audio");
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
    setBeatPhase(0);
  }, []);

  useEffect(() => {
    return () => {
      if (audioCtrlRef.current) {
        audioCtrlRef.current.stop();
      }
    };
  }, []);

  const togglePlaySound = useCallback(
    (entry: HeartSoundEntry, autoChestpiece = false) => {
      if (playingId === entry.id) {
        stopAudio();
        return;
      }
      if (audioCtrlRef.current) {
        audioCtrlRef.current.stop();
        audioCtrlRef.current = null;
      }
      const nextFilter = autoChestpiece
        ? entry.stethoscopePiece === "Sungkup (Bell)"
          ? "bell"
          : "diaphragm"
        : modeFilter;
      if (autoChestpiece) {
        setModeFilter(nextFilter);
      }
      const ctrl = startHeartSoundLoop(
        entry,
        { bpm, inspiration, modeFilter: nextFilter },
        (p) => setBeatPhase(p)
      );
      audioCtrlRef.current = ctrl;
      setPlayingId(entry.id);
    },
    [bpm, inspiration, modeFilter, playingId, stopAudio]
  );

  useEffect(() => {
    if (audioCtrlRef.current) {
      audioCtrlRef.current.updateOptions({ bpm, inspiration, modeFilter });
    }
  }, [bpm, inspiration, modeFilter]);

  const selectedEntry = useMemo(() => getHeartSoundById(selectedId), [selectedId]);

  const filteredEntries = useMemo(() => {
    if (categoryFilter === "ALL") return HEART_SOUNDS_DATA;
    return HEART_SOUNDS_DATA.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const pcgPath = useMemo(
    () => buildPhonocardiogramPath(selectedEntry, inspiration),
    [selectedEntry, inspiration]
  );

  const blindPcgPath = useMemo(
    () => buildPhonocardiogramPath(blindRound.target, inspiration),
    [blindRound.target, inspiration]
  );

  const handleSelectEntry = (entry: HeartSoundEntry) => {
    setSelectedId(entry.id);
    if (playingId && playingId !== entry.id) {
      togglePlaySound(entry, true);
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

  return (
    <div className={embedded ? "hsl-embedded-wrap" : "page-shell"}>
      {!embedded && (
        <header className="topbar">
          <div className="container topbar-inner">
            <div className="row" style={{ gap: 12 }}>
              <Link href="/" className="btn btn-sm">
                Beranda 12 Stasiun
              </Link>
              <Link href="/station/pf-prekordial" className="btn btn-sm btn-primary">
                Masuk Stasiun 02 (PF Prekordial 3D)
              </Link>
            </div>
            <div className="row" style={{ gap: 8 }}>
              <span className="pill pill-accent">Pustaka 12 Bunyi Jantung KKD 3 FKUI</span>
              <button type="button" className="btn btn-sm" onClick={handleThemeToggle}>
                Tema: {theme === "dark" ? "Gelap" : "Terang"}
              </button>
            </div>
          </div>
        </header>
      )}

      <div className={embedded ? "" : "container"} style={{ padding: embedded ? 0 : "24px 16px 56px" }}>
        {/* Header Title & Mode Tabs */}
        <section
          className="surface-elevated"
          style={{ padding: "18px 20px", marginBottom: 18, display: "grid", gap: 14 }}
        >
          <div className="spread" style={{ flexWrap: "wrap", gap: 12 }}>
            <div>
              <div className="section-label">MODUL AUSKULTASI &amp; PATOFISIOLOGI BUNYI JANTUNG</div>
              <h1 style={{ margin: "4px 0 6px", fontSize: embedded ? "1.2rem" : "1.45rem" }}>
                Rangkuman &quot;Apa &amp; Kenapa&quot;, Simulator Stetoskop, dan Mode Tes Variasi
              </h1>
              <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                Disusun sesuai 12 Pustaka Bunyi Jantung resmi Penyamaan Persepsi OSCE KKD 3 FKUI:
                lengkap dengan audio real-time (Inspirasi vs Ekspirasi, Diafragma vs Bell), gelombang
                fonokardiogram, mekanisme hemodinamik, dan latihan soal.
              </p>
            </div>
            {embedded && onCloseEmbedded && (
              <button type="button" className="btn btn-sm" onClick={onCloseEmbedded}>
                Tutup Panel Bunyi Jantung
              </button>
            )}
          </div>

          {/* Primary Tab Switcher + Global Stethoscope Acoustic Bar */}
          <div className="spread" style={{ flexWrap: "wrap", gap: 12 }}>
            <div className="segmented" role="tablist" aria-label="Mode Modul Bunyi Jantung">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "summary"}
                data-active={activeTab === "summary"}
                onClick={() => {
                  stopAudio();
                  setActiveTab("summary");
                }}
              >
                1. Rangkuman &quot;Apa &amp; Kenapa&quot; + Audio (12)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "quiz"}
                data-active={activeTab === "quiz"}
                onClick={() => {
                  stopAudio();
                  setActiveTab("quiz");
                }}
              >
                2. Mode Tes &amp; Variasi (3 Ujian)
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

            {/* Acoustic Stethoscope Controls */}
            <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
              <div className="segmented" aria-label="Fase Pernapasan">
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
                  Inspirasi (Carvallo / Split)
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

              <div className="segmented" aria-label="Frekuensi Nadi">
                {[60, 72, 92].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    data-active={bpm === rate}
                    onClick={() => setBpm(rate)}
                  >
                    {rate} bpm
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* TAB 1: SUMMARY + INTERACTIVE PHONOCARDIOGRAM */}
        {activeTab === "summary" && (
          <div style={{ display: "grid", gap: 18 }}>
            {/* Top Fundamental Cheat Sheet: What & Why Basics + 4 Valve Locations */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                gap: 12
              }}
            >
              {CORE_CONCEPTS_CHEATSHEET.map((c) => (
                <article key={c.title} className="surface-card" style={{ padding: "14px 16px" }}>
                  <h2 style={{ margin: "0 0 6px", fontSize: "0.96rem", color: "var(--accent)" }}>
                    {c.title}
                  </h2>
                  <p style={{ margin: "0 0 8px", fontSize: "0.84rem", fontWeight: 600 }}>
                    Apa: <span style={{ fontWeight: 400, color: "var(--text-secondary)" }}>{c.what}</span>
                  </p>
                  <p style={{ margin: 0, fontSize: "0.83rem", color: "var(--text-secondary)" }}>
                    <strong style={{ color: "var(--text-primary)" }}>Kenapa:</strong> {c.why}
                  </p>
                </article>
              ))}
            </div>

            {/* 4 Valve Auscultation Map */}
            <section className="surface-card" style={{ padding: "14px 16px" }}>
              <div className="section-label" style={{ marginBottom: 8 }}>
                PETA 4 LOKASI KATUP AUSKULTASI &amp; BUNYI DOMINAN
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 10
                }}
              >
                {VALVE_AREAS_SUMMARY.map((v) => (
                  <div
                    key={v.valve}
                    style={{
                      padding: "10px 12px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-subtle)",
                      background: "var(--bg-canvas)"
                    }}
                  >
                    <div className="spread" style={{ marginBottom: 4 }}>
                      <strong style={{ fontSize: "0.88rem" }}>{v.valve}</strong>
                      <span className="pill pill-accent">{v.dominantSound}</span>
                    </div>
                    <div
                      className="mono"
                      style={{ fontSize: "0.78rem", color: "var(--accent)", marginBottom: 4 }}
                    >
                      {v.anatomicLocation}
                    </div>
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                      {v.auscultationTip}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Interactive Master-Detail: 12 FKUI Heart Sounds */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(270px, 340px) minmax(0, 1fr)",
                gap: 16,
                alignItems: "start"
              }}
              className="hsl-master-detail"
            >
              {/* Left Selector List */}
              <aside className="surface-card" style={{ padding: 12, display: "grid", gap: 10 }}>
                <div className="section-label">12 PUSTAKA BUNYI JANTUNG FKUI</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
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
                        fontSize: "0.74rem",
                        padding: "4px 8px",
                        borderColor:
                          categoryFilter === cat ? "var(--accent)" : "var(--border-subtle)",
                        background:
                          categoryFilter === cat ? "var(--accent-soft)" : "transparent"
                      }}
                      onClick={() => setCategoryFilter(cat)}
                    >
                      {cat === "ALL" ? "Semua (12)" : cat}
                    </button>
                  ))}
                </div>

                <div style={{ display: "grid", gap: 6 }}>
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
                          padding: "8px 10px",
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
                          <div style={{ fontSize: "0.84rem", fontWeight: 600 }}>
                            <span className="mono" style={{ color: "var(--text-muted)", marginRight: 6 }}>
                              #{String(item.fkuiNumber).padStart(2, "0")}
                            </span>
                            {item.shortName}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                            {item.timingLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm ${isPlaying ? "btn-danger" : "btn-primary"}`}
                          style={{ padding: "4px 9px", fontSize: "0.75rem" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(item.id);
                            togglePlaySound(item, true);
                          }}
                        >
                          {isPlaying ? "Stop" : "Putar"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </aside>

              {/* Right Detailed Breakdown + Live SVG Phonocardiogram */}
              <div className="surface-elevated" style={{ padding: "18px 20px", display: "grid", gap: 16 }}>
                <div className="spread" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div className="row" style={{ gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                      <span className="pill pill-accent">
                        Pustaka FKUI #{String(selectedEntry.fkuiNumber).padStart(2, "0")}
                      </span>
                      <span className="pill pill-neutral">{selectedEntry.category}</span>
                      <span className="pill pill-warn">Stetoskop: {selectedEntry.stethoscopePiece}</span>
                    </div>
                    <h2 style={{ margin: 0, fontSize: "1.22rem" }}>{selectedEntry.name}</h2>
                  </div>

                  <button
                    type="button"
                    className={`btn ${playingId === selectedEntry.id ? "btn-danger" : "btn-primary"}`}
                    onClick={() => togglePlaySound(selectedEntry, true)}
                  >
                    {playingId === selectedEntry.id
                      ? "Hentikan Audio Stetoskop"
                      : "Dengarkan Suara Stetoskop"}
                  </button>
                </div>

                {/* Live Phonocardiogram (PCG) + Carotid Upstroke Diagram */}
                <div
                  style={{
                    background: "var(--bg-canvas)",
                    border: "1px solid var(--border-strong)",
                    borderRadius: "var(--radius-md)",
                    padding: "12px 14px"
                  }}
                >
                  <div className="spread" style={{ marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
                    <span className="section-label">
                      FONOKARDIOGRAM (PCG) &amp; SINKRONISASI NADI KAROTIS ({inspiration ? "INSPIRASI" : "EKSPIRASI"} | {bpm} BPM)
                    </span>
                    <span className="mono" style={{ fontSize: "0.8rem", color: "var(--accent)" }}>
                      Pola bunyi: {selectedEntry.onomatopoeia}
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 100 76"
                    style={{ width: "100%", height: 155, display: "block", overflow: "visible" }}
                    role="img"
                    aria-label={`Fonokardiogram ${selectedEntry.name}`}
                  >
                    {/* Systole & Diastole Shading */}
                    <rect x="12" y="2" width="34" height="54" fill="rgba(16, 185, 129, 0.07)" />
                    <rect x="46" y="2" width="52" height="54" fill="rgba(56, 189, 248, 0.05)" />
                    <line x1="0" y1="30" x2="100" y2="30" stroke="var(--border-subtle)" strokeWidth="0.3" />

                    {/* Labels */}
                    <text x="4.5" y="9" fontSize="3.1" fill="var(--text-muted)">
                      {selectedEntry.synth.s4Amp ? "S4" : ""}
                    </text>
                    <text x="11" y="9" fontSize="3.3" fontWeight="700" fill="var(--accent)">
                      S1
                    </text>
                    <text x="24" y="9" fontSize="3" fill="var(--text-secondary)">
                      SISTOL (Karotis Naik)
                    </text>
                    <text x="44.5" y="9" fontSize="3.3" fontWeight="700" fill="var(--accent)">
                      A2
                    </text>
                    <text
                      x={
                        46 +
                        ((inspiration
                          ? selectedEntry.synth.splitInspSec
                          : selectedEntry.synth.splitExpSec) /
                          0.8) *
                          100 +
                        1
                      }
                      y="9"
                      fontSize="3.1"
                      fill="var(--warn)"
                    >
                      P2
                    </text>
                    <text x="66" y="9" fontSize="3" fill="var(--text-secondary)">
                      DIASTOL
                    </text>
                    {selectedEntry.synth.s3Amp && (
                      <text x="61" y="53" fontSize="3.2" fontWeight="700" fill="var(--warn)">
                        S3
                      </text>
                    )}

                    {/* PCG Waveform */}
                    <polyline
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="0.85"
                      points={pcgPath}
                    />

                    {/* Carotid Arterial Pulse Curve at bottom */}
                    <path
                      d="M 0,68 L 12,68 C 15,68 17,59 23,59 C 29,59 35,64 46,66 L 48,64 C 52,65 65,68 100,68"
                      fill="none"
                      stroke="var(--warn)"
                      strokeWidth="0.6"
                      strokeDasharray="1.5,1"
                    />
                    <text x="1" y="73.5" fontSize="2.8" fill="var(--warn)">
                      Kurva Pulsasi Arteri Karotis (naik sesaat sesudah S1)
                    </text>

                    {/* Live Sweep Playhead */}
                    {playingId === selectedEntry.id && (
                      <line
                        x1={beatPhase * 100}
                        y1="2"
                        x2={beatPhase * 100}
                        y2="70"
                        stroke="var(--danger)"
                        strokeWidth="0.7"
                      />
                    )}
                  </svg>
                </div>

                {/* APA vs KENAPA Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                    gap: 12
                  }}
                >
                  <div
                    style={{
                      padding: "13px 15px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-subtle)",
                      background: "var(--bg-canvas)"
                    }}
                  >
                    <div className="section-label" style={{ color: "var(--accent)", marginBottom: 6 }}>
                      APA YANG TERDENGAR (KARAKTER AKUSTIK)
                    </div>
                    <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.55 }}>
                      {selectedEntry.whatYouHear}
                    </p>
                  </div>

                  <div
                    style={{
                      padding: "13px 15px",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-subtle)",
                      background: "var(--bg-canvas)"
                    }}
                  >
                    <div className="section-label" style={{ color: "var(--warn)", marginBottom: 6 }}>
                      KENAPA BISA MUNCUL (PATOFISIOLOGI &amp; HEMODINAMIK)
                    </div>
                    <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.55 }}>
                      {selectedEntry.whyItHappens}
                    </p>
                  </div>
                </div>

                {/* Metadata & OSCE Report Template */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                    gap: 10,
                    fontSize: "0.84rem"
                  }}
                >
                  <div className="surface-card" style={{ padding: "10px 12px" }}>
                    <div className="section-label">LOKASI TERKERAS</div>
                    <div style={{ marginTop: 4, fontWeight: 600 }}>{selectedEntry.bestValveArea}</div>
                  </div>
                  <div className="surface-card" style={{ padding: "10px 12px" }}>
                    <div className="section-label">MANUVER POSISI &amp; NAPAS</div>
                    <div style={{ marginTop: 4 }}>{selectedEntry.optimalPositionAndBreath}</div>
                  </div>
                  <div className="surface-card" style={{ padding: "10px 12px" }}>
                    <div className="section-label">PENJALARAN &amp; PEMBEDA UTAMA</div>
                    <div style={{ marginTop: 4 }}>{selectedEntry.keyClue}</div>
                  </div>
                </div>

                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: "var(--radius-sm)",
                    borderLeft: "3px solid var(--accent)",
                    background: "var(--accent-soft)"
                  }}
                >
                  <div className="section-label" style={{ marginBottom: 4 }}>
                    CONTOH KALIMAT PELAPORAN LISAN DI RUANG OSCE FKUI
                  </div>
                  <p style={{ margin: 0, fontSize: "0.88rem", fontWeight: 500 }}>
                    &quot;{selectedEntry.osceReportExample}&quot;
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MODE TES & VARIASI */}
        {activeTab === "quiz" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div className="spread surface-card" style={{ padding: "12px 16px", flexWrap: "wrap", gap: 10 }}>
              <div className="segmented" aria-label="Pilih Variasi Mode Tes">
                <button
                  type="button"
                  data-active={quizMode === "blind_audio"}
                  onClick={() => {
                    stopAudio();
                    setQuizMode("blind_audio");
                  }}
                >
                  Mode A: Tes Buta Audio Stetoskop
                </button>
                <button
                  type="button"
                  data-active={quizMode === "vignette_why"}
                  onClick={() => {
                    stopAudio();
                    setQuizMode("vignette_why");
                  }}
                >
                  Mode B: Kuis Kasus &amp; &quot;Kenapa&quot; ({HEART_QUIZ_QUESTIONS.length} Soal)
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
                {quizMode === "blind_audio" && (
                  <span className="pill pill-accent mono">
                    Skor Audio: {blindScore.correct}/{blindScore.total}
                  </span>
                )}
                {quizMode === "vignette_why" && (
                  <span className="pill pill-accent mono">
                    Skor Konsep: {vignetteScore.correct}/{vignetteScore.total}
                  </span>
                )}
              </div>
            </div>

            {/* QUIZ MODE A: BLIND AUDIO IDENTIFICATION */}
            {quizMode === "blind_audio" && (
              <section className="surface-elevated" style={{ padding: "20px", display: "grid", gap: 16 }}>
                <div className="spread" style={{ flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div className="section-label">TES BUTA AUSKULTASI (TANPA CONTEKAN NAMA)</div>
                    <h2 style={{ margin: "4px 0" }}>
                      Dengarkan suara jantung berikut, ubah Inspirasi/Ekspirasi atau Diafragma/Bell, lalu tebak kelainannya!
                    </h2>
                    <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                      Petunjuk lokasi stetoskop saat ini:{" "}
                      <strong style={{ color: "var(--text-primary)" }}>
                        {blindRound.target.bestValveArea}
                      </strong>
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
                        ? "Stop Audio Kasus"
                        : "Putar Suara Kasus Buta"}
                    </button>
                    <button type="button" className="btn" onClick={handleNextBlindRound}>
                      Soal Audio Berikutnya
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                    gap: 10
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
                          padding: "12px 14px",
                          borderRadius: "var(--radius-sm)",
                          border: `1px solid ${border}`,
                          background: bg,
                          color: "var(--text-primary)",
                          cursor: blindChoiceId ? "default" : "pointer"
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: "0.92rem", marginBottom: 4 }}>
                          {opt.name}
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                          Fase: {opt.timingLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {blindChoiceId && (
                  <div
                    className="surface-card"
                    style={{
                      padding: "16px",
                      borderColor:
                        blindChoiceId === blindRound.target.id ? "var(--accent)" : "var(--danger)",
                      display: "grid",
                      gap: 10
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
                          ? "Tepat! Identifikasi auskultasi Anda benar."
                          : `Belum tepat. Suara tadi adalah: ${blindRound.target.name}`}
                      </strong>
                      <span className="mono" style={{ fontSize: "0.8rem" }}>
                        {blindRound.target.onomatopoeia}
                      </span>
                    </div>

                    <svg viewBox="0 0 100 60" style={{ width: "100%", height: 95 }}>
                      <line x1="0" y1="30" x2="100" y2="30" stroke="var(--border-subtle)" strokeWidth="0.3" />
                      <polyline
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="0.9"
                        points={blindPcgPath}
                      />
                    </svg>

                    <p style={{ margin: 0, fontSize: "0.86rem" }}>
                      <strong>Apa yang terdengar:</strong> {blindRound.target.whatYouHear}
                    </p>
                    <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                      <strong style={{ color: "var(--text-primary)" }}>Kenapa terjadi:</strong>{" "}
                      {blindRound.target.whyItHappens}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* QUIZ MODE B: VIGNETTE & MECHANISM ("APA & KENAPA") */}
            {quizMode === "vignette_why" && (
              <section className="surface-elevated" style={{ padding: "20px", display: "grid", gap: 16 }}>
                <div className="spread" style={{ flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <span className="pill pill-neutral mono">
                      Soal {vignetteIdx + 1} / {HEART_QUIZ_QUESTIONS.length}
                    </span>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => togglePlaySound(getHeartSoundById(activeVignette.soundId), true)}
                    >
                      {playingId === activeVignette.soundId
                        ? "Stop Audio Terkait"
                        : "Putar Bunyi Terkait Soal"}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={handleNextVignette}>
                      Soal Berikutnya
                    </button>
                  </div>
                </div>

                <h3 style={{ margin: 0, fontSize: "1.05rem", lineHeight: 1.5 }}>
                  {activeVignette.prompt}
                </h3>

                <div style={{ display: "grid", gap: 9 }}>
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
                          padding: "12px 14px",
                          borderRadius: "var(--radius-sm)",
                          border: `1px solid ${border}`,
                          background: bg,
                          color: "var(--text-primary)",
                          fontSize: "0.88rem",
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
                  <div className="surface-card" style={{ padding: "14px 16px" }}>
                    <div
                      style={{
                        fontWeight: 700,
                        marginBottom: 6,
                        color:
                          vignetteChoice === activeVignette.correctIndex
                            ? "var(--accent)"
                            : "var(--danger)"
                      }}
                    >
                      {vignetteChoice === activeVignette.correctIndex
                        ? "Jawaban Benar!"
                        : "Kurang Tepat - Simak Pembahasan Patofisiologinya:"}
                    </div>
                    <p style={{ margin: 0, fontSize: "0.87rem", lineHeight: 1.55 }}>
                      {activeVignette.explanation}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* QUIZ MODE C: FREE-TEXT OSCE REPORTING DRILL */}
            {quizMode === "osce_report" && (
              <section className="surface-elevated" style={{ padding: "20px", display: "grid", gap: 14 }}>
                <div className="spread" style={{ flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div className="section-label">SIMULASI PELAPORAN LISAN KE PENGUJI</div>
                    <h2 style={{ margin: "4px 0" }}>
                      Dengarkan kasus auskultasi ini lalu ketik kalimat laporan bunyi jantung sesuai standar FKUI!
                    </h2>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      Lokasi stetoskop terkeras: <strong>{reportTarget.bestValveArea}</strong> | Sisi
                      stetoskop optimal: <strong>{reportTarget.stethoscopePiece}</strong>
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
                      {playingId === reportTarget.id ? "Stop Audio" : "Putar Audio Kasus"}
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
                  placeholder="Tuliskan laporan auskultasi Anda tanpa contekan (wajib mencakup S1-S2, ada/tidaknya murmur beserta ciri/lokasi, dan ada/tidaknya S3/S4 gallop)..."
                />

                <div className="row" style={{ gap: 10 }}>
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
                  <div className="surface-card" style={{ padding: "15px 16px", display: "grid", gap: 10 }}>
                    <div className="spread">
                      <strong>Kasus: {reportTarget.name}</strong>
                      <span className="pill pill-accent mono">Kelengkapan: {reportEval.scorePct}%</span>
                    </div>
                    <div style={{ display: "grid", gap: 6 }}>
                      {reportEval.checks.map((ch) => (
                        <div
                          key={ch.label}
                          style={{
                            fontSize: "0.85rem",
                            padding: "8px 10px",
                            borderRadius: "var(--radius-sm)",
                            background: "var(--bg-canvas)",
                            border: `1px solid ${ch.ok ? "var(--accent)" : "var(--warn)"}`
                          }}
                        >
                          <strong style={{ color: ch.ok ? "var(--accent)" : "var(--warn)" }}>
                            [{ch.ok ? "TERPENUHI" : "BELUM LENGKAP"}]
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
                        padding: "10px 12px",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--accent-soft)",
                        fontSize: "0.85rem"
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

        {/* TAB 3: COMPACT COMPARISON TABLE */}
        {activeTab === "table" && (
          <section className="surface-elevated" style={{ padding: "16px", overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.82rem",
                minWidth: 880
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
                  <th style={{ padding: "10px 8px" }}>#</th>
                  <th style={{ padding: "10px 8px" }}>Bunyi / Kelainan</th>
                  <th style={{ padding: "10px 8px" }}>Fase &amp; Lokasi Katup</th>
                  <th style={{ padding: "10px 8px" }}>Alat &amp; Manuver</th>
                  <th style={{ padding: "10px 8px" }}>Apa yang Terdengar</th>
                  <th style={{ padding: "10px 8px" }}>Kenapa Terjadi (Inti Mekanisme)</th>
                  <th style={{ padding: "10px 8px" }}>Audio</th>
                </tr>
              </thead>
              <tbody>
                {HEART_SOUNDS_DATA.map((row) => (
                  <tr
                    key={row.id}
                    style={{ borderBottom: "1px solid var(--border-subtle)", verticalAlign: "top" }}
                  >
                    <td className="mono" style={{ padding: "10px 8px", color: "var(--text-muted)" }}>
                      {String(row.fkuiNumber).padStart(2, "0")}
                    </td>
                    <td style={{ padding: "10px 8px", fontWeight: 700 }}>{row.shortName}</td>
                    <td style={{ padding: "10px 8px" }}>
                      <div>{row.timingLabel}</div>
                      <div style={{ color: "var(--accent)", marginTop: 2 }}>{row.bestValveArea}</div>
                    </td>
                    <td style={{ padding: "10px 8px" }}>
                      <strong>{row.stethoscopePiece}</strong>
                      <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>
                        {row.optimalPositionAndBreath}
                      </div>
                    </td>
                    <td style={{ padding: "10px 8px" }}>{row.whatYouHear}</td>
                    <td style={{ padding: "10px 8px", color: "var(--text-secondary)" }}>
                      {row.whyItHappens}
                    </td>
                    <td style={{ padding: "10px 8px" }}>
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
