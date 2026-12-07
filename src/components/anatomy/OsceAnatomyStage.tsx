"use client";

import * as React from "react";
import {
  ring,
  translateAlong,
  type LegendKey,
  type Point3,
} from "@/components/iso/iso-kit";
import {
  Dots,
  FaceText,
  IsoFigure,
  Line,
  Plate,
  Solid,
  Wire,
} from "@/components/iso/react/draw";
import {
  follow,
  spring,
  useInView,
  useLoop,
  useReadout,
  type Spring,
} from "@/components/iso/react/live";
import type {
  ClinicalCaseScenario,
  GloveState,
  OsceRoomState,
  SimMode,
  StationDefinition,
  ToolId,
} from "@/types/osce";
import {
  P,
  STAGE_H,
  STAGE_W,
  STATIC_ROOM_ART,
  at,
  buildArticulatedBedAndPatient,
  type SortedRenderItem,
} from "./rigs/clinical-room-geometry";
import {
  MAYO_TROLLEY_ART,
  buildExaminerHandsRig,
  buildStationRigGeometry,
} from "./rigs/procedure-tools-geometry";
import "./osce-stage.css";

export interface OsceAnatomyStageProps {
  station: StationDefinition;
  activeCase: ClinicalCaseScenario;
  roomState: OsceRoomState;
  mode: SimMode;
  guidedHighlightTarget?: string | null;
  onSelectTarget?: (sceneTarget: string) => void;
}

const HOME_HAND_POS: Point3 = [18, 44, 41];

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

const SCENE_TARGET_NAMES: Record<string, string> = {
  chair_dialog: "Kursi Konsultasi & Sapaan Pasien",
  sink_faucet: "Wastafel Klinis & Sabun Antiseptik",
  glove_box_clean: "Kotak Handscoen Pemeriksaan Bersih",
  glove_pack_sterile: "Kemasan Handscoen Bedah Steril",
  instrument_tray: "Troli Instrumen Mayo Stainless",
  bed_position_control: "Pengatur Posisi Bed Pemeriksaan",
  patient_gown: "Pakaian / Gaun Pemeriksaan Pasien",
  sterile_drape_zone: "Area Pemasangan Duk Bolong Steril",
  lightbox_frame: "Meja Baca Iluminator Radiografi",
  rx_desk: "Meja Konsultasi & Blanko Resep",
  head_mouth_airway: "Jalan Napas Oral / Nasofaring",
  nose_ear_xiphoid: "Jalur Ukur NEX (Hidung-Telinga-Xiphoid)",
  vocal_cords: "Aksis Laringoskopi & Pita Suara",
  neck_trachea: "Regio Leher & Trakea",
  chest_inspect: "Dinding Toraks Anterior / Prekordium",
  ictus_cordis_ics5: "Iktus Kordis (ICS V Midklavikula Kiri)",
  valve_aorta_ics2r: "Area Katup Aorta (ICS II Parasternal Kanan)",
  valve_pulmonal_ics2l: "Area Katup Pulmonal (ICS II Parasternal Kiri)",
  valve_tricuspid_ics4l: "Area Katup Trikuspid (ICS IV Parasternal Kiri)",
  valve_mitral_apex: "Area Katup Mitral / Apeks (ICS V MCL Kiri)",
  heart_percussion: "Batas Kanan & Kiri Perkusi Jantung",
  limbs_ecg: "Ekstremitas Sadapan Ekstremitas EKG",
  chest_v1_v6: "Dinding Dada Sadapan Prekordial V1-V6",
  ecg_monitor: "Monitor & Kalibrasi Mesin EKG 12-Lead",
  lungs_5point: "Lapang Paru Bilateral (Auskultasi 5 Titik)",
  epigastrium: "Regio Epigastrium / Subxiphoid",
  abdomen_umbilicus: "Regio Umbilikalis (Auskultasi Bising Usus)",
  abdomen_4quad: "Empat Kuadran / Sembilan Regio Abdomen",
  liver_ruq: "Hipokondrium Kanan / Hepar (RUQ)",
  spleen_schuffner: "Garis Schuffner Lien (Hipokondrium Kiri - SIAS)",
  mcburney_rlq: "Titik McBurney Kuadran Kanan Bawah (RLQ)",
  suprapubic_bladder: "Regio Suprapubik / Vesika Urinaria",
  flank_ballottement: "Pinggang / Flank Bilateral (Ballottement Ginjal)",
  back_cva: "Sudut Kostovertebra Punggung (CVA)",
  legs_pretibial: "Regio Pretibial Tungkai (Cek Edema)",
  perianal_rectum: "Regio Perianal & Kanalis Analis",
  prostate_anterior: "Dinding Anterior Rektum / Prostat Jam 12",
  wrist_allen_test: "Pergelangan Tangan (Modified Allen Test)",
  radial_artery_puncture: "Arteri Radialis Distal (Lokasi Pungsi AGD)",
  ice_container: "Wadah Es Spesimen AGD (0-4 C)",
  urethral_meatus: "Meatus Uretra Eksternus",
  catheter_balloon_port: "Port Balon Fiksasi Kateter Foley",
  thigh_fixation: "Paha Atas / Inguinal (Fiksasi Plester)",
  wound_center_asepsis: "Pusat Luka Laserasi (Asepsis & Anestesi)",
  wound_edges_suture: "Tepi Luka Laserasi (Penjahitan & Simpul)",
};

