export type StationId =
  | "radiologi"
  | "pf-prekordial"
  | "ekg"
  | "pf-gastro"
  | "pf-uronefro"
  | "colok-dubur"
  | "ngt"
  | "kateter"
  | "intubasi"
  | "agd"
  | "bss"
  | "resep";

export type SimMode = "terpandu" | "osce_real";

export type PatientPosition =
  | "duduk_konsultasi"
  | "telentang_datar"
  | "telentang_30"
  | "telentang_lutut_fleksi"
  | "duduk_pemeriksaan"
  | "semi_fowler"
  | "miring_kiri_lld"
  | "dorsal_recumbent"
  | "sniffing_airway";

export type GloveState = "bare" | "clean" | "sterile";

export type ToolId =
  | "none"
  | "stethoscope"
  | "ecg_leads"
  | "ngt_tube"
  | "syringe_50"
  | "catheter_set"
  | "syringe_aqua"
  | "syringe_nacl_trap"
  | "laryngoscope_left"
  | "laryngoscope_right_trap"
  | "ambu_bag"
  | "ett_tube"
  | "agd_syringe"
  | "suture_kit"
  | "lidocaine_syringe"
  | "lubricant_gel"
  | "alcohol_swab"
  | "povidone_swab"
  | "sterile_drape"
  | "xray_film"
  | "rx_pen";

export type ActionCategory =
  | "komunikasi"
  | "posisi_privasi"
  | "cuci_apd"
  | "alat"
  | "pemeriksaan"
  | "penutup";

export interface StationAction {
  id: string;
  label: string;
  shortLabel?: string;
  category: ActionCategory;
  /** Target zone ID on the 3D Anatomy scene so hands & tools animate there */
  sceneTarget: string;
  /** Tool held by 3D articulated hand during this action */
  toolUsed?: ToolId;
  /** Sets patient pose if this action commands the patient to change position */
  setsPosition?: PatientPosition;
  /** Sets clothing exposure if asking patient to lift/open garment */
  setsExposure?: boolean;
  /** Sets privacy curtain / sterile drape */
  setsDrape?: boolean;
  /** Sets handwash state */
  setsHandwash?: boolean;
  /** Sets hand warming state */
  setsHandsWarmed?: boolean;
  /** Sets glove state */
  setsGlove?: GloveState;
  /** Visual marker added to 3D rig once performed */
  addsVisualFlag?: string;
  /** Clinical readout / patient response shown on the live readout bar when performed */
  clinicalReadout: string;
  /** True if this action is a realistic OSCE mistake/trap (e.g. NaCl for catheter balloon, right-hand laryngoscope) */
  isTrapAction?: boolean;
  trapWarningNote?: string;
}

/**
 * Concise official FKUI Daftar Tilik checkpoint!
 * Keep strictly aligned to the actual tilik (8-14 concise rows per station, never bloated).
 */
export interface ConciseTilikItem {
  id: string;
  stepNumber: number;
  /** Short, direct tilik checkpoint label */
  label: string;
  /** 1-line description of what counts for score 2 */
  criteria: string;
  /** Action IDs that satisfy this tilik row (empty if graded from Essay/Prescription) */
  satisfiedByActions?: string[];
  /** Evaluated from final Essay / Prescription text instead of room click */
  evaluatedFromEssay?: boolean;
  /** Keywords expected in essay for deterministic grading */
  essayKeywords?: string[];
  /** Silent-bypass audit rules: prerequisites that SHOULD already be done when executing this step */
  requiresHandwashBefore?: boolean;
  requiresConsentBefore?: boolean;
  requiresExposureBefore?: boolean;
  requiredPositions?: PatientPosition[];
  requiredGlove?: GloveState;
  /** Tilik item IDs that MUST happen BEFORE this item (e.g. auskultasi before palpasi in Abdomen) */
  mustComeAfterTilikIds?: string[];
}

