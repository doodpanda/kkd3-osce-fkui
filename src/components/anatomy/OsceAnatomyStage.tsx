"use client";

import * as React from "react";
import type {
  ClinicalCaseScenario,
  GloveState,
  OsceRoomState,
  PatientPosition,
  SimMode,
  StationAction,
  StationDefinition,
  ToolId,
} from "@/types/osce";
import { ThreeOsceRiggedStage } from "./ThreeOsceRiggedStage";
import { NEUTRAL_ANATOMY_ZONE_LABELS } from "./three-rig-helpers";
import "./osce-stage.css";

export interface OsceAnatomyStageProps {
  station: StationDefinition;
  activeCase: ClinicalCaseScenario;
  roomState: OsceRoomState;
  mode: SimMode;
  guidedHighlightTarget?: string | null;
  onSelectTarget?: (sceneTarget: string) => void;
  onPerformActionFrom3d?: (action: StationAction) => void;
}

const POSITION_LABELS: Record<PatientPosition, string> = {
  duduk_konsultasi: "Duduk Konsultasi",
  telentang_datar: "Telentang Datar (Supine)",
  telentang_30: "Telentang Kepala 30 Derajat",
  telentang_lutut_fleksi: "Telentang Lutut Fleksi 45 Derajat",
  duduk_pemeriksaan: "Duduk Tegak Pemeriksaan",
  semi_fowler: "Semi-Fowler (45 Derajat)",
  miring_kiri_lld: "Miring Kiri (Left Lateral Decubitus)",
  dorsal_recumbent: "Dorsal Recumbent / Litotomi",
  sniffing_airway: "Sniffing Position / Ekstensi Jalan Napas",
};

const GLOVE_LABELS: Record<GloveState, string> = {
  bare: "Tanpa Sarung Tangan",
  clean: "Handscoen Bersih",
  sterile: "Handscoen Steril",
};

const TOOL_LABELS: Record<ToolId, string> = {
  none: "Tanpa Alat",
  stethoscope: "Stetoskop",
  ecg_leads: "Elektroda EKG 12-Lead",
  ngt_tube: "Selang NGT 16Fr",
  syringe_50: "Spuit Kateter 50 mL",
  catheter_set: "Set Kateter Foley Steril",
  syringe_aqua: "Spuit Aquabidest 10 mL",
  syringe_nacl_trap: "Spuit Cairan Fiksasi",
  laryngoscope_left: "Laringoskop (Tangan Kiri)",
  laryngoscope_right_trap: "Laringoskop (Tangan Kanan)",
  ambu_bag: "Bag-Valve-Mask (Ambu)",
  ett_tube: "Pipa Endotrakeal (ETT)",
  agd_syringe: "Spuit AGD Heparin",
  suture_kit: "Naldvoeder & Pinset Bedah",
  lidocaine_syringe: "Spuit Lidokain 2%",
  lubricant_gel: "Jeli Pelumas Steril",
  alcohol_swab: "Swab Alkohol 70%",
  povidone_swab: "Kasa Povidone Iodine",
  sterile_drape: "Duk Bolong Steril",
  xray_film: "Film Radiografi",
  rx_pen: "Pena Resep Dokter",
};

export const SCENE_TARGET_NAMES: Record<string, string> = {
  ...NEUTRAL_ANATOMY_ZONE_LABELS,
};

function sanitizeStageText(val: string | undefined | null): string {
  if (!val) return "";
  return val.replace(/\u2014/g, " - ");
}

