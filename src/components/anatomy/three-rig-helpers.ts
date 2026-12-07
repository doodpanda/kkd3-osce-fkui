import * as THREE from "three";
import type {
  GloveState,
  OsceRoomState,
  PatientPosition,
  StationDefinition,
  ToolId,
} from "@/types/osce";

/* -------------------------------------------------------------------------- */
/* 1. Neutral Zero-Spoiler Physical Anatomy & Equipment Labels (All 45 IDs)   */
/* -------------------------------------------------------------------------- */

export const NEUTRAL_ANATOMY_ZONE_LABELS: Record<string, string> = {
  chair_dialog: "Kursi Konsultasi Pasien",
  sink_faucet: "Wastafel Klinis & Keran",
  glove_box_clean: "Kotak Handscoen Pemeriksaan",
  glove_pack_sterile: "Kemasan Handscoen Steril",
  instrument_tray: "Troli Instrumen Mayo",
  bed_position_control: "Panel Posisi Bed Periksa",
  patient_gown: "Pakaian Pemeriksaan Pasien",
  sterile_drape_zone: "Area Lapang Tindakan / Duk",
  lightbox_frame: "Iluminator Radiografi Dinding",
  rx_desk: "Meja Konsultasi & Blanko Resep",
  head_mouth_airway: "Regio Oral & Nasofaring",
  nose_ear_xiphoid: "Garis Anatomi Hidung-Telinga-Xiphoid",
  vocal_cords: "Aksis Orofaring & Rima Glotis",
  neck_trachea: "Regio Servikal Anterior & Trakea",
  chest_inspect: "Dinding Toraks Anterior",
  ictus_cordis_ics5: "ICS V Linea Midklavikularis Kiri",
  valve_aorta_ics2r: "ICS II Linea Parasternalis Kanan",
  valve_pulmonal_ics2l: "ICS II Linea Parasternalis Kiri",
  valve_tricuspid_ics4l: "ICS IV Linea Parasternalis Kiri",
  valve_mitral_apex: "Apeks Kordis (ICS V MCL Kiri)",
  heart_percussion: "Batas Prekordial Kanan-Kiri",
  limbs_ecg: "Pergelangan Ekstremitas Bilateral",
  chest_v1_v6: "Dinding Prekordial Sadapan V1-V6",
  ecg_monitor: "Unit Monitor & Mesin EKG",
  lungs_5point: "Lapang Paru Anterior Bilateral",
  epigastrium: "Regio Epigastrium / Subxiphoid",
  abdomen_umbilicus: "Regio Umbilikalis",
  abdomen_4quad: "Empat Kuadran Dinding Abdomen",
  liver_ruq: "Hipokondrium Kanan (RUQ)",
  spleen_schuffner: "Hipokondrium Kiri - Garis Schuffner",
  mcburney_rlq: "Titik McBurney (Kuadran Kanan Bawah)",
  suprapubic_bladder: "Regio Suprapubik",
  flank_ballottement: "Regio Lumbal / Flank Bilateral",
  back_cva: "Sudut Kostovertebra Posterior (CVA)",
  legs_pretibial: "Regio Pretibial Tungkai Bawah",
  perianal_rectum: "Regio Perianal & Kanalis Analis",
  prostate_anterior: "Dinding Anterior Kanalis Rektum",
  wrist_allen_test: "Pergelangan Tangan Volar Distal",
  radial_artery_puncture: "Sulcus Arteri Radialis Distal",
  ice_container: "Wadah Pendingin Spesimen (0-4 C)",
  urethral_meatus: "Regio Perineum / Meatus Eksternus",
  catheter_balloon_port: "Port Cabang Kateter",
  thigh_fixation: "Regio Femoralis Proksimal",
  wound_center_asepsis: "Sentral Regio Laserasi Antebrachii",
  wound_edges_suture: "Tepi Regio Laserasi Antebrachii",
};

/* -------------------------------------------------------------------------- */
/* 2. Camera Presets & Tool Quick-Picker Definitions                          */
/* -------------------------------------------------------------------------- */

export type CameraPresetId =
  | "pov_dokter"
  | "toraks_abdomen"
  | "kepala_airway"
  | "pelvis_perianal"
  | "ruang_utuh";

export interface CameraPresetSpec {
  id: CameraPresetId;
  label: string;
  target: [number, number, number];
  theta: number;
  phi: number;
  radius: number;
}

export const CAMERA_PRESETS: CameraPresetSpec[] = [
  {
    id: "pov_dokter",
    label: "POV Dokter",
    target: [0.12, 0.84, -0.22],
    theta: 0.24,
    phi: 0.98,
    radius: 2.38,
  },
  {
    id: "toraks_abdomen",
    label: "Toraks & Abdomen",
    target: [-0.14, 0.86, -0.15],
    theta: 0.12,
    phi: 0.74,
    radius: 1.28,
  },
  {
    id: "kepala_airway",
    label: "Kepala / Airway",
    target: [-0.56, 0.94, -0.15],
    theta: -0.28,
    phi: 0.84,
    radius: 1.15,
  },
  {
    id: "pelvis_perianal",
    label: "Pelvis / Perianal",
    target: [0.22, 0.84, -0.12],
    theta: 0.44,
    phi: 0.92,
    radius: 1.26,
  },
  {
    id: "ruang_utuh",
    label: "Ruang Utuh",
    target: [-0.08, 0.85, -0.32],
    theta: 0.34,
    phi: 1.02,
    radius: 3.45,
  },
];

export type QuickToolSlot =
  | "auto_hand"
  | "stethoscope"
  | "prep_agent"
  | "procedure_tool";

export function resolveQuickToolId(
  slot: QuickToolSlot,
  station: StationDefinition
): ToolId {
  if (slot === "auto_hand") return "none";
  if (slot === "stethoscope") return "stethoscope";
  if (slot === "prep_agent") {
    switch (station.id) {
      case "colok-dubur":
      case "ngt":
      case "kateter":
        return "lubricant_gel";
      case "bss":
        return "povidone_swab";
      case "agd":
        return "alcohol_swab";
      default:
        return "lubricant_gel";
    }
  }
  switch (station.id) {
    case "radiologi":
      return "xray_film";
    case "resep":
      return "rx_pen";
    case "ekg":
      return "ecg_leads";
    case "ngt":
      return "ngt_tube";
    case "kateter":
      return "catheter_set";
    case "intubasi":
      return "laryngoscope_left";
    case "agd":
      return "agd_syringe";
    case "bss":
      return "suture_kit";
    default:
      return "stethoscope";
  }
}

/* -------------------------------------------------------------------------- */
/* 3. Procedural Clinical Textures (CanvasTexture)                            */
/* -------------------------------------------------------------------------- */

function createFloorTileTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = isLight ? "#e6e8ec" : "#1c2633";
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = isLight ? "#cfd5de" : "#273547";
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, 125, 125);
    ctx.strokeRect(129.5, 1.5, 125, 125);
    ctx.strokeRect(1.5, 129.5, 125, 125);
    ctx.strokeRect(129.5, 129.5, 125, 125);

    ctx.fillStyle = isLight ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.025)";
    ctx.fillRect(4, 4, 120, 120);
    ctx.fillRect(132, 132, 120, 120);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 6);
  return tex;
}

function createXrayFilmTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0b1520";
    ctx.fillRect(0, 0, 256, 320);

    // Illuminated lung fields
    const drawLung = (cx: number, rx: number) => {
      const grad = ctx.createRadialGradient(cx, 145, 10, cx, 145, 95);
      grad.addColorStop(0, "#102233");
      grad.addColorStop(0.75, "#234660");
      grad.addColorStop(1, "#7bb5d4");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, 148, rx, 92, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawLung(86, 52);
    drawLung(170, 52);

    // Mediastinum & cardiac silhouette
    ctx.fillStyle = "#b8e1f5";
    ctx.beginPath();
    ctx.ellipse(138, 178, 42, 48, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(118, 36, 20, 140);

    // Rib arcs
    ctx.strokeStyle = "rgba(210, 242, 255, 0.5)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const y = 74 + i * 24;
      ctx.beginPath();
      ctx.arc(88, y + 18, 48, Math.PI * 1.08, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(168, y + 18, 48, Math.PI * 1.12, Math.PI * 1.92);
      ctx.stroke();
    }

    // Anatomical R marker
    ctx.fillStyle = "#e6faff";
    ctx.font = "bold 24px monospace";
    ctx.fillText("R", 26, 44);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEcgScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#07111a";
    ctx.fillRect(0, 0, 256, 160);

    ctx.strokeStyle = "rgba(34, 184, 207, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 160);
      ctx.stroke();
    }
    for (let y = 0; y < 160; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }

    // Lead II green ECG trace
    ctx.strokeStyle = "#40e878";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const beats = [16, 92, 168];
    ctx.moveTo(0, 58);
    for (const bx of beats) {
      ctx.lineTo(bx, 58);
      ctx.lineTo(bx + 7, 51);
      ctx.lineTo(bx + 14, 58);
      ctx.lineTo(bx + 20, 63);
      ctx.lineTo(bx + 25, 20);
      ctx.lineTo(bx + 30, 74);
      ctx.lineTo(bx + 35, 58);
      ctx.lineTo(bx + 47, 47);
      ctx.lineTo(bx + 58, 58);
    }
    ctx.lineTo(256, 58);
    ctx.stroke();

    // Plethysmograph cyan trace
    ctx.strokeStyle = "#38d9f5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 118);
    for (let x = 0; x <= 256; x += 4) {
      const phase = ((x % 64) / 64) * Math.PI * 2;
      const y = 116 - Math.max(0, Math.sin(phase)) * 18 - Math.sin(phase * 2) * 4;
      ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = "#40e878";
    ctx.font = "bold 18px monospace";
    ctx.fillText("II  78", 184, 28);
    ctx.fillStyle = "#38d9f5";
    ctx.fillText("99%", 196, 146);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* -------------------------------------------------------------------------- */
/* 4. Rig Interfaces & Joint Pose Definitions                                 */
/* -------------------------------------------------------------------------- */

export interface EulerTriplet {
  rx: number;
  ry: number;
  rz: number;
}

export interface PatientJointNames {
  lumbarSpine: THREE.Group;
  thoraxChest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  shoulderL: THREE.Group;
  upperArmL: THREE.Group;
  forearmL: THREE.Group;
  handL: THREE.Group;
  shoulderR: THREE.Group;
  upperArmR: THREE.Group;
  forearmR: THREE.Group;
  handR: THREE.Group;
  hipL: THREE.Group;
  thighL: THREE.Group;
  shinL: THREE.Group;
  footL: THREE.Group;
  hipR: THREE.Group;
  thighR: THREE.Group;
  shinR: THREE.Group;
  footR: THREE.Group;
}

export type JointKey = keyof PatientJointNames;

export interface PatientPoseTarget {
  rootPos: [number, number, number];
  /** Orthonormal local-to-world axes for `pelvisRoot`: X=PatientLeft, Y=Superior, Z=Anterior */
  axisLeft: [number, number, number];
  axisSuperior: [number, number, number];
  axisAnterior: [number, number, number];
  bedBackrestRad: number;
  bedKneeRad: number;
  jawOpenRad: number;
  joints: Record<JointKey, EulerTriplet>;
}

const ZERO_EULER: EulerTriplet = { rx: 0, ry: 0, rz: 0 };

function createDefaultJointMap(): Record<JointKey, EulerTriplet> {
  return {
    lumbarSpine: { ...ZERO_EULER },
    thoraxChest: { ...ZERO_EULER },
    neck: { ...ZERO_EULER },
    head: { ...ZERO_EULER },
    shoulderL: { ...ZERO_EULER },
    upperArmL: { rx: 0, ry: 0, rz: 0.1 },
    forearmL: { rx: -0.08, ry: 0, rz: 0 },
    handL: { ...ZERO_EULER },
    shoulderR: { ...ZERO_EULER },
    upperArmR: { rx: 0, ry: 0, rz: -0.1 },
    forearmR: { rx: -0.08, ry: 0, rz: 0 },
    handR: { ...ZERO_EULER },
    hipL: { ...ZERO_EULER },
    thighL: { rx: 0, ry: 0, rz: 0.04 },
    shinL: { ...ZERO_EULER },
    footL: { ...ZERO_EULER },
    hipR: { ...ZERO_EULER },
    thighR: { rx: 0, ry: 0, rz: -0.04 },
    shinR: { ...ZERO_EULER },
    footR: { ...ZERO_EULER },
  };
}

export function computePatientPoseTarget(
  position: PatientPosition,
  rigKind: StationDefinition["anatomyRigKind"]
): PatientPoseTarget {
  const joints = createDefaultJointMap();

  // Slightly abduct and supinate right forearm for AGD radial puncture or BSS suture when on bed
  const exposeRightForearm =
    (rigKind === "arterial_agd" || rigKind === "suture_bss") &&
    position !== "duduk_konsultasi";

  if (exposeRightForearm) {
    joints.upperArmR = { rx: -0.12, ry: -0.35, rz: -0.38 };
    joints.forearmR = { rx: -0.18, ry: -0.65, rz: 0 };
  }

  switch (position) {
    case "duduk_konsultasi": {
      // Seated upright on consultation chair [1.26, 0.50, -0.82] facing doctor & camera
      const fwd = new THREE.Vector3(0.58, 0, 0.814).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const left = new THREE.Vector3().crossVectors(up, fwd).normalize();
      joints.lumbarSpine = { rx: 0.04, ry: 0, rz: 0 };
      joints.thoraxChest = { rx: 0.03, ry: 0, rz: 0 };
      joints.upperArmL = { rx: -0.34, ry: 0, rz: 0.14 };
      joints.forearmL = { rx: -0.72, ry: 0, rz: -0.18 };
      joints.upperArmR = { rx: -0.34, ry: 0, rz: -0.14 };
      joints.forearmR = { rx: -0.72, ry: 0, rz: 0.18 };
      joints.thighL = { rx: -1.52, ry: 0, rz: 0.08 };
      joints.shinL = { rx: 1.52, ry: 0, rz: 0 };
      joints.thighR = { rx: -1.52, ry: 0, rz: -0.08 };
      joints.shinR = { rx: 1.52, ry: 0, rz: 0 };
      return {
        rootPos: [1.26, 0.52, -0.82],
        axisLeft: [left.x, left.y, left.z],
        axisSuperior: [up.x, up.y, up.z],
        axisAnterior: [fwd.x, fwd.y, fwd.z],
        bedBackrestRad: 0,
        bedKneeRad: 0,
        jawOpenRad: 0,
        joints,
      };
    }

    case "telentang_30": {
      joints.lumbarSpine = { rx: 0.24, ry: 0, rz: 0 };
      joints.thoraxChest = { rx: 0.28, ry: 0, rz: 0 };
      joints.neck = { rx: 0.12, ry: 0, rz: 0 };
      joints.upperArmL = { rx: -0.22, ry: 0, rz: 0.12 };
      joints.forearmL = { rx: -0.22, ry: 0, rz: 0 };
      if (!exposeRightForearm) {
        joints.upperArmR = { rx: -0.22, ry: 0, rz: -0.12 };
        joints.forearmR = { rx: -0.22, ry: 0, rz: 0 };
      }
      return {
        rootPos: [0.02, 0.81, -0.15],
        axisLeft: [0, 0, -1],
        axisSuperior: [-1, 0, 0],
        axisAnterior: [0, 1, 0],
        bedBackrestRad: -Math.PI / 6,
        bedKneeRad: 0,
        jawOpenRad: 0,
        joints,
      };
    }

    case "semi_fowler": {
      joints.lumbarSpine = { rx: 0.36, ry: 0, rz: 0 };
      joints.thoraxChest = { rx: 0.42, ry: 0, rz: 0 };
      joints.neck = { rx: 0.16, ry: 0, rz: 0 };
      joints.upperArmL = { rx: -0.38, ry: 0, rz: 0.14 };
      joints.forearmL = { rx: -0.35, ry: 0, rz: 0 };
      if (!exposeRightForearm) {
        joints.upperArmR = { rx: -0.38, ry: 0, rz: -0.14 };
        joints.forearmR = { rx: -0.35, ry: 0, rz: 0 };
      }
      joints.thighL = { rx: -0.16, ry: 0, rz: 0.05 };
      joints.shinL = { rx: 0.22, ry: 0, rz: 0 };
      joints.thighR = { rx: -0.16, ry: 0, rz: -0.05 };
      joints.shinR = { rx: 0.22, ry: 0, rz: 0 };
      return {
        rootPos: [0.02, 0.81, -0.15],
        axisLeft: [0, 0, -1],
        axisSuperior: [-1, 0, 0],
        axisAnterior: [0, 1, 0],
        bedBackrestRad: -Math.PI / 4,
        bedKneeRad: 0.14,
        jawOpenRad: 0.08,
        joints,
      };
    }

    case "telentang_lutut_fleksi": {
      joints.neck = { rx: 0.08, ry: 0, rz: 0 };
      joints.thighL = { rx: -0.82, ry: 0, rz: 0.06 };
      joints.shinL = { rx: 1.48, ry: 0, rz: 0 };
      joints.footL = { rx: -0.45, ry: 0, rz: 0 };
      joints.thighR = { rx: -0.82, ry: 0, rz: -0.06 };
      joints.shinR = { rx: 1.48, ry: 0, rz: 0 };
      joints.footR = { rx: -0.45, ry: 0, rz: 0 };
      return {
        rootPos: [0.06, 0.81, -0.15],
        axisLeft: [0, 0, -1],
        axisSuperior: [-1, 0, 0],
        axisAnterior: [0, 1, 0],
        bedBackrestRad: -0.08,
        bedKneeRad: 0.18,
        jawOpenRad: 0,
        joints,
      };
    }

    case "dorsal_recumbent": {
      joints.neck = { rx: 0.12, ry: 0, rz: 0 };
      joints.thighL = { rx: -0.96, ry: -0.18, rz: 0.46 };
      joints.shinL = { rx: 1.56, ry: 0, rz: 0 };
      joints.footL = { rx: -0.42, ry: 0, rz: 0 };
      joints.thighR = { rx: -0.96, ry: 0.18, rz: -0.46 };
      joints.shinR = { rx: 1.56, ry: 0, rz: 0 };
      joints.footR = { rx: -0.42, ry: 0, rz: 0 };
      return {
        rootPos: [0.10, 0.81, -0.15],
        axisLeft: [0, 0, -1],
        axisSuperior: [-1, 0, 0],
        axisAnterior: [0, 1, 0],
        bedBackrestRad: -0.14,
        bedKneeRad: 0,
        jawOpenRad: 0,
        joints,
      };
    }

    case "miring_kiri_lld": {
      // Left Lateral Decubitus (Sims): lying on left flank, posterior/sacrum facing +Z toward doctor, right hip/knee flexed!
      const sup = new THREE.Vector3(-1, 0, 0);
      const ant = new THREE.Vector3(0, 0.24, -0.97).normalize();
      const left = new THREE.Vector3().crossVectors(sup, ant).normalize();
      joints.lumbarSpine = { rx: 0.12, ry: 0, rz: 0 };
      joints.thoraxChest = { rx: 0.10, ry: 0, rz: 0 };
      joints.neck = { rx: 0.08, ry: 0, rz: 0 };
      joints.upperArmL = { rx: -0.68, ry: 0, rz: 0.15 };
      joints.forearmL = { rx: -0.82, ry: 0, rz: 0 };
      joints.upperArmR = { rx: -0.85, ry: 0, rz: -0.12 };
      joints.forearmR = { rx: -1.05, ry: 0, rz: 0 };
      joints.thighL = { rx: -0.32, ry: 0, rz: 0.04 };
      joints.shinL = { rx: 0.44, ry: 0, rz: 0 };
      joints.thighR = { rx: -1.28, ry: 0, rz: 0.16 };
      joints.shinR = { rx: 1.46, ry: 0, rz: 0 };
      return {
        rootPos: [0.10, 0.85, -0.10],
        axisLeft: [left.x, left.y, left.z],
        axisSuperior: [sup.x, sup.y, sup.z],
        axisAnterior: [ant.x, ant.y, ant.z],
        bedBackrestRad: 0,
        bedKneeRad: 0,
        jawOpenRad: 0,
        joints,
      };
    }

    case "duduk_pemeriksaan": {
      // Seated upright on bed rotated so posterior spine & CVA face +X / +Z toward examiner
      const ant = new THREE.Vector3(-0.62, 0, -0.785).normalize();
      const sup = new THREE.Vector3(0, 1, 0);
      const left = new THREE.Vector3().crossVectors(sup, ant).normalize();
      joints.lumbarSpine = { rx: 0.08, ry: 0, rz: 0 };
      joints.thoraxChest = { rx: 0.10, ry: 0, rz: 0 };
      joints.neck = { rx: 0.12, ry: 0, rz: 0 };
      joints.upperArmL = { rx: -0.58, ry: 0, rz: 0.12 };
      joints.forearmL = { rx: -0.95, ry: 0, rz: -0.25 };
      joints.upperArmR = { rx: -0.58, ry: 0, rz: -0.12 };
      joints.forearmR = { rx: -0.95, ry: 0, rz: 0.25 };
      joints.thighL = { rx: -1.48, ry: 0, rz: 0.18 };
      joints.shinL = { rx: 1.32, ry: 0, rz: 0 };
      joints.thighR = { rx: -1.48, ry: 0, rz: -0.18 };
      joints.shinR = { rx: 1.32, ry: 0, rz: 0 };
      return {
        rootPos: [0.08, 0.79, -0.12],
        axisLeft: [left.x, left.y, left.z],
        axisSuperior: [sup.x, sup.y, sup.z],
        axisAnterior: [ant.x, ant.y, ant.z],
        bedBackrestRad: 0,
        bedKneeRad: 0,
        jawOpenRad: 0,
        joints,
      };
    }

    case "sniffing_airway": {
      // Shifted toward head of bed, lower neck flexed onto occipital pad, atlanto-occipital head extended
      joints.neck = { rx: 0.26, ry: 0, rz: 0 };
      joints.head = { rx: -0.56, ry: 0, rz: 0 };
      return {
        rootPos: [-0.04, 0.81, -0.15],
        axisLeft: [0, 0, -1],
        axisSuperior: [-1, 0, 0],
        axisAnterior: [0, 1, 0],
        bedBackrestRad: 0,
        bedKneeRad: 0,
        jawOpenRad: 0.36,
        joints,
      };
    }

    case "telentang_datar":
    default: {
      joints.neck = { rx: 0.05, ry: 0, rz: 0 };
      return {
        rootPos: [0.06, 0.81, -0.15],
        axisLeft: [0, 0, -1],
        axisSuperior: [-1, 0, 0],
        axisAnterior: [0, 1, 0],
        bedBackrestRad: 0,
        bedKneeRad: 0,
        jawOpenRad: rigKind === "airway_intubation" ? 0.18 : 0,
        joints,
      };
    }
  }
}

/* -------------------------------------------------------------------------- */
/* 5. Complete Three.js OSCE Rig Handle & Builders                            */
/* -------------------------------------------------------------------------- */

export interface ArticulatedFingerRig {
  base: THREE.Group;
  proximal: THREE.Group;
  middle: THREE.Group;
  distal: THREE.Group;
}

export interface OsceThreeSceneHandle {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  hoverFallbackPlane: THREE.Plane;
  colliders: THREE.Mesh[];
  targetAnchors: Record<string, THREE.Object3D>;
  pelvicDrapeAnchor: THREE.Object3D;
  forearmDrapeAnchor: THREE.Object3D;

  // Room animated elements
  floorMesh: THREE.Mesh;
  wallBackMesh: THREE.Mesh;
  wallLeftMesh: THREE.Mesh;
  bedBackrestPivot: THREE.Group;
  bedLegPivot: THREE.Group;
  occipitalPadMesh: THREE.Mesh;
  sinkWaterGroup: THREE.Group;
  sinkDroplets: THREE.Mesh[];
  lightboxScreenMat: THREE.MeshStandardMaterial;
  lightboxFilmMesh: THREE.Mesh;
  lightboxGlowLight: THREE.PointLight;
  ecgPaperStripMesh: THREE.Mesh;
  rxWrittenLinesMesh: THREE.Mesh;
  agdCappedTubeMesh: THREE.Mesh;

  // Rigged Patient
  pelvisRoot: THREE.Group;
  patientJoints: PatientJointNames;
  jawGroup: THREE.Group;
  thoraxBreathMeshGroup: THREE.Group;
  abdomenBreathMeshGroup: THREE.Group;
  gownClosedGroup: THREE.Group;
  gownOpenGroup: THREE.Group;
  pantsPelvisMesh: THREE.Mesh;
  pelvicSterileDrapeGroup: THREE.Group;
  forearmSterileDrapeGroup: THREE.Group;
  cardiacValveMarkersGroup: THREE.Group;
  ecgPrecordialGroup: THREE.Group;
  ecgLimbClampsGroup: THREE.Group;
  bssWoundGroup: THREE.Group;
  bssSuturesGroup: THREE.Group;
  ngtOverlayGroup: THREE.Group;
  ngtTapeMesh: THREE.Mesh;
  ettOverlayGroup: THREE.Group;
  foleyOverlayGroup: THREE.Group;

  // Rigged Examiner Hands + 21 Tools
  examinerHandRoot: THREE.Group;
  rightWristGroup: THREE.Group;
  rightFingers: {
    thumb: ArticulatedFingerRig;
    index: ArticulatedFingerRig;
    middle: ArticulatedFingerRig;
    ring: ArticulatedFingerRig;
    pinky: ArticulatedFingerRig;
  };
  leftAssistGroup: THREE.Group;
  handGloveMaterial: THREE.MeshStandardMaterial;
  sterileCuffMeshes: THREE.Mesh[];
  warmHandsRingMesh: THREE.Mesh;
  toolMeshes: Record<ToolId, THREE.Object3D>;

  // 3D Target Highlight & Guided Rings
  hoverRingGroup: THREE.Group;
  hoverRingMat: THREE.MeshBasicMaterial;
  guidedBeaconGroup: THREE.Group;

  // Theme & Cleanup
  setTheme: (theme: "dark" | "light") => void;
  dispose: () => void;
}

function makeCapsuleLimb(
  radius: number,
  length: number,
  material: THREE.Material,
  offsetY: number
): THREE.Mesh {
  const geom = new THREE.CapsuleGeometry(radius, Math.max(0.01, length), 6, 14);
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.y = offsetY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeTubeAlongPoints(
  points: Array<[number, number, number]>,
  radius: number,
  material: THREE.Material,
  tubularSegments = 20
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );
  const geom = new THREE.TubeGeometry(curve, tubularSegments, radius, 10, false);
  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = true;
  return mesh;
}

export function createOsceThreeScene(
  canvas: HTMLCanvasElement,
  initialTheme: "dark" | "light"
): OsceThreeSceneHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(
    initialTheme === "light" ? "#eef1f5" : "#0d141d"
  );
  scene.fog = new THREE.Fog(
    initialTheme === "light" ? "#eef1f5" : "#0d141d",
    5.8,
    11.5
  );

  const camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.08, 25);
  camera.position.set(0.48, 2.05, 1.85);
  camera.lookAt(0.04, 0.86, -0.14);

  const disposableTextures: THREE.Texture[] = [];
  const colliders: THREE.Mesh[] = [];
  const targetAnchors: Record<string, THREE.Object3D> = {};

  // Shared invisible material for zero-cost raycast hit spheres
  const invisibleColliderMat = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    transparent: true,
    opacity: 0,
  });
  const unitSphereGeom = new THREE.SphereGeometry(1, 10, 8);

  const registerAnchor = (
    targetId: string,
    parent: THREE.Object3D,
    localPos: [number, number, number],
    hitRadius = 0.085,
    normalDir: [number, number, number] = [0, 1, 0]
  ): THREE.Object3D => {
    const anchor = new THREE.Object3D();
    anchor.position.set(localPos[0], localPos[1], localPos[2]);
    anchor.userData = {
      sceneTarget: targetId,
      localNormal: new THREE.Vector3(
        normalDir[0],
        normalDir[1],
        normalDir[2]
      ).normalize(),
    };
    parent.add(anchor);
    targetAnchors[targetId] = anchor;

    const hitMesh = new THREE.Mesh(unitSphereGeom, invisibleColliderMat);
    hitMesh.scale.setScalar(hitRadius);
    hitMesh.userData = { sceneTarget: targetId };
    anchor.add(hitMesh);
    colliders.push(hitMesh);
    return anchor;
  };

  /* ------------------------------------------------------------------------ */
  /* A. Lighting                                                              */
  /* ------------------------------------------------------------------------ */

  const hemiLight = new THREE.HemisphereLight(0xf8fbff, 0x38495c, 1.05);
  hemiLight.position.set(0, 3.5, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff8ef, 1.55);
  keyLight.position.set(1.5, 3.7, 2.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 9.0;
  keyLight.shadow.camera.left = -2.6;
  keyLight.shadow.camera.right = 2.6;
  keyLight.shadow.camera.top = 2.4;
  keyLight.shadow.camera.bottom = -2.2;
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xbae8ff, 0.58);
  rimLight.position.set(-2.2, 2.5, -1.6);
  scene.add(rimLight);

  const examFillLight = new THREE.PointLight(0xeef8ff, 0.45, 4.5);
  examFillLight.position.set(-0.1, 2.25, 0.35);
  scene.add(examFillLight);

  /* ------------------------------------------------------------------------ */
  /* B. Shared Clinical PBR Materials                                         */
  /* ------------------------------------------------------------------------ */

  const floorTexDark = createFloorTileTexture(false);
  const floorTexLight = createFloorTileTexture(true);
  disposableTextures.push(floorTexDark, floorTexLight);

  const floorMat = new THREE.MeshStandardMaterial({
    map: initialTheme === "light" ? floorTexLight : floorTexDark,
    roughness: 0.62,
    metalness: 0.06,
  });

  const wallMat = new THREE.MeshStandardMaterial({
    color: initialTheme === "light" ? "#f4f6f8" : "#18222e",
    roughness: 0.85,
    metalness: 0.02,
  });

  const baseboardMat = new THREE.MeshStandardMaterial({
    color: initialTheme === "light" ? "#cbd3de" : "#273546",
    roughness: 0.55,
    metalness: 0.08,
  });

  const stainlessMat = new THREE.MeshStandardMaterial({
    color: "#ced8e2",
    roughness: 0.26,
    metalness: 0.78,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: "#e6eef6",
    roughness: 0.16,
    metalness: 0.9,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: "#2b3746",
    roughness: 0.45,
    metalness: 0.55,
  });

  const mattressMat = new THREE.MeshStandardMaterial({
    color: "#2a5678",
    roughness: 0.52,
    metalness: 0.04,
  });

  const pillowMat = new THREE.MeshStandardMaterial({
    color: "#eef3f8",
    roughness: 0.68,
    metalness: 0.01,
  });

  const sterileGreenMat = new THREE.MeshStandardMaterial({
    color: "#1e7a68",
    roughness: 0.65,
    metalness: 0.02,
  });

  const cabinetMat = new THREE.MeshStandardMaterial({
    color: initialTheme === "light" ? "#dfe5ec" : "#243242",
    roughness: 0.52,
    metalness: 0.1,
  });

  const deskWoodMat = new THREE.MeshStandardMaterial({
    color: initialTheme === "light" ? "#d5cab8" : "#3a342e",
    roughness: 0.58,
    metalness: 0.05,
  });

  /* ------------------------------------------------------------------------ */
  /* C. Room Architecture (Floor, Walls, Baseboards, Privacy Curtain Rail)    */
  /* ------------------------------------------------------------------------ */

  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 4.0),
    floorMat
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  const wallBackMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.55, 0.08),
    wallMat
  );
  wallBackMesh.position.set(0, 1.275, -1.76);
  wallBackMesh.receiveShadow = true;
  scene.add(wallBackMesh);

  const wallLeftMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.55, 4.0),
    wallMat
  );
  wallLeftMesh.position.set(-2.62, 1.275, 0.2);
  wallLeftMesh.receiveShadow = true;
  scene.add(wallLeftMesh);

  // Baseboards & Wall Bumper Guard Rail
  const baseBack = new THREE.Mesh(
    new THREE.BoxGeometry(5.58, 0.11, 0.03),
    baseboardMat
  );
  baseBack.position.set(0, 0.055, -1.71);
  scene.add(baseBack);

  const baseLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.11, 3.95),
    baseboardMat
  );
  baseLeft.position.set(-2.57, 0.055, 0.2);
  scene.add(baseLeft);

  const bumperBack = new THREE.Mesh(
    new THREE.BoxGeometry(5.56, 0.09, 0.025),
    baseboardMat
  );
  bumperBack.position.set(0, 0.9, -1.71);
  scene.add(bumperBack);

  // Overhead Aluminum Privacy Curtain Rail & Gathered Clinical Curtain
  const curtainTrack = makeTubeAlongPoints(
    [
      [-1.05, 2.24, -1.68],
      [-1.05, 2.24, -0.85],
      [0.95, 2.24, -0.85],
      [1.1, 2.24, 0.35],
    ],
    0.014,
    stainlessMat,
    24
  );
  scene.add(curtainTrack);

  const curtainMat = new THREE.MeshStandardMaterial({
    color: "#436d82",
    roughness: 0.78,
    metalness: 0.02,
  });
  for (let i = 0; i < 5; i++) {
    const pleat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.048, 1.88, 10),
      curtainMat
    );
    pleat.position.set(-0.98 + i * 0.055, 1.28, -1.62 + (i % 2) * 0.02);
    pleat.castShadow = true;
    scene.add(pleat);
  }

  /* ------------------------------------------------------------------------ */
  /* D. Articulated Hospital Exam Bed at Center [0, 0, -0.15]                 */
  /* ------------------------------------------------------------------------ */

  const bedGroup = new THREE.Group();
  bedGroup.position.set(0, 0, -0.15);
  scene.add(bedGroup);

  // 4 Locking Hospital Caster Wheels
  const wheelCoords: Array<[number, number]> = [
    [-0.78, -0.34],
    [0.78, -0.34],
    [-0.78, 0.34],
    [0.78, 0.34],
  ];
  for (const [wx, wz] of wheelCoords) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.036, 14),
      darkMetalMat
    );
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.055, wz);
    wheel.castShadow = true;
    bedGroup.add(wheel);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.09, 10),
      stainlessMat
    );
    stem.position.set(wx, 0.11, wz);
    bedGroup.add(stem);
  }

  // Lower Chassis & Under-Bed Oxygen Cylinder
  const lowerChassis = new THREE.Mesh(
    new THREE.BoxGeometry(1.64, 0.05, 0.72),
    stainlessMat
  );
  lowerChassis.position.set(0, 0.16, 0);
  lowerChassis.castShadow = true;
  lowerChassis.receiveShadow = true;
  bedGroup.add(lowerChassis);

  const o2Mat = new THREE.MeshStandardMaterial({
    color: "#2c7a5b",
    roughness: 0.38,
    metalness: 0.25,
  });
  const o2Tank = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.068, 0.48, 6, 14),
    o2Mat
  );
  o2Tank.rotation.z = Math.PI / 2;
  o2Tank.position.set(-0.28, 0.25, 0.12);
  bedGroup.add(o2Tank);

  // Hydraulic Scissor / Dual Lift Columns & Upper Subframe
  for (const cx of [-0.42, 0.42]) {
    const col = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.46, 0.24),
      stainlessMat
    );
    col.position.set(cx, 0.41, 0);
    col.castShadow = true;
    bedGroup.add(col);
  }

  const upperDeck = new THREE.Mesh(
    new THREE.BoxGeometry(1.94, 0.045, 0.82),
    stainlessMat
  );
  upperDeck.position.set(0, 0.65, 0);
  upperDeck.castShadow = true;
  upperDeck.receiveShadow = true;
  bedGroup.add(upperDeck);
  colliders.push(upperDeck);

  // Side Safety Rails (Back raised, Front tucked slightly down for examiner access)
  for (const [rz, ry] of [
    [-0.43, 0.78],
    [0.43, 0.62],
  ] as const) {
    const topBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 1.16, 10),
      chromeMat
    );
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0.02, ry, rz);
    bedGroup.add(topBar);
    for (const px of [-0.48, 0, 0.52]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.16, 8),
        stainlessMat
      );
      post.position.set(px, ry - 0.08, rz);
      bedGroup.add(post);
    }
  }

  // Bed Position Control Handset (`bed_position_control`)
  const handsetGroup = new THREE.Group();
  handsetGroup.position.set(0.24, 0.66, 0.45);
  bedGroup.add(handsetGroup);
  const handsetBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.05, 0.06),
    new THREE.MeshStandardMaterial({
      color: "#3bc9db",
      roughness: 0.35,
      metalness: 0.15,
    })
  );
  handsetBox.userData = { sceneTarget: "bed_position_control" };
  handsetGroup.add(handsetBox);
  colliders.push(handsetBox);
  registerAnchor("bed_position_control", handsetGroup, [0, 0.03, 0.02], 0.11, [
    0,
    0.5,
    0.86,
  ]);

  // Articulated 3-Section Padded Mattress:
  // 1) Seat center section (x: -0.18 .. +0.28)
  const seatMattress = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.08, 0.78),
    mattressMat
  );
  seatMattress.position.set(0.05, 0.71, 0);
  seatMattress.castShadow = true;
  seatMattress.receiveShadow = true;
  bedGroup.add(seatMattress);
  colliders.push(seatMattress);

  // 2) Articulated Head/Backrest Pivot at x = -0.18, y = 0.68
  const bedBackrestPivot = new THREE.Group();
  bedBackrestPivot.position.set(-0.18, 0.68, 0);
  bedGroup.add(bedBackrestPivot);

  const backrestMattress = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.08, 0.78),
    mattressMat
  );
  backrestMattress.position.set(-0.39, 0.03, 0);
  backrestMattress.castShadow = true;
  backrestMattress.receiveShadow = true;
  bedBackrestPivot.add(backrestMattress);
  colliders.push(backrestMattress);

  const headPillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.065, 0.52),
    pillowMat
  );
  headPillow.position.set(-0.60, 0.09, 0);
  headPillow.castShadow = true;
  headPillow.receiveShadow = true;
  bedBackrestPivot.add(headPillow);

  const occipitalPadMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.32, 14),
    new THREE.MeshStandardMaterial({ color: "#38a3b8", roughness: 0.5 })
  );
  occipitalPadMesh.rotation.x = Math.PI / 2;
  occipitalPadMesh.position.set(-0.56, 0.115, 0);
  occipitalPadMesh.visible = false;
  bedBackrestPivot.add(occipitalPadMesh);

  // 3) Articulated Leg Section Pivot at x = +0.28, y = 0.68
  const bedLegPivot = new THREE.Group();
  bedLegPivot.position.set(0.28, 0.68, 0);
  bedGroup.add(bedLegPivot);

  const legMattress = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.08, 0.78),
    mattressMat
  );
  legMattress.position.set(0.34, 0.03, 0);
  legMattress.castShadow = true;
  legMattress.receiveShadow = true;
  bedLegPivot.add(legMattress);
  colliders.push(legMattress);

  /* ------------------------------------------------------------------------ */
  /* E. Clinical Handwash Sink (`sink_faucet`) & Prep PPE Counter             */
  /* ------------------------------------------------------------------------ */

  const sinkGroup = new THREE.Group();
  sinkGroup.position.set(-2.02, 0, -1.36);
  scene.add(sinkGroup);

  const sinkCabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.84, 0.56),
    cabinetMat
  );
  sinkCabinet.position.set(0, 0.42, 0);
  sinkCabinet.castShadow = true;
  sinkCabinet.receiveShadow = true;
  sinkGroup.add(sinkCabinet);

  const basinRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.05, 0.58),
    stainlessMat
  );
  basinRim.position.set(0, 0.86, 0);
  basinRim.userData = { sceneTarget: "sink_faucet" };
  sinkGroup.add(basinRim);
  colliders.push(basinRim);

  const basinWell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.16, 0.04, 18),
    darkMetalMat
  );
  basinWell.position.set(0, 0.875, 0.03);
  sinkGroup.add(basinWell);

  const faucetNeck = makeTubeAlongPoints(
    [
      [0, 0.88, -0.16],
      [0, 1.09, -0.16],
      [0, 1.15, -0.05],
      [0, 1.08, 0.03],
    ],
    0.016,
    chromeMat,
    16
  );
  sinkGroup.add(faucetNeck);

  // Soap dispenser on wall above sink
  const soapBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.19, 0.09),
    pillowMat
  );
  soapBox.position.set(-0.22, 1.14, -0.28);
  sinkGroup.add(soapBox);

  // Animated Translucent 3D Water Stream + Droplets
  const waterMat = new THREE.MeshStandardMaterial({
    color: "#6be5ff",
    emissive: "#1b8aa8",
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.68,
    roughness: 0.12,
  });
  const sinkWaterGroup = new THREE.Group();
  sinkWaterGroup.position.set(0, 0.98, 0.03);
  sinkGroup.add(sinkWaterGroup);

  const waterStreamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.014, 0.2, 10),
    waterMat
  );
  sinkWaterGroup.add(waterStreamMesh);

  const sinkDroplets: THREE.Mesh[] = [];
  const dropGeom = new THREE.SphereGeometry(0.015, 8, 8);
  for (let i = 0; i < 6; i++) {
    const drop = new THREE.Mesh(dropGeom, waterMat);
    sinkWaterGroup.add(drop);
    sinkDroplets.push(drop);
  }
  sinkWaterGroup.visible = false;

  registerAnchor("sink_faucet", sinkGroup, [0, 0.96, 0.04], 0.19, [0, 1, 0.2]);

  // Prep Counter Next to Sink: Clean Gloves, Sterile Gloves & Sharps Container
  const prepGroup = new THREE.Group();
  prepGroup.position.set(-1.32, 0, -1.38);
  scene.add(prepGroup);

  const prepCounter = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.84, 0.52),
    cabinetMat
  );
  prepCounter.position.set(0, 0.42, 0);
  prepCounter.castShadow = true;
  prepCounter.receiveShadow = true;
  prepGroup.add(prepCounter);

  // Yellow Sharps Safety Box
  const sharpsBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.22, 0.14),
    new THREE.MeshStandardMaterial({ color: "#eab308", roughness: 0.45 })
  );
  sharpsBox.position.set(-0.24, 0.95, -0.08);
  sharpsBox.castShadow = true;
  prepGroup.add(sharpsBox);
  const sharpsLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.03, 0.15),
    new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.4 })
  );
  sharpsLid.position.set(-0.24, 1.07, -0.08);
  prepGroup.add(sharpsLid);

  // Clean Nitrile Glove Box (`glove_box_clean`)
  const cleanGloveBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.1, 0.13),
    new THREE.MeshStandardMaterial({ color: "#1d7fa3", roughness: 0.42 })
  );
  cleanGloveBox.position.set(-0.02, 0.89, 0.04);
  cleanGloveBox.castShadow = true;
  cleanGloveBox.userData = { sceneTarget: "glove_box_clean" };
  prepGroup.add(cleanGloveBox);
  colliders.push(cleanGloveBox);

  const glovePuff = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 10, 8),
    new THREE.MeshStandardMaterial({ color: "#4fd1eb", roughness: 0.4 })
  );
  glovePuff.scale.set(1.3, 0.7, 0.9);
  glovePuff.position.set(-0.02, 0.95, 0.04);
  prepGroup.add(glovePuff);
  registerAnchor("glove_box_clean", prepGroup, [-0.02, 0.95, 0.04], 0.14, [
    0,
    1,
    0.2,
  ]);

  // Sterile Surgical Glove Pack (`glove_pack_sterile`)
  const sterilePack = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.03, 0.26),
    new THREE.MeshStandardMaterial({ color: "#f5f1e6", roughness: 0.5 })
  );
  sterilePack.position.set(0.23, 0.855, 0.04);
  sterilePack.castShadow = true;
  sterilePack.userData = { sceneTarget: "glove_pack_sterile" };
  prepGroup.add(sterilePack);
  colliders.push(sterilePack);
  registerAnchor("glove_pack_sterile", prepGroup, [0.23, 0.88, 0.04], 0.14, [
    0,
    1,
    0.2,
  ]);

  /* ------------------------------------------------------------------------ */
  /* F. Wall Dual-Bay PACS X-Ray Illuminator Lightbox (`lightbox_frame`)      */
  /* ------------------------------------------------------------------------ */

  const lightboxGroup = new THREE.Group();
  lightboxGroup.position.set(-0.28, 1.48, -1.7);
  scene.add(lightboxGroup);

  const lbHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.58, 0.06),
    darkMetalMat
  );
  lbHousing.castShadow = true;
  lbHousing.userData = { sceneTarget: "lightbox_frame" };
  lightboxGroup.add(lbHousing);
  colliders.push(lbHousing);

  const lightboxScreenMat = new THREE.MeshStandardMaterial({
    color: "#c8f2ff",
    emissive: "#9be7ff",
    emissiveIntensity: 0.18,
    roughness: 0.2,
  });
  const lbScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.5),
    lightboxScreenMat
  );
  lbScreen.position.z = 0.032;
  lbScreen.userData = { sceneTarget: "lightbox_frame" };
  lightboxGroup.add(lbScreen);
  colliders.push(lbScreen);

  const xrayTex = createXrayFilmTexture();
  disposableTextures.push(xrayTex);
  const lightboxFilmMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.46),
    new THREE.MeshBasicMaterial({ map: xrayTex })
  );
  lightboxFilmMesh.position.set(-0.18, 0, 0.035);
  lightboxFilmMesh.visible = false;
  lightboxGroup.add(lightboxFilmMesh);

  const lightboxGlowLight = new THREE.PointLight(0x9eeeff, 0, 2.2);
  lightboxGlowLight.position.set(0, 0, 0.28);
  lightboxGroup.add(lightboxGlowLight);

  registerAnchor("lightbox_frame", lightboxGroup, [0, 0, 0.06], 0.24, [
    0,
    0,
    1,
  ]);

  /* ------------------------------------------------------------------------ */
  /* G. Bedside Vitals & 12-Lead ECG Monitor Cart (`ecg_monitor`)             */
  /* ------------------------------------------------------------------------ */

  const ecgCartGroup = new THREE.Group();
  ecgCartGroup.position.set(-1.18, 0, -0.78);
  scene.add(ecgCartGroup);

  const ecgBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.25, 0.05, 16),
    darkMetalMat
  );
  ecgBase.position.y = 0.04;
  ecgCartGroup.add(ecgBase);

  const ecgPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.94, 12),
    stainlessMat
  );
  ecgPole.position.y = 0.51;
  ecgCartGroup.add(ecgPole);

  const ecgDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.06, 0.28),
    cabinetMat
  );
  ecgDeck.position.y = 0.98;
  ecgDeck.castShadow = true;
  ecgDeck.userData = { sceneTarget: "ecg_monitor" };
  ecgCartGroup.add(ecgDeck);
  colliders.push(ecgDeck);

  const ecgTex = createEcgScreenTexture();
  disposableTextures.push(ecgTex);
  const ecgScreenBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.24, 0.04),
    darkMetalMat
  );
  ecgScreenBox.position.set(0, 1.15, -0.02);
  ecgScreenBox.rotation.y = 0.35;
  ecgScreenBox.userData = { sceneTarget: "ecg_monitor" };
  ecgCartGroup.add(ecgScreenBox);
  colliders.push(ecgScreenBox);

  const ecgDisplayPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.19),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  ecgDisplayPlane.position.set(0, 0, 0.022);
  ecgScreenBox.add(ecgDisplayPlane);

  // Thermal ECG paper strip (`ecg_recorded`)
  const ecgPaperStripMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.004, 0.22),
    new THREE.MeshStandardMaterial({ color: "#ffe3e8", roughness: 0.6 })
  );
  ecgPaperStripMesh.position.set(0.06, 1.015, 0.2);
  ecgPaperStripMesh.rotation.x = 0.32;
  ecgPaperStripMesh.visible = false;
  ecgCartGroup.add(ecgPaperStripMesh);

  registerAnchor("ecg_monitor", ecgCartGroup, [0, 1.12, 0.04], 0.18, [
    0.3,
    0.2,
    0.9,
  ]);

  /* ------------------------------------------------------------------------ */
  /* H. Consultation Desk (`rx_desk`) & Chairs (`chair_dialog`)               */
  /* ------------------------------------------------------------------------ */

  const deskGroup = new THREE.Group();
  deskGroup.position.set(1.72, 0, -0.92);
  scene.add(deskGroup);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.045, 1.06),
    deskWoodMat
  );
  deskTop.position.y = 0.74;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskTop.userData = { sceneTarget: "rx_desk" };
  deskGroup.add(deskTop);
  colliders.push(deskTop);

  for (const [lx, lz] of [
    [-0.33, -0.47],
    [0.33, -0.47],
    [-0.33, 0.47],
    [0.33, 0.47],
  ] as const) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.72, 10),
      darkMetalMat
    );
    leg.position.set(lx, 0.36, lz);
    deskGroup.add(leg);
  }

  // Blanko Resep Pad + Pen Holder on Desk
  const rxPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.012, 0.27),
    pillowMat
  );
  rxPad.position.set(-0.08, 0.77, 0.05);
  rxPad.userData = { sceneTarget: "rx_desk" };
  deskGroup.add(rxPad);
  colliders.push(rxPad);

  const rxWrittenLinesMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.18),
    new THREE.MeshBasicMaterial({ color: "#1d4ed8" })
  );
  rxWrittenLinesMesh.rotation.x = -Math.PI / 2;
  rxWrittenLinesMesh.position.set(-0.08, 0.778, 0.05);
  rxWrittenLinesMesh.visible = false;
  deskGroup.add(rxWrittenLinesMesh);

  registerAnchor("rx_desk", deskGroup, [-0.08, 0.79, 0.05], 0.19, [0, 1, 0]);

  // Doctor Chair behind desk
  const docChair = new THREE.Group();
  docChair.position.set(2.14, 0, -0.92);
  scene.add(docChair);
  const docSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.05, 0.44),
    darkMetalMat
  );
  docSeat.position.y = 0.46;
  docChair.add(docSeat);
  const docBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.42, 0.42),
    darkMetalMat
  );
  docBack.position.set(0.2, 0.68, 0);
  docChair.add(docBack);

  // Patient Consultation Chair (`chair_dialog`) at [1.26, 0, -0.82]
  const ptChair = new THREE.Group();
  ptChair.position.set(1.26, 0, -0.82);
  ptChair.rotation.y = 0.62;
  scene.add(ptChair);

  const ptSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.05, 0.46),
    mattressMat
  );
  ptSeat.position.y = 0.46;
  ptSeat.castShadow = true;
  ptSeat.userData = { sceneTarget: "chair_dialog" };
  ptChair.add(ptSeat);
  colliders.push(ptSeat);

  const ptBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.4, 0.05),
    mattressMat
  );
  ptBack.position.set(0, 0.68, -0.21);
  ptBack.castShadow = true;
  ptBack.userData = { sceneTarget: "chair_dialog" };
  ptChair.add(ptBack);
  colliders.push(ptBack);

  for (const [cx, cz] of [
    [-0.19, -0.19],
    [0.19, -0.19],
    [-0.19, 0.19],
    [0.19, 0.19],
  ] as const) {
    const cLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.45, 8),
      stainlessMat
    );
    cLeg.position.set(cx, 0.225, cz);
    ptChair.add(cLeg);
  }

  registerAnchor("chair_dialog", ptChair, [0, 0.72, 0.08], 0.22, [0, 0.6, 0.8]);

  /* ------------------------------------------------------------------------ */
  /* I. Mayo Stainless Instrument Trolley (`instrument_tray`) & Ice Cooler    */
  /* ------------------------------------------------------------------------ */

  const trolleyGroup = new THREE.Group();
  trolleyGroup.position.set(0.72, 0, 0.66);
  scene.add(trolleyGroup);

  for (const [tx, tz] of [
    [-0.34, -0.18],
    [0.34, -0.18],
    [-0.34, 0.18],
    [0.34, 0.18],
  ] as const) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.78, 10),
      stainlessMat
    );
    post.position.set(tx, 0.41, tz);
    trolleyGroup.add(post);

    const caster = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 8),
      darkMetalMat
    );
    caster.position.set(tx, 0.028, tz);
    trolleyGroup.add(caster);
  }

  const trolleyLower = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.025, 0.4),
    stainlessMat
  );
  trolleyLower.position.y = 0.26;
  trolleyGroup.add(trolleyLower);

  const gauzeDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.16, 16),
    chromeMat
  );
  gauzeDrum.position.set(-0.18, 0.35, 0);
  trolleyGroup.add(gauzeDrum);

  const trolleyTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.032, 0.44),
    stainlessMat
  );
  trolleyTop.position.y = 0.8;
  trolleyTop.castShadow = true;
  trolleyTop.receiveShadow = true;
  trolleyTop.userData = { sceneTarget: "instrument_tray" };
  trolleyGroup.add(trolleyTop);
  colliders.push(trolleyTop);

  const trayCloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.01, 0.36),
    sterileGreenMat
  );
  trayCloth.position.set(-0.1, 0.82, 0);
  trayCloth.userData = { sceneTarget: "instrument_tray" };
  trolleyGroup.add(trayCloth);
  colliders.push(trayCloth);

  // Kidney dish (`bengkok`) & resting instruments on Mayo tray
  const kidneyDish = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.07, 0.035, 16),
    chromeMat
  );
  kidneyDish.scale.set(1.3, 1, 0.75);
  kidneyDish.position.set(-0.2, 0.84, 0.02);
  trolleyGroup.add(kidneyDish);

  const restingSyr = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10),
    pillowMat
  );
  restingSyr.rotation.z = Math.PI / 2;
  restingSyr.position.set(0.02, 0.835, -0.06);
  trolleyGroup.add(restingSyr);

  registerAnchor("instrument_tray", trolleyGroup, [-0.08, 0.86, 0], 0.19, [
    0,
    1,
    0,
  ]);

  // AGD Insulated Ice Specimen Cooler (`ice_container`) on right side of trolley
  const coolerGroup = new THREE.Group();
  coolerGroup.position.set(0.24, 0.89, 0);
  trolleyGroup.add(coolerGroup);

  const coolerBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.14, 0.18),
    new THREE.MeshStandardMaterial({ color: "#0ea5e9", roughness: 0.38 })
  );
  coolerBox.castShadow = true;
  coolerBox.userData = { sceneTarget: "ice_container" };
  coolerGroup.add(coolerBox);
  colliders.push(coolerBox);

  const iceBath = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.02, 0.15),
    waterMat
  );
  iceBath.position.y = 0.068;
  coolerGroup.add(iceBath);

  const agdCappedTubeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.11, 10),
    new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.3 })
  );
  agdCappedTubeMesh.position.set(0, 0.1, 0);
  agdCappedTubeMesh.rotation.z = 0.22;
  agdCappedTubeMesh.visible = false;
  coolerGroup.add(agdCappedTubeMesh);

  registerAnchor("ice_container", coolerGroup, [0, 0.09, 0], 0.13, [0, 1, 0]);

  /* ------------------------------------------------------------------------ */
  /* J. Rigged Articulated 3D Humanoid Patient Skeleton                       */
  /* ------------------------------------------------------------------------ */

  const skinMat = new THREE.MeshStandardMaterial({
    color: "#dfa989",
    roughness: 0.56,
    metalness: 0.02,
  });

  const lipMat = new THREE.MeshStandardMaterial({
    color: "#b86b64",
    roughness: 0.5,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: "#232a34",
    roughness: 0.78,
  });

  const gownMat = new THREE.MeshStandardMaterial({
    color: "#5289b5",
    roughness: 0.72,
    metalness: 0.02,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: "#324c66",
    roughness: 0.76,
    metalness: 0.02,
  });

  const pelvisRoot = new THREE.Group();
  pelvisRoot.position.set(1.26, 0.52, -0.82);
  scene.add(pelvisRoot);

  // Pelvis anatomical mesh
  const pelvisSkinMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 18, 14),
    skinMat
  );
  pelvisSkinMesh.scale.set(1.12, 0.78, 0.82);
  pelvisSkinMesh.castShadow = true;
  pelvisSkinMesh.receiveShadow = true;
  pelvisRoot.add(pelvisSkinMesh);
  colliders.push(pelvisSkinMesh);

  const pantsPelvisMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.144, 18, 14),
    pantsMat
  );
  pantsPelvisMesh.scale.set(1.14, 0.82, 0.86);
  pantsPelvisMesh.castShadow = true;
  pelvisRoot.add(pantsPelvisMesh);

  // Pelvic Sterile Fenestrated Drape (`drapePlaced`)
  const pelvicSterileDrapeGroup = new THREE.Group();
  const pelvDrapeSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.24, 0.04),
    sterileGreenMat
  );
  pelvDrapeSheet.position.set(0, -0.03, 0.115);
  pelvicSterileDrapeGroup.add(pelvDrapeSheet);
  const pelvDrapeWindow = new THREE.Mesh(
    new THREE.RingGeometry(0.032, 0.046, 18),
    pillowMat
  );
  pelvDrapeWindow.position.set(0, -0.05, 0.137);
  pelvicSterileDrapeGroup.add(pelvDrapeWindow);
  pelvicSterileDrapeGroup.visible = false;
  pelvisRoot.add(pelvicSterileDrapeGroup);

  // Pelvic Landmarks
  registerAnchor("suprapubic_bladder", pelvisRoot, [0, 0.04, 0.115], 0.08, [
    0,
    0.15,
    0.98,
  ]);
  registerAnchor("urethral_meatus", pelvisRoot, [0, -0.075, 0.105], 0.075, [
    0,
    -0.35,
    0.93,
  ]);
  registerAnchor(
    "catheter_balloon_port",
    pelvisRoot,
    [-0.07, -0.15, 0.13],
    0.08,
    [-0.2, 0, 0.98]
  );
  registerAnchor("perianal_rectum", pelvisRoot, [0, -0.085, -0.085], 0.085, [
    0,
    -0.35,
    -0.93,
  ]);
  registerAnchor("prostate_anterior", pelvisRoot, [0, -0.045, -0.045], 0.075, [
    0,
    -0.2,
    -0.98,
  ]);
  const pelvicDrapeAnchor = registerAnchor(
    "sterile_drape_zone",
    pelvisRoot,
    [0, -0.03, 0.125],
    0.1,
    [0, 0, 1]
  );

  // Foley Catheter + Bedside Urine Drainage Bag Overlay (`catheter_inserted`)
  const foleyOverlayGroup = new THREE.Group();
  const foleyMat = new THREE.MeshStandardMaterial({
    color: "#e6a23c",
    roughness: 0.35,
  });
  const foleyTube = makeTubeAlongPoints(
    [
      [0, -0.075, 0.1],
      [-0.06, -0.14, 0.13],
      [-0.2, -0.22, 0.08],
      [-0.36, -0.28, -0.08],
    ],
    0.0075,
    foleyMat,
    18
  );
  foleyOverlayGroup.add(foleyTube);
  const urineBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.16, 0.025),
    new THREE.MeshStandardMaterial({
      color: "#f5e6a8",
      transparent: true,
      opacity: 0.82,
      roughness: 0.25,
    })
  );
  urineBag.position.set(-0.37, -0.34, -0.11);
  foleyOverlayGroup.add(urineBag);
  foleyOverlayGroup.visible = false;
  pelvisRoot.add(foleyOverlayGroup);

  // 1) `lumbarSpine` -> Abdomen
  const lumbarSpine = new THREE.Group();
  lumbarSpine.position.set(0, 0.1, 0);
  pelvisRoot.add(lumbarSpine);

  const abdomenBreathMeshGroup = new THREE.Group();
  lumbarSpine.add(abdomenBreathMeshGroup);

  const abdomenMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.125, 0.12, 6, 16),
    skinMat
  );
  abdomenMesh.position.y = 0.085;
  abdomenMesh.scale.set(1.12, 1, 0.82);
  abdomenMesh.castShadow = true;
  abdomenMesh.receiveShadow = true;
  abdomenBreathMeshGroup.add(abdomenMesh);
  colliders.push(abdomenMesh);

  // Umbilicus anatomical dimple
  const umbilicusDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.009, 8, 8),
    new THREE.MeshStandardMaterial({ color: "#b67e5f", roughness: 0.7 })
  );
  umbilicusDot.position.set(0, 0.055, 0.102);
  abdomenBreathMeshGroup.add(umbilicusDot);

  // Abdomen Landmarks (Recall in local space: -X = Patient Right, +X = Patient Left, +Z = Anterior, -Z = Posterior)
  registerAnchor("abdomen_umbilicus", lumbarSpine, [0, 0.055, 0.108], 0.08, [
    0,
    0,
    1,
  ]);
  registerAnchor("abdomen_4quad", lumbarSpine, [0.055, 0.07, 0.104], 0.085, [
    0.2,
    0,
    0.98,
  ]);
  registerAnchor("epigastrium", lumbarSpine, [0, 0.155, 0.108], 0.08, [
    0,
    0.1,
    0.99,
  ]);
  registerAnchor("liver_ruq", lumbarSpine, [-0.075, 0.135, 0.098], 0.08, [
    -0.3,
    0,
    0.95,
  ]);
  registerAnchor("spleen_schuffner", lumbarSpine, [0.082, 0.13, 0.095], 0.08, [
    0.35,
    0,
    0.93,
  ]);
  registerAnchor("mcburney_rlq", lumbarSpine, [-0.072, 0.015, 0.102], 0.08, [
    -0.25,
    0,
    0.96,
  ]);
  registerAnchor(
    "flank_ballottement",
    lumbarSpine,
    [-0.138, 0.075, 0.015],
    0.085,
    [-0.95, 0, 0.3]
  );
  registerAnchor("back_cva", lumbarSpine, [-0.06, 0.13, -0.105], 0.09, [
    -0.2,
    0,
    -0.98,
  ]);

  // 2) `thoraxChest` -> Ribcage + Hospital Gown + Breathing Rise
  const thoraxChest = new THREE.Group();
  thoraxChest.position.set(0, 0.17, 0);
  lumbarSpine.add(thoraxChest);

  const thoraxBreathMeshGroup = new THREE.Group();
  thoraxChest.add(thoraxBreathMeshGroup);

  const thoraxSkinMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.142, 0.14, 8, 18),
    skinMat
  );
  thoraxSkinMesh.position.y = 0.11;
  thoraxSkinMesh.scale.set(1.18, 1, 0.78);
  thoraxSkinMesh.castShadow = true;
  thoraxSkinMesh.receiveShadow = true;
  thoraxBreathMeshGroup.add(thoraxSkinMesh);
  colliders.push(thoraxSkinMesh);

  // Subtle Sternal Groove & Clavicle Ridges when exposed
  for (const side of [-1, 1]) {
    const clav = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.011, 0.09, 4, 8),
      skinMat
    );
    clav.rotation.z = Math.PI / 2 - side * 0.12;
    clav.position.set(side * 0.068, 0.21, 0.095);
    thoraxBreathMeshGroup.add(clav);
  }

  // Closed Hospital Gown (`clothingExposed === false`)
  const gownClosedGroup = new THREE.Group();
  const gownTorsoMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.153, 0.28, 8, 18),
    gownMat
  );
  gownTorsoMesh.position.set(0, 0.04, 0.005);
  gownTorsoMesh.scale.set(1.19, 1, 0.82);
  gownTorsoMesh.castShadow = true;
  gownTorsoMesh.userData = { sceneTarget: "patient_gown" };
  gownClosedGroup.add(gownTorsoMesh);
  colliders.push(gownTorsoMesh);
  thoraxChest.add(gownClosedGroup);

  // Retracted / Parted Lateral Gown Folds (`clothingExposed === true`)
  const gownOpenGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const fold = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.042, 0.28, 6, 10),
      gownMat
    );
    fold.position.set(side * 0.155, 0.04, 0.01);
    fold.userData = { sceneTarget: "patient_gown" };
    gownOpenGroup.add(fold);
  }
  gownOpenGroup.visible = false;
  thoraxChest.add(gownOpenGroup);

  registerAnchor("patient_gown", thoraxChest, [-0.11, 0.06, 0.12], 0.09, [
    -0.3,
    0,
    0.95,
  ]);

  // 4 Subtle Cardiac Valve Reference Discs (shown only on thorax_precordial / ecg_12lead when exposed)
  const cardiacValveMarkersGroup = new THREE.Group();
  const valveDiscMat = new THREE.MeshStandardMaterial({
    color: "#3bc9db",
    roughness: 0.4,
    transparent: true,
    opacity: 0.55,
  });
  const valveCoords: Array<[number, number, number]> = [
    [-0.038, 0.175, 0.114], // Aorta ICS II R
    [0.038, 0.175, 0.114], // Pulmonal ICS II L
    [0.036, 0.095, 0.114], // Tricuspid ICS IV L
    [0.085, 0.068, 0.106], // Mitral Apex ICS V MCL L
  ];
  for (const [vx, vy, vz] of valveCoords) {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.005, 12),
      valveDiscMat
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.set(vx, vy, vz);
    cardiacValveMarkersGroup.add(disc);
  }
  cardiacValveMarkersGroup.visible = false;
  thoraxBreathMeshGroup.add(cardiacValveMarkersGroup);

  // V1-V6 Precordial ECG Electrodes Overlay (`ecg_attached`)
  const ecgPrecordialGroup = new THREE.Group();
  const vColors = [
    "#ef4444",
    "#eab308",
    "#22c55e",
    "#92400e",
    "#171717",
    "#9333ea",
  ];
  const vCoords: Array<[number, number, number]> = [
    [-0.032, 0.105, 0.115], // V1
    [0.032, 0.105, 0.115], // V2
    [0.056, 0.088, 0.112], // V3
    [0.082, 0.07, 0.106], // V4
    [0.118, 0.07, 0.088], // V5
    [0.148, 0.07, 0.052], // V6
  ];
  vCoords.forEach(([vx, vy, vz], idx) => {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 10, 8),
      new THREE.MeshStandardMaterial({
        color: vColors[idx] ?? "#3bc9db",
        roughness: 0.35,
      })
    );
    bulb.position.set(vx, vy, vz);
    ecgPrecordialGroup.add(bulb);
  });
  ecgPrecordialGroup.visible = false;
  thoraxBreathMeshGroup.add(ecgPrecordialGroup);

  // Thorax & Cardiac Landmarks (-X = Patient Right, +X = Patient Left!)
  registerAnchor("chest_inspect", thoraxChest, [0, 0.13, 0.116], 0.08, [
    0,
    0,
    1,
  ]);
  registerAnchor(
    "valve_aorta_ics2r",
    thoraxChest,
    [-0.042, 0.178, 0.114],
    0.065,
    [0, 0, 1]
  );
  registerAnchor(
    "valve_pulmonal_ics2l",
    thoraxChest,
    [0.042, 0.178, 0.114],
    0.065,
    [0, 0, 1]
  );
  registerAnchor(
    "valve_tricuspid_ics4l",
    thoraxChest,
    [0.038, 0.096, 0.115],
    0.065,
    [0, 0, 1]
  );
  registerAnchor(
    "valve_mitral_apex",
    thoraxChest,
    [0.088, 0.068, 0.106],
    0.068,
    [0.25, 0, 0.96]
  );
  registerAnchor(
    "ictus_cordis_ics5",
    thoraxChest,
    [0.098, 0.058, 0.102],
    0.065,
    [0.25, 0, 0.96]
  );
  registerAnchor(
    "heart_percussion",
    thoraxChest,
    [-0.01, 0.105, 0.116],
    0.07,
    [0, 0, 1]
  );
  registerAnchor("chest_v1_v6", thoraxChest, [0.062, 0.088, 0.112], 0.075, [
    0.15,
    0,
    0.98,
  ]);
  registerAnchor("lungs_5point", thoraxChest, [-0.095, 0.145, 0.104], 0.08, [
    -0.25,
    0,
    0.96,
  ]);

  // 3) `neck` -> `head` (with facial features, jaw airway & NGT/ETT overlays)
  const neck = new THREE.Group();
  neck.position.set(0, 0.24, 0);
  thoraxChest.add(neck);

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.054, 0.062, 0.095, 14),
    skinMat
  );
  neckMesh.position.y = 0.045;
  neckMesh.castShadow = true;
  neck.add(neckMesh);
  colliders.push(neckMesh);

  registerAnchor("neck_trachea", neck, [0, 0.048, 0.062], 0.07, [0, 0, 1]);

  const head = new THREE.Group();
  head.position.set(0, 0.09, 0);
  neck.add(head);

  const craniumMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.102, 20, 16),
    skinMat
  );
  craniumMesh.position.set(0, 0.082, -0.005);
  craniumMesh.scale.set(0.92, 1.08, 1.02);
  craniumMesh.castShadow = true;
  craniumMesh.receiveShadow = true;
  head.add(craniumMesh);
  colliders.push(craniumMesh);

  // Hair cap
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.086, -0.012);
  hairCap.rotation.x = -0.32;
  hairCap.scale.set(0.93, 1.08, 1.03);
  head.add(hairCap);

  // Eyes, Brows, Nose & Ears
  const scleraMat = new THREE.MeshStandardMaterial({
    color: "#f8fafc",
    roughness: 0.25,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: "#2b1d14",
    roughness: 0.2,
  });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 10, 8),
      scleraMat
    );
    eye.position.set(side * 0.034, 0.092, 0.086);
    head.add(eye);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.007, 8, 8),
      irisMat
    );
    pupil.position.set(side * 0.034, 0.092, 0.097);
    head.add(pupil);

    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.005, 0.008),
      hairMat
    );
    brow.position.set(side * 0.034, 0.11, 0.092);
    head.add(brow);

    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 8),
      skinMat
    );
    ear.scale.set(0.38, 1.1, 0.7);
    ear.position.set(side * 0.094, 0.078, -0.005);
    head.add(ear);
  }

  const noseBridge = new THREE.Mesh(
    new THREE.ConeGeometry(0.016, 0.042, 8),
    skinMat
  );
  noseBridge.rotation.x = Math.PI * 0.36;
  noseBridge.position.set(0, 0.072, 0.104);
  head.add(noseBridge);

  // Articulated Jaw & Oral Airway Opening
  const oralCavity = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#3b1418" })
  );
  oralCavity.position.set(0, 0.038, 0.076);
  head.add(oralCavity);

  const upperLip = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.007, 0.026, 4, 8),
    lipMat
  );
  upperLip.rotation.z = Math.PI / 2;
  upperLip.position.set(0, 0.046, 0.096);
  head.add(upperLip);

  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, 0.045, 0.035);
  head.add(jawGroup);

  const chinMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 12, 10),
    skinMat
  );
  chinMesh.scale.set(1.1, 0.72, 1.15);
  chinMesh.position.set(0, -0.022, 0.028);
  jawGroup.add(chinMesh);

  const lowerLip = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.007, 0.024, 4, 8),
    lipMat
  );
  lowerLip.rotation.z = Math.PI / 2;
  lowerLip.position.set(0, -0.011, 0.06);
  jawGroup.add(lowerLip);

  // Head & Airway Landmarks
  registerAnchor("head_mouth_airway", head, [0, 0.045, 0.11], 0.075, [
    0,
    0.1,
    0.99,
  ]);
  registerAnchor("vocal_cords", head, [0, 0.028, 0.072], 0.068, [0, 0.2, 0.98]);
  registerAnchor("nose_ear_xiphoid", head, [-0.075, 0.068, 0.055], 0.075, [
    -0.7,
    0,
    0.7,
  ]);

  // NGT Tube Overlay (`ngt_inserted`, `ngt_fixed`)
  const ngtOverlayGroup = new THREE.Group();
  const clearTubeMat = new THREE.MeshStandardMaterial({
    color: "#d8f5ff",
    transparent: true,
    opacity: 0.82,
    roughness: 0.2,
  });
  const ngtInsertedMesh = makeTubeAlongPoints(
    [
      [-0.009, 0.062, 0.106],
      [-0.02, 0.072, 0.145],
      [-0.06, 0.03, 0.175],
      [-0.12, -0.08, 0.14],
    ],
    0.0045,
    clearTubeMat,
    16
  );
  ngtOverlayGroup.add(ngtInsertedMesh);
  const ngtFunnel = new THREE.Mesh(
    new THREE.ConeGeometry(0.011, 0.026, 10),
    new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.35 })
  );
  ngtFunnel.position.set(-0.125, -0.09, 0.138);
  ngtOverlayGroup.add(ngtFunnel);

  const ngtTapeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.012, 0.012),
    pillowMat
  );
  ngtTapeMesh.position.set(-0.006, 0.068, 0.108);
  ngtTapeMesh.visible = false;
  ngtOverlayGroup.add(ngtTapeMesh);
  ngtOverlayGroup.visible = false;
  head.add(ngtOverlayGroup);

  // ETT Airway Tube Overlay (`ett_inserted`)
  const ettOverlayGroup = new THREE.Group();
  const ettInsertedTube = makeTubeAlongPoints(
    [
      [0, 0.032, 0.065],
      [0, 0.044, 0.115],
      [0.01, 0.085, 0.175],
    ],
    0.0075,
    clearTubeMat,
    14
  );
  ettOverlayGroup.add(ettInsertedTube);
  const ettConnector = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.009, 0.026, 12),
    new THREE.MeshStandardMaterial({ color: "#06b6d4", roughness: 0.3 })
  );
  ettConnector.rotation.x = Math.PI / 3;
  ettConnector.position.set(0.011, 0.092, 0.184);
  ettOverlayGroup.add(ettConnector);
  ettOverlayGroup.visible = false;
  head.add(ettOverlayGroup);

  // 4) Upper Extremities (`shoulderL/R` -> `upperArmL/R` -> `forearmL/R` -> `handL/R`)
  const buildArmBranch = (sideSign: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.185, 0.2, 0);
    thoraxChest.add(shoulder);

    const upperArm = new THREE.Group();
    shoulder.add(upperArm);
    const uMesh = makeCapsuleLimb(0.046, 0.19, skinMat, -0.12);
    upperArm.add(uMesh);
    colliders.push(uMesh);

    // Gown short sleeve
    const sleeve = makeCapsuleLimb(0.053, 0.08, gownMat, -0.055);
    upperArm.add(sleeve);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.25, 0);
    upperArm.add(forearm);
    const fMesh = makeCapsuleLimb(0.038, 0.18, skinMat, -0.11);
    forearm.add(fMesh);
    colliders.push(fMesh);

    const hand = new THREE.Group();
    hand.position.set(0, -0.23, 0);
    forearm.add(hand);
    const hMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.095, 0.028),
      skinMat
    );
    hMesh.position.y = -0.045;
    hMesh.castShadow = true;
    hand.add(hMesh);
    colliders.push(hMesh);

    return { shoulder, upperArm, forearm, hand };
  };

  const armLeft = buildArmBranch(1);
  const armRight = buildArmBranch(-1);

  // Right Forearm Procedural Landmarks & Overlays (AGD, BSS Wound & Sutures, Limb ECG)
  registerAnchor(
    "wrist_allen_test",
    armRight.forearm,
    [0, -0.21, 0.035],
    0.075,
    [0, 0, 1]
  );
  registerAnchor(
    "radial_artery_puncture",
    armRight.forearm,
    [-0.018, -0.185, 0.038],
    0.07,
    [0, 0, 1]
  );
  registerAnchor("limbs_ecg", armRight.forearm, [0, -0.2, 0.04], 0.08, [
    0,
    0,
    1,
  ]);
  registerAnchor(
    "wound_center_asepsis",
    armRight.forearm,
    [0, -0.11, 0.043],
    0.075,
    [0, 0, 1]
  );
  registerAnchor(
    "wound_edges_suture",
    armRight.forearm,
    [0.016, -0.11, 0.043],
    0.075,
    [0, 0, 1]
  );
  const forearmDrapeAnchor = new THREE.Object3D();
  forearmDrapeAnchor.position.set(0, -0.11, 0.048);
  forearmDrapeAnchor.userData = {
    sceneTarget: "sterile_drape_zone",
    localNormal: new THREE.Vector3(0, 0, 1),
  };
  armRight.forearm.add(forearmDrapeAnchor);

  // Forearm Fenestrated Sterile Drape (`suture_bss` / `arterial_agd`)
  const forearmSterileDrapeGroup = new THREE.Group();
  const armDrape = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.2, 0.015),
    sterileGreenMat
  );
  armDrape.position.set(0, -0.11, 0.042);
  forearmSterileDrapeGroup.add(armDrape);
  forearmSterileDrapeGroup.visible = false;
  armRight.forearm.add(forearmSterileDrapeGroup);

  // BSS Laceration Wound + Suture Stitches Overlay
  const bssWoundGroup = new THREE.Group();
  const woundGash = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.006, 0.058, 4, 8),
    new THREE.MeshStandardMaterial({ color: "#b91c1c", roughness: 0.35 })
  );
  woundGash.position.set(0, -0.11, 0.04);
  bssWoundGroup.add(woundGash);

  const bssSuturesGroup = new THREE.Group();
  const sutureThreadMat = new THREE.MeshStandardMaterial({
    color: "#1d4ed8",
    roughness: 0.3,
  });
  for (const sy of [-0.088, -0.11, -0.132]) {
    const stitch = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.0025, 0.004),
      sutureThreadMat
    );
    stitch.position.set(0, sy, 0.046);
    bssSuturesGroup.add(stitch);
    const knot = new THREE.Mesh(
      new THREE.SphereGeometry(0.0035, 6, 6),
      sutureThreadMat
    );
    knot.position.set(0.011, sy, 0.047);
    bssSuturesGroup.add(knot);
  }
  bssSuturesGroup.visible = false;
  bssWoundGroup.add(bssSuturesGroup);
  bssWoundGroup.visible = false;
  armRight.forearm.add(bssWoundGroup);

  // 5) Lower Extremities (`hipL/R` -> `thighL/R` -> `shinL/R` -> `footL/R`)
  const buildLegBranch = (sideSign: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.098, -0.04, 0);
    pelvisRoot.add(hip);

    const thigh = new THREE.Group();
    hip.add(thigh);
    const tMesh = makeCapsuleLimb(0.066, 0.25, skinMat, -0.16);
    thigh.add(tMesh);
    colliders.push(tMesh);

    const tPants = makeCapsuleLimb(0.071, 0.18, pantsMat, -0.12);
    thigh.add(tPants);

    const shin = new THREE.Group();
    shin.position.set(0, -0.34, 0);
    thigh.add(shin);
    const sMesh = makeCapsuleLimb(0.05, 0.26, skinMat, -0.16);
    shin.add(sMesh);
    colliders.push(sMesh);

    const foot = new THREE.Group();
    foot.position.set(0, -0.33, 0);
    shin.add(foot);
    const footMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.082, 0.055, 0.19),
      skinMat
    );
    footMesh.position.set(0, -0.025, 0.05);
    footMesh.castShadow = true;
    foot.add(footMesh);
    colliders.push(footMesh);

    return { hip, thigh, shin, foot, tPants };
  };

  const legLeft = buildLegBranch(1);
  const legRight = buildLegBranch(-1);

  registerAnchor("thigh_fixation", legRight.thigh, [0, -0.14, 0.072], 0.085, [
    0,
    0,
    1,
  ]);
  registerAnchor("legs_pretibial", legRight.shin, [0, -0.15, 0.056], 0.085, [
    0,
    0,
    1,
  ]);

  // Limb ECG Clamps Overlay (`ecg_limbs_attached` / `ecg_attached`)
  const ecgLimbClampsGroup = new THREE.Group();
  const makeClamp = (parent: THREE.Object3D, color: string, y: number) => {
    const clamp = new THREE.Mesh(
      new THREE.TorusGeometry(0.043, 0.009, 8, 16),
      new THREE.MeshStandardMaterial({ color, roughness: 0.35 })
    );
    clamp.rotation.x = Math.PI / 2;
    clamp.position.y = y;
    parent.add(clamp);
    return clamp;
  };
  const limbClampMeshes = [
    makeClamp(armRight.forearm, "#ef4444", -0.2), // RA Red
    makeClamp(armLeft.forearm, "#eab308", -0.2), // LA Yellow
    makeClamp(legLeft.shin, "#22c55e", -0.26), // LL Green
    makeClamp(legRight.shin, "#171717", -0.26), // RL Black
  ];
  limbClampMeshes.forEach((m) => {
    m.visible = false;
  });
  scene.add(ecgLimbClampsGroup);
  // Store visibility proxy via `ecgLimbClampsGroup.userData.clamps`
  ecgLimbClampsGroup.userData = { clamps: limbClampMeshes, tPants: [legLeft.tPants, legRight.tPants] };

  const patientJoints: PatientJointNames = {
    lumbarSpine,
    thoraxChest,
    neck,
    head,
    shoulderL: armLeft.shoulder,
    upperArmL: armLeft.upperArm,
    forearmL: armLeft.forearm,
    handL: armLeft.hand,
    shoulderR: armRight.shoulder,
    upperArmR: armRight.upperArm,
    forearmR: armRight.forearm,
    handR: armRight.hand,
    hipL: legLeft.hip,
    thighL: legLeft.thigh,
    shinL: legLeft.shin,
    footL: legLeft.foot,
    hipR: legRight.hip,
    thighR: legRight.thigh,
    shinR: legRight.shin,
    footR: legRight.foot,
  };

  /* ------------------------------------------------------------------------ */
  /* K. Rigged 3D Examiner Hands (5 Multi-Segment Fingers) + 21 Instruments   */
  /* ------------------------------------------------------------------------ */

  const examinerHandRoot = new THREE.Group();
  examinerHandRoot.position.set(0.5, 1.02, 0.45);
  scene.add(examinerHandRoot);

  const handGloveMaterial = new THREE.MeshStandardMaterial({
    color: "#dba382",
    roughness: 0.54,
    metalness: 0.03,
  });

  const scrubSleeveMat = new THREE.MeshStandardMaterial({
    color: "#1e4b6e",
    roughness: 0.72,
  });

  const sterileCuffMeshes: THREE.Mesh[] = [];

  // Right Dominant Examiner Hand:
  // Local convention inside `rightWristGroup`:
  // Finger tips / active tool working point sits near [0, 0, 0] of `examinerHandRoot`,
  // while palm & forearm extend back along +Z and +Y (toward doctor standing at front!).
  const rightWristGroup = new THREE.Group();
  rightWristGroup.position.set(0.025, 0.055, 0.13);
  rightWristGroup.rotation.x = -0.38;
  examinerHandRoot.add(rightWristGroup);

  // Forearm cuff
  const rForearmSleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.038, 0.13, 6, 12),
    scrubSleeveMat
  );
  rForearmSleeve.rotation.x = Math.PI / 2;
  rForearmSleeve.position.set(0, 0.01, 0.15);
  rForearmSleeve.castShadow = true;
  rightWristGroup.add(rForearmSleeve);

  const rSterileCuff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.041, 0.036, 0.09, 14),
    handGloveMaterial
  );
  rSterileCuff.rotation.x = Math.PI / 2;
  rSterileCuff.position.set(0, 0.005, 0.085);
  rSterileCuff.visible = false;
  rightWristGroup.add(rSterileCuff);
  sterileCuffMeshes.push(rSterileCuff);

  // Sculpted Palm
  const rPalm = new THREE.Mesh(
    new THREE.BoxGeometry(0.082, 0.026, 0.088),
    handGloveMaterial
  );
  rPalm.position.set(0, 0, 0.005);
  rPalm.castShadow = true;
  rightWristGroup.add(rPalm);

  const buildArticulatedFinger = (
    parent: THREE.Object3D,
    basePos: [number, number, number],
    segLen: number,
    radius: number,
    baseYaw = 0
  ): ArticulatedFingerRig => {
    const base = new THREE.Group();
    base.position.set(basePos[0], basePos[1], basePos[2]);
    base.rotation.y = baseYaw;
    parent.add(base);

    const proximal = new THREE.Group();
    base.add(proximal);
    const pMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius, segLen, 4, 8),
      handGloveMaterial
    );
    pMesh.rotation.x = Math.PI / 2;
    pMesh.position.z = -segLen * 0.6;
    pMesh.castShadow = true;
    proximal.add(pMesh);

    const middle = new THREE.Group();
    middle.position.z = -segLen * 1.15;
    proximal.add(middle);
    const mMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius * 0.9, segLen * 0.8, 4, 8),
      handGloveMaterial
    );
    mMesh.rotation.x = Math.PI / 2;
    mMesh.position.z = -segLen * 0.45;
    mMesh.castShadow = true;
    middle.add(mMesh);

    const distal = new THREE.Group();
    distal.position.z = -segLen * 0.92;
    middle.add(distal);
    const dMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius * 0.82, segLen * 0.65, 4, 8),
      handGloveMaterial
    );
    dMesh.rotation.x = Math.PI / 2;
    dMesh.position.z = -segLen * 0.36;
    dMesh.castShadow = true;
    distal.add(dMesh);

    return { base, proximal, middle, distal };
  };

  const rightFingers = {
    thumb: buildArticulatedFinger(
      rightWristGroup,
      [-0.044, -0.006, 0.016],
      0.024,
      0.0095,
      0.52
    ),
    index: buildArticulatedFinger(
      rightWristGroup,
      [-0.029, 0.002, -0.038],
      0.028,
      0.0082,
      0.04
    ),
    middle: buildArticulatedFinger(
      rightWristGroup,
      [-0.009, 0.003, -0.04],
      0.03,
      0.0084,
      0
    ),
    ring: buildArticulatedFinger(
      rightWristGroup,
      [0.011, 0.002, -0.038],
      0.027,
      0.008,
      -0.03
    ),
    pinky: buildArticulatedFinger(
      rightWristGroup,
      [0.03, 0, -0.034],
      0.022,
      0.0072,
      -0.07
    ),
  };

  // Left Assist Hand (Bimanual Stabilization & Procedural Assistance)
  const leftAssistGroup = new THREE.Group();
  leftAssistGroup.position.set(-0.11, 0.055, 0.12);
  leftAssistGroup.rotation.set(-0.36, -0.32, 0);
  examinerHandRoot.add(leftAssistGroup);

  const lSleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.036, 0.12, 6, 12),
    scrubSleeveMat
  );
  lSleeve.rotation.x = Math.PI / 2;
  lSleeve.position.set(0, 0.01, 0.14);
  leftAssistGroup.add(lSleeve);

  const lSterileCuff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.039, 0.034, 0.085, 14),
    handGloveMaterial
  );
  lSterileCuff.rotation.x = Math.PI / 2;
  lSterileCuff.position.set(0, 0.005, 0.08);
  lSterileCuff.visible = false;
  leftAssistGroup.add(lSterileCuff);
  sterileCuffMeshes.push(lSterileCuff);

  const lPalm = new THREE.Mesh(
    new THREE.BoxGeometry(0.078, 0.025, 0.084),
    handGloveMaterial
  );
  lPalm.castShadow = true;
  leftAssistGroup.add(lPalm);

  for (let f = 0; f < 4; f++) {
    const lf = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0078, 0.052, 4, 8),
      handGloveMaterial
    );
    lf.rotation.x = Math.PI / 2 - 0.35;
    lf.position.set(-0.026 + f * 0.017, -0.012, -0.062);
    leftAssistGroup.add(lf);
  }
  const lThumb = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.009, 0.04, 4, 8),
    handGloveMaterial
  );
  lThumb.rotation.set(Math.PI / 2 - 0.4, -0.45, 0);
  lThumb.position.set(0.042, -0.01, -0.02);
  leftAssistGroup.add(lThumb);

  // Subtle Warmed Hands Indicator Ring
  const warmHandsRingMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.036, 0.048, 24),
    new THREE.MeshBasicMaterial({
      color: "#fb923c",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    })
  );
  warmHandsRingMesh.rotation.x = -Math.PI / 2;
  warmHandsRingMesh.position.y = 0.008;
  warmHandsRingMesh.visible = false;
  examinerHandRoot.add(warmHandsRingMesh);

  // Tool Socket at [0, 0, 0] of `examinerHandRoot` (All 21 Medical Instruments!)
  const toolSocket = new THREE.Group();
  examinerHandRoot.add(toolSocket);

  const glassSyringeMat = new THREE.MeshStandardMaterial({
    color: "#e6f7ff",
    transparent: true,
    opacity: 0.78,
    roughness: 0.18,
  });

  const buildSyringeTool = (
    radius: number,
    length: number,
    fluidColor: string | null,
    withNeedle = true
  ): THREE.Group => {
    const g = new THREE.Group();
    g.rotation.x = -0.65;
    if (withNeedle) {
      const needle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0012, 0.0012, 0.035, 6),
        chromeMat
      );
      needle.position.y = 0.018;
      g.add(needle);
    }
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, length, 14),
      glassSyringeMat
    );
    barrel.position.y = 0.035 + length / 2;
    g.add(barrel);
    if (fluidColor) {
      const fluid = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, length * 0.55, 12),
        new THREE.MeshStandardMaterial({ color: fluidColor, roughness: 0.25 })
      );
      fluid.position.y = 0.038 + length * 0.3;
      g.add(fluid);
    }
    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 3.2, 0.005, radius * 1.4),
      pillowMat
    );
    flange.position.y = 0.035 + length;
    g.add(flange);
    const plunger = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, length * 0.5, 10),
      new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.4 })
    );
    plunger.position.y = 0.035 + length * 1.24;
    g.add(plunger);
    return g;
  };

  const buildLaryngoscopeTool = (leftHanded: boolean): THREE.Group => {
    const g = new THREE.Group();
    const xOff = leftHanded ? -0.025 : 0.025;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.13, 14),
      chromeMat
    );
    handle.position.set(xOff, 0.095, 0.03);
    handle.rotation.x = -0.25;
    g.add(handle);

    const blade = makeTubeAlongPoints(
      [
        [xOff, 0.035, 0.015],
        [xOff * 0.5, 0.016, -0.025],
        [0, 0.006, -0.075],
      ],
      0.008,
      chromeMat,
      12
    );
    g.add(blade);

    const ledBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.006, 8, 8),
      new THREE.MeshBasicMaterial({ color: "#ffffff" })
    );
    ledBulb.position.set(0, 0.008, -0.072);
    g.add(ledBulb);

    const ledLight = new THREE.PointLight(0xffffff, 0.7, 0.45);
    ledLight.position.set(0, 0.01, -0.075);
    g.add(ledLight);
    return g;
  };

  // Build all 21 ToolId groups
  const stethGroup = new THREE.Group();
  {
    const diaphragm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.023, 0.024, 0.01, 20),
      chromeMat
    );
    diaphragm.position.y = 0.006;
    stethGroup.add(diaphragm);
    const bell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.017, 0.009, 16),
      darkMetalMat
    );
    bell.position.y = 0.015;
    stethGroup.add(bell);
    const yTube = makeTubeAlongPoints(
      [
        [0, 0.018, 0],
        [0.01, 0.075, 0.05],
        [0.02, 0.16, 0.14],
        [0.025, 0.25, 0.24],
      ],
      0.0055,
      darkMetalMat,
      18
    );
    stethGroup.add(yTube);
    const binauralL = makeTubeAlongPoints(
      [
        [0.025, 0.25, 0.24],
        [-0.03, 0.32, 0.29],
        [-0.045, 0.38, 0.31],
      ],
      0.0038,
      chromeMat,
      10
    );
    const binauralR = makeTubeAlongPoints(
      [
        [0.025, 0.25, 0.24],
        [0.075, 0.32, 0.29],
        [0.088, 0.38, 0.31],
      ],
      0.0038,
      chromeMat,
      10
    );
    stethGroup.add(binauralL, binauralR);
  }

  const ecgLeadTool = new THREE.Group();
  {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.017, 0.012, 14),
      chromeMat
    );
    cup.position.y = 0.006;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.017, 12, 10),
      new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.35 })
    );
    bulb.position.y = 0.024;
    const wire = makeTubeAlongPoints(
      [
        [0, 0.014, 0],
        [0.04, 0.05, 0.06],
        [0.09, 0.08, 0.14],
      ],
      0.003,
      new THREE.MeshStandardMaterial({ color: "#ef4444" }),
      12
    );
    ecgLeadTool.add(cup, bulb, wire);
  }

  const ngtTool = new THREE.Group();
  ngtTool.add(
    makeTubeAlongPoints(
      [
        [0, 0.005, 0],
        [0.015, 0.05, 0.04],
        [0.06, 0.1, 0.08],
        [-0.03, 0.12, 0.1],
        [-0.06, 0.07, 0.06],
      ],
      0.005,
      clearTubeMat,
      20
    )
  );

  const foleyTool = new THREE.Group();
  foleyTool.add(
    makeTubeAlongPoints(
      [
        [0, 0.006, 0],
        [0.02, 0.05, 0.04],
        [0.06, 0.09, 0.08],
        [0.11, 0.07, 0.12],
      ],
      0.0065,
      foleyMat,
      18
    )
  );

  const ambuTool = new THREE.Group();
  {
    const mask = new THREE.Mesh(
      new THREE.ConeGeometry(0.046, 0.045, 16),
      clearTubeMat
    );
    mask.position.y = 0.024;
    const bag = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 16, 14),
      new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        transparent: true,
        opacity: 0.85,
        roughness: 0.3,
      })
    );
    bag.scale.set(0.85, 0.85, 1.45);
    bag.position.set(0.02, 0.095, 0.075);
    ambuTool.add(mask, bag);
  }

  const ettTool = new THREE.Group();
  {
    const tube = makeTubeAlongPoints(
      [
        [0, 0.005, 0],
        [0.01, 0.06, 0.03],
        [0.03, 0.14, 0.09],
      ],
      0.0075,
      clearTubeMat,
      16
    );
    const cuff = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 10, 8),
      clearTubeMat
    );
    cuff.position.set(0.004, 0.028, 0.012);
    ettTool.add(tube, cuff);
  }

  const sutureTool = new THREE.Group();
  {
    // Mayo-Hegar Needle Holder + Curved Needle + Thread
    const shankA = new THREE.Mesh(
      new THREE.CylinderGeometry(0.003, 0.004, 0.13, 8),
      chromeMat
    );
    shankA.position.set(0.012, 0.055, 0.045);
    shankA.rotation.x = -0.65;
    const shankB = shankA.clone();
    shankB.rotation.z = 0.12;
    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.013, 0.003, 8, 14),
      new THREE.MeshStandardMaterial({
        color: "#eab308",
        metalness: 0.8,
        roughness: 0.2,
      })
    );
    goldRing.position.set(0.018, 0.105, 0.088);
    const curvedNeedle = new THREE.Mesh(
      new THREE.TorusGeometry(0.014, 0.0015, 6, 14, Math.PI * 1.1),
      chromeMat
    );
    curvedNeedle.position.set(0, 0.012, 0);
    sutureTool.add(shankA, shankB, goldRing, curvedNeedle);
  }

  const gelTool = new THREE.Group();
  {
    const tubeBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.02, 0.095, 12),
      pillowMat
    );
    tubeBody.position.set(0.015, 0.068, 0.045);
    tubeBody.rotation.x = -0.65;
    const gelDrop = new THREE.Mesh(
      new THREE.SphereGeometry(0.008, 8, 8),
      waterMat
    );
    gelDrop.position.set(0, 0.01, 0);
    gelTool.add(tubeBody, gelDrop);
  }

  const alcSwabTool = new THREE.Group();
  {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.006, 0.042),
      pillowMat
    );
    pad.position.y = 0.005;
    alcSwabTool.add(pad);
  }

  const povSwabTool = new THREE.Group();
  {
    const clamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0035, 0.004, 0.12, 8),
      chromeMat
    );
    clamp.position.set(0.015, 0.055, 0.045);
    clamp.rotation.x = -0.65;
    const gauzeBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 10, 8),
      new THREE.MeshStandardMaterial({ color: "#92400e", roughness: 0.65 })
    );
    gauzeBall.position.y = 0.014;
    povSwabTool.add(clamp, gauzeBall);
  }

  const drapeTool = new THREE.Group();
  {
    const folded = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.022, 0.15),
      sterileGreenMat
    );
    folded.position.y = 0.02;
    drapeTool.add(folded);
  }

  const xrayTool = new THREE.Group();
  {
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.28, 0.004),
      new THREE.MeshStandardMaterial({
        color: "#162b3d",
        transparent: true,
        opacity: 0.88,
        roughness: 0.2,
      })
    );
    sheet.position.set(0, 0.12, 0.01);
    xrayTool.add(sheet);
  }

  const rxPenTool = new THREE.Group();
  {
    const pen = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0055, 0.0045, 0.135, 10),
      new THREE.MeshStandardMaterial({
        color: "#0f172a",
        metalness: 0.5,
        roughness: 0.25,
      })
    );
    pen.position.set(0.015, 0.062, 0.035);
    pen.rotation.set(-0.52, 0, -0.2);
    rxPenTool.add(pen);
  }

  const toolMeshes: Record<ToolId, THREE.Object3D> = {
    none: new THREE.Group(),
    stethoscope: stethGroup,
    ecg_leads: ecgLeadTool,
    ngt_tube: ngtTool,
    syringe_50: buildSyringeTool(0.018, 0.11, null, false),
    catheter_set: foleyTool,
    syringe_aqua: buildSyringeTool(0.011, 0.08, "#bae6fd", false),
    syringe_nacl_trap: buildSyringeTool(0.011, 0.08, "#bae6fd", false),
    laryngoscope_left: buildLaryngoscopeTool(true),
    laryngoscope_right_trap: buildLaryngoscopeTool(false),
    ambu_bag: ambuTool,
    ett_tube: ettTool,
    agd_syringe: buildSyringeTool(0.0095, 0.075, "#dc2626", true),
    suture_kit: sutureTool,
    lidocaine_syringe: buildSyringeTool(0.01, 0.078, "#fef08a", true),
    lubricant_gel: gelTool,
    alcohol_swab: alcSwabTool,
    povidone_swab: povSwabTool,
    sterile_drape: drapeTool,
    xray_film: xrayTool,
    rx_pen: rxPenTool,
  };

  for (const key of Object.keys(toolMeshes) as ToolId[]) {
    const obj = toolMeshes[key];
    obj.visible = false;
    toolSocket.add(obj);
  }

  /* ------------------------------------------------------------------------ */
  /* L. 3D Surface Hover Ring & Guided Mode Target Beacon                     */
  /* ------------------------------------------------------------------------ */

  const hoverRingGroup = new THREE.Group();
  const hoverRingMat = new THREE.MeshBasicMaterial({
    color: "#38d9f5",
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
    depthTest: false,
  });
  const hoverOuterRing = new THREE.Mesh(
    new THREE.RingGeometry(0.044, 0.056, 32),
    hoverRingMat
  );
  hoverOuterRing.rotation.x = -Math.PI / 2;
  const hoverCenterDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.01, 16),
    hoverRingMat
  );
  hoverCenterDot.rotation.x = -Math.PI / 2;
  hoverRingGroup.add(hoverOuterRing, hoverCenterDot);
  hoverRingGroup.visible = false;
  scene.add(hoverRingGroup);

  const guidedBeaconGroup = new THREE.Group();
  const guidedMat = new THREE.MeshBasicMaterial({
    color: "#22d3ee",
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.72,
    depthTest: false,
  });
  const guidedRing = new THREE.Mesh(
    new THREE.RingGeometry(0.062, 0.076, 32),
    guidedMat
  );
  guidedRing.rotation.x = -Math.PI / 2;
  guidedBeaconGroup.add(guidedRing);
  guidedBeaconGroup.visible = false;
  scene.add(guidedBeaconGroup);

  const hoverFallbackPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.92);

  /* ------------------------------------------------------------------------ */
  /* M. Dynamic Theme Updater & Resource Disposal                             */
  /* ------------------------------------------------------------------------ */

  const setTheme = (theme: "dark" | "light") => {
    const isLight = theme === "light";
    const bgHex = isLight ? "#eef1f5" : "#0d141d";
    scene.background = new THREE.Color(bgHex);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.set(bgHex);
    }
    floorMat.map = isLight ? floorTexLight : floorTexDark;
    floorMat.needsUpdate = true;
    wallMat.color.set(isLight ? "#f4f6f8" : "#18222e");
    baseboardMat.color.set(isLight ? "#cbd3de" : "#273546");
    cabinetMat.color.set(isLight ? "#dfe5ec" : "#243242");
    deskWoodMat.color.set(isLight ? "#d5cab8" : "#3a342e");
  };

  const dispose = () => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        for (const m of mats) {
          if (m && typeof m.dispose === "function") {
            m.dispose();
          }
        }
      }
    });
    for (const tex of disposableTextures) {
      tex.dispose();
    }
    renderer.dispose();
  };

  return {
    scene,
    camera,
    renderer,
    hoverFallbackPlane,
    colliders,
    targetAnchors,
    pelvicDrapeAnchor,
    forearmDrapeAnchor,
    floorMesh,
    wallBackMesh,
    wallLeftMesh,
    bedBackrestPivot,
    bedLegPivot,
    occipitalPadMesh,
    sinkWaterGroup,
    sinkDroplets,
    lightboxScreenMat,
    lightboxFilmMesh,
    lightboxGlowLight,
    ecgPaperStripMesh,
    rxWrittenLinesMesh,
    agdCappedTubeMesh,
    pelvisRoot,
    patientJoints,
    jawGroup,
    thoraxBreathMeshGroup,
    abdomenBreathMeshGroup,
    gownClosedGroup,
    gownOpenGroup,
    pantsPelvisMesh,
    pelvicSterileDrapeGroup,
    forearmSterileDrapeGroup,
    cardiacValveMarkersGroup,
    ecgPrecordialGroup,
    ecgLimbClampsGroup,
    bssWoundGroup,
    bssSuturesGroup,
    ngtOverlayGroup,
    ngtTapeMesh,
    ettOverlayGroup,
    foleyOverlayGroup,
    examinerHandRoot,
    rightWristGroup,
    rightFingers,
    leftAssistGroup,
    handGloveMaterial,
    sterileCuffMeshes,
    warmHandsRingMesh,
    toolMeshes,
    hoverRingGroup,
    hoverRingMat,
    guidedBeaconGroup,
    setTheme,
    dispose,
  };
}

