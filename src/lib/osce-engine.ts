import {
  ClinicalCaseScenario,
  ConciseTilikItem,
  GloveState,
  OsceRoomState,
  PatientPosition,
  PerformedActionRecord,
  SilentDiscrepancy,
  SimMode,
  StationAction,
  StationDefinition,
  StationEvaluationResult,
  TilikRowGrade
} from "@/types/osce";
import { AiExaminerSettings } from "@/lib/storage";
import { callExaminerDirectBrowser } from "@/lib/nebius-browser-fallback";

export const POSITION_LABELS: Record<PatientPosition, string> = {
  duduk_konsultasi: "Duduk Konsultasi",
  telentang_datar: "Telentang Datar (Supine)",
  telentang_30: "Telentang Kepala 30 Derajat",
  telentang_lutut_fleksi: "Telentang dengan Kedua Lutut Fleksi",
  duduk_pemeriksaan: "Duduk Tegak Pemeriksaan",
  semi_fowler: "Semi-Fowler (45 Derajat)",
  miring_kiri_lld: "Miring Kiri (Left Lateral Decubitus)",
  dorsal_recumbent: "Dorsal Recumbent / Litotomi",
  sniffing_airway: "Sniffing Position / Ekstensi Jalan Napas"
};

export const GLOVE_LABELS: Record<GloveState, string> = {
  bare: "Tanpa Sarung Tangan",
  clean: "Handscoen Bersih (Non-Steril)",
  sterile: "Handscoen Steril Bedah"
};

export const DISCREPANCY_CATEGORY_LABELS: Record<SilentDiscrepancy["category"], string> = {
  lupa_cuci_tangan: "Lupa Cuci Tangan",
  tanpa_izin_pasien: "Tanpa Izin / Consent Pasien",
  salah_posisi_pasien: "Salah Posisi Pasien",
  pelanggaran_sterilitas: "Pelanggaran Sterilitas / APD",
  urutan_terbalik: "Urutan Pemeriksaan Terbalik",
  jebakan_alat_prosedur: "Kesalahan Alat / Prosedur",
  langkah_terlewat: "Langkah Tilik Terlewat"
};

const INDONESIAN_STOPWORDS = new Set([
  "yang",
  "dengan",
  "pada",
  "dari",
  "untuk",
  "atau",
  "serta",
  "dalam",
  "tidak",
  "tampak",
  "terlihat",
  "adanya",
  "oleh",
  "sebagai",
  "adalah",
  "pasien",
  "foto",
  "hasil",
  "dalam",
  "batas",
  "kanan",
  "kiri",
  "atas",
  "bawah"
]);