export function OsceAnatomyStage({
  station,
  activeCase,
  roomState,
  mode,
  guidedHighlightTarget,
  onSelectTarget,
  onPerformActionFrom3d,
}: OsceAnatomyStageProps): React.JSX.Element {
  // STRICT MODE DISCIPLINE: never expose guided highlights in `osce_real`
  const guidedTarget =
    mode === "terpandu" ? (guidedHighlightTarget ?? null) : null;

  // Synchronize `data-theme` from `<html>` / `<body>`
  const [theme, setTheme] = React.useState<"dark" | "light">("dark");
  React.useEffect(() => {
    const readTheme = () => {
      const attr =
        document.documentElement.getAttribute("data-theme") ||
        document.body.getAttribute("data-theme");
      setTheme(attr === "light" ? "light" : "dark");
    };
    readTheme();
    const obs = new MutationObserver(readTheme);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    obs.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => obs.disconnect();
  }, []);

  const poseLabel = POSITION_LABELS[roomState.patientPosition];
  const handApdStatusText = `${GLOVE_LABELS[roomState.gloveState]}${
    roomState.handsWarmed ? " (Dihangatkan)" : ""
  }`;

  return (
    <div
      className="iso osce-stage-root"
      data-theme={theme}
      data-mode={mode}
    >
      {/* Live Physical Status Pills Above 3D Viewport (Zero Handwash Reminder in osce_real) */}
      <div
        className="osce-stage-status-bar"
        role="status"
        aria-live="polite"
        aria-label="Status fisik terkini panggung ruang OSCE 3D"
      >
        <span className="osce-status-pill">
          <span className="osce-status-pill__key">Posisi Pasien:</span>
          <span className="osce-status-pill__val">{poseLabel}</span>
        </span>

        <span
          className="osce-status-pill"
          data-engaged={roomState.gloveState !== "bare" ? "true" : undefined}
        >
          <span className="osce-status-pill__key">Status Tangan/APD:</span>
          <span className="osce-status-pill__val">{handApdStatusText}</span>
        </span>

        <span
          className="osce-status-pill"
          data-engaged={roomState.activeTool !== "none" ? "true" : undefined}
        >
          <span className="osce-status-pill__key">Alat Aktif:</span>
          <span className="osce-status-pill__val">
            {TOOL_LABELS[roomState.activeTool]}
          </span>
        </span>

        {roomState.clothingExposed ? (
          <span className="osce-status-pill" data-engaged="true">
            <span className="osce-status-pill__key">Area Periksa:</span>
            <span className="osce-status-pill__val">Terbuka</span>
          </span>
        ) : null}

        {roomState.drapePlaced ? (
          <span className="osce-status-pill" data-engaged="true">
            <span className="osce-status-pill__key">Duk Steril:</span>
            <span className="osce-status-pill__val">Terpasang</span>
          </span>
        ) : null}

        {mode === "terpandu" && roomState.handWashed ? (
          <span className="osce-status-pill" data-engaged="true">
            <span className="osce-status-pill__key">Higiene Tangan:</span>
            <span className="osce-status-pill__val">Tercuci</span>
          </span>
        ) : null}
      </div>

      {/* Framed 3D WebGL OSCE Clinical Room Card */}
      <div className="osce-webgl-frame">
        <div className="osce-webgl-frame__header">
          <div className="osce-webgl-frame__title-group">
            <span className="osce-webgl-frame__fig">
              STASIUN {String(station.number).padStart(2, "0")}
            </span>
            <span className="osce-webgl-frame__title">
              {sanitizeStageText(station.shortTitle)} - Ruang Periksa 3D WebGL
            </span>
          </div>
          <span className="osce-webgl-frame__patient">
            {sanitizeStageText(activeCase.patientName)} ({activeCase.age} th,{" "}
            {sanitizeStageText(activeCase.sex)})
          </span>
        </div>

        <ThreeOsceRiggedStage
          station={station}
          activeCase={activeCase}
          roomState={roomState}
          mode={mode}
          theme={theme}
          guidedHighlightTarget={guidedTarget}
          onSelectTarget={onSelectTarget}
          onPerformActionFrom3d={onPerformActionFrom3d}
        />

        <div className="osce-webgl-frame__footer">
          <span className="osce-webgl-frame__hint">
            GERAKKAN TANGAN 3D ATAU KETIK TINDAKAN FREE-TEXT | KLIK KANAN /
            SCROLL UNTUK KAMERA
          </span>
          <span className="osce-webgl-frame__caption">
            Keluhan: {sanitizeStageText(activeCase.chiefComplaint)}
          </span>
        </div>
      </div>
    </div>
  );
}