/* -------------------------------------------------------------------------- */
/* 6. Per-Frame Smooth Damping, Breathing, Overlays & Finger Grip Solver      */
/* -------------------------------------------------------------------------- */

const GLOVE_COLOR_HEX: Record<GloveState, string> = {
  bare: "#dba382",
  clean: "#2598b8",
  sterile: "#f2eee4",
};

type FingerPoseMode =
  | "palpate"
  | "dre_index"
  | "percuss"
  | "pinch_fine"
  | "cylinder_grip"
  | "sheet_hold";

function resolveFingerPoseMode(
  tool: ToolId,
  nearestTarget: string | null
): FingerPoseMode {
  if (tool === "xray_film" || tool === "sterile_drape") return "sheet_hold";
  if (
    tool === "stethoscope" ||
    tool === "ecg_leads" ||
    tool === "alcohol_swab" ||
    tool === "povidone_swab" ||
    tool === "rx_pen" ||
    tool === "agd_syringe" ||
    tool === "lidocaine_syringe"
  ) {
    return "pinch_fine";
  }
  if (tool !== "none") {
    return "cylinder_grip";
  }
  if (
    nearestTarget === "perianal_rectum" ||
    nearestTarget === "prostate_anterior"
  ) {
    return "dre_index";
  }
  if (
    nearestTarget === "heart_percussion" ||
    nearestTarget === "back_cva" ||
    nearestTarget === "spleen_schuffner"
  ) {
    return "percuss";
  }
  return "palpate";
}