function sanitizeStageText(val: string | undefined | null): string {
  if (!val) return "";
  return val.replace(/\u2014/g, " - ");
}

/* -------------------------------------------------------------------------- */
/* Prebuilt Static JSX Layers (Stable Keys per `anatomy/references/react.md`) */
/* -------------------------------------------------------------------------- */

const FLOOR_STATIC_JSX = (
  <g key="static-floor-deck">
    <path className="iso-halo" d={STATIC_ROOM_ART.floor.halo} />
    {STATIC_ROOM_ART.floor.feet.map((foot, idx) => (
      <g key={`floor-foot-${idx}`}>
        <Solid paths={foot.flange} tone="lo" crease="faint" />
        <Solid paths={foot.pad} tone="mid" crease="faint" />
      </g>
    ))}
    <Solid
      paths={STATIC_ROOM_ART.floor.slab}
      tone="mid"
      crease="faint"
      inner={<Line d={STATIC_ROOM_ART.floor.slabSeam} tone="faint" />}
    />
    <Line d={STATIC_ROOM_ART.floor.groove} tone="lo" />
    <Line d={STATIC_ROOM_ART.floor.grid} tone="faint" />
    <Line d={STATIC_ROOM_ART.floor.screwRings} tone="lo" />
    <Dots points={STATIC_ROOM_ART.floor.screwDots} size={0.5} tone="mid" />
    <Solid paths={STATIC_ROOM_ART.floor.rulerStrip} tone="lo" crease="none" />
    <Line d={STATIC_ROOM_ART.floor.rulerMinor} tone="lo" />
    <Line d={STATIC_ROOM_ART.floor.rulerMajor} tone="mid" />
    <Solid paths={STATIC_ROOM_ART.floor.serialPlate} tone="lo" crease="none" />
    <Line d={STATIC_ROOM_ART.floor.serialInset} tone="faint" />
    <Line d={STATIC_ROOM_ART.floor.serialRules} tone="lo" free />
    <Dots points={STATIC_ROOM_ART.floor.serialScrews} size={0.45} tone="mid" />
    <FaceText
      transform={STATIC_ROOM_ART.floor.serialTextMatrix}
      size={2.6}
      tone="mid"
    >
      KKD-3
    </FaceText>
    <Solid
      paths={STATIC_ROOM_ART.floor.plinthLeft}
      tone="lo"
      crease="faint"
      inner={<Line d={STATIC_ROOM_ART.floor.plinthLeftSeam} tone="faint" />}
    />
    <Solid
      paths={STATIC_ROOM_ART.floor.plinthTop}
      tone="lo"
      crease="faint"
      inner={<Line d={STATIC_ROOM_ART.floor.plinthTopSeam} tone="faint" />}
    />
  </g>
);

const BED_FRAME_STATIC_JSX = (
  <g key="static-bed-frame">
    <path className="iso-halo" d={STATIC_ROOM_ART.bedFrame.halo} />
    {STATIC_ROOM_ART.bedFrame.casters.map((c, idx) => (
      <g key={`bed-caster-${idx}`}>
        <Solid paths={c.wheel} tone="lo" crease="faint" />
        <Solid paths={c.collar} tone="mid" crease="faint" />
      </g>
    ))}
    <Solid paths={STATIC_ROOM_ART.bedFrame.chassis} tone="lo" crease="faint" />
    <Solid paths={STATIC_ROOM_ART.bedFrame.o2Tank} tone="mid" crease="faint" />
    <Solid paths={STATIC_ROOM_ART.bedFrame.o2Valve} tone="hi" crease="faint" />
    {STATIC_ROOM_ART.bedFrame.columns.map((col, idx) => (
      <g key={`bed-col-${idx}`}>
        <Solid paths={col.outer} tone="lo" crease="faint" />
        <Solid paths={col.inner} tone="mid" crease="faint" />
      </g>
    ))}
    <Solid paths={STATIC_ROOM_ART.bedFrame.pedal} tone="mid" crease="none" />
    {STATIC_ROOM_ART.bedFrame.backGuardPosts.map((post, idx) => (
      <Solid key={`bg-post-${idx}`} paths={post} tone="lo" crease="none" />
    ))}
    <Solid paths={STATIC_ROOM_ART.bedFrame.backGuardBar} tone="mid" crease="faint" />
    <Solid
      paths={STATIC_ROOM_ART.bedFrame.deck}
      tone="mid"
      crease="faint"
      inner={<Line d={STATIC_ROOM_ART.bedFrame.deckSeam} tone="faint" />}
    />
    <Line d={STATIC_ROOM_ART.bedFrame.railMinor} tone="lo" />
    <Line d={STATIC_ROOM_ART.bedFrame.railMajor} tone="mid" />
    <Solid paths={STATIC_ROOM_ART.bedFrame.frontTuckedRail} tone="lo" crease="none" />
    <Line d={STATIC_ROOM_ART.bedFrame.crankCoilBack} tone="lo" />
    <g data-target="bed_position_control">
      <Solid paths={STATIC_ROOM_ART.bedFrame.handsetPuck} tone="hi" crease="faint" />
      <Solid paths={STATIC_ROOM_ART.bedFrame.crankBoss} tone="hi" crease="faint" />
      <Line d={STATIC_ROOM_ART.bedFrame.crankKnurl} tone="lo" />
    </g>
    <Line d={STATIC_ROOM_ART.bedFrame.crankCoilFront} tone="mid" />
  </g>
);

