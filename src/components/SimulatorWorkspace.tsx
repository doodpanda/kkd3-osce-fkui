"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ActionCategory,
  ClinicalCaseScenario,
  OsceRoomState,
  PerformedActionRecord,
  SilentDiscrepancy,
  SimMode,
  StationAction,
  StationDefinition,
  StationEvaluationResult
} from "@/types/osce";
import {
  AiExaminerSettings,
  AVAILABLE_AI_MODELS,
  DEFAULT_AI_SETTINGS,
  ThemeMode,
  applyDocumentTheme,
  loadAiSettings,
  loadBellEnabled,
  loadPreferredMode,
  loadPreferredTimerSec,
  loadTheme,
  recordStationAttempt,
  saveAiSettings,
  saveBellEnabled,
  savePreferredMode,
  savePreferredTimerSec,
  saveTheme
} from "@/lib/storage";
import {
  askVivaExaminer,
  applyActionInMode,
  createInitialRoomState,
  DISCREPANCY_CATEGORY_LABELS,
  getGuidedStepRecommendation,
  getTilikCompletionStatus,
  GLOVE_LABELS,
  gradeStationDeterministic,
  gradeStationWithAi,
  POSITION_LABELS,
  VivaTurn
} from "@/lib/osce-engine";
import { OsceAnatomyStage } from "@/components/anatomy/OsceAnatomyStage";
import { RadiologyWorkbench } from "@/components/stations/RadiologyWorkbench";
import { PrescriptionPad } from "@/components/stations/PrescriptionPad";

type StationPhase = "door" | "active" | "debrief";
type RadOrganFilter = "all" | "toraks" | "muskuloskeletal" | "abdomen_urologi";

export interface SimulatorWorkspaceProps {
  station: StationDefinition;
  initialMode?: SimMode;
  initialCaseId?: string;
}

interface RoomZoneSpec {
  id: string;
  title: string;
  categories: ActionCategory[];
}

const OSCE_ROOM_ZONES: RoomZoneSpec[] = [
  {
    id: "zone-1-komunikasi",
    title: "1. Sapaan & Izin Pasien",
    categories: ["komunikasi"]
  },
  {
    id: "zone-2-posisi",
    title: "2. Posisi & Privasi Pasien",
    categories: ["posisi_privasi"]
  },
  {
    id: "zone-3-apd",
    title: "3. Wastafel & APD/Sarung Tangan",
    categories: ["cuci_apd"]
  },
  {
    id: "zone-4-klinis",
    title: "4. Alat & Pemeriksaan Klinis",
    categories: ["alat", "pemeriksaan"]
  },
  {
    id: "zone-5-penutup",
    title: "5. Laporan / Penutup",
    categories: ["penutup"]
  }
];

function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function playStationBell(kind: "start" | "warn" | "end", enabled: boolean): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const chime = (freq: number, offset: number, dur: number, peak = 0.14) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(peak, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    };

    if (kind === "start") {
      chime(880, 0, 0.42);
    } else if (kind === "warn") {
      chime(660, 0, 0.2);
      chime(660, 0.24, 0.2);
    } else {
      chime(784, 0, 0.32);
      chime(1046.5, 0.35, 0.48);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore audio context restrictions
  }
}