const _tmpMat4 = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();
const _tmpColor = new THREE.Color();
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _tmpVecC = new THREE.Vector3();

export function syncVisualStateToThreeRig(
  handle: OsceThreeSceneHandle,
  station: StationDefinition,
  roomState: OsceRoomState,
  effectiveTool: ToolId
): void {
  const flags = roomState.visualFlags;
  const rigKind = station.anatomyRigKind;

  // Dynamic sterile_drape_zone anchor switching (forearm for BSS/AGD vs pelvis otherwise)
  handle.targetAnchors.sterile_drape_zone =
    rigKind === "suture_bss" || rigKind === "arterial_agd"
      ? handle.forearmDrapeAnchor
      : handle.pelvicDrapeAnchor;

  // Patient hospital gown & lower garment exposure
  handle.gownClosedGroup.visible = !roomState.clothingExposed;
  handle.gownOpenGroup.visible = roomState.clothingExposed;

  const exposePelvis =
    roomState.clothingExposed &&
    (rigKind === "rectal_dre" ||
      rigKind === "catheter_foley" ||
      rigKind === "uronephro");
  handle.pantsPelvisMesh.visible = !exposePelvis;
  const tPants = handle.ecgLimbClampsGroup.userData.tPants as
    | THREE.Mesh[]
    | undefined;
  if (tPants) {
    for (const tp of tPants) {
      tp.visible = !exposePelvis;
    }
  }

  // Sterile drape placement
  const isForearmDrape = rigKind === "suture_bss" || rigKind === "arterial_agd";
  handle.forearmSterileDrapeGroup.visible =
    roomState.drapePlaced && isForearmDrape;
  handle.pelvicSterileDrapeGroup.visible =
    roomState.drapePlaced && !isForearmDrape;

  // Occipital airway pad
  handle.occipitalPadMesh.visible =
    roomState.patientPosition === "sniffing_airway";

  // Cardiac valve discs (neutral anatomical surface landmarks when chest exposed in cardio/ECG)
  handle.cardiacValveMarkersGroup.visible =
    roomState.clothingExposed &&
    (rigKind === "thorax_precordial" || rigKind === "ecg_12lead");

  // Station-specific patient & room visual flags
  handle.ecgPrecordialGroup.visible = flags.includes("ecg_attached");
  const showLimbClamps =
    flags.includes("ecg_limbs_attached") || flags.includes("ecg_attached");
  const clamps = handle.ecgLimbClampsGroup.userData.clamps as
    | THREE.Mesh[]
    | undefined;
  if (clamps) {
    for (const c of clamps) c.visible = showLimbClamps;
  }
  handle.ecgPaperStripMesh.visible = flags.includes("ecg_recorded");

  handle.bssWoundGroup.visible =
    station.id === "bss" || rigKind === "suture_bss";
  handle.bssSuturesGroup.visible = flags.includes("suture_knotted");

  handle.ngtOverlayGroup.visible = flags.includes("ngt_inserted");
  handle.ngtTapeMesh.visible = flags.includes("ngt_fixed");
  handle.ettOverlayGroup.visible = flags.includes("ett_inserted");
  handle.foleyOverlayGroup.visible = flags.includes("catheter_inserted");
  handle.rxWrittenLinesMesh.visible = flags.includes("rx_writing");
  handle.agdCappedTubeMesh.visible = flags.includes("agd_iced");

  // X-Ray Lightbox state
  const xrayNormal = flags.includes("xray_mounted");
  const xrayInv = flags.includes("xray_mounted_inverted");
  const lightboxLit = xrayNormal || xrayInv || station.id === "radiologi";
  handle.lightboxScreenMat.emissiveIntensity = lightboxLit ? 1.25 : 0.14;
  handle.lightboxGlowLight.intensity = lightboxLit ? 0.95 : 0;
  handle.lightboxFilmMesh.visible = xrayNormal || xrayInv;
  handle.lightboxFilmMesh.rotation.z = xrayInv ? Math.PI : 0;

  // Examiner Glove State & Active Tool
  for (const cuff of handle.sterileCuffMeshes) {
    cuff.visible = roomState.gloveState === "sterile";
  }
  handle.handGloveMaterial.roughness =
    roomState.gloveState === "bare" ? 0.54 : 0.34;
  handle.warmHandsRingMesh.visible =
    roomState.handsWarmed &&
    roomState.gloveState === "bare" &&
    effectiveTool === "none";

  for (const key of Object.keys(handle.toolMeshes) as ToolId[]) {
    handle.toolMeshes[key].visible = key === effectiveTool;
  }

  // Left Assist Hand visibility for bimanual procedures
  const showAssist =
    effectiveTool === "suture_kit" ||
    effectiveTool === "ambu_bag" ||
    effectiveTool === "sterile_drape" ||
    effectiveTool === "xray_film" ||
    effectiveTool === "catheter_set" ||
    effectiveTool === "ett_tube" ||
    roomState.activeSceneTarget === "sink_faucet" ||
    roomState.activeSceneTarget === "flank_ballottement";
  handle.leftAssistGroup.visible = showAssist;
}

