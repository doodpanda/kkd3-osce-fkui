"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ClinicalCaseScenario,
  ConciseTilikItem,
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
  gradeStationDeterministic,
  gradeStationWithAi,
  POSITION_LABELS,
  VivaTurn
} from "@/lib/osce-engine";
import { translateFreeTextLocally } from "@/lib/local-action-nlu";
import { translateActionDirectBrowser } from "@/lib/nebius-browser-fallback";
import {
  AUSCULTATION_SITES,
  AuscultationSiteId,
  getHeartSoundById,
  HeartSoundId,
  PATIENT_BODY_POSITIONS,
  PatientBodyPositionId
} from "@/data/heart-sounds";
import { HeartAudioController, startRealHeartSoundLoop } from "@/lib/heart-audio";
import { HeartSoundLab } from "@/components/HeartSoundLab";
import { getMnemonicForStation } from "@/data/pf-mnemonics";
import { OsceAnatomyStage } from "@/components/anatomy/OsceAnatomyStage";
import { RadiologyWorkbench } from "@/components/stations/RadiologyWorkbench";
import { PrescriptionPad } from "@/components/stations/PrescriptionPad";
import {
  ConsoleExecutedStep,
  ConsoleLogEntry,
  FreeTextActionConsole,
  PlaybackQueueStatus
} from "@/components/FreeTextActionConsole";

type StationPhase = "door" | "active" | "debrief";
type RadOrganFilter = "all" | "toraks" | "muskuloskeletal" | "abdomen_urologi";

export interface SimulatorWorkspaceProps {
  station: StationDefinition;
  initialMode?: SimMode;
  initialCaseId?: string;
}

const STEP_ANIMATION_DELAY_MS = 800;
const FINAL_STEP_SETTLE_MS = 420;

const RADIOLOGY_REPORT_REGEX =
  /\b(proyeksi|erect|supine|layak\s*baca|pira|ctr|kardiomegali|trakea|mediastinum|hilus|parenkim|infiltrat|konsolidasi|kavitas|efusi|pneumotoraks|sinus\s*kostofrenikus|korteks|fraktur|dislokasi|trabekula|air\s*fluid|kesan|diagnosis\s*banding)\b/i;

const PRESCRIPTION_REPORT_REGEX =
  /(\br\/|\bs\s*[1-9]\s*dd\b|\bpro\s*:|\bsip\s*:|\bno\.\s*[ivxlcdm]+\b)/i;

function sanitizeNoEmDash(text: string): string {
  return text.replace(/\u2014/g, " - ").replace(/\s{2,}/g, " ").trim();
}

function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Strips evaluative trap annotations in `osce_real` so neither the live 3D banner
 * nor the clinical log ever hints that the student picked a trap or wrong variant.
 */
function getSafeStepDisplayLabel(action: StationAction, mode: SimMode): string {
  const base = sanitizeNoEmDash(action.shortLabel || action.label);
  if (mode !== "osce_real") {
    return base;
  }
  return base
    .replace(/\s*\((?:Terbalik[^)]*|Tertukar[^)]*|Kristalisasi[^)]*|Salah[^)]*|50\s*mm\/s[^)]*)\)/gi, "")
    .replace(/\s+Tanpa\s+(?:Mengecek|Menghitung|Melakukan|Menanyakan|Membuang)[^,.;]*/gi, "")
    .trim();
}

function getSafeClinicalReadout(readout: string, mode: SimMode): string {
  const clean = sanitizeNoEmDash(readout);
  if (mode !== "osce_real") {
    return clean;
  }
  return clean.replace(/\s*\(ingat\b[^)]*\)/gi, "").trim();
}

function buildGuidedHintText(
  station: StationDefinition,
  guidedRecommendation: {
    nextTilik: ConciseTilikItem | null;
    recommendedAction: StationAction | null;
  }
): string {
  const { nextTilik, recommendedAction } = guidedRecommendation;
  if (!nextTilik) {
    return "Petunjuk: Seluruh poin daftar tilik stasiun ini telah terpenuhi. Tinjau kembali catatan Anda atau tekan Selesai Station.";
  }

  if (nextTilik.evaluatedFromEssay) {
    if (station.id === "radiologi") {
      return "Petunjuk: Tuliskan pelaporan sistematis pada Lembar Essay Pelaporan Radiologi (pembuka proyeksi & posisi, kelayakan baca & CTR, struktur anatomis, serta kesan diagnosis).";
    }
    if (station.id === "resep") {
      return "Petunjuk: Tuliskan resep dokter lengkap pada Blanko Kertas Resep di kolom kiri, kemudian lanjutkan edukasi pemakaian obat kepada pasien.";
    }
    return "Petunjuk: Sampaikan atau tuliskan kesimpulan hasil pemeriksaan klinis Anda.";
  }

  if (recommendedAction) {
    if (recommendedAction.setsHandwash) {
      if (/akhir|penutup/i.test(recommendedAction.id)) {
        return "Petunjuk: Rapikan pasien/alat dan lakukan cuci tangan penutup sesuai langkah WHO.";
      }
      return "Petunjuk: Lakukan cuci tangan terlebih dahulu sebelum menyiapkan alat atau menyentuh pasien.";
    }
    if (recommendedAction.setsHandsWarmed) {
      return "Petunjuk: Hangatkan kedua telapak tangan Anda terlebih dahulu sebelum menyentuh dinding tubuh pasien.";
    }
    if (recommendedAction.category === "komunikasi") {
      if (recommendedAction.id === "salam_perkenalan") {
        return "Petunjuk: Awali dengan menyapa pasien dan memperkenalkan diri Anda.";
      }
      if (/identitas/i.test(recommendedAction.id)) {
        return "Petunjuk: Tanyakan dan verifikasi identitas pasien (nama lengkap serta tanggal lahir atau usia).";
      }
      if (/alergi/i.test(recommendedAction.id)) {
        return "Petunjuk: Tanyakan riwayat alergi obat pasien terlebih dahulu.";
      }
      if (/skrining_bb/i.test(recommendedAction.id)) {
        return "Petunjuk: Tanyakan berat badan aktual, status kehamilan/menyusui, serta kondisi komorbid pasien.";
      }
      if (!/consent/i.test(recommendedAction.id)) {
        return `Petunjuk langkah #${nextTilik.stepNumber}: Lanjutkan dengan ${sanitizeNoEmDash(recommendedAction.shortLabel || recommendedAction.label).toLowerCase()}.`;
      }
      return "Petunjuk: Jelaskan tujuan serta prosedur pemeriksaan kepada pasien dan minta persetujuan tindakan (informed consent).";
    }
    if (recommendedAction.setsPosition) {
      return `Petunjuk: Minta pasien mengambil posisi pemeriksaan yang sesuai (${POSITION_LABELS[recommendedAction.setsPosition]}).`;
    }
    if (recommendedAction.setsExposure) {
      return "Petunjuk: Minta izin pasien untuk membuka atau memaparkan pakaian pada area pemeriksaan dengan tetap menjaga privasi.";
    }
    if (recommendedAction.setsGlove === "sterile") {
      return "Petunjuk: Kenakan sarung tangan steril secara aseptik sebelum menyentuh instrumen atau area steril.";
    }
    if (recommendedAction.setsGlove === "clean") {
      return "Petunjuk: Kenakan sarung tangan pemeriksaan (handscoen bersih) terlebih dahulu.";
    }
    if (recommendedAction.setsDrape) {
      return `Petunjuk: Lakukan ${sanitizeNoEmDash(recommendedAction.shortLabel || recommendedAction.label).toLowerCase()}.`;
    }
    return `Petunjuk langkah #${nextTilik.stepNumber}: Lanjutkan sub-langkah ${sanitizeNoEmDash(recommendedAction.shortLabel || recommendedAction.label).toLowerCase()}.`;
  }

  return `Petunjuk langkah #${nextTilik.stepNumber}: Fokus berikutnya adalah tahap ${sanitizeNoEmDash(nextTilik.label).toLowerCase()}.`;
}