const MAYO_TROLLEY_STATIC_JSX = (
  <g key="static-mayo-trolley" data-target="instrument_tray">
    <path className="iso-halo" d={MAYO_TROLLEY_ART.halo} />
    {MAYO_TROLLEY_ART.wheels.map((w, idx) => (
      <g key={`mayo-wheel-${idx}`}>
        <Solid paths={w.wheel} tone="lo" crease="faint" />
        <Solid paths={w.collar} tone="mid" crease="faint" />
      </g>
    ))}
    <Solid paths={MAYO_TROLLEY_ART.lowerShelf} tone="lo" crease="faint" />
    <Solid
      paths={MAYO_TROLLEY_ART.gauzeDrum}
      tone="mid"
      crease="faint"
      inner={
        <g>
          <Line d={MAYO_TROLLEY_ART.gauzeDrumSeam} tone="faint" />
          <Line d={MAYO_TROLLEY_ART.gauzeDrumKnurl} tone="lo" />
        </g>
      }
    />
    <Solid paths={MAYO_TROLLEY_ART.gauzeHandle} tone="hi" crease="none" />
    {MAYO_TROLLEY_ART.antisepticCups.map((cup, idx) => (
      <Solid key={`mayo-cup-${idx}`} paths={cup} tone="mid" crease="faint" />
    ))}
    <Line d={MAYO_TROLLEY_ART.antisepticRings} tone="lo" />
    {MAYO_TROLLEY_ART.posts.map((post, idx) => (
      <Solid key={`mayo-post-${idx}`} paths={post} tone="mid" crease="none" />
    ))}
    <Solid paths={MAYO_TROLLEY_ART.topTray} tone="mid" crease="faint" />
    <Solid paths={MAYO_TROLLEY_ART.topCloth} tone="lo" crease="none" flat />
    <Line d={MAYO_TROLLEY_ART.topGroove} tone="lo" />
    <Dots points={MAYO_TROLLEY_ART.trayScrews} size={0.42} tone="mid" />
    <Solid paths={MAYO_TROLLEY_ART.kidneyDish} tone="hi" crease="lo" />
    <Solid paths={MAYO_TROLLEY_ART.restingSyringe} tone="hi" crease="faint" />
    <Line d={MAYO_TROLLEY_ART.restingForcepsA} tone="hi" />
    <Line d={MAYO_TROLLEY_ART.restingForcepsB} tone="mid" />
  </g>
);

function renderSortedItem(
  item: SortedRenderItem,
  guidedTarget: string | null
): React.ReactNode {
  if (item.kind === "solid") {
    const isGuided = Boolean(item.target && guidedTarget === item.target);
    const solidNode = (
      <Solid
        key={item.id}
        paths={item.paths}
        tone={item.tone}
        crease={item.crease ?? "faint"}
        halo={item.halo}
        lit={Boolean(item.lit || isGuided)}
        flat={item.flat}
        className={item.className}
        inner={
          item.innerLine ? (
            <Line d={item.innerLine} tone={item.innerTone ?? "faint"} />
          ) : undefined
        }
      />
    );
    if (item.target) {
      return (
        <g key={item.id} data-target={item.target}>
          {solidNode}
        </g>
      );
    }
    return solidNode;
  }

  if (item.kind === "line") {
    return (
      <Line
        key={item.id}
        d={item.d}
        tone={item.tone}
        dotted={item.dotted}
        dashed={item.dashed}
        flow={item.flow}
        free={item.free}
        className={item.className}
      />
    );
  }

  return (
    <Dots
      key={item.id}
      points={item.points}
      size={item.size}
      tone={item.tone}
      pulse={item.pulse}
    />
  );
}