function stripEmDash(text: string): string {
  return text.replace(/\u2014/g, " - ").replace(/\s{2,}/g, " ").trim();
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s/%+-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function createInitialRoomState(
  station: StationDefinition,
  activeCase?: ClinicalCaseScenario
): OsceRoomState {
  const initialPosition: PatientPosition =
    station.id === "intubasi" ? "telentang_datar" : "duduk_konsultasi";

  const initialTarget =
    station.id === "radiologi"
      ? "chair_dialog"
      : station.id === "resep"
        ? "rx_desk"
        : station.id === "intubasi"
          ? "instrument_tray"
          : "chair_dialog";

  const patientIntro = activeCase
    ? `${activeCase.patientName} (${activeCase.age} th, ${activeCase.sex}) berada di ruang stasiun OSCE.`
    : "Pasien siap di ruang stasiun OSCE.";

  return {
    patientPosition: initialPosition,
    clothingExposed: false,
    drapePlaced: false,
    handWashed: false,
    handsWarmed: false,
    consentGiven: false,
    identityVerified: false,
    gloveState: "bare",
    activeTool: "none",
    activeSceneTarget: initialTarget,
    visualFlags: [],
    lastReadout: patientIntro
  };
}

function isActionSettingIdentity(action: StationAction): boolean {
  if (action.category !== "komunikasi") return false;
  return /salam|identitas|identifikasi|perkenalan|anamnesis|indikasi/i.test(
    `${action.id} ${action.label}`
  );
}

function isActionSettingConsent(station: StationDefinition, action: StationAction): boolean {
  if (/consent|persetujuan|izin_tindakan|izin_pemeriksaan|informed/i.test(action.id)) {
    return true;
  }
  if (
    action.category === "komunikasi" &&
    /consent|persetujuan|izin|tujuan|jelaskan prosedur/i.test(action.label)
  ) {
    return true;
  }
  const matchingTiliks = station.tilikItems.filter((t) =>
    t.satisfiedByActions?.includes(action.id)
  );
  if (
    matchingTiliks.some((t) =>
      /consent|persetujuan|penjelasan prosedur/i.test(`${t.id} ${t.label} ${t.criteria}`)
    )
  ) {
    return true;
  }
  // If the station has only 1 communication action, greeting + consent are unified in it
  const commActions = station.availableActions.filter(
    (a) => a.category === "komunikasi" && !a.isTrapAction
  );
  if (commActions.length === 1 && commActions[0].id === action.id) {
    return true;
  }
  return false;
}

function stationHasExplicitConsentStep(station: StationDefinition): boolean {
  if (station.id === "intubasi") {
    return station.availableActions.some((a) =>
      /consent|persetujuan|informed/i.test(`${a.id} ${a.label}`)
    );
  }
  return station.availableActions.some((a) => isActionSettingConsent(station, a));
}

function stationHasExposureAction(station: StationDefinition): boolean {
  return station.availableActions.some((a) => Boolean(a.setsExposure));
}

function findInitialHandwashAction(station: StationDefinition): StationAction | undefined {
  return (
    station.availableActions.find(
      (a) => a.setsHandwash && !/akhir|penutup|selesai|after/i.test(a.id)
    ) || station.availableActions.find((a) => Boolean(a.setsHandwash))
  );
}

function findInitialHandwashStepNumber(station: StationDefinition): number | null {
  const hwAction = findInitialHandwashAction(station);
  if (!hwAction) return null;
  const tilik = station.tilikItems.find((t) => t.satisfiedByActions?.includes(hwAction.id));
  return tilik ? tilik.stepNumber : 1;
}

/**
 * Breaks a tilik row's `satisfiedByActions` into logical completion slots:
 * - Multiple position actions in the same row are OR-alternatives (1 slot).
 * - Multiple glove actions in the same row are OR-alternatives (1 slot).
 * - Other distinct actions in `satisfiedByActions` are required sub-steps (AND-slots).
 */
export function getTilikActionSlots(
  station: StationDefinition,
  tilik: ConciseTilikItem
): string[][] {
  const actionIds = (tilik.satisfiedByActions || []).filter((id) => {
    const act = station.availableActions.find((a) => a.id === id);
    return act ? !act.isTrapAction : true;
  });
  if (actionIds.length === 0) return [];

  const positionGroup: string[] = [];
  const gloveGroup: string[] = [];
  const individualSlots: string[][] = [];

  for (const id of actionIds) {
    const act = station.availableActions.find((a) => a.id === id);
    if (act?.setsPosition) {
      positionGroup.push(id);
    } else if (act?.setsGlove) {
      gloveGroup.push(id);
    } else {
      individualSlots.push([id]);
    }
  }

  const slots: string[][] = [];
  if (positionGroup.length > 0) slots.push(positionGroup);
  if (gloveGroup.length > 0) slots.push(gloveGroup);
  slots.push(...individualSlots);
  return slots;
}

export function getTilikCompletionStatus(
  station: StationDefinition,
  tilik: ConciseTilikItem,
  performed: PerformedActionRecord[],
  essayText: string
): {
  completedSlots: number;
  totalSlots: number;
  isComplete: boolean;
  isPartial: boolean;
  nextActionId: string | null;
} {
  if (tilik.evaluatedFromEssay) {
    const trimmed = essayText.trim();
    const isComplete = trimmed.length >= 25;
    const isPartial = trimmed.length > 0 && trimmed.length < 25;
    return {
      completedSlots: isComplete ? 1 : 0,
      totalSlots: 1,
      isComplete,
      isPartial,
      nextActionId: null
    };
  }

  const slots = getTilikActionSlots(station, tilik);
  if (slots.length === 0) {
    return {
      completedSlots: 0,
      totalSlots: 0,
      isComplete: false,
      isPartial: false,
      nextActionId: null
    };
  }

  const performedSet = new Set(performed.map((p) => p.actionId));
  let completedSlots = 0;
  let nextActionId: string | null = null;

  for (const slot of slots) {
    const done = slot.some((id) => performedSet.has(id));
    if (done) {
      completedSlots += 1;
    } else if (!nextActionId) {
      nextActionId = slot[0];
    }
  }

  return {
    completedSlots,
    totalSlots: slots.length,
    isComplete: completedSlots === slots.length,
    isPartial: completedSlots > 0 && completedSlots < slots.length,
    nextActionId
  };
}

function mutateRoomStateForAction(
  station: StationDefinition,
  activeCase: ClinicalCaseScenario,
  currentState: OsceRoomState,
  action: StationAction
): { nextState: OsceRoomState; readoutText: string } {
  const caseFinding = activeCase.findingsByAction?.[action.id];
  const readoutText = stripEmDash(caseFinding || action.clinicalReadout);

  const nextFlags = [...currentState.visualFlags];
  if (action.addsVisualFlag && !nextFlags.includes(action.addsVisualFlag)) {
    nextFlags.push(action.addsVisualFlag);
  }

  const setsIdentity = isActionSettingIdentity(action);
  const setsConsent = isActionSettingConsent(station, action);

  const nextState: OsceRoomState = {
    patientPosition: action.setsPosition ?? currentState.patientPosition,
    clothingExposed:
      typeof action.setsExposure === "boolean"
        ? action.setsExposure
        : currentState.clothingExposed,
    drapePlaced:
      typeof action.setsDrape === "boolean" ? action.setsDrape : currentState.drapePlaced,
    handWashed: action.setsHandwash ? true : currentState.handWashed,
    handsWarmed: action.setsHandsWarmed ? true : currentState.handsWarmed,
    consentGiven: setsConsent ? true : currentState.consentGiven,
    identityVerified: setsIdentity ? true : currentState.identityVerified,
    gloveState: action.setsGlove ?? currentState.gloveState,
    activeTool: action.toolUsed ?? (action.category === "komunikasi" ? "none" : currentState.activeTool),
    activeSceneTarget: action.sceneTarget || currentState.activeSceneTarget,
    visualFlags: nextFlags,
    lastReadout: readoutText
  };

  return { nextState, readoutText };
}

interface PrerequisiteCheckIssue {
  id: string;
  severity: "mayor" | "minor";
  category: SilentDiscrepancy["category"];
  title: string;
  detail: string;
  guideMessage: string;
}

function inspectActionViolations(params: {
  station: StationDefinition;
  currentState: OsceRoomState;
  performed: PerformedActionRecord[];
  action: StationAction;
}): PrerequisiteCheckIssue[] {
  const { station, currentState, performed, action } = params;
  const issues: PrerequisiteCheckIssue[] = [];

  // 1. Direct Trap Action (e.g. NaCl for catheter balloon, right-hand laryngoscope, inverted X-ray film, wrong ECG lead)
  if (action.isTrapAction) {
    const reason = stripEmDash(
      action.trapWarningNote ||
        `Tindakan "${action.label}" merupakan kesalahan prosedur atau pemilihan alat pada stasiun ini.`
    );
    issues.push({
      id: `disc_trap_${action.id}`,
      severity: "mayor",
      category: "jebakan_alat_prosedur",
      title: `Kesalahan Alat / Prosedur: ${stripEmDash(action.label)}`,
      detail: reason,
      guideMessage: `Peringatan Daftar Tilik FKUI: ${reason} Pilih alat atau langkah yang tepat.`
    });
  }

  const matchingTiliks = station.tilikItems.filter((t) =>
    t.satisfiedByActions?.includes(action.id)
  );

  // Check if user picked a distractor position or distractor non-sterile glove in a sterile station
  if (action.setsPosition && matchingTiliks.length === 0 && !action.isTrapAction) {
    const allRequiredPos = Array.from(
      new Set(station.tilikItems.flatMap((t) => t.requiredPositions || []))
    );
    if (allRequiredPos.length > 0 && !allRequiredPos.includes(action.setsPosition)) {
      const expectedLabel = allRequiredPos.map((p) => POSITION_LABELS[p]).join(" atau ");
      issues.push({
        id: `disc_wrong_pos_choice_${action.setsPosition}`,
        severity: "minor",
        category: "salah_posisi_pasien",
        title: `Instruksi Posisi Kurang Tepat (${POSITION_LABELS[action.setsPosition]})`,
        detail: `Mengatur pasien ke posisi ${POSITION_LABELS[action.setsPosition]}, padahal prosedur ini membutuhkan posisi ${expectedLabel}.`,
        guideMessage: `Sesuai daftar tilik FKUI: untuk stasiun ini, posisikan pasien pada ${expectedLabel}.`
      });
    }
  }

  if (action.setsGlove === "clean" && matchingTiliks.length === 0 && !action.isTrapAction) {
    const requiresSterile = station.tilikItems.some((t) => t.requiredGlove === "sterile");
    const usesClean = station.tilikItems.some((t) => t.requiredGlove === "clean");
    if (requiresSterile && !usesClean) {
      issues.push({
        id: "disc_sterilitas_pilih_nonsteril",
        severity: "mayor",
        category: "pelanggaran_sterilitas",
        title: "Memakai Handscoen Non-Steril pada Prosedur Steril",
        detail: `Memilih "${action.label}" pada prosedur aseptik yang mewajibkan Handscoen Steril Bedah.`,
        guideMessage:
          "Sesuai daftar tilik FKUI: tindakan pada stasiun ini bersifat steril. Gunakan Handscoen Steril Bedah, bukan sarung tangan bersih non-steril."
      });
    }
  }

  const actionSetsConsent = isActionSettingConsent(station, action);
  const actionSetsIdentity = isActionSettingIdentity(action);

  // 2. Informed Consent Check
  const hasConsentStep = stationHasExplicitConsentStep(station);
  const earlierInRowSetsConsent = matchingTiliks.some((t) => {
    const idx = (t.satisfiedByActions || []).indexOf(action.id);
    if (idx <= 0) return false;
    return (t.satisfiedByActions || [])
      .slice(0, idx)
      .some((prevId) => {
        const prevAct = station.availableActions.find((a) => a.id === prevId);
        return prevAct ? isActionSettingConsent(station, prevAct) : false;
      });
  });

  const needsConsent =
    !actionSetsConsent &&
    !actionSetsIdentity &&
    hasConsentStep &&
    (matchingTiliks.some((t) => t.requiresConsentBefore) ||
      earlierInRowSetsConsent ||
      Boolean(action.setsExposure) ||
      action.category === "pemeriksaan");

  if (needsConsent && !currentState.consentGiven) {
    const consentAct = station.availableActions.find((a) => isActionSettingConsent(station, a));
    const consentLabel = consentAct ? consentAct.label : "Informed Consent & Penjelasan Prosedur";
    issues.push({
      id: "disc_tanpa_informed_consent",
      severity: "mayor",
      category: "tanpa_izin_pasien",
      title: "Tindakan Tanpa Informed Consent Pasien",
      detail: `Melakukan "${action.label}" sebelum menjelaskan tujuan prosedur dan meminta persetujuan (informed consent) kepada pasien.`,
      guideMessage: `Sesuai daftar tilik FKUI: lakukan [${consentLabel}] terlebih dahulu sebelum menyentuh atau memeriksa pasien.`
    });
  }

  // 3. Handwash Check
  const initialHwStep = findInitialHandwashStepNumber(station);
  const earlierInRowSetsHandwash = matchingTiliks.some((t) => {
    const idx = (t.satisfiedByActions || []).indexOf(action.id);
    if (idx <= 0) return false;
    return (t.satisfiedByActions || [])
      .slice(0, idx)
      .some((prevId) => {
        const prevAct = station.availableActions.find((a) => a.id === prevId);
        return Boolean(prevAct?.setsHandwash);
      });
  });

  const isAfterInitialHandwash =
    initialHwStep !== null &&
    action.category === "pemeriksaan" &&
    (matchingTiliks.length === 0 ||
      matchingTiliks.every((t) => t.stepNumber >= initialHwStep));

  const needsHandwash =
    !action.setsHandwash &&
    action.category !== "komunikasi" &&
    (matchingTiliks.some((t) => t.requiresHandwashBefore) ||
      earlierInRowSetsHandwash ||
      isAfterInitialHandwash);

  if (needsHandwash && !currentState.handWashed) {
    const hwAct = findInitialHandwashAction(station);
    const hwLabel = hwAct ? hwAct.label : "Cuci Tangan 6 Langkah WHO";
    issues.push({
      id: "disc_lupa_cuci_tangan_awal",
      severity: "mayor",
      category: "lupa_cuci_tangan",
      title: "Lupa Cuci Tangan Sebelum Tindakan Klinis",
      detail: `Langsung melakukan "${action.label}" tanpa melakukan cuci tangan aseptik/6 langkah WHO terlebih dahulu.`,
      guideMessage: `Sesuai daftar tilik FKUI: lakukan [${hwLabel}] terlebih dahulu sebelum menyiapkan alat steril atau menyentuh pasien.`
    });
  }

  // 4. Exposure / Privacy Permission Check
  const hasExposureStep = stationHasExposureAction(station);
  const needsExposure =
    !action.setsExposure &&
    hasExposureStep &&
    matchingTiliks.some((t) => t.requiresExposureBefore);

  if (needsExposure && !currentState.clothingExposed) {
    const expAct = station.availableActions.find((a) => Boolean(a.setsExposure));
    const expLabel = expAct ? expAct.label : "Izin Membuka Pakaian Area Pemeriksaan";
    issues.push({
      id: "disc_tanpa_izin_buka_pakaian",
      severity: "mayor",
      category: "tanpa_izin_pasien",
      title: "Memeriksa Area Tubuh Tanpa Izin Membuka Pakaian",
      detail: `Melakukan "${action.label}" saat pakaian area pemeriksaan masih tertutup / belum meminta izin membuka pakaian pasien.`,
      guideMessage: `Sesuai daftar tilik FKUI: minta izin dan lakukan [${expLabel}] terlebih dahulu.`
    });
  }

  // 5. Required Patient Position Check
  for (const tilik of matchingTiliks) {
    if (tilik.requiredPositions && tilik.requiredPositions.length > 0) {
      const targetPositions = tilik.requiredPositions;
      const satisfiesItself =
        action.setsPosition && targetPositions.includes(action.setsPosition);
      if (!satisfiesItself && !targetPositions.includes(currentState.patientPosition)) {
        const expectedPosText = targetPositions.map((p) => POSITION_LABELS[p]).join(" / ");
        const currentPosText = POSITION_LABELS[currentState.patientPosition];
        const posKey = targetPositions.slice().sort().join("_");
        issues.push({
          id: `disc_salah_posisi_${posKey}`,
          severity: "mayor",
          category: "salah_posisi_pasien",
          title: `Salah Posisi Pasien Saat ${stripEmDash(tilik.label)}`,
          detail: `Melakukan "${action.label}" pada posisi ${currentPosText}, seharusnya pasien diposisikan ${expectedPosText}.`,
          guideMessage: `Sesuai daftar tilik FKUI: instruksikan pasien ke posisi [${expectedPosText}] terlebih dahulu (posisi saat ini: ${currentPosText}).`
        });
      }
    }
  }

  // 6. Required Glove / Sterility Check
  for (const tilik of matchingTiliks) {
    if (!tilik.requiredGlove || tilik.requiredGlove === "bare") continue;
    const effectiveGlove = action.setsGlove ?? currentState.gloveState;

    if (tilik.requiredGlove === "sterile" && effectiveGlove !== "sterile") {
      issues.push({
        id: "disc_sterilitas_butuh_steril",
        severity: "mayor",
        category: "pelanggaran_sterilitas",
        title: "Pelanggaran Sterilitas: Tanpa Handscoen Steril",
        detail: `Melakukan tindakan steril "${action.label}" dengan kondisi tangan: ${GLOVE_LABELS[currentState.gloveState]}.`,
        guideMessage: `Sesuai daftar tilik FKUI: kenakan [Handscoen Steril Bedah] terlebih dahulu sebelum melakukan tindakan steril ini.`
      });
    } else if (
      tilik.requiredGlove === "clean" &&
      effectiveGlove !== "clean" &&
      effectiveGlove !== "sterile"
    ) {
      issues.push({
        id: "disc_sterilitas_butuh_handscoen",
        severity: "mayor",
        category: "pelanggaran_sterilitas",
        title: "Tidak Memakai Sarung Tangan Pemeriksaan",
        detail: `Melakukan "${action.label}" tanpa mengenakan handscoen bersih.`,
        guideMessage:
          "Sesuai daftar tilik FKUI: kenakan [Handscoen Bersih] terlebih dahulu sebelum melakukan prosedur ini."
      });
    }
  }

  // 7. Sequence / Order Dependency Check (`mustComeAfterTilikIds`)
  for (const tilik of matchingTiliks) {
    if (!tilik.mustComeAfterTilikIds || tilik.mustComeAfterTilikIds.length === 0) continue;
    for (const prereqId of tilik.mustComeAfterTilikIds) {
      const prereqTilik = station.tilikItems.find((t) => t.id === prereqId);
      if (!prereqTilik) continue;
      const prereqStatus = getTilikCompletionStatus(station, prereqTilik, performed, "");
      if (!prereqStatus.isComplete) {
        const missingSubAct = prereqStatus.nextActionId
          ? station.availableActions.find((a) => a.id === prereqStatus.nextActionId)
          : null;
        const missingName = missingSubAct ? missingSubAct.label : prereqTilik.label;
        issues.push({
          id: `disc_urutan_${prereqTilik.id}_before_${tilik.id}`,
          severity: "mayor",
          category: "urutan_terbalik",
          title: `Urutan Terbalik: ${stripEmDash(tilik.label)} Sebelum ${stripEmDash(prereqTilik.label)}`,
          detail: `Melakukan "${action.label}" sebelum menyelesaikan "${missingName}".`,
          guideMessage: `Sesuai urutan daftar tilik FKUI: selesaikan [${missingName}] terlebih dahulu sebelum melakukan [${action.label}].`
        });
      }
    }
  }

  return issues;
}

export interface ApplyActionParams {
  station: StationDefinition;
  activeCase: ClinicalCaseScenario;
  currentState: OsceRoomState;
  performed: PerformedActionRecord[];
  discrepancies: SilentDiscrepancy[];
  action: StationAction;
  mode: SimMode;
  elapsedSec: number;
}

export interface ApplyActionOutcome {
  blockedByGuide: boolean;
  guideMessage?: string;
  nextState: OsceRoomState;
  nextPerformed: PerformedActionRecord[];
  nextDiscrepancies: SilentDiscrepancy[];
  readoutText: string;
}

export function applyActionInMode(params: ApplyActionParams): ApplyActionOutcome {
  const {
    station,
    activeCase,
    currentState,
    performed,
    discrepancies,
    action,
    mode,
    elapsedSec
  } = params;

  const issues = inspectActionViolations({
    station,
    currentState,
    performed,
    action
  });

  if (mode === "terpandu" && issues.length > 0) {
    return {
      blockedByGuide: true,
      guideMessage: stripEmDash(issues[0].guideMessage),
      nextState: currentState,
      nextPerformed: performed,
      nextDiscrepancies: discrepancies,
      readoutText: currentState.lastReadout
    };
  }

  // In mode === "osce_real" (or mode === "terpandu" with zero violations):
  // Never block, never warn; mutate 3D room state immediately and record silent discrepancies!
  const { nextState, readoutText } = mutateRoomStateForAction(
    station,
    activeCase,
    currentState,
    action
  );

  const nextPerformed: PerformedActionRecord[] = [
    ...performed,
    {
      seq: performed.length + 1,
      actionId: action.id,
      actionLabel: stripEmDash(action.label),
      timestampSec: Math.max(0, Math.round(elapsedSec))
    }
  ];

  const existingIds = new Set(discrepancies.map((d) => d.id));
  const nextDiscrepancies = [...discrepancies];

  if (mode === "osce_real") {
    for (const issue of issues) {
      if (!existingIds.has(issue.id)) {
        existingIds.add(issue.id);
        nextDiscrepancies.push({
          id: issue.id,
          timestampSec: Math.max(0, Math.round(elapsedSec)),
          severity: issue.severity,
          category: issue.category,
          title: stripEmDash(issue.title),
          detail: stripEmDash(issue.detail)
        });
      }
    }
  }

  return {
    blockedByGuide: false,
    nextState,
    nextPerformed,
    nextDiscrepancies,
    readoutText
  };
}

/**
 * Resolves the exact next step & prerequisite-safe action for `terpandu` mode
 * so the 3D Anatomy rig target beacon and live Tilik sidebar always point to
 * an actionable next move without deadlocks.
 */
export function getGuidedStepRecommendation(
  station: StationDefinition,
  roomState: OsceRoomState,
  performed: PerformedActionRecord[],
  essayText: string
): {
  nextTilik: ConciseTilikItem | null;
  recommendedAction: StationAction | null;
  highlightSceneTarget: string | null;
} {
  for (const tilik of station.tilikItems) {
    const status = getTilikCompletionStatus(station, tilik, performed, essayText);
    if (status.isComplete) continue;

    if (tilik.evaluatedFromEssay) {
      const essayTarget =
        station.id === "radiologi"
          ? "lightbox_frame"
          : station.id === "resep"
            ? "rx_desk"
            : null;
      return {
        nextTilik: tilik,
        recommendedAction: null,
        highlightSceneTarget: essayTarget
      };
    }

    if (status.nextActionId) {
      const candidate =
        station.availableActions.find((a) => a.id === status.nextActionId) || null;
      if (!candidate) continue;

      // Check if candidate needs an earlier prerequisite action first
      if (
        (tilik.requiresConsentBefore || candidate.category === "pemeriksaan") &&
        stationHasExplicitConsentStep(station) &&
        !roomState.consentGiven &&
        !isActionSettingConsent(station, candidate)
      ) {
        const consentAct =
          station.availableActions.find((a) => isActionSettingConsent(station, a)) || candidate;
        return {
          nextTilik: tilik,
          recommendedAction: consentAct,
          highlightSceneTarget: consentAct.sceneTarget
        };
      }

      if (
        tilik.requiresHandwashBefore &&
        !roomState.handWashed &&
        !candidate.setsHandwash
      ) {
        const hwAct = findInitialHandwashAction(station) || candidate;
        return {
          nextTilik: tilik,
          recommendedAction: hwAct,
          highlightSceneTarget: hwAct.sceneTarget
        };
      }

      if (
        tilik.requiredPositions &&
        tilik.requiredPositions.length > 0 &&
        !tilik.requiredPositions.includes(roomState.patientPosition) &&
        !(candidate.setsPosition && tilik.requiredPositions.includes(candidate.setsPosition))
      ) {
        const posAct =
          station.availableActions.find(
            (a) =>
              !a.isTrapAction &&
              Boolean(a.setsPosition && tilik.requiredPositions?.includes(a.setsPosition))
          ) || candidate;
        return {
          nextTilik: tilik,
          recommendedAction: posAct,
          highlightSceneTarget: posAct.sceneTarget
        };
      }

      if (
        tilik.requiresExposureBefore &&
        !roomState.clothingExposed &&
        !candidate.setsExposure &&
        stationHasExposureAction(station)
      ) {
        const expAct =
          station.availableActions.find((a) => !a.isTrapAction && Boolean(a.setsExposure)) ||
          candidate;
        return {
          nextTilik: tilik,
          recommendedAction: expAct,
          highlightSceneTarget: expAct.sceneTarget
        };
      }

      if (
        tilik.requiredGlove === "sterile" &&
        roomState.gloveState !== "sterile" &&
        candidate.setsGlove !== "sterile"
      ) {
        const sterileAct =
          station.availableActions.find((a) => !a.isTrapAction && a.setsGlove === "sterile") ||
          candidate;
        return {
          nextTilik: tilik,
          recommendedAction: sterileAct,
          highlightSceneTarget: sterileAct.sceneTarget
        };
      }

      if (
        tilik.requiredGlove === "clean" &&
        roomState.gloveState === "bare" &&
        !candidate.setsGlove
      ) {
        const cleanAct =
          station.availableActions.find(
            (a) => !a.isTrapAction && (a.setsGlove === "clean" || a.setsGlove === "sterile")
          ) || candidate;
        return {
          nextTilik: tilik,
          recommendedAction: cleanAct,
          highlightSceneTarget: cleanAct.sceneTarget
        };
      }

      return {
        nextTilik: tilik,
        recommendedAction: candidate,
        highlightSceneTarget: candidate.sceneTarget
      };
    }
  }

  return {
    nextTilik: null,
    recommendedAction: null,
    highlightSceneTarget: null
  };
}

function extractCaseTermsForTilik(
  station: StationDefinition,
  activeCase: ClinicalCaseScenario,
  tilik: ConciseTilikItem
): string[] {
  let source = "";
  if (station.id === "radiologi" && activeCase.radiology) {
    const pts = activeCase.radiology.conciseExpectedPoints;
    if (tilik.stepNumber <= 4) {
      source = pts.proyeksiKelayakan;
    } else if (tilik.stepNumber <= 7) {
      source = pts.temuanInti;
    } else {
      source = pts.kesanDiagnosis;
    }
  } else if (station.id === "resep" && activeCase.prescription) {
    source = `${activeCase.prescription.expectedDrugsSummary} ${activeCase.prescription.diagnosis} ${activeCase.patientName}`;
  } else {
    source = activeCase.expectedSummary || "";
  }

  return normalizeText(source)
    .split(" ")
    .filter((tok) => tok.length >= 4 && !INDONESIAN_STOPWORDS.has(tok))
    .slice(0, 12);
}

function scoreEssayRowDeterministic(
  station: StationDefinition,
  activeCase: ClinicalCaseScenario,
  tilik: ConciseTilikItem,
  essayText: string
): { score: 0 | 1 | 2; note: string } {
  const normEssay = normalizeText(essayText);
  if (!normEssay || normEssay.length < 8) {
    return {
      score: 0,
      note: "Belum menuliskan pelaporan pada lembar jawaban."
    };
  }

  const baseKeywords = (tilik.essayKeywords || [])
    .map((kw) => normalizeText(kw))
    .filter(Boolean);
  const caseTerms = extractCaseTermsForTilik(station, activeCase, tilik);

  const matchedBase = baseKeywords.filter((kw) => normEssay.includes(kw));
  const matchedCase = caseTerms.filter((kw) => normEssay.includes(kw));
  const uniqueHits = new Set([...matchedBase, ...matchedCase]).size;

  if (baseKeywords.length > 0) {
    const minForFull = Math.min(2, baseKeywords.length);
    if (
      (matchedBase.length >= minForFull && (caseTerms.length === 0 || matchedCase.length >= 1)) ||
      uniqueHits >= 3
    ) {
      return {
        score: 2,
        note: "Poin pelaporan tertulis mencakup kriteria daftar tilik."
      };
    }
    if (matchedBase.length >= 1 || matchedCase.length >= 1) {
      return {
        score: 1,
        note: "Tercantum sebagian, namun belum merangkum poin spesifik kasus secara lengkap."
      };
    }
    return {
      score: 0,
      note: "Komponen tilik ini belum ditemukan dalam uraian tertulis."
    };
  }

  if (matchedCase.length >= 2) {
    return {
      score: 2,
      note: "Sesuai dengan temuan kunci kasus."
    };
  }
  if (matchedCase.length === 1 || normEssay.split(" ").length >= 18) {
    return {
      score: 1,
      note: "Uraian masih bersifat umum dan kurang spesifik terhadap kasus."
    };
  }
  return {
    score: 0,
    note: "Belum tercakup dalam pelaporan."
  };
}

function doesTrapAffectTilik(
  station: StationDefinition,
  tilik: ConciseTilikItem,
  trapActionsClicked: StationAction[]
): StationAction | undefined {
  if (trapActionsClicked.length === 0) return undefined;
  const tilikActs = (tilik.satisfiedByActions || [])
    .map((id) => station.availableActions.find((a) => a.id === id))
    .filter((a): a is StationAction => Boolean(a));

  const tilikTargets = new Set(tilikActs.map((a) => a.sceneTarget));
  return trapActionsClicked.find((trap) => tilikTargets.has(trap.sceneTarget));
}

export interface GradeStationParams {
  station: StationDefinition;
  activeCase: ClinicalCaseScenario;
  performed: PerformedActionRecord[];
  discrepancies: SilentDiscrepancy[];
  essayText: string;
  mode: SimMode;
  elapsedSec?: number;
}

export function computeGlobalRating(
  percentage: number,
  mayorBypassCount: number
): {
  globalRating: StationEvaluationResult["globalRating"];
  passed: boolean;
} {
  const passed = percentage >= 70;
  let globalRating: StationEvaluationResult["globalRating"];
  if (percentage >= 85 && mayorBypassCount === 0) {
    globalRating = "Superior";
  } else if (percentage >= 70) {
    globalRating = "Lulus";
  } else if (percentage >= 55) {
    globalRating = "Borderline";
  } else {
    globalRating = "Tidak Lulus";
  }
  return { globalRating, passed };
}

export function buildIdealReferenceText(
  station: StationDefinition,
  activeCase: ClinicalCaseScenario
): string {
  if (station.id === "radiologi" && activeCase.radiology) {
    return stripEmDash(activeCase.radiology.sampleEssay);
  }
  if (station.id === "resep" && activeCase.prescription) {
    return stripEmDash(activeCase.prescription.samplePrescription);
  }
  return stripEmDash(activeCase.expectedSummary);
}

export function gradeStationDeterministic(
  params: GradeStationParams
): StationEvaluationResult {
  const {
    station,
    activeCase,
    performed,
    discrepancies,
    essayText,
    mode,
    elapsedSec = station.durationSec
  } = params;

  // Chronological replay to audit per-action prerequisites accurately
  let replayState = createInitialRoomState(station, activeCase);
  const replayPerformed: PerformedActionRecord[] = [];
  const violatedActionIds = new Map<string, string>();
  const trapActionsClicked: StationAction[] = [];

  for (const rec of performed) {
    const act = station.availableActions.find((a) => a.id === rec.actionId);
    if (!act) continue;
    if (act.isTrapAction && !trapActionsClicked.some((t) => t.id === act.id)) {
      trapActionsClicked.push(act);
    }
    const issues = inspectActionViolations({
      station,
      currentState: replayState,
      performed: replayPerformed,
      action: act
    });
    if (issues.length > 0 && !violatedActionIds.has(act.id)) {
      violatedActionIds.set(act.id, issues[0].title);
    }
    replayState = mutateRoomStateForAction(station, activeCase, replayState, act).nextState;
    replayPerformed.push(rec);
  }

  const finalDiscrepancies: SilentDiscrepancy[] = [...discrepancies];
  const existingDiscIds = new Set(finalDiscrepancies.map((d) => d.id));
  const evalTimestamp = Math.max(0, Math.round(elapsedSec));

  const rowGrades: TilikRowGrade[] = station.tilikItems.map((tilik) => {
    if (tilik.evaluatedFromEssay) {
      const { score, note } = scoreEssayRowDeterministic(station, activeCase, tilik, essayText);
      return {
        tilikId: tilik.id,
        stepNumber: tilik.stepNumber,
        label: stripEmDash(tilik.label),
        score,
        note: stripEmDash(note)
      };
    }

    const status = getTilikCompletionStatus(station, tilik, performed, essayText);
    const trapHit = doesTrapAffectTilik(station, tilik, trapActionsClicked);

    if (status.completedSlots === 0) {
      const note = trapHit
        ? `Tidak tepat karena memilih tindakan jebakan (${trapHit.label}).`
        : "Langkah tilik ini tidak dilakukan.";
      return {
        tilikId: tilik.id,
        stepNumber: tilik.stepNumber,
        label: stripEmDash(tilik.label),
        score: 0,
        note: stripEmDash(note)
      };
    }

    // Check if any action satisfying this row had a prerequisite violation or trap on the same target
    const rowActionIds = (tilik.satisfiedByActions || []).filter((id) =>
      performed.some((p) => p.actionId === id)
    );
    const violationTitle = rowActionIds
      .map((id) => violatedActionIds.get(id))
      .find((v): v is string => Boolean(v));

    if (!status.isComplete) {
      return {
        tilikId: tilik.id,
        stepNumber: tilik.stepNumber,
        label: stripEmDash(tilik.label),
        score: 1,
        note: stripEmDash(
          `Dilakukan sebagian (${status.completedSlots}/${status.totalSlots} sub-langkah tilik).`
        )
      };
    }

    if (violationTitle || trapHit) {
      const reason = trapHit
        ? `Sempat melakukan kesalahan alat/prosedur (${trapHit.label}).`
        : `Dilakukan dengan ketidaksesuaian prasyarat (${violationTitle}).`;
      return {
        tilikId: tilik.id,
        stepNumber: tilik.stepNumber,
        label: stripEmDash(tilik.label),
        score: 1,
        note: stripEmDash(reason)
      };
    }

    return {
      tilikId: tilik.id,
      stepNumber: tilik.stepNumber,
      label: stripEmDash(tilik.label),
      score: 2,
      note: "Dilakukan tepat dan berurutan sesuai daftar tilik FKUI."
    };
  });

  // Evaluation-time ONLY: append completely skipped critical checkpoints (e.g. closing handwash)
  for (const tilik of station.tilikItems) {
    if (tilik.evaluatedFromEssay) continue;
    const row = rowGrades.find((r) => r.tilikId === tilik.id);
    if (!row || row.score > 0) continue;

    const combinedText = `${tilik.id} ${tilik.label} ${tilik.criteria}`;
    const isClosingHandwash =
      /cuci_tangan_akhir|cuci tangan setelah|merapikan|penutup/i.test(combinedText) &&
      (tilik.satisfiedByActions || []).some((id) => {
        const act = station.availableActions.find((a) => a.id === id);
        return Boolean(act?.setsHandwash || /cuci_tangan_akhir/i.test(id));
      });

    if (isClosingHandwash) {
      const discId = `disc_skip_closing_hw_${tilik.id}`;
      if (!existingDiscIds.has(discId)) {
        existingDiscIds.add(discId);
        finalDiscrepancies.push({
          id: discId,
          timestampSec: evalTimestamp,
          severity: "minor",
          category: "lupa_cuci_tangan",
          title: `Lupa Cuci Tangan Penutup (${stripEmDash(tilik.label)})`,
          detail:
            "Tidak melakukan cuci tangan akhir / merapikan alat setelah menyelesaikan kontak klinis."
        });
      }
      continue;
    }

    const discId = `disc_skip_tilik_${tilik.id}`;
    if (!existingDiscIds.has(discId)) {
      existingDiscIds.add(discId);
      finalDiscrepancies.push({
        id: discId,
        timestampSec: evalTimestamp,
        severity: tilik.stepNumber === station.tilikItems.length ? "minor" : "mayor",
        category: "langkah_terlewat",
        title: `Langkah Tilik Terlewat: #${tilik.stepNumber} ${stripEmDash(tilik.label)}`,
        detail: stripEmDash(`Poin tilik "${tilik.criteria}" tidak dikerjakan hingga stasiun berakhir.`)
      });
    }
  }

  const totalScore = rowGrades.reduce((acc, r) => acc + r.score, 0);
  const maxScore = station.tilikItems.length * 2;
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  const mayorBypassCount = finalDiscrepancies.filter(
    (d) => d.severity === "mayor" && d.category !== "langkah_terlewat"
  ).length;

  const { globalRating, passed } = computeGlobalRating(percentage, mayorBypassCount);

  const bypassHighlights = finalDiscrepancies
    .filter((d) => d.category !== "langkah_terlewat")
    .map((d) => d.title)
    .slice(0, 3);

  let overallFeedback: string;
  if (percentage >= 85 && finalDiscrepancies.length === 0) {
    overallFeedback =
      "Sangat baik. Seluruh poin daftar tilik ringkas FKUI dikerjakan secara sistematis dengan menjaga cuci tangan, komunikasi persetujuan pasien, dan ketepatan prosedur.";
  } else if (bypassHighlights.length > 0) {
    overallFeedback = `Skor tilik ${totalScore}/${maxScore} (${percentage}%). Penguji mencatat ketidaksesuaian prosedur yang perlu diperbaiki: ${bypassHighlights.join("; ")}.`;
  } else if (passed) {
    overallFeedback = `Skor tilik ${totalScore}/${maxScore} (${percentage}%). Kompetensi inti tercapai, lengkapi langkah tilik yang masih bernilai 1 atau terlewat agar mencapai predikat Superior.`;
  } else {
    overallFeedback = `Skor tilik ${totalScore}/${maxScore} (${percentage}%). Beberapa langkah kunci daftar tilik belum dikerjakan secara utuh; latih kembali di Mode Simulasi Terpandu sebelum mengulang Mode OSCE Real.`;
  }

  return {
    stationId: station.id,
    caseId: activeCase.id,
    mode,
    rowGrades,
    totalScore,
    maxScore,
    percentage,
    globalRating,
    passed,
    discrepancies: finalDiscrepancies,
    overallFeedback: stripEmDash(overallFeedback),
    idealReferenceText: buildIdealReferenceText(station, activeCase),
    vivaQuestion: stripEmDash(activeCase.vivaQuestion),
    usedAi: false
  };
}

export async function gradeStationWithAi(
  params: GradeStationParams,
  aiSettings: AiExaminerSettings
): Promise<StationEvaluationResult> {
  const deterministic = gradeStationDeterministic(params);
  if (!aiSettings.enabled) {
    return deterministic;
  }

  const { station, activeCase, performed, essayText } = params;

  try {
    const caseSummary = [
      `Kasus: ${activeCase.title}`,
      `Pasien: ${activeCase.patientName}, ${activeCase.age} th (${activeCase.sex})`,
      `Keluhan: ${activeCase.chiefComplaint}`,
      `Kunci Ringkas: ${buildIdealReferenceText(station, activeCase)}`
    ].join(" | ");

    const tilikPayload = station.tilikItems.map((t) => ({
      id: t.id,
      stepNumber: t.stepNumber,
      label: t.label,
      criteria: t.criteria,
      evaluatedFromEssay: Boolean(t.evaluatedFromEssay)
    }));

    let data: {
      ok?: boolean;
      modelUsed?: string;
      rowGrades?: Array<{ tilikId?: string; score?: number; note?: string }>;
      overallFeedback?: string;
      vivaQuestion?: string;
    } | null = null;

    try {
      const res = await fetch("/api/examiner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluate",
          stationTitle: station.title,
          caseSummary,
          tilikItems: tilikPayload,
          performedActions: performed,
          discrepancies: deterministic.discrepancies,
          essayText,
          apiKey: aiSettings.apiKey || undefined,
          model: aiSettings.model || undefined
        })
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.ok) {
          data = json;
        }
      }
    } catch {
      // Server route unavailable; fall through to direct browser CORS fallback
    }

    if (!data?.ok && aiSettings.apiKey) {
      const direct = await callExaminerDirectBrowser({
        action: "evaluate",
        stationTitle: station.title,
        caseSummary,
        tilikItems: tilikPayload,
        performedActions: performed,
        discrepancies: deterministic.discrepancies,
        essayText,
        apiKey: aiSettings.apiKey,
        model: aiSettings.model || undefined
      });
      if (direct.ok) {
        data = direct;
      }
    }

    if (!data?.ok) {
      return deterministic;
    }

    const aiMap = new Map<string, { score: 0 | 1 | 2; note: string }>();
    if (Array.isArray(data.rowGrades)) {
      for (const rg of data.rowGrades) {
        if (rg && typeof rg.tilikId === "string") {
          const s = Math.max(0, Math.min(2, Math.round(Number(rg.score) || 0))) as 0 | 1 | 2;
          aiMap.set(rg.tilikId, {
            score: s,
            note: stripEmDash(String(rg.note || ""))
          });
        }
      }
    }

    const hasEssayContent = essayText.trim().length >= 8;

    const mergedRows: TilikRowGrade[] = deterministic.rowGrades.map((detRow) => {
      const tilikDef = station.tilikItems.find((t) => t.id === detRow.tilikId);
      const aiRow = aiMap.get(detRow.tilikId);
      if (!aiRow || !tilikDef) return detRow;

      if (tilikDef.evaluatedFromEssay) {
        if (!hasEssayContent) return detRow;
        return {
          ...detRow,
          score: aiRow.score,
          note: aiRow.note || detRow.note
        };
      }

      // For physical room actions, preserve deterministic ground-truth score cap
      // while adopting crisp examiner note when helpful
      return {
        ...detRow,
        note: aiRow.note || detRow.note
      };
    });

    const totalScore = mergedRows.reduce((acc, r) => acc + r.score, 0);
    const maxScore = station.tilikItems.length * 2;
    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const mayorBypassCount = deterministic.discrepancies.filter(
      (d) => d.severity === "mayor" && d.category !== "langkah_terlewat"
    ).length;
    const { globalRating, passed } = computeGlobalRating(percentage, mayorBypassCount);

    return {
      ...deterministic,
      rowGrades: mergedRows,
      totalScore,
      percentage,
      globalRating,
      passed,
      overallFeedback: stripEmDash(data.overallFeedback || deterministic.overallFeedback),
      vivaQuestion: stripEmDash(data.vivaQuestion || deterministic.vivaQuestion),
      usedAi: true,
      modelUsed: typeof data.modelUsed === "string" ? data.modelUsed : aiSettings.model
    };
  } catch {
    return deterministic;
  }
}