function buildEffectiveEssayText(
  station: StationDefinition,
  workbenchEssay: string,
  closingSummaryNote: string,
  logEntries: ConsoleLogEntry[]
): string {
  if (station.id === "radiologi") {
    const extraRadNotes = logEntries
      .filter(
        (entry) =>
          entry.steps.length === 0 || RADIOLOGY_REPORT_REGEX.test(entry.studentText)
      )
      .map((entry) => entry.studentText.trim())
      .filter((txt) => txt.length > 0 && !workbenchEssay.includes(txt));
    return [workbenchEssay.trim(), ...extraRadNotes].filter(Boolean).join("\n\n");
  }

  if (station.id === "resep") {
    const extraRxNotes = logEntries
      .filter(
        (entry) =>
          entry.steps.length === 0 || PRESCRIPTION_REPORT_REGEX.test(entry.studentText)
      )
      .map((entry) => entry.studentText.trim())
      .filter((txt) => txt.length > 0 && !workbenchEssay.includes(txt));
    return [workbenchEssay.trim(), ...extraRxNotes].filter(Boolean).join("\n\n");
  }

  const allConsoleUtterances = logEntries
    .map((entry) => entry.studentText.trim())
    .filter(Boolean);

  return [closingSummaryNote.trim(), ...allConsoleUtterances]
    .filter(Boolean)
    .join("\n");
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
  const [closingSummaryNote, setClosingSummaryNote] = useState<string>("");
  const [interactionLog, setInteractionLog] = useState<ConsoleLogEntry[]>([]);
  const [playbackStatus, setPlaybackStatus] = useState<PlaybackQueueStatus | null>(null);

  const [guideAlert, setGuideAlert] = useState<string | null>(null);
  const [hintRevealed, setHintRevealed] = useState<boolean>(false);
  const [showMnemonicCard, setShowMnemonicCard] = useState<boolean>(false);
  const [collapse3dStage, setCollapse3dStage] = useState<boolean>(false);
  const [showHeartLabDrawer, setShowHeartLabDrawer] = useState<boolean>(false);
  const [caseHeartPlaying, setCaseHeartPlaying] = useState<boolean>(false);
  const [caseSite, setCaseSite] = useState<AuscultationSiteId>("aorta");
  const [casePosture, setCasePosture] = useState<PatientBodyPositionId>("supine");
  const [caseInspiration, setCaseInspiration] = useState<boolean>(false);
  const [caseChestpiece, setCaseChestpiece] = useState<"diaphragm" | "bell">("diaphragm");
  const caseHeartCtrlRef = useRef<HeartAudioController | null>(null);

  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const [evaluation, setEvaluation] = useState<StationEvaluationResult | null>(null);
  const [evaluatingAi, setEvaluatingAi] = useState<boolean>(false);

  const [vivaHistory, setVivaHistory] = useState<VivaTurn[]>([]);
  const [vivaInput, setVivaInput] = useState<string>("");
  const [vivaLoading, setVivaLoading] = useState<boolean>(false);
  const [showVivaKey, setShowVivaKey] = useState<boolean>(false);

  // Two-Way Viva Voce Voice Mode (Examiner Indonesian TTS + Student Voice-to-Text Mic)
  const [vivaVoiceMode, setVivaVoiceMode] = useState<boolean>(false);
  const [vivaAutoListen, setVivaAutoListen] = useState<boolean>(true);
  const [vivaSpeakingIdx, setVivaSpeakingIdx] = useState<number | null>(null);
  const [vivaListening, setVivaListening] = useState<boolean>(false);
  const [vivaInterim, setVivaInterim] = useState<string>("");
  const [vivaSpeechError, setVivaSpeechError] = useState<string>("");
  const vivaRecRef = useRef<{
    start: () => void;
    stop: () => void;
    abort: () => void;
    onresult: ((ev: unknown) => void) | null;
    onerror: ((ev: unknown) => void) | null;
    onend: (() => void) | null;
  } | null>(null);
  const vivaVoiceModeRef = useRef<boolean>(false);
  const vivaAutoListenRef = useRef<boolean>(true);
  const vivaDraftVoiceRef = useRef<string>("");

  // Synchronous refs so sequential 800ms 3D animation steps and timer expiry never hit stale closures
  const roomStateRef = useRef<OsceRoomState>(roomState);
  const performedRef = useRef<PerformedActionRecord[]>(performed);
  const discrepanciesRef = useRef<SilentDiscrepancy[]>(discrepancies);
  const interactionLogRef = useRef<ConsoleLogEntry[]>(interactionLog);
  const elapsedSecRef = useRef<number>(elapsedSec);
  const modeRef = useRef<SimMode>(mode);
  const playbackRunIdRef = useRef<number>(0);
  const pendingQueueActionsRef = useRef<
    Array<{
      action: StationAction;
      overrideReadout?: string;
      studentUtterance?: string;
    }>
  >([]);

  const warnBellPlayedRef = useRef<boolean>(false);
  const finishTriggeredRef = useRef<boolean>(false);

  useEffect(() => {
    elapsedSecRef.current = elapsedSec;
  }, [elapsedSec]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
    if (caseHeartCtrlRef.current) {
      caseHeartCtrlRef.current.stop();
      caseHeartCtrlRef.current = null;
      setCaseHeartPlaying(false);
    }
  }, [phase, activeCase.id]);

  useEffect(() => {
    return () => {
      if (caseHeartCtrlRef.current) {
        caseHeartCtrlRef.current.stop();
      }
    };
  }, []);

  // Sync 3D patient posture & latest auscultated valve with real stethoscope audio engine
  useEffect(() => {
    if (station.id !== "pf-prekordial") return;
    if (roomState.patientPosition === "miring_kiri_lld") {
      setCasePosture("lld");
    } else if (
      roomState.patientPosition === "duduk_pemeriksaan" ||
      roomState.patientPosition === "duduk_konsultasi"
    ) {
      setCasePosture("sit_lean");
    } else if (
      roomState.patientPosition === "telentang_datar" ||
      roomState.patientPosition === "telentang_30"
    ) {
      setCasePosture("supine");
    }
  }, [station.id, roomState.patientPosition]);

  useEffect(() => {
    if (station.id !== "pf-prekordial" || performed.length === 0) return;
    const lastAct = performed[performed.length - 1]?.actionId;
    if (lastAct === "auskultasi_aorta_ics2r") setCaseSite("aorta");
    else if (lastAct === "auskultasi_pulmonal_ics2l") setCaseSite("pulmonal");
    else if (lastAct === "auskultasi_trikuspid_ics4l") setCaseSite("trikuspid");
    else if (lastAct === "auskultasi_mitral_ics5") setCaseSite("mitral");
    else if (lastAct === "palpasi_karotis_banding") setCaseSite("karotis");
  }, [station.id, performed]);

  const activeCaseHeartSoundId: HeartSoundId = useMemo(() => {
    const map: Record<string, HeartSoundId> = {
      "pf-prek-01": "normal",
      "pf-prek-02": "holosystolic",
      "pf-prek-03": "mid_systolic_as",
      "pf-prek-04": "mitral_stenosis",
      "pf-prek-05": "asd",
      "pf-prek-06": "pda"
    };
    return map[activeCase.id] || "normal";
  }, [activeCase.id]);

  useEffect(() => {
    if (caseHeartCtrlRef.current) {
      caseHeartCtrlRef.current.updateOptions(getHeartSoundById(activeCaseHeartSoundId), {
        site: caseSite,
        posture: casePosture,
        inspiration: caseInspiration,
        modeFilter: caseChestpiece
      });
    }
  }, [activeCaseHeartSoundId, caseChestpiece, caseInspiration, casePosture, caseSite]);

  const hasAuscultatedHeart = useMemo(
    () =>
      station.id === "pf-prekordial" &&
      performed.some((p) => p.actionId.startsWith("auskultasi_")),
    [station.id, performed]
  );

  const toggleCaseHeartAudio = useCallback(() => {
    if (caseHeartPlaying && caseHeartCtrlRef.current) {
      caseHeartCtrlRef.current.stop();
      caseHeartCtrlRef.current = null;
      setCaseHeartPlaying(false);
      return;
    }
    if (caseHeartCtrlRef.current) {
      caseHeartCtrlRef.current.stop();
    }
    const ctrl = startRealHeartSoundLoop(getHeartSoundById(activeCaseHeartSoundId), {
      site: caseSite,
      posture: casePosture,
      inspiration: caseInspiration,
      modeFilter: caseChestpiece
    });
    caseHeartCtrlRef.current = ctrl;
    setCaseHeartPlaying(true);
  }, [
    activeCaseHeartSoundId,
    caseChestpiece,
    caseHeartPlaying,
    caseInspiration,
    casePosture,
    caseSite
  ]);

  useEffect(() => {
    const loadedTheme = loadTheme();
    setTheme(loadedTheme);
    applyDocumentTheme(loadedTheme);

    let resolvedMode: SimMode | undefined = initialMode;
    let resolvedCaseId: string | undefined = initialCaseId;
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const qMode = searchParams.get("mode");
      if (!resolvedMode && (qMode === "osce_real" || qMode === "terpandu")) {
        resolvedMode = qMode;
      }
      const qCase = searchParams.get("caseId");
      if (!resolvedCaseId && qCase && station.cases.some((c) => c.id === qCase)) {
        resolvedCaseId = qCase;
      }
    }

    if (!resolvedMode) {
      const pref = loadPreferredMode();
      setMode(pref);
      modeRef.current = pref;
    } else {
      setMode(resolvedMode);
      modeRef.current = resolvedMode;
    }

    if (resolvedCaseId) {
      setSelectedCaseId(resolvedCaseId);
    }

    setTimerPresetSec(loadPreferredTimerSec(station.durationSec || 420));
    setBellEnabled(loadBellEnabled());
    setAiSettings(loadAiSettings());

    const onHashChange = () => {
      setAiSettings(loadAiSettings());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [initialMode, initialCaseId, station.cases, station.durationSec]);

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
    modeRef.current = next;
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
      const targetMode = overrideMode ?? modeRef.current;
      const targetCase = overrideCase ?? activeCase;
      if (overrideMode) {
        setMode(overrideMode);
        modeRef.current = overrideMode;
        savePreferredMode(overrideMode);
      }

      playbackRunIdRef.current += 1;
      pendingQueueActionsRef.current = [];

      const initialRoom = createInitialRoomState(station, targetCase);
      roomStateRef.current = initialRoom;
      performedRef.current = [];
      discrepanciesRef.current = [];
      interactionLogRef.current = [];
      elapsedSecRef.current = 0;

      setRoomState(initialRoom);
      setPerformed([]);
      setDiscrepancies([]);
      setInteractionLog([]);
      setPlaybackStatus(null);
      setEssayText("");
      setClosingSummaryNote("");
      setGuideAlert(null);
      setHintRevealed(false);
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
        window.scrollTo({ top: 0, behavior: "auto" });
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: "auto" });
        });
      }
    },
    [activeCase, bellEnabled, station]
  );

  const finishStationSession = useCallback(async () => {
    if (finishTriggeredRef.current) return;
    finishTriggeredRef.current = true;

    // Cancel any visual sleep loop and synchronously commit any remaining queued actions
    playbackRunIdRef.current += 1;
    setPlaybackStatus(null);

    let finalRoom = roomStateRef.current;
    let finalPerformed = performedRef.current;
    let finalDiscrepancies = discrepanciesRef.current;

    if (pendingQueueActionsRef.current.length > 0) {
      const remaining = [...pendingQueueActionsRef.current];
      pendingQueueActionsRef.current = [];
      for (const item of remaining) {
        const out = applyActionInMode({
          station,
          activeCase,
          currentState: finalRoom,
          performed: finalPerformed,
          discrepancies: finalDiscrepancies,
          action: item.action,
          mode: modeRef.current,
          elapsedSec: elapsedSecRef.current,
          overrideReadout: item.overrideReadout,
          studentUtterance: item.studentUtterance
        });
        if (out.blockedByGuide) {
          break;
        }
        finalRoom = out.nextState;
        finalPerformed = out.nextPerformed;
        finalDiscrepancies = out.nextDiscrepancies;
      }
      roomStateRef.current = finalRoom;
      performedRef.current = finalPerformed;
      discrepanciesRef.current = finalDiscrepancies;
      setRoomState(finalRoom);
      setPerformed(finalPerformed);
      setDiscrepancies(finalDiscrepancies);
    }

    const mergedEssay = buildEffectiveEssayText(
      station,
      essayText,
      closingSummaryNote,
      interactionLogRef.current
    );

    if (
      (station.id === "radiologi" || station.id === "resep") &&
      mergedEssay !== essayText
    ) {
      setEssayText(mergedEssay);
    }

    playStationBell("end", bellEnabled);
    const detResult = gradeStationDeterministic({
      station,
      activeCase,
      performed: finalPerformed,
      discrepancies: finalDiscrepancies,
      essayText: mergedEssay,
      mode: modeRef.current,
      elapsedSec: elapsedSecRef.current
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
          performed: finalPerformed,
          discrepancies: finalDiscrepancies,
          essayText: mergedEssay,
          mode: modeRef.current,
          elapsedSec: elapsedSecRef.current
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
    closingSummaryNote,
    essayText,
    station
  ]);

  // Active Station 1-second timer tick
  useEffect(() => {
    if (phase !== "active" || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        elapsedSecRef.current = next;
        return next;
      });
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
      void finishStationSession();
    }
  }, [phase, remainingSec, bellEnabled, finishStationSession]);

  const liveEffectiveEssay = useMemo(
    () => buildEffectiveEssayText(station, essayText, closingSummaryNote, interactionLog),
    [station, essayText, closingSummaryNote, interactionLog]
  );

  const guidedRecommendation = useMemo(() => {
    if (mode !== "terpandu") {
      return {
        nextTilik: null,
        recommendedAction: null,
        highlightSceneTarget: null
      };
    }
    return getGuidedStepRecommendation(station, roomState, performed, liveEffectiveEssay);
  }, [mode, station, roomState, performed, liveEffectiveEssay]);

  const guidedHintText = useMemo(
    () => buildGuidedHintText(station, guidedRecommendation),
    [station, guidedRecommendation]
  );

  const tilikStatuses = useMemo(() => {
    return station.tilikItems.map((tilik) => ({
      tilik,
      status: getTilikCompletionStatus(station, tilik, performed, liveEffectiveEssay)
    }));
  }, [station, performed, liveEffectiveEssay]);

  const completedTilikCount = useMemo(
    () => tilikStatuses.filter((t) => t.status.isComplete).length,
    [tilikStatuses]
  );

  const partialTilikCount = useMemo(
    () => tilikStatuses.filter((t) => t.status.isPartial).length,
    [tilikStatuses]
  );

  // Free-Text -> AI/Local NLU -> Sequential 3D Animation Queue
  const handleFreeTextSubmit = useCallback(
    async (rawText: string) => {
      const cleanInput = sanitizeNoEmDash(rawText).trim();
      if (!cleanInput) return;

      const runId = playbackRunIdRef.current + 1;
      playbackRunIdRef.current = runId;
      const submitTimestamp = elapsedSecRef.current;

      setPlaybackStatus({
        phase: "translating",
        stepIndex: 0,
        totalSteps: 0,
        stepLabel: ""
      });

      let actionIds: string[] = [];
      let stepReadouts: Record<string, string> = {};
      let narrative = "";
      let unrecognizedNote = "";
      let usedAi = false;

      const currentPerformedIds = performedRef.current.map((p) => p.actionId);

      if (aiSettings.enabled) {
        try {
          const res = await fetch("/api/translate-action", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              stationId: station.id,
              caseId: activeCase.id,
              userText: cleanInput,
              currentRoomState: roomStateRef.current,
              performedActionIds: currentPerformedIds,
              apiKey: aiSettings.apiKey || undefined,
              model: aiSettings.model || undefined
            })
          });

          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          const data = await res.json();
          if (data && data.ok && Array.isArray(data.actionIds)) {
            actionIds = data.actionIds.filter(
              (id: unknown): id is string => typeof id === "string"
            );
            if (data.stepReadouts && typeof data.stepReadouts === "object") {
              stepReadouts = data.stepReadouts as Record<string, string>;
            }
            narrative = typeof data.narrative === "string" ? data.narrative : "";
            unrecognizedNote =
              typeof data.unrecognizedNote === "string"
                ? data.unrecognizedNote
                : typeof data.unrecognizedHint === "string"
                  ? data.unrecognizedHint
                  : "";
            usedAi = Boolean(data.usedAi);
          } else {
            throw new Error("Malformed translate-action response");
          }
        } catch {
          if (aiSettings.apiKey) {
            const directBrowser = await translateActionDirectBrowser({
              station,
              activeCase,
              userText: cleanInput,
              currentRoomState: roomStateRef.current,
              performedActionIds: currentPerformedIds,
              apiKey: aiSettings.apiKey,
              model: aiSettings.model || undefined
            });
            actionIds = directBrowser.actionIds;
            stepReadouts = directBrowser.stepReadouts;
            narrative = directBrowser.narrative;
            unrecognizedNote = directBrowser.unrecognizedNote;
            usedAi = directBrowser.usedAi;
          } else {
            const localFallback = translateFreeTextLocally({
              station,
              activeCase,
              userText: cleanInput,
              currentRoomState: roomStateRef.current,
              performedActionIds: currentPerformedIds
            });
            actionIds = localFallback.actionIds;
            stepReadouts = localFallback.stepReadouts;
            narrative = localFallback.narrative;
            unrecognizedNote = localFallback.unrecognizedHint || "";
            usedAi = false;
          }
        }
      } else {
        const localOnly = translateFreeTextLocally({
          station,
          activeCase,
          userText: cleanInput,
          currentRoomState: roomStateRef.current,
          performedActionIds: currentPerformedIds
        });
        actionIds = localOnly.actionIds;
        stepReadouts = localOnly.stepReadouts;
        narrative = localOnly.narrative;
        unrecognizedNote = localOnly.unrecognizedHint || "";
        usedAi = false;
      }

      if (playbackRunIdRef.current !== runId) return;

      const validActions: StationAction[] = actionIds
        .map((id) => station.availableActions.find((a) => a.id === id))
        .filter((a): a is StationAction => Boolean(a));

      const entryId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const fallbackNote =
        modeRef.current === "osce_real"
          ? "Pernyataan komunikasi / catatan klinis Anda telah dicatat dalam log stasiun."
          : unrecognizedNote ||
            "Pernyataan dicatat. Untuk menggerakkan pasien atau instrumen 3D, tuliskan tindakan klinis yang ingin dilakukan.";

      const initialEntry: ConsoleLogEntry = {
        id: entryId,
        timestampSec: submitTimestamp,
        studentText: cleanInput,
        narrative: sanitizeNoEmDash(narrative),
        usedAi,
        steps: [],
        note: validActions.length === 0 ? sanitizeNoEmDash(fallbackNote) : undefined
      };

      const baseLogs = [...interactionLogRef.current, initialEntry];
      interactionLogRef.current = baseLogs;
      setInteractionLog(baseLogs);

      if (validActions.length === 0) {
        setPlaybackStatus(null);
        return;
      }

      const appendStepToEntry = (
        step?: ConsoleExecutedStep,
        haltedGuideMessage?: string
      ) => {
        const updated = interactionLogRef.current.map((item) => {
          if (item.id !== entryId) return item;
          return {
            ...item,
            steps: step ? [...item.steps, step] : item.steps,
            haltedGuideMessage: haltedGuideMessage ?? item.haltedGuideMessage
          };
        });
        interactionLogRef.current = updated;
        setInteractionLog(updated);
      };

      for (let i = 0; i < validActions.length; i += 1) {
        if (playbackRunIdRef.current !== runId) return;

        const action = validActions[i];
        const stepLabel = getSafeStepDisplayLabel(action, modeRef.current);
        const scopedReadoutForStep = stepReadouts[action.id];
        pendingQueueActionsRef.current = validActions.slice(i).map((act) => ({
          action: act,
          overrideReadout: stepReadouts[act.id],
          studentUtterance: cleanInput
        }));

        setPlaybackStatus({
          phase: "animating",
          stepIndex: i + 1,
          totalSteps: validActions.length,
          stepLabel
        });

        const outcome = applyActionInMode({
          station,
          activeCase,
          currentState: roomStateRef.current,
          performed: performedRef.current,
          discrepancies: discrepanciesRef.current,
          action,
          mode: modeRef.current,
          elapsedSec: elapsedSecRef.current,
          overrideReadout: scopedReadoutForStep,
          studentUtterance: cleanInput
        });

        if (outcome.blockedByGuide) {
          pendingQueueActionsRef.current = [];
          const msg = sanitizeNoEmDash(
            outcome.guideMessage || "Lakukan langkah prasyarat daftar tilik terlebih dahulu."
          );
          setGuideAlert(msg);
          appendStepToEntry(undefined, msg);
          if (typeof window !== "undefined") {
            window.requestAnimationFrame(() => {
              document
                .querySelector(".guide-block-alert")
                ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            });
          }
          break;
        }

        pendingQueueActionsRef.current = validActions.slice(i + 1).map((act) => ({
          action: act,
          overrideReadout: stepReadouts[act.id],
          studentUtterance: cleanInput
        }));
        const safeReadout = getSafeClinicalReadout(outcome.readoutText, modeRef.current);
        const nextRoomWithSafeReadout: OsceRoomState = {
          ...outcome.nextState,
          lastReadout: safeReadout
        };

        roomStateRef.current = nextRoomWithSafeReadout;
        performedRef.current = outcome.nextPerformed;
        discrepanciesRef.current = outcome.nextDiscrepancies;

        setGuideAlert(null);
        setHintRevealed(false);
        setRoomState(nextRoomWithSafeReadout);
        setPerformed(outcome.nextPerformed);
        setDiscrepancies(outcome.nextDiscrepancies);

        const latestRecord = outcome.nextPerformed[outcome.nextPerformed.length - 1];
        appendStepToEntry({
          seq: latestRecord ? latestRecord.seq : outcome.nextPerformed.length,
          actionId: action.id,
          actionLabel: stepLabel,
          clinicalReadout: safeReadout,
          timestampSec: elapsedSecRef.current
        });

        const waitDuration =
          i < validActions.length - 1 ? STEP_ANIMATION_DELAY_MS : FINAL_STEP_SETTLE_MS;
        await sleepMs(waitDuration);
      }

      if (playbackRunIdRef.current === runId) {
        pendingQueueActionsRef.current = [];
        setPlaybackStatus(null);
      }
    },
    [activeCase, aiSettings.apiKey, aiSettings.enabled, aiSettings.model, station]
  );

  // Direct 3D Rigged Hand Interaction -> Execute StationAction in Simulator
  const handlePerformActionFrom3d = useCallback(
    (action: StationAction) => {
      const submitTimestamp = elapsedSecRef.current;
      const stepLabel = getSafeStepDisplayLabel(action, modeRef.current);

      const outcome = applyActionInMode({
        station,
        activeCase,
        currentState: roomStateRef.current,
        performed: performedRef.current,
        discrepancies: discrepanciesRef.current,
        action,
        mode: modeRef.current,
        elapsedSec: submitTimestamp,
        studentUtterance: `[Gerak Tangan 3D] ${stepLabel}`
      });

      const entryId = `log3d_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      if (outcome.blockedByGuide) {
        const msg = sanitizeNoEmDash(
          outcome.guideMessage || "Lakukan langkah prasyarat daftar tilik terlebih dahulu."
        );
        setGuideAlert(msg);
        const blockedEntry: ConsoleLogEntry = {
          id: entryId,
          timestampSec: submitTimestamp,
          studentText: `[Gerak Tangan 3D] ${stepLabel}`,
          narrative: "Interaksi langsung tangan pemeriksa pada model 3D.",
          usedAi: false,
          steps: [],
          haltedGuideMessage: msg
        };
        const nextLogs = [...interactionLogRef.current, blockedEntry];
        interactionLogRef.current = nextLogs;
        setInteractionLog(nextLogs);
        return;
      }

      const safeReadout = getSafeClinicalReadout(outcome.readoutText, modeRef.current);
      const nextRoom: OsceRoomState = {
        ...outcome.nextState,
        lastReadout: safeReadout
      };

      roomStateRef.current = nextRoom;
      performedRef.current = outcome.nextPerformed;
      discrepanciesRef.current = outcome.nextDiscrepancies;

      setGuideAlert(null);
      setHintRevealed(false);
      setRoomState(nextRoom);
      setPerformed(outcome.nextPerformed);
      setDiscrepancies(outcome.nextDiscrepancies);

      const latestRecord = outcome.nextPerformed[outcome.nextPerformed.length - 1];
      const entry: ConsoleLogEntry = {
        id: entryId,
        timestampSec: submitTimestamp,
        studentText: `[Gerak Tangan 3D] ${stepLabel}`,
        narrative: `Tangan pemeriksa 3D melakukan: ${stepLabel}.`,
        usedAi: false,
        steps: [
          {
            seq: latestRecord ? latestRecord.seq : outcome.nextPerformed.length,
            actionId: action.id,
            actionLabel: stepLabel,
            clinicalReadout: safeReadout,
            timestampSec: elapsedSecRef.current
          }
        ]
      };
      const nextLogs = [...interactionLogRef.current, entry];
      interactionLogRef.current = nextLogs;
      setInteractionLog(nextLogs);
    },
    [activeCase, station]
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

  const stopVivaSpeechAndMic = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech synthesis cancel errors
      }
    }
    setVivaSpeakingIdx(null);
    if (vivaRecRef.current) {
      try {
        vivaRecRef.current.onresult = null;
        vivaRecRef.current.onerror = null;
        vivaRecRef.current.onend = null;
        vivaRecRef.current.abort();
      } catch {
        // Ignore speech recognition abort errors
      }
      vivaRecRef.current = null;
    }
    setVivaListening(false);
    setVivaInterim("");
  }, []);

  useEffect(() => {
    vivaVoiceModeRef.current = vivaVoiceMode;
  }, [vivaVoiceMode]);

  useEffect(() => {
    vivaAutoListenRef.current = vivaAutoListen;
  }, [vivaAutoListen]);

  useEffect(() => {
    if (phase !== "debrief") {
      stopVivaSpeechAndMic();
    }
  }, [phase, stopVivaSpeechAndMic]);

  useEffect(() => {
    return () => {
      stopVivaSpeechAndMic();
    };
  }, [stopVivaSpeechAndMic]);

  const submitVivaAnswerText = useCallback(
    async (rawAnswer: string, speakReplyAloud: boolean) => {
      const replyText = sanitizeNoEmDash(rawAnswer).trim();
      if (!replyText || vivaLoading) return;

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cancel error
        }
      }
      setVivaSpeakingIdx(null);

      const nextHistory: VivaTurn[] = [
        ...vivaHistory,
        { role: "student", text: replyText }
      ];
      setVivaHistory(nextHistory);
      setVivaInput("");
      vivaDraftVoiceRef.current = "";
      setVivaInterim("");
      setVivaLoading(true);

      try {
        const resp = await askVivaExaminer({
          station,
          activeCase,
          essayText: liveEffectiveEssay,
          vivaHistory: nextHistory,
          studentReply: replyText,
          aiSettings
        });

        const examinerFullText = resp.nextQuestion
          ? `${resp.reply} Pertanyaan lanjutan: ${resp.nextQuestion}`
          : resp.reply;

        const appended: VivaTurn[] = [
          ...nextHistory,
          {
            role: "examiner",
            text: examinerFullText,
            verdict: resp.verdict
          }
        ];
        setVivaHistory(appended);

        if (speakReplyAloud || vivaVoiceModeRef.current) {
          // Speak the new examiner turn aloud
          window.setTimeout(() => {
            speakExaminerTurn(examinerFullText, appended.length - 1, Boolean(resp.nextQuestion));
          }, 80);
        }
      } finally {
        setVivaLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeCase, aiSettings, liveEffectiveEssay, station, vivaHistory, vivaLoading]
  );

  const startVivaVoiceListening = useCallback(
    (autoSubmitOnStop: boolean) => {
      if (typeof window === "undefined") return;
      const win = window as unknown as {
        SpeechRecognition?: new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          start: () => void;
          stop: () => void;
          abort: () => void;
          onresult: ((ev: unknown) => void) | null;
          onerror: ((ev: unknown) => void) | null;
          onend: (() => void) | null;
        };
        webkitSpeechRecognition?: new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          start: () => void;
          stop: () => void;
          abort: () => void;
          onresult: ((ev: unknown) => void) | null;
          onerror: ((ev: unknown) => void) | null;
          onend: (() => void) | null;
        };
      };
      const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!Ctor) {
        setVivaSpeechError("Browser ini belum mendukung mikrofon Web Speech API (gunakan Chrome/Edge).");
        return;
      }

      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      setVivaSpeakingIdx(null);

      if (vivaRecRef.current) {
        try {
          vivaRecRef.current.abort();
        } catch {
          // Ignore
        }
        vivaRecRef.current = null;
      }

      setVivaSpeechError("");
      const rec = new Ctor();
      rec.lang = "id-ID";
      // In hands-free auto-submit voice dialog, non-continuous automatically finalizes when student finishes speaking!
      rec.continuous = !autoSubmitOnStop;
      rec.interimResults = true;

      let capturedFinal = vivaInput.trim();
      vivaDraftVoiceRef.current = capturedFinal;

      rec.onresult = (rawEv: unknown) => {
        const ev = rawEv as {
          resultIndex: number;
          results: ArrayLike<{ isFinal: boolean; 0?: { transcript?: string } }>;
        };
        let interimChunk = "";
        for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
          const item = ev.results[i];
          const piece = (item?.[0]?.transcript || "").trim();
          if (!piece) continue;
          if (item.isFinal) {
            capturedFinal = capturedFinal ? `${capturedFinal} ${piece}` : piece;
            vivaDraftVoiceRef.current = capturedFinal;
            setVivaInput(capturedFinal);
          } else {
            interimChunk = interimChunk ? `${interimChunk} ${piece}` : piece;
          }
        }
        setVivaInterim(interimChunk);
      };

      rec.onerror = (rawErr: unknown) => {
        const errCode = (rawErr as { error?: string })?.error || "";
        if (errCode && errCode !== "no-speech" && errCode !== "aborted") {
          setVivaSpeechError(`Mikrofon Viva: ${errCode}`);
        }
        setVivaListening(false);
        setVivaInterim("");
      };

      rec.onend = () => {
        vivaRecRef.current = null;
        setVivaListening(false);
        setVivaInterim("");
        const finalSpoken = vivaDraftVoiceRef.current.trim();
        if (autoSubmitOnStop && finalSpoken && vivaVoiceModeRef.current) {
          void submitVivaAnswerText(finalSpoken, true);
        }
      };

      try {
        vivaRecRef.current = rec;
        setVivaListening(true);
        rec.start();
      } catch {
        setVivaListening(false);
        setVivaSpeechError("Gagal menyalakan mikrofon Viva.");
      }
    },
    [submitVivaAnswerText, vivaInput]
  );

  const speakExaminerTurn = useCallback(
    (textToSpeak: string, turnIdx: number, canFollowUpListen = true) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setVivaSpeechError("Browser ini belum mendukung suara sintesis penguji (TTS).");
        return;
      }

      if (vivaSpeakingIdx === turnIdx) {
        window.speechSynthesis.cancel();
        setVivaSpeakingIdx(null);
        return;
      }

      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }

      const cleanSpeech = sanitizeNoEmDash(textToSpeak);
      const utter = new SpeechSynthesisUtterance(cleanSpeech);
      utter.lang = "id-ID";
      utter.rate = 1.03;
      utter.pitch = 0.98;

      const voices = window.speechSynthesis.getVoices();
      const idVoice =
        voices.find((v) => /^id[-_]/i.test(v.lang) && /natural|google|gadis|ardi/i.test(v.name)) ||
        voices.find((v) => /^id[-_]/i.test(v.lang));
      if (idVoice) {
        utter.voice = idVoice;
      }

      utter.onstart = () => {
        setVivaSpeakingIdx(turnIdx);
      };
      utter.onend = () => {
        setVivaSpeakingIdx(null);
        if (canFollowUpListen && vivaVoiceModeRef.current && vivaAutoListenRef.current) {
          window.setTimeout(() => {
            if (vivaVoiceModeRef.current) {
              startVivaVoiceListening(true);
            }
          }, 260);
        }
      };
      utter.onerror = () => {
        setVivaSpeakingIdx(null);
      };

      setVivaSpeakingIdx(turnIdx);
      window.speechSynthesis.speak(utter);
    },
    [startVivaVoiceListening, vivaSpeakingIdx]
  );

  const toggleVivaVoiceMode = useCallback(() => {
    if (vivaVoiceMode) {
      setVivaVoiceMode(false);
      vivaVoiceModeRef.current = false;
      stopVivaSpeechAndMic();
      return;
    }
    setVivaVoiceMode(true);
    vivaVoiceModeRef.current = true;
    setVivaSpeechError("");

    // Immediately speak the latest examiner question aloud when Voice Mode turns ON
    let lastExaminerIdx = -1;
    for (let i = vivaHistory.length - 1; i >= 0; i -= 1) {
      if (vivaHistory[i].role === "examiner") {
        lastExaminerIdx = i;
        break;
      }
    }
    if (lastExaminerIdx >= 0) {
      speakExaminerTurn(vivaHistory[lastExaminerIdx].text, lastExaminerIdx, true);
    }
  }, [speakExaminerTurn, stopVivaSpeechAndMic, vivaHistory, vivaVoiceMode]);

  const handleVivaMicButton = () => {
    if (vivaListening) {
      const draft = vivaDraftVoiceRef.current.trim() || vivaInput.trim();
      if (vivaRecRef.current) {
        try {
          vivaRecRef.current.stop();
        } catch {
          // Ignore
        }
      }
      setVivaListening(false);
      if (vivaVoiceMode && draft) {
        void submitVivaAnswerText(draft, true);
      }
      return;
    }
    startVivaVoiceListening(vivaVoiceMode && vivaAutoListen);
  };

  const handleVivaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (vivaListening && vivaRecRef.current) {
      try {
        vivaRecRef.current.abort();
      } catch {
        // Ignore
      }
      vivaRecRef.current = null;
      setVivaListening(false);
    }
    await submitVivaAnswerText(vivaInput, vivaVoiceMode);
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

  const stageGuidedHighlight =
    mode === "terpandu" && (hintRevealed || Boolean(guideAlert))
      ? guidedRecommendation.highlightSceneTarget
      : null;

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
                {station.id === "pf-prekordial" && (
                  <Link href="/bunyi-jantung" className="btn btn-sm btn-primary">
                    Rangkuman &amp; Tes 12 Bunyi Jantung
                  </Link>
                )}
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
                    <strong>Anamnesis Ringkas:</strong> {activeCase.historyBrief}
                  </p>
                  {mode === "terpandu" && activeCase.prescription && (
                    <p style={{ color: "var(--text-secondary)" }}>
                      <strong>Data Farmakoterapi (Mode Terpandu):</strong>{" "}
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
                      <span className="pill-badge pill-core">Coach &amp; Urutan</span>
                    </div>
                    <span className="field-hint">
                      Ketik bebas kalimat komunikasi dan manuver Anda untuk diterjemahkan AI ke
                      pasien 3D tanpa daftar contekan tombol. Dilengkapi penghitung progres poin,
                      petunjuk arah satu langkah saat buntu, dan koreksi prasyarat otomatis.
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
                      Murni tanpa daftar tilik, tanpa bocoran langkah, dan tanpa peringatan selama
                      stasiun berlangsung. AI menerjemahkan perintah teks atau dikte suara Anda
                      langsung ke aksi pasien 3D apa adanya, lalu mencatat audit di rapor akhir.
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
          PHASE 2: ACTIVE OSCE STATION ROOM (FREE-TEXT -> AI -> 3D)
          ================================================================== */}
      {phase === "active" && (
        <>
          <header className="sim-sticky-bar">
            <div className="sim-sticky-inner">
              <div className="brand-group">
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => {
                    playbackRunIdRef.current += 1;
                    pendingQueueActionsRef.current = [];
                    setPlaybackStatus(null);
                    setPhase("door");
                  }}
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
                  onClick={() => {
                    void finishStationSession();
                  }}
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
            {(station.id === "radiologi" || station.id === "resep") && (
              <a href="#osce-workbench-anchor" className="btn btn-sm">
                {station.id === "radiologi" ? "Iluminator & Esai" : "Blanko Resep"}
              </a>
            )}
            <a href="#osce-console-anchor" className="btn btn-sm">
              Konsol Free-Text ({performed.length})
            </a>
          </nav>

          <main className="sim-workbench">
            {/* LEFT / MAIN 3D CLINICAL STAGE COLUMN */}
            <div className="sim-stage-col" id="osce-stage-anchor">
              <section className="sim-stage-card" aria-label="Panggung Ruang Periksa 3D">
                {(station.id === "radiologi" || station.id === "resep" || playbackStatus) && (
                  <div className="station-meta-row">
                    {playbackStatus ? (
                      <span className="pill-badge pill-core font-mono">
                        {playbackStatus.phase === "translating"
                          ? "AI Menerjemahkan Teks..."
                          : `Animasi 3D (${playbackStatus.stepIndex}/${playbackStatus.totalSteps}): ${playbackStatus.stepLabel}`}
                      </span>
                    ) : (
                      <span className="field-hint">
                        Panggung 3D bergerak otomatis mengikuti kalimat tindakan Anda.
                      </span>
                    )}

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
                )}

                {!collapse3dStage && (
                  <OsceAnatomyStage
                    station={station}
                    activeCase={activeCase}
                    roomState={roomState}
                    mode={mode}
                    guidedHighlightTarget={stageGuidedHighlight}
                    onPerformActionFrom3d={handlePerformActionFrom3d}
                  />
                )}

                <div className="live-readout-banner" aria-live="polite">
                  <span className="live-readout-label">
                    Respons Pasien &amp; Temuan Pemeriksaan Terkini
                  </span>
                  <p className="live-readout-text">{roomState.lastReadout}</p>
                </div>

                {station.id === "pf-prekordial" && (
                  <div
                    className="surface-card"
                    style={{
                      marginTop: 10,
                      padding: "10px 12px",
                      display: "grid",
                      gap: 8
                    }}
                  >
                    <div className="spread" style={{ flexWrap: "wrap", gap: 8 }}>
                      <div>
                        <span className="section-label">
                          {hasAuscultatedHeart
                            ? "STETOSKOP REKAMAN ASLI PASIEN (MULTI-POSISI)"
                            : "MODUL AUSKULTASI JANTUNG"}
                        </span>
                        <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                          {hasAuscultatedHeart
                            ? mode === "osce_real"
                              ? "Rekaman stetoskop pasien mengikuti titik katup & posisi tubuh pasien saat ini."
                              : `Rekaman stetoskop kasus (${getHeartSoundById(activeCaseHeartSoundId).shortName}) mengikuti titik katup & posisi tubuh.`
                            : "Ketik tindakan auskultasi katup pada konsol Free-Text untuk menyalakan rekaman stetoskop pasien ini."}
                        </div>
                      </div>

                      <div className="row" style={{ flexWrap: "wrap", gap: 6 }}>
                        {hasAuscultatedHeart && (
                          <>
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                caseHeartPlaying ? "btn-danger" : "btn-primary"
                              }`}
                              onClick={toggleCaseHeartAudio}
                            >
                              {caseHeartPlaying
                                ? "Stop Stetoskop"
                                : "Dengarkan Rekaman Pasien"}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setCaseInspiration((v) => !v)}
                            >
                              Napas: {caseInspiration ? "Inspirasi" : "Ekspirasi"}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() =>
                                setCaseChestpiece((m) =>
                                  m === "diaphragm" ? "bell" : "diaphragm"
                                )
                              }
                            >
                              Sisi: {caseChestpiece === "diaphragm" ? "Diafragma" : "Bell"}
                            </button>
                          </>
                        )}
                        {mode === "terpandu" && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => setShowHeartLabDrawer((v) => !v)}
                          >
                            {showHeartLabDrawer
                              ? "Tutup Lab Multi-Posisi"
                              : "Simulator & Tes Multi-Posisi"}
                          </button>
                        )}
                      </div>
                    </div>

                    {hasAuscultatedHeart && (
                      <div style={{ display: "grid", gap: 6, paddingTop: 4 }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                          {AUSCULTATION_SITES.map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              className="btn btn-sm"
                              style={{
                                fontSize: "0.72rem",
                                padding: "3px 7px",
                                borderColor:
                                  caseSite === s.id ? "var(--accent)" : "var(--border-subtle)",
                                background:
                                  caseSite === s.id ? "var(--accent-soft)" : "transparent"
                              }}
                              onClick={() => setCaseSite(s.id)}
                            >
                              {s.shortLabel}
                            </button>
                          ))}
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                          {PATIENT_BODY_POSITIONS.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              className="btn btn-sm"
                              style={{
                                fontSize: "0.72rem",
                                padding: "3px 7px",
                                borderColor:
                                  casePosture === p.id ? "var(--accent)" : "var(--border-subtle)",
                                background:
                                  casePosture === p.id ? "var(--accent-soft)" : "transparent"
                              }}
                              onClick={() => setCasePosture(p.id)}
                            >
                              Posisi: {p.shortLabel}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {mode === "terpandu" && showHeartLabDrawer && (
                      <HeartSoundLab
                        embedded
                        onCloseEmbedded={() => setShowHeartLabDrawer(false)}
                      />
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

              {/* Paired FKUI Blanko Kertas Resep */}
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
            </div>

            {/* RIGHT COLUMN: ZERO-CHEAT-SHEET FREE-TEXT -> AI -> 3D ACTION CONSOLE */}
            <aside className="sim-console-col" id="osce-console-anchor">
              {mode === "terpandu" && getMnemonicForStation(station.id) && (
                <section
                  className="surface-card"
                  style={{ padding: "10px 12px", marginBottom: 10, display: "grid", gap: 8 }}
                >
                  <div className="spread" style={{ flexWrap: "wrap", gap: 6 }}>
                    <div>
                      <span className="section-label">JEMBATAN KELEDAI ANTI-LUPA</span>
                      <div className="mono" style={{ fontSize: "0.78rem", color: "var(--accent-primary)", fontWeight: 700 }}>
                        {getMnemonicForStation(station.id)!.headlineFormula}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setShowMnemonicCard((v) => !v)}
                    >
                      {showMnemonicCard ? "Tutup Rincian" : "Lihat Jembatan Keledai"}
                    </button>
                  </div>
                  {showMnemonicCard && (
                    <div style={{ display: "grid", gap: 5 }}>
                      <div style={{ fontSize: "0.81rem", fontWeight: 600 }}>
                        {getMnemonicForStation(station.id)!.memoryHook}
                      </div>
                      {getMnemonicForStation(station.id)!.chunks.map((ch) => (
                        <div
                          key={ch.code}
                          style={{
                            fontSize: "0.78rem",
                            padding: "5px 8px",
                            borderRadius: "var(--radius-xs)",
                            background: "var(--bg-app)",
                            border: "1px solid var(--border-subtle)"
                          }}
                        >
                          <strong className="mono" style={{ color: "var(--accent-primary)" }}>
                            [{ch.code}]
                          </strong>{" "}
                          {ch.meaning}
                          {ch.oftenForgottenTip && (
                            <div style={{ color: "var(--score-1-text)", marginTop: 2 }}>
                              <strong>Sering Terlupa:</strong> {ch.oftenForgottenTip}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              <FreeTextActionConsole
                station={station}
                activeCase={activeCase}
                mode={mode}
                roomState={roomState}
                performedCount={performed.length}
                completedTilikCount={completedTilikCount}
                partialTilikCount={partialTilikCount}
                totalTilikCount={station.tilikItems.length}
                guidedHintText={guidedHintText}
                hintRevealed={hintRevealed}
                onToggleHint={() => setHintRevealed((prev) => !prev)}
                guideAlert={guideAlert}
                onDismissGuideAlert={() => setGuideAlert(null)}
                interactionLog={interactionLog}
                playbackStatus={playbackStatus}
                onSubmitFreeText={handleFreeTextSubmit}
                closingSummaryNote={closingSummaryNote}
                onClosingSummaryChange={setClosingSummaryNote}
              />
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
                <span
                  className="font-mono"
                  style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}
                >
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

                {/* Viva Voce Examiner Q&A + Two-Way Voice Mode */}
                <section className="sim-panel-card" aria-labelledby="viva-heading">
                  <div className="station-meta-row" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
                    <h2 id="viva-heading" style={{ fontSize: "var(--text-lg)" }}>
                      Tanya-Jawab Lisan Penguji (Viva Voce)
                    </h2>
                    <div className="row" style={{ flexWrap: "wrap", gap: "0.4rem" }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${vivaVoiceMode ? "btn-danger" : "btn-primary"}`}
                        onClick={toggleVivaVoiceMode}
                      >
                        {vivaVoiceMode ? "Voice Mode Penguji: AKTIF" : "Aktifkan Voice Mode"}
                      </button>
                      {vivaVoiceMode && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setVivaAutoListen((v) => !v)}
                        >
                          Dialog Otomatis: {vivaAutoListen ? "ON" : "Manual"}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => setShowVivaKey((s) => !s)}
                      >
                        {showVivaKey ? "Sembunyikan Kunci" : "Lihat Kunci Viva"}
                      </button>
                    </div>
                  </div>

                  {vivaVoiceMode && (
                    <div
                      className="surface-card"
                      style={{
                        padding: "8px 12px",
                        fontSize: "var(--text-xs)",
                        borderColor: vivaListening
                          ? "var(--score-0)"
                          : vivaSpeakingIdx !== null
                            ? "var(--accent-primary)"
                            : "var(--border-subtle)"
                      }}
                    >
                      <strong>
                        {vivaSpeakingIdx !== null
                          ? "Penguji sedang berbicara membacakan pertanyaan/umpan balik..."
                          : vivaListening
                            ? "Mikrofon aktif mendengarkan jawaban lisan Anda (berhenti bicara otomatis mengirim, atau tekan Stop & Kirim)..."
                            : vivaLoading
                              ? "Penguji sedang mengevaluasi jawaban lisan Anda..."
                              : "Voice Mode siap. Tekan Jawab via Suara atau klik Putar Suara pada pertanyaan penguji."}
                      </strong>
                      {vivaInterim && (
                        <div style={{ marginTop: 4, color: "var(--accent-primary)" }}>
                          Terdengar: &quot;{vivaInterim}&quot;
                        </div>
                      )}
                    </div>
                  )}

                  {vivaSpeechError && (
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--score-0-text)" }}>
                      {vivaSpeechError}
                    </div>
                  )}

                  <div className="viva-thread">
                    {vivaHistory.map((turn, i) => (
                      <div key={i} className="viva-bubble" data-role={turn.role}>
                        <div className="station-meta-row">
                          <strong style={{ fontSize: "var(--text-xs)" }}>
                            {turn.role === "examiner" ? "PENGUJI OSCE FKUI" : "JAWABAN ANDA"}
                          </strong>
                          <div className="row" style={{ gap: 6 }}>
                            {turn.role === "examiner" && (
                              <button
                                type="button"
                                className="btn btn-sm btn-ghost"
                                style={{ padding: "2px 8px", fontSize: "0.72rem" }}
                                onClick={() => speakExaminerTurn(turn.text, i, false)}
                              >
                                {vivaSpeakingIdx === i ? "Stop Suara" : "Putar Suara"}
                              </button>
                            )}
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
                        </div>
                        <p>{turn.text}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleVivaSubmit} style={{ display: "grid", gap: "0.5rem" }}>
                    <label className="field-label" htmlFor="viva-reply-input">
                      Jawab Pertanyaan Penguji (Ketik atau Bicara dengan Mikrofon)
                    </label>
                    <textarea
                      id="viva-reply-input"
                      className="textarea-field"
                      style={{ minHeight: "80px" }}
                      value={vivaInput}
                      onChange={(e) => {
                        setVivaInput(e.target.value);
                        vivaDraftVoiceRef.current = e.target.value;
                      }}
                      placeholder="Ketik jawaban lisan singkat Anda atau tekan tombol Jawab via Suara..."
                    />
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "0.5rem"
                      }}
                    >
                      <button
                        type="button"
                        className={`btn ${vivaListening ? "btn-danger" : ""}`}
                        disabled={vivaLoading}
                        onClick={handleVivaMicButton}
                      >
                        {vivaListening
                          ? vivaVoiceMode
                            ? "Stop & Kirim Suara"
                            : "Stop Dikte Suara"
                          : "Jawab via Suara (Mic)"}
                      </button>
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
                Gunakan AI untuk Terjemahan Free-Text ke 3D, Penilaian &amp; Viva Voce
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