export interface ClinicalCaseScenario {
  id: string;
  stationId: StationId;
  title: string;
  blindTitle: string;
  patientName: string;
  age: number;
  sex: "Laki-laki" | "Perempuan";
  dob: string;
  mrn: string;
  chiefComplaint: string;
  vitals: {
    bp: string;
    hr: string;
    rr: string;
    temp: string;
    spo2?: string;
  };
  historyBrief: string;
  doorInstruction: string;
  /** Specific clinical findings per actionId when performed on this patient */
  findingsByAction?: Record<string, string>;
  /** Radiology specific fields (when stationId === 'radiologi') */
  radiology?: {
    organCategory: "toraks" | "muskuloskeletal" | "abdomen" | "urologi";
    modality: string;
    projection: string;
    isEnrichment?: boolean;
    isEmergency?: boolean;
    imagePath: string;
    companionImagePath?: string;
    companionLabel?: string;
    width: number;
    height: number;
    markerText: string;
    ctrValid: boolean;
    ctrInvalidReason?: string;
    ctrPercent?: number | null;
    conciseExpectedPoints: {
      proyeksiKelayakan: string;
      temuanInti: string;
      kesanDiagnosis: string;
    };
    sampleEssay: string;
    rois?: Array<{
      id: string;
      label: string;
      x: number;
      y: number;
      r: number;
      finding: string;
    }>;
  };
  /** Prescription specific fields (when stationId === 'resep') */
  prescription?: {
    weightKg?: string;
    allergyHistory: string;
    diagnosis: string;
    expectedDrugsSummary: string;
    samplePrescription: string;
  };
  /** Expected concise oral/written conclusion at end of PF/Procedure station */
  expectedSummary: string;
  vivaQuestion: string;
  vivaAnswerKey: string;
}

export interface StationDefinition {
  id: StationId;
  number: number;
  title: string;
  shortTitle: string;
  track: "Track A" | "Track B" | "Interpretasi & Tertulis";
  category: "Interpretasi & Resep" | "Pemeriksaan Fisik" | "Prosedur & Bedah";
  durationSec: number;
  summary: string;
  /** Type of interactive 3D Anatomy rig rendered on stage */
  anatomyRigKind:
    | "radiology_lightbox"
    | "thorax_precordial"
    | "ecg_12lead"
    | "abdomen_gastro"
    | "uronephro"
    | "rectal_dre"
    | "nasogastric_ngt"
    | "catheter_foley"
    | "airway_intubation"
    | "arterial_agd"
    | "suture_bss"
    | "prescription_desk";
  requiresEssayReport: boolean;
  essayPromptLabel: string;
  essayPlaceholder: string;
  tilikItems: ConciseTilikItem[];
  availableActions: StationAction[];
  cases: ClinicalCaseScenario[];
}

export interface PerformedActionRecord {
  seq: number;
  actionId: string;
  actionLabel: string;
  timestampSec: number;
  /** Verbatim student utterance that triggered this action (for partial AI grading) */
  studentUtterance?: string;
  /** Mention-scoped clinical readout actually revealed to the student */
  revealedReadout?: string;
}

export interface SilentDiscrepancy {
  id: string;
  timestampSec: number;
  severity: "mayor" | "minor";
  category:
    | "lupa_cuci_tangan"
    | "tanpa_izin_pasien"
    | "salah_posisi_pasien"
    | "pelanggaran_sterilitas"
    | "urutan_terbalik"
    | "jebakan_alat_prosedur"
    | "langkah_terlewat";
  title: string;
  detail: string;
}

export interface TilikRowGrade {
  tilikId: string;
  stepNumber: number;
  label: string;
  score: 0 | 1 | 2;
  note: string;
}

export interface StationEvaluationResult {
  stationId: StationId;
  caseId: string;
  mode: SimMode;
  rowGrades: TilikRowGrade[];
  totalScore: number;
  maxScore: number;
  percentage: number;
  globalRating: "Superior" | "Lulus" | "Borderline" | "Tidak Lulus";
  passed: boolean;
  discrepancies: SilentDiscrepancy[];
  overallFeedback: string;
  idealReferenceText: string;
  vivaQuestion: string;
  usedAi: boolean;
  modelUsed?: string;
}

export interface OsceRoomState {
  patientPosition: PatientPosition;
  clothingExposed: boolean;
  drapePlaced: boolean;
  handWashed: boolean;
  handsWarmed: boolean;
  consentGiven: boolean;
  identityVerified: boolean;
  gloveState: GloveState;
  activeTool: ToolId;
  activeSceneTarget: string;
  visualFlags: string[];
  lastReadout: string;
}