export function SimulatorWorkspace({
  station,
  initialMode,
  initialCaseId
}: SimulatorWorkspaceProps): React.JSX.Element {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [mode, setMode] = useState<SimMode>(initialMode || "terpandu");
  const [timerPresetSec, setTimerPresetSec] = useState<number>(station.durationSec || 420);
  const [bellEnabled, setBellEnabled] = useState<boolean>(true);
  const [aiSettings, setAiSettings] = useState<AiExaminerSettings>(DEFAULT_AI_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  const [radOrganFilter, setRadOrganFilter] = useState<RadOrganFilter>("all");
  const [selectedCaseId, setSelectedCaseId] = useState<string>(() => {
    if (initialCaseId && station.cases.some((c) => c.id === initialCaseId)) {
      return initialCaseId;
    }
    return station.cases[0]?.id || "";
  });

  const activeCase: ClinicalCaseScenario = useMemo(() => {
    return (
      station.cases.find((c) => c.id === selectedCaseId) ||
      station.cases[0]
    );
  }, [station.cases, selectedCaseId]);

  const [phase, setPhase] = useState<StationPhase>("door");
  const [roomState, setRoomState] = useState<OsceRoomState>(() =>
    createInitialRoomState(station, activeCase)
  );
  const [performed, setPerformed] = useState<PerformedActionRecord[]>([]);
  const [discrepancies, setDiscrepancies] = useState<SilentDiscrepancy[]>([]);
  const [essayText, setEssayText] = useState<string>("");
  const [guideAlert, setGuideAlert] = useState<string | null>(null);
  const [hotspotCandidates, setHotspotCandidates] = useState<StationAction[] | null>(null);
  const [collapse3dStage, setCollapse3dStage] = useState<boolean>(false);

  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const [evaluation, setEvaluation] = useState<StationEvaluationResult | null>(null);
  const [evaluatingAi, setEvaluatingAi] = useState<boolean>(false);

  const [vivaHistory, setVivaHistory] = useState<VivaTurn[]>([]);
  const [vivaInput, setVivaInput] = useState<string>("");
  const [vivaLoading, setVivaLoading] = useState<boolean>(false);
  const [showVivaKey, setShowVivaKey] = useState<boolean>(false);

  const warnBellPlayedRef = useRef<boolean>(false);
  const finishTriggeredRef = useRef<boolean>(false);

  useEffect(() => {
    const loadedTheme = loadTheme();
    setTheme(loadedTheme);
    applyDocumentTheme(loadedTheme);
    if (!initialMode) {
      setMode(loadPreferredMode());
    } else {
      setMode(initialMode);
    }
    setTimerPresetSec(loadPreferredTimerSec(station.durationSec || 420));
    setBellEnabled(loadBellEnabled());
    setAiSettings(loadAiSettings());
  }, [initialMode, station.durationSec]);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settingsOpen]);

  const filteredCases = useMemo(() => {
    if (station.id !== "radiologi" || radOrganFilter === "all") {
      return station.cases;
    }
    return station.cases.filter((c) => {
      const cat = c.radiology?.organCategory;
      if (radOrganFilter === "abdomen_urologi") {
        return cat === "abdomen" || cat === "urologi";
      }
      return cat === radOrganFilter;
    });
  }, [station.id, station.cases, radOrganFilter]);

  const handleThemeToggle = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
  };

  const handleModeSelect = (next: SimMode) => {
    setMode(next);
    savePreferredMode(next);
  };

  const handleTimerSelect = (sec: number) => {
    setTimerPresetSec(sec);
    savePreferredTimerSec(sec);
  };

  const handleBellToggle = () => {
    const next = !bellEnabled;
    setBellEnabled(next);
    saveBellEnabled(next);
  };

  const handlePickRandomCase = () => {
    const pool = filteredCases.length > 0 ? filteredCases : station.cases;
    if (pool.length <= 1) return;
    const candidates = pool.filter((c) => c.id !== activeCase.id);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    setSelectedCaseId(chosen.id);
  };

  const startStationSession = useCallback(
    (overrideMode?: SimMode, overrideCase?: ClinicalCaseScenario) => {
      const targetMode = overrideMode ?? mode;
      const targetCase = overrideCase ?? activeCase;
      if (overrideMode) {
        setMode(overrideMode);
        savePreferredMode(overrideMode);
      }
      setRoomState(createInitialRoomState(station, targetCase));
      setPerformed([]);
      setDiscrepancies([]);
      setEssayText("");
      setGuideAlert(null);
      setHotspotCandidates(null);
      setCollapse3dStage(false);
      setElapsedSec(0);
      setIsPaused(false);
      setEvaluation(null);
      setEvaluatingAi(false);
      setVivaHistory([]);
      setVivaInput("");
      setShowVivaKey(false);
      warnBellPlayedRef.current = false;
      finishTriggeredRef.current = false;
      setPhase("active");
      playStationBell("start", bellEnabled);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [activeCase, bellEnabled, mode, station]
  );

  const finishStationSession = useCallback(async () => {
    if (finishTriggeredRef.current) return;
    finishTriggeredRef.current = true;

    playStationBell("end", bellEnabled);
    const detResult = gradeStationDeterministic({
      station,
      activeCase,
      performed,
      discrepancies,
      essayText,
      mode,
      elapsedSec
    });

    setEvaluation(detResult);
    setVivaHistory([
      {
        role: "examiner",
        text: detResult.vivaQuestion
      }
    ]);
    setPhase("debrief");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (!aiSettings.enabled) {
      recordStationAttempt(detResult);
      return;
    }

    setEvaluatingAi(true);
    try {
      const aiResult = await gradeStationWithAi(
        {
          station,
          activeCase,
          performed,
          discrepancies,
          essayText,
          mode,
          elapsedSec
        },
        aiSettings
      );
      setEvaluation(aiResult);
      recordStationAttempt(aiResult);
      if (aiResult.vivaQuestion) {
        setVivaHistory([
          {
            role: "examiner",
            text: aiResult.vivaQuestion
          }
        ]);
      }
    } catch {
      recordStationAttempt(detResult);
    } finally {
      setEvaluatingAi(false);
    }
  }, [
    activeCase,
    aiSettings,
    bellEnabled,
    discrepancies,
    elapsedSec,
    essayText,
    mode,
    performed,
    station
  ]);

  // Active Station 1-second timer tick
  useEffect(() => {
    if (phase !== "active" || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, isPaused]);

  const remainingSec = timerPresetSec > 0 ? Math.max(0, timerPresetSec - elapsedSec) : null;

  useEffect(() => {
    if (phase !== "active" || remainingSec === null) return;
    if (remainingSec === 60 && !warnBellPlayedRef.current) {
      warnBellPlayedRef.current = true;
      playStationBell("warn", bellEnabled);
    }
    if (remainingSec === 0 && !finishTriggeredRef.current) {
      finishStationSession();
    }
  }, [phase, remainingSec, bellEnabled, finishStationSession]);

  const guidedRecommendation = useMemo(() => {
    if (mode !== "terpandu") {
      return {
        nextTilik: null,
        recommendedAction: null,
        highlightSceneTarget: null
      };
    }
    return getGuidedStepRecommendation(station, roomState, performed, essayText);
  }, [mode, station, roomState, performed, essayText]);

  const handleExecuteAction = useCallback(
    (action: StationAction) => {
      const outcome = applyActionInMode({
        station,
        activeCase,
        currentState: roomState,
        performed,
        discrepancies,
        action,
        mode,
        elapsedSec
      });

      setHotspotCandidates(null);

      if (outcome.blockedByGuide) {
        setGuideAlert(outcome.guideMessage || "Lakukan langkah prasyarat daftar tilik terlebih dahulu.");
        if (typeof window !== "undefined") {
          window.requestAnimationFrame(() => {
            document
              .querySelector(".guide-block-alert")
              ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });
        }
        return;
      }

      setGuideAlert(null);
      setRoomState(outcome.nextState);
      setPerformed(outcome.nextPerformed);
      setDiscrepancies(outcome.nextDiscrepancies);
    },
    [station, activeCase, roomState, performed, discrepancies, mode, elapsedSec]
  );

  const handleSceneTargetClick = useCallback(
    (sceneTarget: string) => {
      const matches = station.availableActions.filter((a) => a.sceneTarget === sceneTarget);
      if (matches.length === 0) return;

      if (
        mode === "terpandu" &&
        guidedRecommendation.recommendedAction &&
        guidedRecommendation.recommendedAction.sceneTarget === sceneTarget
      ) {
        handleExecuteAction(guidedRecommendation.recommendedAction);
        return;
      }

      if (matches.length === 1) {
        handleExecuteAction(matches[0]);
        return;
      }

      // Disambiguate initial vs closing handwash automatically when sink clicked in terpandu
      if (sceneTarget === "sink_faucet" && mode === "terpandu") {
        const nonTrap = matches.filter((m) => !m.isTrapAction);
        if (!roomState.handWashed && nonTrap[0]) {
          handleExecuteAction(nonTrap[0]);
          return;
        }
      }

      setHotspotCandidates(matches);
    },
    [station.availableActions, mode, guidedRecommendation.recommendedAction, handleExecuteAction, roomState.handWashed]
  );

  const performedActionSet = useMemo(
    () => new Set(performed.map((p) => p.actionId)),
    [performed]
  );

  // Radiology film mount status derived from actions & visualFlags
  const radiologyMountState = useMemo(() => {
    if (station.id !== "radiologi") {
      return { filmMounted: false, filmInvertedMount: false };
    }
    const mountActions = performed.filter((p) => {
      const act = station.availableActions.find((a) => a.id === p.actionId);
      return Boolean(
        act &&
          (act.addsVisualFlag === "xray_mounted" ||
            act.addsVisualFlag === "xray_mounted_inverted" ||
            /pasang_film|lightbox/i.test(act.id))
      );
    });

    if (mountActions.length === 0) {
      const hasFlag =
        roomState.visualFlags.includes("xray_mounted") ||
        roomState.visualFlags.includes("xray_mounted_inverted");
      return {
        filmMounted: hasFlag,
        filmInvertedMount: roomState.visualFlags.includes("xray_mounted_inverted")
      };
    }

    const lastMount = station.availableActions.find(
      (a) => a.id === mountActions[mountActions.length - 1].actionId
    );
    const inverted = Boolean(
      lastMount?.addsVisualFlag === "xray_mounted_inverted" || lastMount?.isTrapAction
    );
    return {
      filmMounted: true,
      filmInvertedMount: inverted
    };
  }, [station.id, station.availableActions, performed, roomState.visualFlags]);

  const populatedZones = useMemo(() => {
    return OSCE_ROOM_ZONES.map((zone) => ({
      ...zone,
      actions: station.availableActions.filter((a) => zone.categories.includes(a.category))
    })).filter((z) => z.actions.length > 0);
  }, [station.availableActions]);

  const tilikStatuses = useMemo(() => {
    return station.tilikItems.map((tilik) => ({
      tilik,
      status: getTilikCompletionStatus(station, tilik, performed, essayText)
    }));
  }, [station, performed, essayText]);

  const completedTilikCount = useMemo(
    () => tilikStatuses.filter((t) => t.status.isComplete).length,
    [tilikStatuses]
  );

  const needsGenericEssayBox =
    station.id !== "radiologi" &&
    station.id !== "resep" &&
    (station.requiresEssayReport || station.tilikItems.some((t) => Boolean(t.evaluatedFromEssay)));

  const handleVivaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const replyText = vivaInput.trim();
    if (!replyText || vivaLoading) return;

    const nextHistory: VivaTurn[] = [
      ...vivaHistory,
      { role: "student", text: replyText }
    ];
    setVivaHistory(nextHistory);
    setVivaInput("");
    setVivaLoading(true);

    try {
      const resp = await askVivaExaminer({
        station,
        activeCase,
        essayText,
        vivaHistory: nextHistory,
        studentReply: replyText,
        aiSettings
      });

      const appended: VivaTurn[] = [
        ...nextHistory,
        {
          role: "examiner",
          text: resp.nextQuestion
            ? `${resp.reply} Pertanyaan lanjutan: ${resp.nextQuestion}`
            : resp.reply,
          verdict: resp.verdict
        }
      ];
      setVivaHistory(appended);
    } finally {
      setVivaLoading(false);
    }
  };

  const handleNextCase = () => {
    const idx = station.cases.findIndex((c) => c.id === activeCase.id);
    const nextCase = station.cases[(idx + 1) % station.cases.length] || station.cases[0];
    setSelectedCaseId(nextCase.id);
    setPhase("door");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const timerUrgency =
    remainingSec === null
      ? "normal"
      : remainingSec <= 15
        ? "critical"
        : remainingSec <= 60
          ? "warn"
          : "normal";

  return (
    <div>
      {/* ==================================================================
          PHASE 1: PRE-STATION DOOR INSTRUCTION CARD
          ================================================================== */}
      {phase === "door" && (
        <>
          <header className="app-header">
            <div className="app-header-inner">
              <div className="brand-group">
                <Link href="/" className="btn btn-sm">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                  12 Stasiun
                </Link>
                <div className="brand-copy">
                  <span className="brand-title">
                    Stasiun {String(station.number).padStart(2, "0")} - {station.shortTitle}
                  </span>
                  <span className="brand-sub">
                    {station.track} | {station.category}
                  </span>
                </div>
              </div>

              <div className="header-controls">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleThemeToggle}
                >
                  {theme === "dark" ? "Tema Terang" : "Tema Gelap"}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setSettingsOpen(true)}
                >
                  Penguji AI
                </button>
              </div>
            </div>
          </header>

          <main className="door-main">
            <section className="door-card" aria-labelledby="door-station-heading">
              <div className="door-header-block">
                <div className="filter-pills-row">
                  <span className="pill-badge pill-core">
                    INSTRUKSI PINTU STASIUN {String(station.number).padStart(2, "0")}
                  </span>
                  <span className="pill-badge">
                    {station.tilikItems.length} Poin Daftar Tilik Ringkas FKUI
                  </span>
                  <span className="pill-badge">{station.cases.length} Skenario Kasus</span>
                </div>
                <h1 id="door-station-heading" style={{ fontSize: "var(--text-2xl)" }}>
                  {station.title}
                </h1>
                <p className="station-summary">{station.summary}</p>
              </div>

              {/* 1. Case Selector */}
              <div className="field-group">
                <div className="timer-row">
                  <label className="field-label" htmlFor="door-case-select">
                    1. Pilih Skenario Kasus Pasien ({filteredCases.length} tersedia)
                  </label>
                  {station.cases.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={handlePickRandomCase}
                    >
                      Pilih Kasus Acak
                    </button>
                  )}
                </div>

                {station.id === "radiologi" && (
                  <div className="filter-pills-row" style={{ marginBottom: "0.35rem" }}>
                    {(
                      [
                        ["all", `Semua (${station.cases.length})`],
                        ["toraks", "Toraks"],
                        ["muskuloskeletal", "Muskuloskeletal"],
                        ["abdomen_urologi", "Abdomen & Urologi"]
                      ] as Array<[RadOrganFilter, string]>
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className="track-tab"
                        aria-selected={radOrganFilter === key}
                        onClick={() => {
                          setRadOrganFilter(key);
                          const nextPool =
                            key === "all"
                              ? station.cases
                              : station.cases.filter((c) => {
                                  const cat = c.radiology?.organCategory;
                                  return key === "abdomen_urologi"
                                    ? cat === "abdomen" || cat === "urologi"
                                    : cat === key;
                                });
                          if (nextPool[0] && !nextPool.some((c) => c.id === selectedCaseId)) {
                            setSelectedCaseId(nextPool[0].id);
                          }
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                <select
                  id="door-case-select"
                  className="select-field"
                  value={activeCase.id}
                  onChange={(e) => setSelectedCaseId(e.target.value)}
                >
                  {filteredCases.map((c, idx) => (
                    <option key={c.id} value={c.id}>
                      Kasus #{idx + 1}: {mode === "osce_real" ? c.blindTitle : c.title} (
                      {c.patientName}, {c.age} th)
                    </option>
                  ))}
                </select>
              </div>

              {/* Clinical Vignette on Door */}
              <div className="door-vignette">
                <div className="station-meta-row">
                  <div>
                    <h2 style={{ fontSize: "var(--text-base)" }}>
                      {activeCase.patientName} ({activeCase.age} tahun, {activeCase.sex})
                    </h2>
                    <span className="field-hint font-mono">
                      No. RM: {activeCase.mrn} | Tgl Lahir: {activeCase.dob}
                    </span>
                  </div>
                  <span className="pill-badge pill-core">Lembar Soal Pintu OSCE</span>
                </div>

                <div style={{ display: "grid", gap: "0.5rem", fontSize: "var(--text-sm)" }}>
                  <p>
                    <strong>Keluhan Utama:</strong> {activeCase.chiefComplaint}
                  </p>
                  <p style={{ color: "var(--text-secondary)" }}>
                    <strong> Anamnesis Ringkas:</strong> {activeCase.historyBrief}
                  </p>
                  {activeCase.prescription && (
                    <p style={{ color: "var(--text-secondary)" }}>
                      <strong>Data Farmakoterapi:</strong>{" "}
                      {activeCase.prescription.weightKg
                        ? `BB ${
                            /\bkg\b/i.test(activeCase.prescription.weightKg)
                              ? activeCase.prescription.weightKg
                              : `${activeCase.prescription.weightKg} kg`
                          } | `
                        : ""}
                      Riwayat Alergi: {activeCase.prescription.allergyHistory} | Diagnosis Kerja:{" "}
                      {activeCase.prescription.diagnosis}
                    </p>
                  )}
                </div>

                <div className="vitals-grid" aria-label="Tanda Vital Pasien">
                  <div className="vital-chip">
                    <span className="vital-label">Tekanan Darah</span>
                    <span className="vital-val">{activeCase.vitals.bp}</span>
                  </div>
                  <div className="vital-chip">
                    <span className="vital-label">Frekuensi Nadi</span>
                    <span className="vital-val">{activeCase.vitals.hr}</span>
                  </div>
                  <div className="vital-chip">
                    <span className="vital-label">Frekuensi Napas</span>
                    <span className="vital-val">{activeCase.vitals.rr}</span>
                  </div>
                  <div className="vital-chip">
                    <span className="vital-label">Suhu Tubuh</span>
                    <span className="vital-val">{activeCase.vitals.temp}</span>
                  </div>
                  {activeCase.vitals.spo2 && (
                    <div className="vital-chip">
                      <span className="vital-label">SpO2</span>
                      <span className="vital-val">{activeCase.vitals.spo2}</span>
                    </div>
                  )}
                </div>

                <div className="door-instruction-box">
                  <strong>Tugas Mahasiswa:</strong> {activeCase.doorInstruction}
                </div>
              </div>

              {/* 2. Mode Choice */}
              <div className="field-group">
                <span className="field-label">2. Pilih Mode Simulasi</span>
                <div className="mode-choice-grid" role="radiogroup" aria-label="Mode Simulasi">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode === "terpandu"}
                    className="mode-choice-card"
                    data-mode="terpandu"
                    data-selected={mode === "terpandu"}
                    onClick={() => handleModeSelect("terpandu")}
                  >
                    <div className="station-meta-row">
                      <strong>Mode Simulasi Terpandu</strong>
                      <span className="pill-badge pill-core">Belajar Urutan</span>
                    </div>
                    <span className="field-hint">
                      Menampilkan daftar tilik ringkas di sisi kanan, menyorot target anatomi 3D
                      berikutnya, dan menahan langkah bila prasyarat cuci tangan, izin, posisi,
                      atau urutan pemeriksaan belum dilakukan.
                    </span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode === "osce_real"}
                    className="mode-choice-card"
                    data-mode="osce_real"
                    data-selected={mode === "osce_real"}
                    onClick={() => handleModeSelect("osce_real")}
                  >
                    <div className="station-meta-row">
                      <strong>Mode OSCE Real (Silent Bypass)</strong>
                      <span className="pill-badge pill-warn">Ujian Sebenarnya</span>
                    </div>
                    <span className="field-hint">
                      Tanpa daftar tilik dan tanpa peringatan selama stasiun berlangsung. Anda
                      dapat melakukan bypass langkah apa pun tanpa disadari, namun penguji mencatat
                      setiap ketidaksesuaian untuk rapor akhir.
                    </span>
                  </button>
                </div>
              </div>

              {/* 3. Timer & Bell */}
              <div className="timer-row">
                <div className="field-group">
                  <span className="field-label">3. Pengaturan Counter Waktu Stasiun</span>
                  <div className="timer-pills" role="group" aria-label="Durasi Timer">
                    {[
                      { sec: 420, label: "7 Menit (Standar OSCE)" },
                      { sec: 300, label: "5 Menit (Drill Cepat)" },
                      { sec: 0, label: "Tanpa Timer" }
                    ].map((opt) => (
                      <button
                        key={opt.sec}
                        type="button"
                        className="track-tab"
                        aria-selected={timerPresetSec === opt.sec}
                        onClick={() => handleTimerSelect(opt.sec)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleBellToggle}
                  aria-pressed={bellEnabled}
                >
                  {bellEnabled ? "Suara Bel Stasiun: Aktif" : "Suara Bel Stasiun: Bisu"}
                </button>
              </div>

              <div
                className="timer-row"
                style={{
                  paddingTop: "var(--space-3)",
                  borderTop: "1px solid var(--border-subtle)"
                }}
              >
                <span className="field-hint">
                  Pastikan Anda telah membaca tugas pintu sebelum bel masuk berbunyi.
                </span>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ minWidth: "260px" }}
                  onClick={() => startStationSession()}
                >
                  Bunyikan Bel &amp; Masuk Ruang Stasiun
                </button>
              </div>
            </section>
          </main>
        </>
      )}

      {/* ==================================================================
          PHASE 2: ACTIVE OSCE STATION ROOM
          ================================================================== */}
      {phase === "active" && (
        <>
          <header className="sim-sticky-bar">
            <div className="sim-sticky-inner">
              <div className="brand-group">
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => setPhase("door")}
                >
                  Pintu Stasiun
                </button>
                <div className="brand-copy">
                  <h1 className="brand-title" style={{ margin: 0 }}>
                    Stasiun {String(station.number).padStart(2, "0")}: {station.shortTitle}
                  </h1>
                  <span className="brand-sub">
                    {mode === "osce_real" ? activeCase.blindTitle : activeCase.title}
                  </span>
                </div>
                <span
                  className={
                    mode === "terpandu" ? "pill-badge pill-core" : "pill-badge pill-warn"
                  }
                >
                  {mode === "terpandu" ? "MODE TERPANDU" : "OSCE REAL"}
                </span>
              </div>

              <div className="sim-clock-cluster">
                <div
                  className="osce-timer-badge"
                  data-urgency={timerUrgency}
                  aria-live="off"
                  title={
                    remainingSec !== null
                      ? "Sisa waktu stasiun OSCE"
                      : "Waktu berjalan tanpa batas"
                  }
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <polyline points="12 7 12 12 15 15" />
                  </svg>
                  <span>
                    {remainingSec !== null
                      ? formatClock(remainingSec)
                      : `+${formatClock(elapsedSec)}`}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setIsPaused((p) => !p)}
                >
                  {isPaused ? "Lanjut" : "Jeda"}
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={handleBellToggle}
                  aria-pressed={bellEnabled}
                  aria-label="Toggle suara bel stasiun"
                >
                  {bellEnabled ? "Bel Aktif" : "Bel Bisu"}
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={handleThemeToggle}
                >
                  {theme === "dark" ? "Terang" : "Gelap"}
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={finishStationSession}
                >
                  Selesai Station &amp; Lihat Penilaian Tilik
                </button>
              </div>
            </div>

            <div className="sim-vitals-strip">
              <span>
                <strong>Pasien:</strong> {activeCase.patientName} ({activeCase.age} th,{" "}
                {activeCase.sex}) - {activeCase.chiefComplaint}
              </span>
              <div className="sim-vitals-inline">
                <span>TD {activeCase.vitals.bp}</span>
                <span>Nadi {activeCase.vitals.hr}</span>
                <span>RR {activeCase.vitals.rr}</span>
                <span>Suhu {activeCase.vitals.temp}</span>
                {activeCase.vitals.spo2 && <span>SpO2 {activeCase.vitals.spo2}</span>}
              </div>
            </div>
          </header>

          <nav className="mobile-jump-nav" aria-label="Navigasi Cepat Ruang Stasiun">
            <a href="#osce-stage-anchor" className="btn btn-sm">
              Ruang 3D
            </a>
            {(station.id === "radiologi" || station.id === "resep" || needsGenericEssayBox) && (
              <a href="#osce-workbench-anchor" className="btn btn-sm">
                {station.id === "radiologi"
                  ? "Iluminator & Esai"
                  : station.id === "resep"
                    ? "Blanko Resep"
                    : "Laporan Tertulis"}
              </a>
            )}
            <a href="#osce-console-anchor" className="btn btn-sm">
              Konsol Tindakan ({performed.length})
            </a>
          </nav>

          <main className="sim-workbench">
            {/* LEFT / MAIN CLINICAL STAGE COLUMN */}
            <div className="sim-stage-col" id="osce-stage-anchor">
              <section className="sim-stage-card" aria-label="Panggung Ruang Periksa 3D Interaktif">
                <div className="station-meta-row">
                  <div className="room-state-chips">
                    <span className="pill-badge">
                      Posisi: {POSITION_LABELS[roomState.patientPosition]}
                    </span>
                    <span className="pill-badge">
                      Tangan: {GLOVE_LABELS[roomState.gloveState]}
                    </span>
                    {roomState.drapePlaced && (
                      <span className="pill-badge pill-core">Duk Steril Terpasang</span>
                    )}
                  </div>

                  {(station.id === "radiologi" || station.id === "resep") && (
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => setCollapse3dStage((c) => !c)}
                    >
                      {collapse3dStage ? "Tampilkan Ruang 3D" : "Ringkas Ruang 3D"}
                    </button>
                  )}
                </div>

                {!collapse3dStage && (
                  <OsceAnatomyStage
                    station={station}
                    activeCase={activeCase}
                    roomState={roomState}
                    mode={mode}
                    guidedHighlightTarget={
                      mode === "terpandu" ? guidedRecommendation.highlightSceneTarget : null
                    }
                    onSelectTarget={handleSceneTargetClick}
                  />
                )}

                {hotspotCandidates && hotspotCandidates.length > 1 && (
                  <div className="hotspot-picker-bar" role="region" aria-label="Pilih Tindakan Zona">
                    <div className="station-meta-row">
                      <span className="field-label">
                        Pilih tindakan spesifik pada area ini:
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => setHotspotCandidates(null)}
                      >
                        Tutup
                      </button>
                    </div>
                    <div className="hotspot-picker-btns">
                      {hotspotCandidates.map((cand) => (
                        <button
                          key={cand.id}
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleExecuteAction(cand)}
                        >
                          {cand.shortLabel || cand.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="live-readout-banner" aria-live="polite">
                  <span className="live-readout-label">
                    Respons Pasien &amp; Temuan Pemeriksaan Terkini
                  </span>
                  <p className="live-readout-text">{roomState.lastReadout}</p>
                </div>

                {mode === "terpandu" && guideAlert && (
                  <div className="guide-block-alert" role="alert">
                    <strong>Panduan Urutan Daftar Tilik FKUI</strong>
                    <p>{guideAlert}</p>
                    {guidedRecommendation.recommendedAction && (
                      <div style={{ marginTop: "0.35rem" }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            if (guidedRecommendation.recommendedAction) {
                              handleExecuteAction(guidedRecommendation.recommendedAction);
                            }
                          }}
                        >
                          Lakukan Sekarang:{" "}
                          {guidedRecommendation.recommendedAction.shortLabel ||
                            guidedRecommendation.recommendedAction.label}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Paired High-Res Radiology PACS Workbench + Essay Composer */}
              {station.id === "radiologi" && (
                <div id="osce-workbench-anchor">
                  <RadiologyWorkbench
                    activeCase={activeCase}
                    mode={mode}
                    filmMounted={radiologyMountState.filmMounted}
                    filmInvertedMount={radiologyMountState.filmInvertedMount}
                    isSubmitted={false}
                    essayText={essayText}
                    onEssayChange={setEssayText}
                  />
                </div>
              )}

              {/* Paired FKUI Prescription Blanko */}
              {station.id === "resep" && (
                <div id="osce-workbench-anchor">
                  <PrescriptionPad
                    activeCase={activeCase}
                    mode={mode}
                    isSubmitted={false}
                    essayText={essayText}
                    onEssayChange={setEssayText}
                  />
                </div>
              )}

              {/* Optional Essay Box if any other station requires written report */}
              {needsGenericEssayBox && (
                <section
                  id="osce-workbench-anchor"
                  className="sim-panel-card"
                  aria-labelledby="generic-essay-heading"
                >
                  <h2 id="generic-essay-heading" style={{ fontSize: "var(--text-base)" }}>
                    {station.essayPromptLabel || "Kesimpulan & Pelaporan Pemeriksaan"}
                  </h2>
                  <textarea
                    className="textarea-field"
                    value={essayText}
                    onChange={(e) => setEssayText(e.target.value)}
                    placeholder={
                      station.essayPlaceholder ||
                      "Tuliskan ringkasan temuan pemeriksaan dan kesimpulan klinis..."
                    }
                    rows={5}
                  />
                </section>
              )}
            </div>

            {/* RIGHT COLUMN: 5-ZONE OSCE ACTION CONSOLE (+ TILIK GUIDE IN TERPANDU ONLY) */}
            <aside className="sim-console-col" id="osce-console-anchor">
              {mode === "terpandu" && (
                <section className="sim-panel-card" aria-labelledby="live-tilik-heading">
                  <div className="station-meta-row">
                    <h2 id="live-tilik-heading" style={{ fontSize: "var(--text-base)" }}>
                      Daftar Tilik Ringkas FKUI
                    </h2>
                    <span className="pill-badge pill-core font-mono">
                      {completedTilikCount} / {station.tilikItems.length} Selesai
                    </span>
                  </div>

                  {guidedRecommendation.nextTilik && (
                    <p className="field-hint">
                      <strong>Fokus Berikutnya:</strong> #{guidedRecommendation.nextTilik.stepNumber}{" "}
                      {guidedRecommendation.nextTilik.label}
                    </p>
                  )}

                  <ol className="tilik-guide-list">
                    {tilikStatuses.map(({ tilik, status }) => {
                      const isNext = guidedRecommendation.nextTilik?.id === tilik.id;
                      const itemState = status.isComplete
                        ? "done"
                        : isNext
                          ? "next"
                          : "pending";
                      return (
                        <li
                          key={tilik.id}
                          className="tilik-guide-item"
                          data-status={itemState}
                        >
                          <span>
                            <strong>#{tilik.stepNumber}.</strong> {tilik.label}
                          </span>
                          <span className="font-mono" style={{ flexShrink: 0 }}>
                            {status.isComplete
                              ? "Selesai"
                              : status.isPartial
                                ? `${status.completedSlots}/${status.totalSlots}`
                                : isNext
                                  ? "Berikutnya"
                                  : "-"}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}

              <section className="sim-panel-card" aria-labelledby="console-zones-heading">
                <div className="station-meta-row">
                  <h2 id="console-zones-heading" style={{ fontSize: "var(--text-base)" }}>
                    Konsol Tindakan Ruang OSCE
                  </h2>
                  <span className="pill-badge font-mono">{performed.length} tindakan</span>
                </div>
                <p className="field-hint">
                  {mode === "terpandu"
                    ? "Klik tombol tindakan di bawah atau langsung klik zona anatomi 3D pada panggung."
                    : "Mode OSCE Real: seluruh zona terbuka bebas tanpa pengingat urutan."}
                </p>

                <div className="zone-list">
                  {populatedZones.map((zone) => (
                    <div key={zone.id} className="zone-box">
                      <h3 className="zone-title">{zone.title}</h3>
                      <div className="zone-actions-grid">
                        {zone.actions.map((act) => {
                          const isDone = performedActionSet.has(act.id);
                          const isGuidedNext =
                            mode === "terpandu" &&
                            guidedRecommendation.recommendedAction?.id === act.id;

                          return (
                            <button
                              key={act.id}
                              type="button"
                              className="action-btn"
                              data-done={isDone && !act.isTrapAction}
                              data-guided-next={isGuidedNext}
                              onClick={() => handleExecuteAction(act)}
                            >
                              <span>{act.label}</span>
                              <span style={{ display: "inline-flex", gap: "0.35rem", flexShrink: 0 }}>
                                {isGuidedNext && (
                                  <span className="pill-badge pill-core">Berikutnya</span>
                                )}
                                {isDone && (
                                  <span className="pill-badge">
                                    Dilakukan
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {mode === "osce_real" && (
                <section className="sim-panel-card" aria-labelledby="osce-log-heading">
                  <h2 id="osce-log-heading" style={{ fontSize: "var(--text-sm)" }}>
                    Riwayat Tindakan Anda ({performed.length})
                  </h2>
                  {performed.length === 0 ? (
                    <p className="field-hint">
                      Belum ada tindakan dilakukan di ruang stasiun.
                    </p>
                  ) : (
                    <ol className="action-log-list">
                      {performed.map((rec) => (
                        <li key={`${rec.seq}_${rec.actionId}`} className="action-log-item">
                          <span>
                            {rec.seq}. {rec.actionLabel}
                          </span>
                          <span className="font-mono">{formatClock(rec.timestampSec)}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              )}
            </aside>
          </main>
        </>
      )}

      {/* ==================================================================
          PHASE 3: POST-STATION DEBRIEF, SILENT-BYPASS AUDIT & VIVA VOCE
          ================================================================== */}
      {phase === "debrief" && evaluation && (
        <>
          <header className="app-header">
            <div className="app-header-inner">
              <div className="brand-group">
                <Link href="/" className="btn btn-sm">
                  12 Stasiun
                </Link>
                <div className="brand-copy">
                  <span className="brand-title">
                    Evaluasi Stasiun {String(station.number).padStart(2, "0")}: {station.shortTitle}
                  </span>
                  <span className="brand-sub">{activeCase.title}</span>
                </div>
              </div>

              <div className="header-controls">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => startStationSession(mode, activeCase)}
                >
                  Ulangi Kasus Ini
                </button>
                {mode === "terpandu" && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => startStationSession("osce_real", activeCase)}
                  >
                    Uji di Mode OSCE Real
                  </button>
                )}
                {station.cases.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={handleNextCase}
                  >
                    Kasus Berikutnya
                  </button>
                )}
              </div>
            </div>
          </header>

          <main className="debrief-main">
            {/* Score Summary Hero */}
            <section className="debrief-hero" aria-labelledby="debrief-heading">
              <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                <div className="filter-pills-row">
                  <span
                    className={
                      evaluation.passed ? "pill-badge pill-ok" : "pill-badge pill-danger"
                    }
                  >
                    GLOBAL RATING: {evaluation.globalRating.toUpperCase()}
                  </span>
                  <span className="pill-badge">
                    {evaluation.mode === "osce_real"
                      ? "Mode OSCE Real (Audit Silent-Bypass)"
                      : "Mode Simulasi Terpandu"}
                  </span>
                  <span className="pill-badge pill-core">
                    {evaluatingAi
                      ? "Menyinkronkan Penguji AI..."
                      : evaluation.usedAi
                        ? `Penguji AI (${evaluation.modelUsed || aiSettings.model})`
                        : "Rubrik Deterministik Lokal FKUI"}
                  </span>
                </div>

                <h1 id="debrief-heading" style={{ fontSize: "var(--text-2xl)" }}>
                  {activeCase.title}
                </h1>
                <p className="station-summary" style={{ maxWidth: "74ch" }}>
                  {evaluation.overallFeedback}
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: "0.25rem"
                }}
              >
                <span className="field-label">SKOR DAFTAR TILIK RINGKAS</span>
                <div className="score-big">
                  {evaluation.totalScore} / {evaluation.maxScore} Poin
                </div>
                <span className="font-mono" style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}>
                  Persentase: {evaluation.percentage}% | Durasi: {formatClock(elapsedSec)}
                </span>
              </div>
            </section>

            <div className="debrief-grid">
              {/* LEFT: Concise Daftar Tilik Row-by-Row Table */}
              <section className="sim-panel-card" aria-labelledby="tilik-table-heading">
                <div className="station-meta-row">
                  <h2 id="tilik-table-heading" style={{ fontSize: "var(--text-lg)" }}>
                    Rincian Skor Daftar Tilik ({station.tilikItems.length} Poin)
                  </h2>
                  <span className="field-hint">Skala FKUI: 2 = Tepat, 1 = Kurang, 0 = Terlewat</span>
                </div>

                <div className="tilik-grade-list">
                  {evaluation.rowGrades.map((row) => (
                    <div key={row.tilikId} className="tilik-grade-row">
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                        <strong style={{ fontSize: "var(--text-sm)" }}>
                          #{row.stepNumber}. {row.label}
                        </strong>
                        <span className="field-hint">{row.note}</span>
                      </div>
                      <span className="score-chip" data-score={row.score}>
                        Skor {row.score} / 2
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* RIGHT: Silent-Bypass & Discrepancy Log + Viva Voce */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <section className="sim-panel-card" aria-labelledby="discrepancy-heading">
                  <div className="station-meta-row">
                    <h2 id="discrepancy-heading" style={{ fontSize: "var(--text-lg)" }}>
                      Catatan Ketidaksesuaian &amp; Bypass Penguji
                    </h2>
                    <span
                      className={
                        evaluation.discrepancies.length === 0
                          ? "pill-badge pill-ok"
                          : "pill-badge pill-danger"
                      }
                    >
                      {evaluation.discrepancies.length} temuan
                    </span>
                  </div>

                  {evaluation.discrepancies.length === 0 ? (
                    <div
                      style={{
                        padding: "var(--space-4)",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--score-2-subtle)",
                        border: "1px solid var(--score-2)",
                        fontSize: "var(--text-sm)"
                      }}
                    >
                      <strong>Disiplin Klinis Bersih.</strong> Tidak tercatat kelalaian cuci
                      tangan, tindakan tanpa informed consent, kesalahan posisi pasien, pelanggaran
                      sterilitas, maupun urutan pemeriksaan terbalik.
                    </div>
                  ) : (
                    <div className="discrepancy-list">
                      {evaluation.discrepancies.map((disc) => (
                        <article
                          key={disc.id}
                          className="discrepancy-card"
                          data-severity={disc.severity}
                        >
                          <div className="station-meta-row">
                            <span
                              className={
                                disc.severity === "mayor"
                                  ? "pill-badge pill-danger"
                                  : "pill-badge pill-warn"
                              }
                            >
                              {disc.severity.toUpperCase()} -{" "}
                              {DISCREPANCY_CATEGORY_LABELS[disc.category]}
                            </span>
                            <span className="font-mono field-hint">
                              t = {formatClock(disc.timestampSec)}
                            </span>
                          </div>
                          <strong style={{ fontSize: "var(--text-sm)" }}>{disc.title}</strong>
                          <p style={{ fontSize: "var(--text-xs)", color: "var(--text-secondary)" }}>
                            {disc.detail}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                {/* Viva Voce Examiner Q&A */}
                <section className="sim-panel-card" aria-labelledby="viva-heading">
                  <div className="station-meta-row">
                    <h2 id="viva-heading" style={{ fontSize: "var(--text-lg)" }}>
                      Tanya-Jawab Lisan Penguji (Viva Voce)
                    </h2>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => setShowVivaKey((s) => !s)}
                    >
                      {showVivaKey ? "Sembunyikan Kunci" : "Lihat Kunci Viva"}
                    </button>
                  </div>

                  <div className="viva-thread">
                    {vivaHistory.map((turn, i) => (
                      <div key={i} className="viva-bubble" data-role={turn.role}>
                        <div className="station-meta-row">
                          <strong style={{ fontSize: "var(--text-xs)" }}>
                            {turn.role === "examiner" ? "PENGUJI OSCE FKUI" : "JAWABAN ANDA"}
                          </strong>
                          {turn.verdict && (
                            <span
                              className={
                                turn.verdict === "Tepat"
                                  ? "pill-badge pill-ok"
                                  : turn.verdict === "Kurang Lengkap"
                                    ? "pill-badge pill-warn"
                                    : "pill-badge pill-danger"
                              }
                            >
                              {turn.verdict}
                            </span>
                          )}
                        </div>
                        <p>{turn.text}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleVivaSubmit} style={{ display: "grid", gap: "0.5rem" }}>
                    <label className="field-label" htmlFor="viva-reply-input">
                      Jawab Pertanyaan Penguji Secara Ringkas
                    </label>
                    <textarea
                      id="viva-reply-input"
                      className="textarea-field"
                      style={{ minHeight: "80px" }}
                      value={vivaInput}
                      onChange={(e) => setVivaInput(e.target.value)}
                      placeholder="Ketik jawaban lisan singkat Anda di sini..."
                    />
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={vivaLoading || !vivaInput.trim()}
                      >
                        {vivaLoading ? "Penguji Menilai..." : "Kirim Jawaban Viva"}
                      </button>
                    </div>
                  </form>

                  {showVivaKey && (
                    <div className="reference-pre">
                      <strong>Kunci Pokok Viva Penguji:</strong> {activeCase.vivaAnswerKey}
                    </div>
                  )}
                </section>
              </div>
            </div>

            {/* Post-Submit Visual & Ideal Reference Review */}
            {station.id === "radiologi" && (
              <section className="sim-panel-card" aria-labelledby="rad-review-heading">
                <h2 id="rad-review-heading" style={{ fontSize: "var(--text-lg)" }}>
                  Tinjauan Pin Patologi PACS &amp; Contoh Esai Pelaporan Ringkas
                </h2>
                <RadiologyWorkbench
                  activeCase={activeCase}
                  mode={mode}
                  filmMounted={true}
                  filmInvertedMount={false}
                  isSubmitted={true}
                  essayText={essayText}
                  onEssayChange={setEssayText}
                />
                <div className="reference-pre">
                  <strong>Contoh Esai Pelaporan Ringkas Sesuai Tilik FKUI:</strong>
                  {"\n"}
                  {evaluation.idealReferenceText}
                </div>
              </section>
            )}

            {station.id === "resep" && (
              <section className="sim-panel-card" aria-labelledby="rx-review-heading">
                <h2 id="rx-review-heading" style={{ fontSize: "var(--text-lg)" }}>
                  Tinjauan Blanko Resep &amp; Kunci Penulisan Resep FKUI
                </h2>
                <PrescriptionPad
                  activeCase={activeCase}
                  mode={mode}
                  isSubmitted={true}
                  essayText={essayText}
                  onEssayChange={setEssayText}
                />
              </section>
            )}

            {station.id !== "radiologi" && station.id !== "resep" && (
              <section className="sim-panel-card" aria-labelledby="summary-ref-heading">
                <h2 id="summary-ref-heading" style={{ fontSize: "var(--text-lg)" }}>
                  Kunci Kesimpulan &amp; Pelaporan Klinis Kasus Ini
                </h2>
                <div className="reference-pre">{evaluation.idealReferenceText}</div>
              </section>
            )}
          </main>
        </>
      )}

      {/* AI Settings Modal inside SimulatorWorkspace */}
      {settingsOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sim-ai-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSettingsOpen(false);
          }}
        >
          <form
            className="modal-panel"
            onSubmit={(e) => {
              e.preventDefault();
              saveAiSettings(aiSettings);
              setSettingsOpen(false);
            }}
          >
            <div className="modal-header">
              <h2 id="sim-ai-modal-title">Pengaturan Penguji AI</h2>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setSettingsOpen(false)}
              >
                Tutup
              </button>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sim-ai-enable">
                <input
                  id="sim-ai-enable"
                  type="checkbox"
                  checked={aiSettings.enabled}
                  onChange={(e) =>
                    setAiSettings((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                />{" "}
                Gunakan Penguji AI saat Selesai Stasiun &amp; Viva Voce
              </label>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sim-ai-model">
                Model Penguji
              </label>
              <select
                id="sim-ai-model"
                className="select-field"
                value={aiSettings.model}
                onChange={(e) =>
                  setAiSettings((prev) => ({ ...prev, model: e.target.value }))
                }
              >
                {AVAILABLE_AI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sim-ai-key">
                Kunci API Kustom (Opsional)
              </label>
              <input
                id="sim-ai-key"
                type="password"
                className="input-field"
                value={aiSettings.apiKey}
                onChange={(e) =>
                  setAiSettings((prev) => ({ ...prev, apiKey: e.target.value }))
                }
                placeholder="Kosongkan untuk memakai koneksi server bawaan"
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="submit" className="btn btn-primary">
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