export interface VivaTurn {
  role: "examiner" | "student";
  text: string;
  verdict?: "Tepat" | "Kurang Lengkap" | "Perlu Koreksi";
}

export async function askVivaExaminer(params: {
  station: StationDefinition;
  activeCase: ClinicalCaseScenario;
  essayText: string;
  vivaHistory: VivaTurn[];
  studentReply: string;
  aiSettings: AiExaminerSettings;
}): Promise<{
  verdict: "Tepat" | "Kurang Lengkap" | "Perlu Koreksi";
  reply: string;
  nextQuestion: string;
  usedAi: boolean;
}> {
  const { station, activeCase, essayText, vivaHistory, studentReply, aiSettings } = params;

  if (aiSettings.enabled) {
    const caseSummary = `${activeCase.title} | Kunci Viva: ${activeCase.vivaAnswerKey}`;
    let vivaData: {
      ok?: boolean;
      verdict?: string;
      reply?: string;
      nextQuestion?: string;
    } | null = null;

    try {
      const res = await fetch("/api/examiner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "viva",
          stationTitle: station.title,
          caseSummary,
          essayText,
          vivaHistory,
          studentReply,
          apiKey: aiSettings.apiKey || undefined,
          model: aiSettings.model || undefined
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json?.ok) {
          vivaData = json;
        }
      }
    } catch {
      // Server route unavailable; try direct browser CORS fallback below
    }

    if (!vivaData?.ok && aiSettings.apiKey) {
      const direct = await callExaminerDirectBrowser({
        action: "viva",
        stationTitle: station.title,
        caseSummary,
        essayText,
        vivaHistory,
        studentReply,
        apiKey: aiSettings.apiKey,
        model: aiSettings.model || undefined
      });
      if (direct.ok) {
        vivaData = direct;
      }
    }

    if (vivaData?.ok) {
      const rawVerdict = String(vivaData.verdict || "");
      const verdict: "Tepat" | "Kurang Lengkap" | "Perlu Koreksi" =
        rawVerdict === "Tepat"
          ? "Tepat"
          : rawVerdict === "Perlu Koreksi"
            ? "Perlu Koreksi"
            : "Kurang Lengkap";
      return {
        verdict,
        reply: stripEmDash(vivaData.reply || "Jawaban lisan Anda telah dicatat."),
        nextQuestion: stripEmDash(vivaData.nextQuestion || ""),
        usedAi: true
      };
    }
  }

  // Deterministic Viva fallback when offline or AI disabled
  const keyTokens = normalizeText(activeCase.vivaAnswerKey)
    .split(" ")
    .filter((w) => w.length >= 4 && !INDONESIAN_STOPWORDS.has(w));
  const replyNorm = normalizeText(studentReply);
  const hits = keyTokens.filter((w) => replyNorm.includes(w));
  const ratio = keyTokens.length > 0 ? hits.length / Math.min(5, keyTokens.length) : 0.5;

  if (ratio >= 0.5) {
    return {
      verdict: "Tepat",
      reply: stripEmDash(
        `Jawaban Anda sudah mencakup inti kunci penguji. Referensi kunci: ${activeCase.vivaAnswerKey}`
      ),
      nextQuestion: "",
      usedAi: false
    };
  }
  if (hits.length >= 1) {
    return {
      verdict: "Kurang Lengkap",
      reply: stripEmDash(
        `Arah jawaban sudah benar namun belum lengkap. Pokok jawaban yang diharapkan penguji: ${activeCase.vivaAnswerKey}`
      ),
      nextQuestion: "",
      usedAi: false
    };
  }
  return {
    verdict: "Perlu Koreksi",
    reply: stripEmDash(
      `Jawaban belum menyentuh poin utama kasus ini. Pelajari kunci jawaban penguji: ${activeCase.vivaAnswerKey}`
    ),
    nextQuestion: "",
    usedAi: false
  };
}