export function OsceAnatomyStage({
  station,
  activeCase,
  roomState,
  mode,
  guidedHighlightTarget,
  onSelectTarget,
}: OsceAnatomyStageProps): React.JSX.Element {
  // STRICT MODE DISCIPLINE:
  // 1. Never highlight `guidedHighlightTarget` in `osce_real`.
  // 2. Disable clickable spoiler hotspots & target-label tooltips whenever `onSelectTarget` is undefined OR `mode === "osce_real"`.
  const guidedTarget =
    mode === "terpandu" ? (guidedHighlightTarget ?? null) : null;
  const isHotspotInteractive = Boolean(onSelectTarget) && mode === "terpandu";

  // Synchronize `data-theme` from `<html>` / `<body>` onto `.iso.osce-stage-root`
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

  const { anchor, say } = useReadout<HTMLDivElement>();
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const handGroupRef = React.useRef<SVGGElement | null>(null);
  const shadowRef = React.useRef<SVGPathElement | null>(null);

  const [hoveredTarget, setHoveredTarget] = React.useState<string | null>(null);
  const [kbIndex, setKbIndex] = React.useState<number>(-1);

  React.useEffect(() => {
    if (!isHotspotInteractive) {
      setHoveredTarget(null);
      setKbIndex(-1);
    }
  }, [isHotspotInteractive]);

  // Build articulated bed + patient & station-specific sub-assemblies
  const posedPatient = React.useMemo(
    () =>
      buildArticulatedBedAndPatient(
        roomState.patientPosition,
        roomState.clothingExposed,
        roomState.drapePlaced,
        station.anatomyRigKind,
        roomState.visualFlags
      ),
    [
      roomState.patientPosition,
      roomState.clothingExposed,
      roomState.drapePlaced,
      station.anatomyRigKind,
      roomState.visualFlags,
    ]
  );

  const stationRig = React.useMemo(
    () =>
      buildStationRigGeometry(
        station.anatomyRigKind,
        roomState.visualFlags,
        roomState.drapePlaced,
        roomState.activeSceneTarget,
        posedPatient.targets
      ),
    [
      station.anatomyRigKind,
      roomState.visualFlags,
      roomState.drapePlaced,
      roomState.activeSceneTarget,
      posedPatient.targets,
    ]
  );

  // Merge patient/mattress solids and station rig solids in exact back-to-front painter's order
  const mergedSceneItems = React.useMemo(() => {
    const combined = [...posedPatient.items, ...stationRig.items];
    combined.sort((a, b) => a.depth - b.depth);
    return combined;
  }, [posedPatient.items, stationRig.items]);

  // Build 3D Articulated Examiner Hands + Active Tool
  const handsBuild = React.useMemo(
    () =>
      buildExaminerHandsRig(
        roomState.gloveState,
        roomState.activeTool,
        roomState.handsWarmed
      ),
    [roomState.gloveState, roomState.activeTool, roomState.handsWarmed]
  );

  // Visible target markers:
  // - In free-text-driven mode or `osce_real` (`!isHotspotInteractive`), NEVER render unperformed target rings
  //   that could leak tilik examination points! Show ONLY the currently active AI-driven target (plus `guidedTarget` if in `terpandu`).
  // - Only if `isHotspotInteractive` (`mode === "terpandu"` AND `onSelectTarget` explicitly passed) are station targets focusable.
  const renderedTargets = React.useMemo(() => {
    if (!isHotspotInteractive) {
      const minimal: string[] = [];
      if (
        roomState.activeSceneTarget &&
        posedPatient.targets[roomState.activeSceneTarget]
      ) {
        minimal.push(roomState.activeSceneTarget);
      }
      if (
        guidedTarget &&
        guidedTarget !== roomState.activeSceneTarget &&
        posedPatient.targets[guidedTarget]
      ) {
        minimal.push(guidedTarget);
      }
      return minimal;
    }

    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const act of station.availableActions) {
      if (
        act.sceneTarget &&
        !seen.has(act.sceneTarget) &&
        posedPatient.targets[act.sceneTarget]
      ) {
        seen.add(act.sceneTarget);
        ordered.push(act.sceneTarget);
      }
    }
    if (
      guidedTarget &&
      !seen.has(guidedTarget) &&
      posedPatient.targets[guidedTarget]
    ) {
      ordered.push(guidedTarget);
    }
    return ordered;
  }, [
    isHotspotInteractive,
    roomState.activeSceneTarget,
    guidedTarget,
    station.availableActions,
    posedPatient.targets,
  ]);

  // Resolve target 3D world position for `ExaminerHandsRig`
  const goalPos: Point3 = React.useMemo(() => {
    const key = roomState.activeSceneTarget;
    if (key && posedPatient.targets[key]) {
      return posedPatient.targets[key]!;
    }
    return HOME_HAND_POS;
  }, [roomState.activeSceneTarget, posedPatient.targets]);

  // Smooth 3D world-space motion refs (`useLoop` + `follow` + tactile `spring`)
  const currentPosRef = React.useRef<Point3>([...goalPos]);
  const goalPosRef = React.useRef<Point3>([...goalPos]);
  const pressSpringRef = React.useRef<Spring>({ at: 0, rate: 0 });
  const visible = useInView(stageRef);

  const defaultReadout = sanitizeStageText(
    roomState.lastReadout ||
      `${posedPatient.poseLabel} | ${GLOVE_LABELS[roomState.gloveState]}`
  );

  const kick = useLoop((dt, calm) => {
    const cur = currentPosRef.current;
    const goal = goalPosRef.current;

    cur[0] = follow(cur[0], goal[0], dt, 0.16, calm);
    cur[1] = follow(cur[1], goal[1], dt, 0.16, calm);
    cur[2] = follow(cur[2], goal[2], dt, 0.16, calm);

    const remXY = Math.hypot(goal[0] - cur[0], goal[1] - cur[1]);
    const rem3 = Math.hypot(remXY, goal[2] - cur[2]);
    const zArc = calm ? 0 : Math.min(13, remXY * 0.24);
    const springSettled = spring(
      pressSpringRef.current,
      0,
      dt,
      190,
      20,
      calm
    );

    const zHand = cur[2] + zArc + pressSpringRef.current.at;
    handGroupRef.current?.setAttribute(
      "transform",
      translateAlong(P, [cur[0], cur[1], zHand])
    );
    if (shadowRef.current) {
      shadowRef.current.setAttribute(
        "transform",
        translateAlong(P, [cur[0], cur[1], cur[2]])
      );
      const op = Math.max(0.12, 0.36 - zArc * 0.018);
      shadowRef.current.style.opacity = op.toFixed(2);
    }

    return !(rem3 < 0.005 && springSettled);
  }, visible);

  React.useEffect(() => {
    goalPosRef.current = [...goalPos];
    // Tactile palpation impulse when arriving/performing an action
    pressSpringRef.current.rate = -18;
    kick();
  }, [goalPos, roomState.lastReadout, kick]);

  React.useEffect(() => {
    if (!isHotspotInteractive || !hoveredTarget) {
      say(defaultReadout);
    }
  }, [defaultReadout, hoveredTarget, isHotspotInteractive, say]);

  const waterRunning =
    roomState.activeSceneTarget === "sink_faucet" ||
    (isHotspotInteractive && hoveredTarget === "sink_faucet");

  const xrayMounted = roomState.visualFlags.includes("xray_mounted");
  const xrayInverted = roomState.visualFlags.includes("xray_mounted_inverted");
  const showXray = xrayMounted || xrayInverted;
  const xrayPaths = xrayInverted
    ? STATIC_ROOM_ART.lightboxAndDesk.xrayInverted
    : STATIC_ROOM_ART.lightboxAndDesk.xrayNormal;

  // CRITICAL ZERO-SPOILER LEGEND:
  // In `mode === "osce_real"`, NEVER display `"Belum cuci tangan"` or `"Cuci tangan selesai"` -
  // show ONLY neutral physical state (`Posisi`, `Tangan`, `Alat`) so a student who forgot handwash is never reminded!
  const keys: LegendKey[] =
    mode === "terpandu"
      ? [
          {
            mark: "lit",
            label: guidedTarget
              ? "Sorotan panduan 3D aktif"
              : `Alat: ${TOOL_LABELS[roomState.activeTool]}`,
          },
          { mark: "raised", label: `Posisi: ${posedPatient.poseLabel}` },
          {
            mark: roomState.handWashed ? "green" : "flat",
            label: roomState.handWashed
              ? `Cuci tangan selesai (${GLOVE_LABELS[roomState.gloveState]})`
              : `Tangan: ${GLOVE_LABELS[roomState.gloveState]}`,
          },
        ]
      : [
          { mark: "raised", label: `Posisi: ${posedPatient.poseLabel}` },
          { mark: "flat", label: `Tangan: ${GLOVE_LABELS[roomState.gloveState]}` },
          { mark: "lit", label: `Alat: ${TOOL_LABELS[roomState.activeTool]}` },
        ];

  const handleSvgClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isHotspotInteractive || !onSelectTarget) return;
    const el = (event.target as Element | null)?.closest("[data-target]");
    const targetId = el?.getAttribute("data-target");
    if (targetId) {
      onSelectTarget(targetId);
    }
  };

  const handleSvgPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isHotspotInteractive || event.pointerType !== "mouse") return;
    const el = (event.target as Element | null)?.closest("[data-target]");
    const targetId = el?.getAttribute("data-target") ?? null;
    if (targetId !== hoveredTarget) {
      setHoveredTarget(targetId);
      if (targetId) {
        const label = SCENE_TARGET_NAMES[targetId] ?? targetId;
        say(`Zona: ${label}`);
      } else {
        say(defaultReadout);
      }
    }
  };

  const handleSvgPointerLeave = () => {
    if (!isHotspotInteractive) return;
    setHoveredTarget(null);
    say(defaultReadout);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isHotspotInteractive || !onSelectTarget || !renderedTargets.length) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = (kbIndex + 1) % renderedTargets.length;
      setKbIndex(next);
      const t = renderedTargets[next]!;
      setHoveredTarget(t);
      say(`Zona: ${SCENE_TARGET_NAMES[t] ?? t}`);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const prev =
        (kbIndex - 1 + renderedTargets.length) % renderedTargets.length;
      setKbIndex(prev);
      const t = renderedTargets[prev]!;
      setHoveredTarget(t);
      say(`Zona: ${SCENE_TARGET_NAMES[t] ?? t}`);
    } else if (
      (event.key === "Enter" || event.key === " ") &&
      kbIndex >= 0 &&
      renderedTargets[kbIndex]
    ) {
      event.preventDefault();
      onSelectTarget(renderedTargets[kbIndex]!);
    } else if (event.key === "Escape") {
      setKbIndex(-1);
      setHoveredTarget(null);
      say(defaultReadout);
    }
  };

  const initialHandTransform = translateAlong(P, goalPos);
  const handApdStatusText = `${GLOVE_LABELS[roomState.gloveState]}${
    roomState.handsWarmed ? " (Dihangatkan)" : ""
  }`;

  return (
    <div
      ref={(node) => {
        anchor.current = node;
      }}
      className="iso osce-stage-root"
      data-theme={theme}
      data-mode={mode}
      data-interactive={isHotspotInteractive ? "true" : "false"}
    >
      {/* Live Physical Status Pills Above 3D Plate (Zero Handwash Reminder in osce_real) */}
      <div
        className="osce-stage-status-bar"
        role="status"
        aria-live="polite"
        aria-label="Status fisik terkini panggung ruang OSCE 3D"
      >
        <span className="osce-status-pill">
          <span className="osce-status-pill__key">Posisi Pasien:</span>
          <span className="osce-status-pill__val">{posedPatient.poseLabel}</span>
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
      </div>

      <Plate
        fig={`Station ${String(station.number).padStart(2, "0")}`}
        title={`${sanitizeStageText(station.shortTitle)} - Ruang OSCE`}
        hint="KETIK TINDAKAN FREE-TEXT -> ANIMASI 3D OTOMATIS"
        readout={defaultReadout}
        keys={keys}
        caption={`Pasien: ${sanitizeStageText(activeCase.patientName)} (${activeCase.age} th, ${sanitizeStageText(activeCase.sex)}) - Keluhan: ${sanitizeStageText(activeCase.chiefComplaint)}`}
      >
        <div
          ref={stageRef}
          className="osce-stage-canvas"
          tabIndex={isHotspotInteractive ? 0 : undefined}
          role="group"
          aria-label={
            isHotspotInteractive
              ? `Panggung klinis isometrik 3D ${sanitizeStageText(station.title)}. Ketik tindakan pada kolom Free-Text atau pilih zona panduan.`
              : `Panggung klinis isometrik 3D ${sanitizeStageText(station.title)}. Ketik tindakan pada kolom Free-Text untuk menggerakkan animasi 3D secara otomatis.`
          }
          onClick={isHotspotInteractive ? handleSvgClick : undefined}
          onPointerMove={isHotspotInteractive ? handleSvgPointerMove : undefined}
          onPointerLeave={isHotspotInteractive ? handleSvgPointerLeave : undefined}
          onKeyDown={isHotspotInteractive ? handleKeyDown : undefined}
        >
          <IsoFigure
            width={STAGE_W}
            height={STAGE_H}
            label={`Ruang ujian OSCE 3D ${sanitizeStageText(station.title)}: posisi pasien ${posedPatient.poseLabel}, status tangan ${GLOVE_LABELS[roomState.gloveState]}, alat aktif ${TOOL_LABELS[roomState.activeTool]}.`}
          >
            {/* 1. Floor Deck & Architectural Plinths */}
            {FLOOR_STATIC_JSX}

            {/* 2. Clinical Sink, Handwash Stream, Glove Dispensers & Sharps Bin */}
            <g key="sink-prep-zone">
              <path className="iso-halo" d={STATIC_ROOM_ART.sink.halo} />
              <Solid paths={STATIC_ROOM_ART.sink.toeKick} tone="lo" crease="none" />
              <Solid
                paths={STATIC_ROOM_ART.sink.cabinet}
                tone="mid"
                crease="faint"
                inner={
                  <g>
                    <Line d={STATIC_ROOM_ART.sink.cabinetSeam} tone="faint" />
                    <Line d={STATIC_ROOM_ART.sink.doorSplit} tone="lo" />
                  </g>
                }
              />
              {STATIC_ROOM_ART.sink.handles.map((h, idx) => (
                <Solid key={`sink-hdl-${idx}`} paths={h} tone="hi" crease="none" />
              ))}
              <Solid paths={STATIC_ROOM_ART.sink.backsplash} tone="mid" crease="faint" />
              <g data-target="sink_faucet">
                <Solid
                  paths={STATIC_ROOM_ART.sink.basinRim}
                  tone="hi"
                  crease="lo"
                  lit={guidedTarget === "sink_faucet"}
                />
                <Solid paths={STATIC_ROOM_ART.sink.basinCavity} tone="lo" crease="none" flat />
                <Line d={STATIC_ROOM_ART.sink.basinInnerOutline} tone="faint" />
                <Line d={STATIC_ROOM_ART.sink.drainRing} tone="lo" />
                <Dots points={STATIC_ROOM_ART.sink.drainDots} size={0.38} tone="lo" />
                <Solid paths={STATIC_ROOM_ART.sink.faucetBase} tone="mid" crease="faint" />
                <Solid paths={STATIC_ROOM_ART.sink.leverCold} tone="mid" crease="none" />
                <Solid paths={STATIC_ROOM_ART.sink.leverHot} tone="mid" crease="none" />
                <Solid paths={STATIC_ROOM_ART.sink.faucetStem} tone="hi" crease="none" />
                {STATIC_ROOM_ART.sink.faucetArch.map((ch, idx) => (
                  <Solid
                    key={`faucet-arch-${idx}`}
                    paths={ch.paths}
                    tone="hi"
                    lit={guidedTarget === "sink_faucet"}
                  />
                ))}
                <Solid paths={STATIC_ROOM_ART.sink.faucetNozzle} tone="hi" crease="faint" />
                {waterRunning ? (
                  <g key="sink-water-live">
                    <Solid
                      paths={STATIC_ROOM_ART.sink.waterColumn}
                      tone="hi"
                      lit
                    />
                    <Line
                      d={STATIC_ROOM_ART.sink.waterFlowLine}
                      tone="blue"
                      flow
                    />
                    <Line d={STATIC_ROOM_ART.sink.waterRipples} tone="blue" />
                  </g>
                ) : null}
                <Solid paths={STATIC_ROOM_ART.sink.soapBottle} tone="mid" crease="faint" />
                <Solid
                  paths={STATIC_ROOM_ART.sink.soapCollar}
                  tone="hi"
                  crease="faint"
                  inner={<Line d={STATIC_ROOM_ART.sink.soapKnurl} tone="lo" />}
                />
                <Solid paths={STATIC_ROOM_ART.sink.soapSpout} tone="hi" crease="none" />
              </g>

              <g data-target="glove_box_clean">
                <Solid
                  paths={STATIC_ROOM_ART.sink.cleanGloveBox}
                  tone="hi"
                  crease="lo"
                  lit={guidedTarget === "glove_box_clean"}
                  className="osce-hand-clean"
                />
                <Line d={STATIC_ROOM_ART.sink.cleanGloveSlot} tone="lo" />
                <Solid
                  paths={STATIC_ROOM_ART.sink.cleanGloveCuff}
                  tone="hi"
                  lit={guidedTarget === "glove_box_clean"}
                />
              </g>

              <g data-target="glove_pack_sterile">
                <Solid
                  paths={STATIC_ROOM_ART.sink.sterilePack}
                  tone="hi"
                  crease="lo"
                  lit={guidedTarget === "glove_pack_sterile"}
                />
                <Line d={STATIC_ROOM_ART.sink.sterileWallet} tone="lo" />
                <Line d={STATIC_ROOM_ART.sink.sterileFoldLine} tone="mid" />
              </g>

              <path className="iso-halo" d={STATIC_ROOM_ART.sink.sharpsHalo} />
              <Solid
                paths={STATIC_ROOM_ART.sink.sharpsBody}
                tone="mid"
                crease="lo"
                className="osce-sharps"
                inner={<Line d={STATIC_ROOM_ART.sink.sharpsSeam} tone="lo" />}
              />
              <Solid
                paths={STATIC_ROOM_ART.sink.sharpsLid}
                tone="hi"
                crease="lo"
                className="osce-sharps"
              />
              <Solid paths={STATIC_ROOM_ART.sink.sharpsPort} tone="mid" crease="faint" />
              <Line d={STATIC_ROOM_ART.sink.sharpsPortRing} tone="red" />
            </g>

            {/* 3. Wall Dual-Bay X-Ray Illuminator & Consultation / Prescription Desk */}
            <g key="lightbox-and-desk-zone">
              {STATIC_ROOM_ART.lightboxAndDesk.postFlanges.map((fl, idx) => (
                <Solid key={`lb-fl-${idx}`} paths={fl} tone="lo" crease="faint" />
              ))}
              {STATIC_ROOM_ART.lightboxAndDesk.posts.map((po, idx) => (
                <Solid key={`lb-po-${idx}`} paths={po} tone="mid" crease="faint" />
              ))}
              <g data-target="lightbox_frame">
                <Solid
                  paths={STATIC_ROOM_ART.lightboxAndDesk.housing}
                  tone="hi"
                  crease="lo"
                  lit={guidedTarget === "lightbox_frame"}
                />
                <Solid
                  paths={STATIC_ROOM_ART.lightboxAndDesk.filmSlab}
                  tone={showXray ? "hi" : "lo"}
                  crease="none"
                  lit={showXray}
                  className={showXray ? "osce-lightbox-film" : undefined}
                />
                {showXray ? (
                  <g key="mounted-xray-detail">
                    <Line d={xrayPaths.outline} tone="lit" />
                    <Line d={xrayPaths.anatomy} tone="hi" />
                    <FaceText transform={xrayPaths.markerTransform} size={4.2} tone="hi">
                      R
                    </FaceText>
                  </g>
                ) : null}
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.clipBar} tone="mid" crease="faint" />
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.ledge} tone="mid" crease="faint" />
                <Solid
                  paths={STATIC_ROOM_ART.lightboxAndDesk.dimmerKnob}
                  tone="hi"
                  crease="none"
                  inner={<Line d={STATIC_ROOM_ART.lightboxAndDesk.dimmerKnurl} tone="lo" />}
                />
                <Line d={STATIC_ROOM_ART.lightboxAndDesk.ticksMinor} tone="lo" />
                <Line d={STATIC_ROOM_ART.lightboxAndDesk.ticksMajor} tone="mid" />
              </g>

              <g data-target="rx_desk">
                <path className="iso-halo" d={STATIC_ROOM_ART.lightboxAndDesk.deskHalo} />
                {STATIC_ROOM_ART.lightboxAndDesk.deskLegs.map((leg, idx) => (
                  <Solid key={`desk-leg-${idx}`} paths={leg} tone="lo" crease="none" />
                ))}
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.deskDrawer} tone="mid" crease="faint" />
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.deskDrawerPull} tone="hi" crease="none" />
                <Solid
                  paths={STATIC_ROOM_ART.lightboxAndDesk.deskTop}
                  tone="mid"
                  crease="faint"
                  lit={guidedTarget === "rx_desk"}
                />
                <Line d={STATIC_ROOM_ART.lightboxAndDesk.deskGroove} tone="lo" />
                <Solid
                  paths={STATIC_ROOM_ART.lightboxAndDesk.rxPad}
                  tone="hi"
                  crease="lo"
                  lit={
                    station.anatomyRigKind === "prescription_desk" ||
                    guidedTarget === "rx_desk"
                  }
                />
                <Line d={STATIC_ROOM_ART.lightboxAndDesk.rxRules} tone="lo" free />
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.stampBase} tone="mid" crease="faint" />
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.stampHandle} tone="hi" crease="none" />
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.penHolder} tone="mid" crease="faint" />
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.restingPen} tone="hi" crease="none" />
              </g>

              <g data-target="chair_dialog">
                <path className="iso-halo" d={STATIC_ROOM_ART.lightboxAndDesk.chairHalo} />
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.chairBase} tone="lo" crease="faint" />
                <Solid paths={STATIC_ROOM_ART.lightboxAndDesk.chairPost} tone="mid" crease="none" />
                <Solid
                  paths={STATIC_ROOM_ART.lightboxAndDesk.chairSeat}
                  tone="mid"
                  crease="faint"
                  lit={guidedTarget === "chair_dialog"}
                />
                <Solid
                  paths={STATIC_ROOM_ART.lightboxAndDesk.chairBack}
                  tone="mid"
                  crease="faint"
                  lit={guidedTarget === "chair_dialog"}
                />
              </g>
            </g>

            {/* 4. Center Stage Articulated Examination Bed Frame */}
            {BED_FRAME_STATIC_JSX}

            {/* 5. Depth-Sorted Articulated Mattress, 3D Patient & Station Sub-Assemblies */}
            <g key="dynamic-patient-and-station-rigs">
              {mergedSceneItems.map((item) => renderSortedItem(item, guidedTarget))}
              {stationRig.wires.map((w) => (
                <Wire
                  key={w.id}
                  from={w.from}
                  to={w.to}
                  via={w.via}
                  tone={w.tone}
                  flow={w.flow}
                  size={1.1}
                />
              ))}
              {stationRig.faceLabels.map((lbl) => (
                <FaceText
                  key={lbl.id}
                  transform={lbl.transform}
                  size={lbl.size ?? 2.6}
                  tone={lbl.tone ?? "mid"}
                >
                  {lbl.text}
                </FaceText>
              ))}
            </g>

            {/* 6. Foreground Mayo Stainless Instrument Trolley */}
            {MAYO_TROLLEY_STATIC_JSX}

            {/* 7. Active Target Ring & `terpandu`-Only Guided Beacon (Zero Spoiler Tooltips in osce_real) */}
            <g
              key="interactive-hotspots"
              className="osce-hotspot-layer"
              style={isHotspotInteractive ? undefined : { pointerEvents: "none" }}
            >
              {renderedTargets.map((targetId) => {
                const pt3 = posedPatient.targets[targetId];
                if (!pt3) return null;
                const [sx, sy] = at(pt3);
                const isGuided = guidedTarget === targetId;
                const isActive = roomState.activeSceneTarget === targetId;
                const isHovered = isHotspotInteractive && hoveredTarget === targetId;
                const ringPath = ring(pt3[0], pt3[1], 3.1, pt3[2] + 0.15, P, 20);
                const outerBeacon = isGuided
                  ? ring(pt3[0], pt3[1], 5.6, pt3[2] + 0.2, P, 24)
                  : "";
                return (
                  <g
                    key={`hs-${targetId}`}
                    className="osce-hotspot-node"
                    data-target={isHotspotInteractive ? targetId : undefined}
                    data-active={isActive ? "" : undefined}
                    data-hovered={isHovered ? "" : undefined}
                    style={isHotspotInteractive ? undefined : { pointerEvents: "none" }}
                  >
                    {isHotspotInteractive ? (
                      <title>{SCENE_TARGET_NAMES[targetId] ?? targetId}</title>
                    ) : null}
                    <path className="osce-hotspot-ring" d={ringPath} />
                    {isGuided ? (
                      <path className="osce-guide-beacon" d={outerBeacon} />
                    ) : null}
                    {isHotspotInteractive ? (
                      <circle
                        className="osce-hotspot-hit"
                        cx={Math.round(sx * 10) / 10}
                        cy={Math.round(sy * 10) / 10}
                        r={10.5}
                      />
                    ) : null}
                  </g>
                );
              })}
            </g>

            {/* 8. Live Gliding 3D Articulated Examiner Hands + Active Medical Tool */}
            <path
              ref={shadowRef}
              key="examiner-hand-shadow"
              className="osce-hand-shadow"
              d={handsBuild.shadowPath}
              transform={initialHandTransform}
            />
            <g
              ref={handGroupRef}
              key="examiner-hands-rig"
              transform={initialHandTransform}
              style={{ pointerEvents: "none" }}
            >
              {handsBuild.items.map((item) => renderSortedItem(item, null))}
            </g>
          </IsoFigure>
        </div>
      </Plate>
    </div>
  );
}
