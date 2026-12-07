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
  return /identitas|identifikasi|konfirmasi_nama/i.test(
    `${action.id} ${action.label}`
  );
}

function isActionSettingConsent(station: StationDefinition, action: StationAction): boolean {
  if (/consent|persetujuan|izin_tindakan|izin_pemeriksaan|informed/i.test(action.id)) {
    return true;
  }
  if (
    action.category === "komunikasi" &&
    /informed\s*consent|persetujuan\s*(?:tindakan|pemeriksaan|tertulis|pasien)|minta\s+izin\s+(?:pemeriksaan|tindakan)/i.test(
      action.label
    )
  ) {
    return true;
  }
  // If the station has no dedicated informed_consent action and only 1 communication action
  const hasDedicatedConsent = station.availableActions.some((a) =>
    /consent|persetujuan/i.test(a.id)
  );
  if (!hasDedicatedConsent) {
    const commActions = station.availableActions.filter(
      (a) => a.category === "komunikasi" && !a.isTrapAction
    );
    if (commActions.length === 1 && commActions[0].id === action.id) {
      return true;
    }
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
const OPTIONAL_MICRO_ACTION_IDS = new Set([
  "izin_pendamping_perawat",
  "siapkan_alat_rt",
  "siapkan_alat_ngt",
  "cek_alat_agd",
  "oles_jeli_tepi_anus",
  "pasang_handuk_dada",
  "ukur_ulang_nex",
  "tutup_sambung_ujung_ngt",
  "pasang_iv_monitor",
  "sedasi_dan_sellick",
  "cek_pengembunan_ett",
  "uji_anestesi_pinset",
  "rapikan_pakaian_pasien",
  "rapikan_iluminator",
  "cek_formulir_permintaan"
]);

export function getTilikActionSlots(
  station: StationDefinition,
  tilik: ConciseTilikItem
): string[][] {
  const rawActionIds = (tilik.satisfiedByActions || []).filter((id) => {
    const act = station.availableActions.find((a) => a.id === id);
    return act ? !act.isTrapAction : true;
  });
  if (rawActionIds.length === 0) return [];

  const coreIds = rawActionIds.filter((id) => !OPTIONAL_MICRO_ACTION_IDS.has(id));
  const actionIds = coreIds.length > 0 ? coreIds : rawActionIds;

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
  action: StationAction,
  overrideReadout?: string
): { nextState: OsceRoomState; readoutText: string } {
  const caseFinding = activeCase.findingsByAction?.[action.id];
  const rawReadout =
    overrideReadout && overrideReadout.trim().length > 0
      ? overrideReadout
      : caseFinding || action.clinicalReadout;
  const readoutText = stripEmDash(rawReadout);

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

function checkTrueClinicalSequenceViolation(params: {
  station: StationDefinition;
  performed: PerformedActionRecord[];
  action: StationAction;
}): PrerequisiteCheckIssue | null {
  const { station, performed, action } = params;

  // a) Station pf-gastro: abdominal percussion or palpation BEFORE auskultasi
  if (
    station.id === "pf-gastro" &&
    action.category === "pemeriksaan" &&
    /^(perkusi|tes_shifting|palpasi|ballottement)/i.test(action.id)
  ) {
    const hasAuscultated = performed.some((p) =>
      /auskultasi/i.test(p.actionId)
    );
    if (!hasAuscultated) {
      return {
        id: "disc_urutan_gastro_auskultasi",
        severity: "mayor",
        category: "urutan_terbalik",
        title: "Urutan Pemeriksaan Terbalik: Perkusi/Palpasi Sebelum Auskultasi Abdomen",
        detail: `Melakukan "${action.label}" sebelum auskultasi bising usus abdomen (perkusi dan palpasi dapat mengubah frekuensi bising usus).`,
        guideMessage:
          "Sesuai daftar tilik FKUI: lakukan [Auskultasi Bising Usus] terlebih dahulu sebelum melakukan perkusi atau palpasi abdomen agar tidak mengubah bising usus."
      };
    }
  }

  // b) Station kateter: inflating catheter balloon or traction BEFORE inserting the catheter
  if (station.id === "kateter" && /^(inflasi_balon|tarik_lembut_sambung)/i.test(action.id)) {
    const hasInserted = performed.some(
      (p) => p.actionId === "insersi_kateter_foley" || /insersi_kateter/i.test(p.actionId)
    );
    if (!hasInserted) {
      return {
        id: "disc_urutan_kateter_insersi",
        severity: "mayor",
        category: "urutan_terbalik",
        title: "Urutan Prosedur Terbalik: Inflasi Balon Sebelum Insersi Kateter",
        detail: `Melakukan "${action.label}" sebelum kateter Foley diinsersikan masuk ke kandung kemih hingga urin mengalir keluar.`,
        guideMessage:
          "Sesuai keselamatan pasien dan daftar tilik FKUI: lakukan [Insersi Kateter Foley] hingga urin keluar terlebih dahulu sebelum mengembangkan balon pengunci."
      };
    }
  }

  // c) Station bss: suturing BEFORE local anesthesia
  if (
    station.id === "bss" &&
    /^(jahit|tusukan_jarum|pegang_jarum|simpul_surgeons_knot|potong_benang)/i.test(action.id)
  ) {
    const hasAnesthesia = performed.some((p) =>
      /^(anestesi|infiltrasi_lidokain|infiltrasi_tanpa_aspirasi)/i.test(p.actionId)
    );
    if (!hasAnesthesia) {
      return {
        id: "disc_urutan_bss_anestesi",
        severity: "mayor",
        category: "urutan_terbalik",
        title: "Urutan Prosedur Terbalik: Penjahitan Luka Sebelum Anestesi Lokal",
        detail: `Melakukan penjahitan luka ("${action.label}") sebelum memberikan anestesi lokal pada tepi luka.`,
        guideMessage:
          "Sesuai keselamatan pasien dan daftar tilik FKUI: lakukan [Infiltrasi Lidokain 2% dengan Aspirasi] terlebih dahulu sebelum melakukan penjahitan luka."
      };
    }
  }

  // d) Station agd: arterial puncture BEFORE Modified Allen Test
  if (station.id === "agd" && /pungsi_arteri/i.test(action.id)) {
    const hasAllenTest = performed.some((p) => /allen_test|tes_allen/i.test(p.actionId));
    if (!hasAllenTest) {
      return {
        id: "disc_urutan_agd_allen",
        severity: "mayor",
        category: "urutan_terbalik",
        title: "Urutan Prosedur Terbalik: Pungsi Arteri Sebelum Modified Allen Test",
        detail: `Melakukan "${action.label}" sebelum memastikan patensi sirkulasi kolateral arteri ulnaris melalui Modified Allen Test.`,
        guideMessage:
          "Sesuai keselamatan pasien dan daftar tilik FKUI: lakukan [Modified Allen Test] terlebih dahulu sebelum melakukan pungsi arteri radialis."
      };
    }
  }

  return null;
}

function isGuideBlockingIssue(issue: PrerequisiteCheckIssue): boolean {
  if (issue.category === "jebakan_alat_prosedur") return true;
  if (issue.category === "lupa_cuci_tangan") return true;
  if (issue.category === "pelanggaran_sterilitas") return true;
  if (issue.category === "urutan_terbalik") return true;
  if (issue.category === "tanpa_izin_pasien" && issue.id === "disc_tanpa_informed_consent") {
    return true;
  }
  return false;
}

function inspectActionViolations(params: {
  station: StationDefinition;
  currentState: OsceRoomState;
  performed: PerformedActionRecord[];
  action: StationAction;
}): PrerequisiteCheckIssue[] {
  const { station, currentState, performed, action } = params;
  const issues: PrerequisiteCheckIssue[] = [];

  const pushUniqueIssue = (issue: PrerequisiteCheckIssue) => {
    if (!issues.some((existing) => existing.id === issue.id)) {
      issues.push(issue);
    }
  };

  const isNonExamFlowCategory =
    action.category === "komunikasi" ||
    action.category === "posisi_privasi" ||
    action.category === "cuci_apd" ||
    action.category === "penutup";

  // 1. Direct Trap Action (e.g. NaCl for catheter balloon, right-hand laryngoscope, inverted X-ray film, wrong ECG lead)
  if (action.isTrapAction) {
    const reason = stripEmDash(
      action.trapWarningNote ||
        `Tindakan "${action.label}" merupakan kesalahan prosedur atau pemilihan alat pada stasiun ini.`
    );
    pushUniqueIssue({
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

  // Check if user picked a distractor non-sterile glove in a strictly sterile station
  if (action.setsGlove === "clean" && matchingTiliks.length === 0 && !action.isTrapAction) {
    const requiresSterile = station.tilikItems.some((t) => t.requiredGlove === "sterile");
    const usesClean = station.tilikItems.some((t) => t.requiredGlove === "clean");
    if (requiresSterile && !usesClean) {
      pushUniqueIssue({
        id: "disc_sterilitas_handscoen",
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

  // 2. Informed Consent Check (never flag on komunikasi, posisi_privasi, cuci_apd, or penutup)
  const hasConsentStep = stationHasExplicitConsentStep(station);
  const touchesPatientOrFilmInAlat =
    action.category === "alat" &&
    (station.id === "radiologi"
      ? matchingTiliks.some((t) => t.requiresConsentBefore)
      : matchingTiliks.some((t) => t.requiresExposureBefore));

  const needsConsent =
    !isNonExamFlowCategory &&
    !actionSetsConsent &&
    !actionSetsIdentity &&
    hasConsentStep &&
    (action.category === "pemeriksaan" || touchesPatientOrFilmInAlat);

  if (needsConsent && !currentState.consentGiven) {
    const consentAct = station.availableActions.find((a) => isActionSettingConsent(station, a));
    const consentLabel = consentAct ? consentAct.label : "Informed Consent & Penjelasan Prosedur";
    pushUniqueIssue({
      id: "disc_tanpa_informed_consent",
      severity: "mayor",
      category: "tanpa_izin_pasien",
      title: "Tindakan Tanpa Informed Consent Pasien",
      detail: `Melakukan "${action.label}" sebelum menjelaskan tujuan prosedur dan meminta persetujuan (informed consent) kepada pasien.`,
      guideMessage: `Sesuai daftar tilik FKUI: lakukan [${consentLabel}] terlebih dahulu sebelum menyentuh atau memeriksa pasien.`
    });
  }

  // 3. Handwash Check (never flag on komunikasi, posisi_privasi, or penutup)
  const initialHwStep = findInitialHandwashStepNumber(station);
  const isGloveDonningNeedingHw =
    (action.setsGlove === "clean" || action.setsGlove === "sterile") &&
    matchingTiliks.some((t) => t.requiresHandwashBefore);

  const isAfterInitialHandwash =
    initialHwStep !== null &&
    action.category === "pemeriksaan" &&
    (matchingTiliks.length === 0 ||
      matchingTiliks.every((t) => t.stepNumber >= initialHwStep));

  const needsHandwash =
    !action.setsHandwash &&
    action.category !== "komunikasi" &&
    action.category !== "posisi_privasi" &&
    action.category !== "penutup" &&
    ((action.category === "pemeriksaan" &&
      (matchingTiliks.some((t) => t.requiresHandwashBefore) || isAfterInitialHandwash)) ||
      (action.category === "alat" && matchingTiliks.some((t) => t.requiresHandwashBefore)) ||
      isGloveDonningNeedingHw);

  if (needsHandwash && !currentState.handWashed) {
    const hwAct = findInitialHandwashAction(station);
    const hwLabel = hwAct ? hwAct.label : "Cuci Tangan 6 Langkah WHO";
    pushUniqueIssue({
      id: "disc_lupa_cuci_tangan_awal",
      severity: "mayor",
      category: "lupa_cuci_tangan",
      title: "Lupa Cuci Tangan Sebelum Tindakan Klinis",
      detail: `Langsung melakukan "${action.label}" tanpa melakukan cuci tangan aseptik/6 langkah WHO terlebih dahulu.`,
      guideMessage: `Sesuai daftar tilik FKUI: lakukan [${hwLabel}] terlebih dahulu sebelum menyiapkan alat steril atau menyentuh pasien.`
    });
  }

  // 4. Exposure / Privacy Permission Check
  // Only check on actual pemeriksaan actions, never on komunikasi/posisi_privasi/cuci_apd/penutup,
  // and do not stack a second tanpa_izin_pasien violation when general informed consent is already missing.
  const hasExposureStep = stationHasExposureAction(station);
  const needsExposure =
    action.category === "pemeriksaan" &&
    !action.setsExposure &&
    hasExposureStep &&
    matchingTiliks.some((t) => t.requiresExposureBefore);

  if (needsExposure && !currentState.clothingExposed && currentState.consentGiven) {
    const expAct = station.availableActions.find((a) => Boolean(a.setsExposure));
    const expLabel = expAct ? expAct.label : "Izin Membuka Pakaian Area Pemeriksaan";
    pushUniqueIssue({
      id: "disc_tanpa_izin_buka_pakaian",
      severity: "minor",
      category: "tanpa_izin_pasien",
      title: "Belum Meminta Izin Membuka Pakaian Area Pemeriksaan",
      detail: `Melakukan "${action.label}" saat pakaian area pemeriksaan masih tertutup / belum tercatat izin membuka pakaian pasien.`,
      guideMessage: `Ingat meminta izin dan melakukan [${expLabel}] agar area pemeriksaan terpapar dengan tetap menjaga privasi pasien.`
    });
  }

  // 5. Required Patient Position Check (only on pemeriksaan; single station-wide ID disc_salah_posisi_pasien)
  if (action.category === "pemeriksaan") {
    for (const tilik of matchingTiliks) {
      if (tilik.requiredPositions && tilik.requiredPositions.length > 0) {
        const targetPositions = tilik.requiredPositions;
        const satisfiesItself =
          action.setsPosition && targetPositions.includes(action.setsPosition);
        const isCompatibleSeatedNgt =
          station.id === "ngt" &&
          currentState.patientPosition === "duduk_pemeriksaan" &&
          targetPositions.includes("semi_fowler");

        if (
          !satisfiesItself &&
          !isCompatibleSeatedNgt &&
          !targetPositions.includes(currentState.patientPosition)
        ) {
          const expectedPosText = targetPositions.map((p) => POSITION_LABELS[p]).join(" / ");
          const currentPosText = POSITION_LABELS[currentState.patientPosition];

          const isStillInConsultChair =
            currentState.patientPosition === "duduk_konsultasi" &&
            !targetPositions.includes("duduk_konsultasi");
          const isIncompatibleUprightProcedure =
            currentState.patientPosition === "duduk_pemeriksaan" &&
            targetPositions.every((p) => p !== "duduk_pemeriksaan" && p !== "semi_fowler") &&
            (station.id === "colok-dubur" ||
              station.id === "kateter" ||
              station.id === "intubasi");

          const posSeverity: "mayor" | "minor" =
            isStillInConsultChair || isIncompatibleUprightProcedure ? "mayor" : "minor";

          pushUniqueIssue({
            id: "disc_salah_posisi_pasien",
            severity: posSeverity,
            category: "salah_posisi_pasien",
            title:
              posSeverity === "mayor"
                ? `Salah Posisi Pasien (${currentPosText})`
                : `Variasi Posisi Tempat Tidur Kurang Ideal (${currentPosText})`,
            detail: `Melakukan "${action.label}" pada posisi ${currentPosText}, idealnya pasien diposisikan ${expectedPosText}.`,
            guideMessage: `Posisikan pasien ke [${expectedPosText}] agar pemeriksaan lebih optimal (posisi saat ini: ${currentPosText}).`
          });
          break;
        }
      }
    }
  }

  // 6. Required Glove / Sterility Check (never on komunikasi, posisi_privasi, cuci_apd, or penutup)
  if (!isNonExamFlowCategory) {
    for (const tilik of matchingTiliks) {
      if (!tilik.requiredGlove || tilik.requiredGlove === "bare") continue;
      const effectiveGlove = action.setsGlove ?? currentState.gloveState;

      if (tilik.requiredGlove === "sterile" && effectiveGlove !== "sterile") {
        pushUniqueIssue({
          id: "disc_sterilitas_handscoen",
          severity: "mayor",
          category: "pelanggaran_sterilitas",
          title: "Pelanggaran Sterilitas: Tanpa Handscoen Steril",
          detail: `Melakukan tindakan steril "${action.label}" dengan kondisi tangan: ${GLOVE_LABELS[currentState.gloveState]}.`,
          guideMessage:
            "Sesuai daftar tilik FKUI: kenakan [Handscoen Steril Bedah] terlebih dahulu sebelum melakukan tindakan steril ini."
        });
      } else if (
        tilik.requiredGlove === "clean" &&
        effectiveGlove !== "clean" &&
        effectiveGlove !== "sterile"
      ) {
        pushUniqueIssue({
          id: "disc_sterilitas_handscoen",
          severity: "mayor",
          category: "pelanggaran_sterilitas",
          title: "Tidak Memakai Sarung Tangan Pemeriksaan",
          detail: `Melakukan "${action.label}" tanpa mengenakan handscoen bersih.`,
          guideMessage:
            "Sesuai daftar tilik FKUI: kenakan [Handscoen Bersih] terlebih dahulu sebelum melakukan prosedur ini."
        });
      }
    }
  }

  // 7. True Clinical-Validity / Patient-Safety Sequence Errors ONLY
  if (!isNonExamFlowCategory) {
    const seqIssue = checkTrueClinicalSequenceViolation({
      station,
      performed,
      action
    });
    if (seqIssue) {
      pushUniqueIssue(seqIssue);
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
  overrideReadout?: string;
  studentUtterance?: string;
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
    elapsedSec,
    overrideReadout,
    studentUtterance
  } = params;

  const issues = inspectActionViolations({
    station,
    currentState,
    performed,
    action
  });

  if (mode === "terpandu") {
    const blockingIssues = issues.filter(isGuideBlockingIssue);
    if (blockingIssues.length > 0) {
      return {
        blockedByGuide: true,
        guideMessage: stripEmDash(blockingIssues[0].guideMessage),
        nextState: currentState,
        nextPerformed: performed,
        nextDiscrepancies: discrepancies,
        readoutText: currentState.lastReadout
      };
    }
  }

  // In mode === "osce_real" (or mode === "terpandu" with no critical blocking violations):
  // Mutate 3D room state immediately; gently remind non-blocking pose/exposure notes in terpandu,
  // or silently record deduplicated discrepancies in osce_real.
  const { nextState, readoutText } = mutateRoomStateForAction(
    station,
    activeCase,
    currentState,
    action,
    overrideReadout
  );

  const gentleGuideNote =
    mode === "terpandu" && issues.length > 0 ? stripEmDash(issues[0].guideMessage) : undefined;
  const effectiveReadout = gentleGuideNote
    ? stripEmDash(`${readoutText} (Ingat: ${gentleGuideNote})`)
    : readoutText;
  const finalNextState: OsceRoomState = gentleGuideNote
    ? { ...nextState, lastReadout: effectiveReadout }
    : nextState;

  const nextPerformed: PerformedActionRecord[] = [
    ...performed,
    {
      seq: performed.length + 1,
      actionId: action.id,
      actionLabel: stripEmDash(action.label),
      timestampSec: Math.max(0, Math.round(elapsedSec)),
      ...(studentUtterance ? { studentUtterance: stripEmDash(studentUtterance) } : {}),
      revealedReadout: stripEmDash(readoutText)
    }
  ];

  const nextDiscrepancies = [...discrepancies];

  if (mode === "osce_real") {
    for (const issue of issues) {
      if (!nextDiscrepancies.some((d) => d.id === issue.id)) {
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
    guideMessage: gentleGuideNote,
    nextState: finalNextState,
    nextPerformed,
    nextDiscrepancies,
    readoutText: effectiveReadout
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

const GENERIC_TILIK_WORDS = new Set([
  ...INDONESIAN_STOPWORDS,
  "pemeriksaan",
  "pasien",
  "prosedur",
  "tindakan",
  "melakukan",
  "evaluasi",
  "sesuai",
  "panduan",
  "langkah",
  "dokter",
  "tangan",
  "daerah",
  "regio",
  "area",
  "bagian",
  "secara",
  "hingga",
  "setelah",
  "sebelum",
  "dengan",
  "menggunakan",
  "meminta",
  "memastikan",
  "menilai"
]);

function normalizeTranscriptWithSttVariants(rawText: string): string {
  const base = normalizeText(rawText);
  if (!base) return "";

  return base
    .replace(/\b(sprinkle|spingter|spinkter|sfinkter|spin\s+ter)\b/g, "sfingter")
    .replace(/\b(lampu|ampulla|ampul)\b/g, "ampula")
    .replace(/\b(postat|poster|prostata)\b/g, "prostat")
    .replace(/\b(telaga|keraba)\b/g, "teraba")
    .replace(/\b(handskun|hanskun|henskun|sarung\s+tangan)\b/g, "handscoen")
    .replace(/\b(kassa)\b/g, "kasa")
    .replace(/\b(seka\s+anus|lap\s+anus|usap\s+anus|membersihkan\s+anus)\b/g, "bersihkan anus kasa")
    .replace(/\b(tarik\s+nafas|napas\s+dalam|nafas\s+dalam)\b/g, "tarik napas")
    .replace(/\b(mengedan)\b/g, "mengejan")
    .replace(/\b(okultasi)\b/g, "auskultasi")
    .replace(/\b(alen)\b/g, "allen")
    .replace(/\b(akuabides)\b/g, "aquabidest")
    .replace(/\b(mokosa)\b/g, "mukosa")
    .replace(/\b(sirkus)\b/g, "sulkus")
    .replace(/\b(sekitar\s+anus|peri\s+anal)\b/g, "perianal");
}

function hasTranscriptEvidenceForTilik(
  station: StationDefinition,
  tilik: ConciseTilikItem,
  normTranscript: string
): boolean {
  if (!normTranscript || normTranscript.length < 6) return false;

  const idAndLabel = `${tilik.id} ${tilik.label}`.toLowerCase();

  // 1. Targeted clinical & STT-tolerant checkpoint patterns
  if (/salam|identitas/.test(idAndLabel) && !/consent/.test(idAndLabel)) {
    if (
      /\b(selamat\s+(pagi|siang|sore|malam)|perkenalkan|dokter\s+muda|nama\s+(bapak|ibu|pasien|lengkap)|tanggal\s+lahir|identitas)\b/.test(
        normTranscript
      )
    ) {
      return true;
    }
  }

  if (/consent|persetujuan/.test(idAndLabel)) {
    if (
      /\b(izin|persetujuan|bersedia|setuju|informed\s+consent|jelaskan\s+prosedur|tujuan\s+pemeriksaan)\b/.test(
        normTranscript
      )
    ) {
      return true;
    }
  }

  if (/posisi|paparan|privasi/.test(idAndLabel)) {
    if (
      /\b(berbaring|telentang|miring\s+kiri|litotomi|dorsal\s+recumbent|semi\s+fowler|sniffing|duduk\s+tegak|buka\s+(baju|pakaian|celana)|turunkan\s+celana|tirai)\b/.test(
        normTranscript
      )
    ) {
      return true;
    }
  }

  if (/cuci/.test(idAndLabel) && !/akhir|lepas|penutup/.test(idAndLabel)) {
    if (/\b(cuci\s+tangan|handrub|handwash|6\s+langkah|enam\s+langkah|wastafel)\b/.test(normTranscript)) {
      return true;
    }
  }

  if (/handscoen/.test(idAndLabel) && !/cek_handscoen|lepas/.test(idAndLabel)) {
    if (/\b(pakai\s+handscoen|kenakan\s+handscoen|handscoen\s+(bersih|steril))\b/.test(normTranscript)) {
      return true;
    }
  }

  if (/inspeksi_perianal/.test(idAndLabel)) {
    if (
      /\b(inspeksi\s+perianal|perianal|hemoroid\s+eksterna|fisura|fistula|lihat\s+anus)\b/.test(
        normTranscript
      )
    ) {
      return true;
    }
  }

  if (/jeli_pelumas|lubrikasi/.test(idAndLabel)) {
    if (/\b(jeli|gel|pelumas|lubrikan|lubrikasi)\b/.test(normTranscript)) {
      return true;
    }
  }

  if (/insersi_rektum/.test(idAndLabel)) {
    if (
      /\b(sfingter|ampula|tarik\s+napas|mengejan|tonus|mukosa\s+(licin|rektum|rekti)|masukkan\s+(jari|telunjuk))\b/.test(
        normTranscript
      )
    ) {
      return true;
    }
  }

  if (/evaluasi_prostat/.test(idAndLabel)) {
    const mentionsProstate = /\bprostat\b/.test(normTranscript);
    const mentionsEvalFinding =
      /\b(jam\s+12|kenyal|simetris|sulkus|lobus|permukaan|licin|rata|nodul|teraba|nyeri\s+tekan|ukuran|pole|polus|raba\s+prostat|evaluasi\s+prostat)\b/.test(
        normTranscript
      );
    if (mentionsProstate && mentionsEvalFinding) {
      return true;
    }
  }

  if (/cek_handscoen_kasa/.test(idAndLabel)) {
    if (
      /\b(kasa|bersihkan\s+anus|keluarkan\s+jari|tarik\s+jari|feses|darah|lendir)\b/.test(
        normTranscript
      )
    ) {
      return true;
    }
  }

  if (/lepas_cuci_akhir|cuci_tangan_akhir|penutup|laporan_penutup/.test(idAndLabel)) {
    if (
      /\b(lepas\s+handscoen|cuci\s+tangan\s+(akhir|lagi|kembali|sesudah|setelah|penutup)|rapikan\s+(alat|pakaian)|pakai\s+(celana|pakaian|baju)\s+kembali|berpakaian\s+kembali|terima\s+kasih|kesimpulan|edukasi)\b/.test(
        normTranscript
      )
    ) {
      return true;
    }
  }

  // 2. General multi-keyword match across tilik label/criteria & action labels
  const actionText = (tilik.satisfiedByActions || [])
    .map((id) => station.availableActions.find((a) => a.id === id)?.label || "")
    .join(" ");
  const rawTokens = normalizeTranscriptWithSttVariants(
    `${tilik.label} ${tilik.criteria} ${actionText}`
  )
    .split(" ")
    .filter((tok) => tok.length >= 4 && !GENERIC_TILIK_WORDS.has(tok));

  const distinctiveTokens = Array.from(new Set(rawTokens));
  if (distinctiveTokens.length === 0) return false;

  const matchedTokens = distinctiveTokens.filter((tok) => normTranscript.includes(tok));
  if (matchedTokens.length >= 2) {
    return true;
  }
  if (
    distinctiveTokens.length <= 2 &&
    matchedTokens.length === 1 &&
    matchedTokens[0].length >= 6
  ) {
    return true;
  }

  return false;
}

function isMinorOrClosingTilikStep(
  station: StationDefinition,
  tilik: ConciseTilikItem,
  atLeastSixtyPercentPerformed: boolean
): boolean {
  if (tilik.stepNumber === station.tilikItems.length) {
    return true;
  }
  if (!atLeastSixtyPercentPerformed) {
    return false;
  }
  if (tilik.stepNumber >= station.tilikItems.length - 1) {
    return true;
  }
  const combined = `${tilik.id} ${tilik.label}`.toLowerCase();
  if (
    /penutup|akhir|lepas|rapikan|edukasi|laporan|posisi|paparan|privasi|hangat|fiksasi|dressing|bersihkan|salam/.test(
      combined
    )
  ) {
    return true;
  }
  const actionIds = tilik.satisfiedByActions || [];
  if (
    actionIds.length > 0 &&
    actionIds.every((id) => {
      const act = station.availableActions.find((a) => a.id === id);
      return act ? act.category !== "pemeriksaan" : false;
    })
  ) {
    return true;
  }
  return false;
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

  // Chronological replay to audit per-action major prerequisites without cascading penalties
  let replayState = createInitialRoomState(station, activeCase);
  const replayPerformed: PerformedActionRecord[] = [];
  const violatedActionIds = new Map<string, string>();
  const seenReplayMajorIssueIds = new Set<string>();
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
    const firstNewMajorIssue = issues.find(
      (iss) => iss.severity === "mayor" && !seenReplayMajorIssueIds.has(iss.id)
    );
    if (firstNewMajorIssue && !violatedActionIds.has(act.id)) {
      seenReplayMajorIssueIds.add(firstNewMajorIssue.id);
      violatedActionIds.set(act.id, firstNewMajorIssue.title);
    }
    replayState = mutateRoomStateForAction(station, activeCase, replayState, act).nextState;
    replayPerformed.push(rec);
  }

  const finalDiscrepancies: SilentDiscrepancy[] = [];
  const existingDiscIds = new Set<string>();
  for (const d of discrepancies) {
    if (!existingDiscIds.has(d.id)) {
      existingDiscIds.add(d.id);
      finalDiscrepancies.push(d);
    }
  }
  const evalTimestamp = Math.max(0, Math.round(elapsedSec));
  const normTranscript = normalizeTranscriptWithSttVariants(essayText);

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
      const slots = getTilikActionSlots(station, tilik);
      const performedIds = new Set(performed.map((p) => p.actionId));
      const missingLabels = slots
        .filter((slot) => !slot.some((id) => performedIds.has(id)))
        .map((slot) => {
          const act = station.availableActions.find((a) => a.id === slot[0]);
          return act ? stripEmDash(act.shortLabel || act.label) : slot[0];
        })
        .filter(Boolean);
      const missingSuffix =
        missingLabels.length > 0
          ? `; belum: ${missingLabels.slice(0, 3).join(", ")}`
          : "";
      return {
        tilikId: tilik.id,
        stepNumber: tilik.stepNumber,
        label: stripEmDash(tilik.label),
        score: 1,
        note: stripEmDash(
          `Dilakukan sebagian (${status.completedSlots}/${status.totalSlots} sub-langkah${missingSuffix}).`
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

  const evidencedRowCount = station.tilikItems.filter((tilik) => {
    const row = rowGrades.find((r) => r.tilikId === tilik.id);
    if (row && row.score > 0) return true;
    return !tilik.evaluatedFromEssay && hasTranscriptEvidenceForTilik(station, tilik, normTranscript);
  }).length;
  const stationPerformedRatio =
    station.tilikItems.length > 0 ? evidencedRowCount / station.tilikItems.length : 0;
  const atLeastSixtyPercentPerformed = stationPerformedRatio >= 0.6;

  // Evaluation-time ONLY: append genuinely skipped checkpoints not evidenced in actions or transcript
  for (const tilik of station.tilikItems) {
    if (tilik.evaluatedFromEssay) continue;
    const row = rowGrades.find((r) => r.tilikId === tilik.id);
    if (!row || row.score > 0) continue;

    // Do not mark as langkah_terlewat if spoken/typed console transcript contains clear evidence
    if (hasTranscriptEvidenceForTilik(station, tilik, normTranscript)) {
      continue;
    }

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
      const skipSeverity: "mayor" | "minor" = isMinorOrClosingTilikStep(
        station,
        tilik,
        atLeastSixtyPercentPerformed
      )
        ? "minor"
        : "mayor";
      finalDiscrepancies.push({
        id: discId,
        timestampSec: evalTimestamp,
        severity: skipSeverity,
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

      // AI Examiner is the primary granular grader (can award 0, 1 for partial sub-items, or 2 for complete)
      if (performed.length === 0 && !hasEssayContent) {
        return detRow;
      }
      const fallbackNote =
        aiRow.score > detRow.score
          ? "Terpenuhi secara klinis berdasarkan evaluasi penguji AI atas tindakan dan transkrip."
          : aiRow.score < detRow.score
            ? "Dilakukan sebagian berdasarkan rincian tindakan dan ucapan mahasiswa."
            : detRow.note;
      return {
        ...detRow,
        score: aiRow.score,
        note: aiRow.note || fallbackNote
      };
    });

    const rawDismissed = (data as { dismissedDiscrepancyIds?: unknown }).dismissedDiscrepancyIds;
    const dismissedIds = new Set<string>(
      Array.isArray(rawDismissed)
        ? rawDismissed.filter((item): item is string => typeof item === "string")
        : []
    );

    // Automatically clear any langkah_terlewat / closing-handwash skip card for rows credited with score > 0
    for (const row of mergedRows) {
      if (row.score > 0) {
        dismissedIds.add(`disc_skip_tilik_${row.tilikId}`);
        dismissedIds.add(`disc_skip_closing_hw_${row.tilikId}`);
      }
    }

    const reconciledDiscrepancies = deterministic.discrepancies.filter(
      (d) => !dismissedIds.has(d.id)
    );

    const totalScore = mergedRows.reduce((acc, r) => acc + r.score, 0);
    const maxScore = station.tilikItems.length * 2;
    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const mayorBypassCount = reconciledDiscrepancies.filter(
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
      discrepancies: reconciledDiscrepancies,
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