export function stepOsceThreeAnimation(
  handle: OsceThreeSceneHandle,
  poseTarget: PatientPoseTarget,
  gloveState: GloveState,
  effectiveTool: ToolId,
  handTargetWorld: THREE.Vector3,
  nearestTargetId: string | null,
  waterRunning: boolean,
  pressOffset: number,
  elapsedSec: number,
  dt: number
): void {
  const clampedDt = Math.min(0.06, Math.max(0.001, dt));
  const poseSpeed = 7.5;

  // 1. Articulated Bed Sections
  handle.bedBackrestPivot.rotation.z = THREE.MathUtils.damp(
    handle.bedBackrestPivot.rotation.z,
    poseTarget.bedBackrestRad,
    poseSpeed,
    clampedDt
  );
  handle.bedLegPivot.rotation.z = THREE.MathUtils.damp(
    handle.bedLegPivot.rotation.z,
    poseTarget.bedKneeRad,
    poseSpeed,
    clampedDt
  );

  // 2. Rigged Patient Root Position & Quaternion Basis
  handle.pelvisRoot.position.x = THREE.MathUtils.damp(
    handle.pelvisRoot.position.x,
    poseTarget.rootPos[0],
    poseSpeed,
    clampedDt
  );
  handle.pelvisRoot.position.y = THREE.MathUtils.damp(
    handle.pelvisRoot.position.y,
    poseTarget.rootPos[1],
    poseSpeed,
    clampedDt
  );
  handle.pelvisRoot.position.z = THREE.MathUtils.damp(
    handle.pelvisRoot.position.z,
    poseTarget.rootPos[2],
    poseSpeed,
    clampedDt
  );

  _tmpVecA.set(...poseTarget.axisLeft);
  _tmpVecB.set(...poseTarget.axisSuperior);
  _tmpVecC.set(...poseTarget.axisAnterior);
  _tmpMat4.makeBasis(_tmpVecA, _tmpVecB, _tmpVecC);
  _tmpQuat.setFromRotationMatrix(_tmpMat4);
  handle.pelvisRoot.quaternion.slerp(
    _tmpQuat,
    1 - Math.exp(-poseSpeed * clampedDt)
  );

  // 3. Smoothly Damp All 20 Articulated Humanoid Bone Joints + Jaw
  for (const jKey of Object.keys(handle.patientJoints) as JointKey[]) {
    const bone = handle.patientJoints[jKey];
    const goal = poseTarget.joints[jKey];
    bone.rotation.x = THREE.MathUtils.damp(
      bone.rotation.x,
      goal.rx,
      8.5,
      clampedDt
    );
    bone.rotation.y = THREE.MathUtils.damp(
      bone.rotation.y,
      goal.ry,
      8.5,
      clampedDt
    );
    bone.rotation.z = THREE.MathUtils.damp(
      bone.rotation.z,
      goal.rz,
      8.5,
      clampedDt
    );
  }
  handle.jawGroup.rotation.x = THREE.MathUtils.damp(
    handle.jawGroup.rotation.x,
    poseTarget.jawOpenRad,
    9.0,
    clampedDt
  );

  // 4. Subtle 0.25 Hz Sinusoidal Respiratory Chest & Abdomen Motion
  const breathWave = Math.sin(elapsedSec * Math.PI * 2 * 0.25);
  const chestExpand = 1 + breathWave * 0.024;
  handle.thoraxBreathMeshGroup.scale.set(1, 1, chestExpand);
  handle.thoraxBreathMeshGroup.position.z = breathWave * 0.003;
  handle.abdomenBreathMeshGroup.scale.set(1, 1, 1 + breathWave * 0.018);

  // 5. Sink Water Stream & Falling Droplets Animation
  handle.sinkWaterGroup.visible = waterRunning;
  if (waterRunning) {
    handle.sinkDroplets.forEach((drop, idx) => {
      const t = (elapsedSec * 2.6 + idx / handle.sinkDroplets.length) % 1;
      drop.position.set(
        Math.sin(idx * 2.1 + elapsedSec * 5) * 0.014,
        0.08 - t * 0.19,
        Math.cos(idx * 1.7) * 0.014
      );
      const s = 1 - t * 0.35;
      drop.scale.setScalar(s);
    });
  }

  // 6. Glove Material Color Damping
  _tmpColor.set(GLOVE_COLOR_HEX[gloveState]);
  handle.handGloveMaterial.color.lerp(
    _tmpColor,
    1 - Math.exp(-12 * clampedDt)
  );

  // 7. Examiner Hand World Position + Tactile Palpation Impulse
  const handSpeed = 16.0;
  handle.examinerHandRoot.position.x = THREE.MathUtils.damp(
    handle.examinerHandRoot.position.x,
    handTargetWorld.x,
    handSpeed,
    clampedDt
  );
  handle.examinerHandRoot.position.y = THREE.MathUtils.damp(
    handle.examinerHandRoot.position.y,
    handTargetWorld.y + 0.012 + pressOffset,
    handSpeed,
    clampedDt
  );
  handle.examinerHandRoot.position.z = THREE.MathUtils.damp(
    handle.examinerHandRoot.position.z,
    handTargetWorld.z,
    handSpeed,
    clampedDt
  );

  // Subtle idle organic hand micro-motion + orientation toward workspace
  const targetYaw =
    nearestTargetId === "lightbox_frame"
      ? 0.05
      : nearestTargetId === "sink_faucet"
        ? 0.45
        : -0.15;
  handle.examinerHandRoot.rotation.y = THREE.MathUtils.damp(
    handle.examinerHandRoot.rotation.y,
    targetYaw,
    10.0,
    clampedDt
  );

  // 8. Articulated 5-Finger Curl / Pinch / DRE Index-Extension Solver
  const grip = resolveFingerPoseMode(effectiveTool, nearestTargetId);
  const fingerGoals: Record<
    keyof OsceThreeSceneHandle["rightFingers"],
    [number, number, number]
  > =
    grip === "dre_index"
      ? {
          thumb: [-0.55, -0.45, -0.3],
          index: [-0.04, -0.02, 0],
          middle: [-1.15, -1.25, -0.75],
          ring: [-1.22, -1.28, -0.78],
          pinky: [-1.28, -1.3, -0.8],
        }
      : grip === "percuss"
        ? {
            thumb: [-0.35, -0.25, -0.1],
            index: [-0.22, -0.18, -0.1],
            middle: [-0.55, -0.95, -0.35],
            ring: [-0.28, -0.22, -0.12],
            pinky: [-0.32, -0.25, -0.12],
          }
        : grip === "pinch_fine"
          ? {
              thumb: [-0.62, -0.48, -0.28],
              index: [-0.68, -0.58, -0.32],
              middle: [-0.72, -0.62, -0.35],
              ring: [-0.95, -0.92, -0.55],
              pinky: [-1.05, -0.98, -0.6],
            }
          : grip === "cylinder_grip"
            ? {
                thumb: [-0.78, -0.65, -0.35],
                index: [-0.92, -0.88, -0.52],
                middle: [-0.98, -0.92, -0.56],
                ring: [-1.02, -0.95, -0.58],
                pinky: [-1.06, -0.98, -0.6],
              }
            : grip === "sheet_hold"
              ? {
                  thumb: [-0.42, -0.3, -0.15],
                  index: [-0.35, -0.28, -0.15],
                  middle: [-0.38, -0.3, -0.15],
                  ring: [-0.4, -0.32, -0.18],
                  pinky: [-0.44, -0.35, -0.2],
                }
              : {
                  // Flat gentle palpation posture
                  thumb: [-0.18, -0.12, -0.05],
                  index: [-0.12, -0.08, -0.04],
                  middle: [-0.11, -0.08, -0.04],
                  ring: [-0.13, -0.09, -0.04],
                  pinky: [-0.16, -0.11, -0.05],
                };

  for (const fKey of Object.keys(
    handle.rightFingers
  ) as Array<keyof OsceThreeSceneHandle["rightFingers"]>) {
    const fRig = handle.rightFingers[fKey];
    const [g1, g2, g3] = fingerGoals[fKey];
    fRig.proximal.rotation.x = THREE.MathUtils.damp(
      fRig.proximal.rotation.x,
      g1,
      12.0,
      clampedDt
    );
    fRig.middle.rotation.x = THREE.MathUtils.damp(
      fRig.middle.rotation.x,
      g2,
      12.0,
      clampedDt
    );
    fRig.distal.rotation.x = THREE.MathUtils.damp(
      fRig.distal.rotation.x,
      g3,
      12.0,
      clampedDt
    );
  }
}
