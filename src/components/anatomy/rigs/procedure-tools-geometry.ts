import {
  circleRing,
  cylinder,
  extrude,
  haloOf,
  insetPlan,
  knurl,
  lineOnTop,
  onTop,
  pathOf,
  planOutline,
  pointsAt,
  ring,
  segment,
  sideArc,
  sideSeam,
  sideTicks,
  slabOf,
  topMatrix,
  topTicks,
  type Flat,
  type LineTone,
  type Plan,
  type Plane,
  type Point3,
  type SolidPaths,
  type Tone,
} from "@/components/iso/iso-kit";
import type { GloveState, StationDefinition, ToolId } from "@/types/osce";
import {
  P,
  add3,
  at,
  depthAt,
  lerp3,
  orientedLimb3D,
  sphere3D,
  tubeChunks3D,
  type SortedRenderItem,
} from "./clinical-room-geometry";

/* -------------------------------------------------------------------------- */
/* 1. Mayo Stainless Instrument Trolley (Foreground Clinical Prep Zone)       */
/* -------------------------------------------------------------------------- */

const TROLLEY_PLAN: Plan = { x: 20, y: 56, w: 66, d: 28, r: 3 };
const TROLLEY_SHELF_Z = 8;
const TROLLEY_TOP_Z = 25;
const TROLLEY_WHEELS = [
  [25, 61],
  [81, 61],
  [25, 79],
  [81, 79],
].sort((a, b) => depthAt([a[0]!, a[1]!, 3]) - depthAt([b[0]!, b[1]!, 3])) as Plane[];

function buildKidneyDishRing(cx: number, cy: number): Plane[] {
  // Concave kidney-shaped dish (`bengkok`)
  const pts: Plane[] = [];
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rx = 7.2;
    const indent = Math.sin(a) > 0 ? -1.8 * Math.sin(a) : 0.6 * Math.sin(a);
    const ry = 4.0 + indent;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}

const KIDNEY_RING = buildKidneyDishRing(40, 70);

export const MAYO_TROLLEY_ART = {
  halo: haloOf(TROLLEY_PLAN, 0, 3, P),
  wheels: TROLLEY_WHEELS.map(([x, y]) => ({
    wheel: cylinder(x, y, 2.5, 0, 3.2, P, 16),
    collar: cylinder(x, y, 3.2, 3.2, 1.2, P, 16),
  })),
  lowerShelf: slabOf(insetPlan(TROLLEY_PLAN, 2), TROLLEY_SHELF_Z, 2.2, P, 4, 0.4),
  gauzeDrum: cylinder(34, 69, 6.2, TROLLEY_SHELF_Z + 2.2, 8.5, P, 24, 0.4),
  gauzeDrumSeam: sideArc(34, 69, 6.2, TROLLEY_SHELF_Z + 8.6, P, 18),
  gauzeDrumKnurl: knurl(34, 69, 6.2, TROLLEY_SHELF_Z + 8.6, TROLLEY_SHELF_Z + 10.7, 20, P, 0.2),
  gauzeHandle: slabOf({ x: 32, y: 68, w: 4, d: 2, r: 0.6 }, TROLLEY_SHELF_Z + 10.7, 1.4, P, 2),
  antisepticCups: [
    cylinder(52, 67, 3.2, TROLLEY_SHELF_Z + 2.2, 4.2, P, 18),
    cylinder(61, 71, 3.2, TROLLEY_SHELF_Z + 2.2, 4.2, P, 18),
  ],
  antisepticRings: [
    ring(52, 67, 2.3, TROLLEY_SHELF_Z + 6.4, P, 14),
    ring(61, 71, 2.3, TROLLEY_SHELF_Z + 6.4, P, 14),
  ].join(""),
  posts: TROLLEY_WHEELS.map(([x, y]) =>
    cylinder(x, y, 1.1, 4.4, TROLLEY_TOP_Z - 4.4, P, 12)
  ),
  topTray: slabOf(TROLLEY_PLAN, TROLLEY_TOP_Z, 2.8, P, 5, 0.6),
  topCloth: slabOf(insetPlan(TROLLEY_PLAN, 3), TROLLEY_TOP_Z + 2.8, 0.7, P, 4),
  topGroove: planOutline(insetPlan(TROLLEY_PLAN, 3.5), TROLLEY_TOP_Z + 3.5, P, 4),
  kidneyDish: extrude(KIDNEY_RING, TROLLEY_TOP_Z + 3.5, 2.4, P, {
    convex: false,
    bevel: 0.3,
  }),
  restingSyringe: orientedLimb3D(
    [54, 66, TROLLEY_TOP_Z + 4.3],
    [66, 68, TROLLEY_TOP_Z + 4.3],
    2.2,
    2.2,
    1.0,
    [0, 0, 1],
    2,
    P
  ).paths,
  restingForcepsA: segment(
    [68, 64, TROLLEY_TOP_Z + 3.8],
    [79, 73, TROLLEY_TOP_Z + 3.9],
    P
  ),
  restingForcepsB: segment(
    [68, 64, TROLLEY_TOP_Z + 3.8],
    [77.5, 74.8, TROLLEY_TOP_Z + 3.9],
    P
  ),
  trayScrews: pointsAt(
    [
      [TROLLEY_PLAN.x + 4, TROLLEY_PLAN.y + 4, TROLLEY_TOP_Z + 2.8],
      [TROLLEY_PLAN.x + TROLLEY_PLAN.w - 4, TROLLEY_PLAN.y + 4, TROLLEY_TOP_Z + 2.8],
      [TROLLEY_PLAN.x + 4, TROLLEY_PLAN.y + TROLLEY_PLAN.d - 4, TROLLEY_TOP_Z + 2.8],
      [
        TROLLEY_PLAN.x + TROLLEY_PLAN.w - 4,
        TROLLEY_PLAN.y + TROLLEY_PLAN.d - 4,
        TROLLEY_TOP_Z + 2.8,
      ],
    ],
    P
  ),
};

/* -------------------------------------------------------------------------- */
/* 2. Station-Specific Auxiliary 3D Rigs (Side Stand & Patient Connections)   */
/* -------------------------------------------------------------------------- */

export interface StationRigBuild {
  items: SortedRenderItem[];
  wires: Array<{
    id: string;
    from: Flat;
    to: Flat;
    via?: Flat[];
    tone: LineTone;
    flow?: boolean;
  }>;
  faceLabels: Array<{
    id: string;
    transform: string;
    text: string;
    size?: number;
    tone?: Tone;
  }>;
}

export function buildStationRigGeometry(
  rigKind: StationDefinition["anatomyRigKind"],
  visualFlags: string[],
  drapePlaced: boolean,
  activeSceneTarget: string,
  targets: Record<string, Point3>
): StationRigBuild {
  const items: SortedRenderItem[] = [];
  const wires: StationRigBuild["wires"] = [];
  const faceLabels: StationRigBuild["faceLabels"] = [];

  const pushSolid = (
    id: string,
    center: Point3,
    paths: SolidPaths,
    tone: Tone,
    opts: {
      crease?: Tone | "none";
      halo?: boolean;
      lit?: boolean;
      flat?: boolean;
      className?: string;
      innerLine?: string;
      innerTone?: LineTone;
      target?: string;
    } = {},
    bias = 0
  ) => {
    items.push({
      id,
      kind: "solid",
      depth: depthAt(center) + bias,
      paths,
      tone,
      ...opts,
    });
  };

  const pushLine = (
    id: string,
    center: Point3,
    d: string,
    tone: LineTone,
    opts: {
      dotted?: boolean;
      dashed?: boolean;
      flow?: boolean;
      free?: boolean;
      className?: string;
      target?: string;
    } = {},
    bias = 0.35
  ) => {
    if (!d) return;
    items.push({
      id,
      kind: "line",
      depth: depthAt(center) + bias,
      d,
      tone,
      ...opts,
    });
  };

  // Shared precision side stand base for procedural / diagnostic stations
  const buildSideBench = (plan: Plan, topZ = 27) => {
    const legPts: Plane[] = [
      [plan.x + 5, plan.y + 5],
      [plan.x + plan.w - 5, plan.y + 5],
      [plan.x + 5, plan.y + plan.d - 5],
      [plan.x + plan.w - 5, plan.y + plan.d - 5],
    ];
    pushSolid(
      "aux-bench-halo",
      [plan.x + plan.w / 2, plan.y + plan.d / 2, 0],
      slabOf(plan, 0, 2.2, P, 4),
      "lo",
      { halo: true, flat: true },
      -2
    );
    legPts.forEach(([lx, ly], idx) => {
      pushSolid(
        `aux-leg-${idx}`,
        [lx, ly, topZ / 2],
        cylinder(lx, ly, 1.4, 0, topZ, P, 14),
        "lo"
      );
    });
    pushSolid(
      "aux-top",
      [plan.x + plan.w / 2, plan.y + plan.d / 2, topZ + 1.5],
      slabOf(plan, topZ, 3, P, 4, 0.6),
      "mid",
      {
        crease: "faint",
        innerLine: sideSeam(plan, topZ + 1.5, P, 4),
        innerTone: "faint",
      }
    );
    pushLine(
      "aux-groove",
      [plan.x + plan.w / 2, plan.y + plan.d / 2, topZ + 3],
      planOutline(insetPlan(plan, 2.4), topZ + 3, P, 4),
      "faint"
    );
  };

  if (rigKind === "ecg_12lead" || rigKind === "thorax_precordial") {
    // 12-Lead ECG Cart & Monitor (`ecg_monitor` at [128, 20, 48])
    const cartBase: Plan = { x: 112, y: 6, w: 32, d: 28, r: 3 };
    pushSolid(
      "ecg-base",
      [128, 20, 2],
      slabOf(cartBase, 0, 3.6, P, 4, 0.5),
      "lo",
      { halo: true }
    );
    pushSolid(
      "ecg-post",
      [128, 20, 20],
      cylinder(128, 20, 2.6, 3.6, 32, P, 18),
      "mid"
    );
    const consoleDeck: Plan = { x: 114, y: 8, w: 28, d: 24, r: 2.5 };
    pushSolid(
      "ecg-console",
      [128, 20, 37.5],
      slabOf(consoleDeck, 35.6, 4.2, P, 4, 0.5),
      "mid",
      { target: "ecg_monitor" }
    );
    // Paper strip printer slot & gain knob
    pushSolid(
      "ecg-knob",
      [137, 27, 40.8],
      cylinder(137, 27, 2.0, 39.8, 2.0, P, 14),
      "hi",
      {
        innerLine: knurl(137, 27, 2.0, 39.8, 41.8, 12, P, 0.2),
        innerTone: "lo",
      }
    );
    // Tilted ECG Monitor Housing
    const screenBody = orientedLimb3D(
      [128, 13, 40],
      [128, 17, 53],
      24,
      3.4,
      1.4,
      [0, 1, 0],
      2,
      P
    );
    pushSolid(
      "ecg-monitor-body",
      screenBody.center,
      screenBody.paths,
      "hi",
      { crease: "lo", target: "ecg_monitor" },
      0.5
    );
    // P-QRS-T Sinus Rhythm Trace on ECG Screen
    const tracePts: Point3[] = [
      [119, 17.6, 46.2],
      [121.5, 17.6, 46.2],
      [122.5, 17.6, 47.0],
      [123.5, 17.6, 46.2],
      [124.6, 17.6, 45.3],
      [125.6, 17.6, 50.8],
      [126.6, 17.6, 44.4],
      [128.0, 17.6, 46.2],
      [129.8, 17.6, 47.7],
      [131.5, 17.6, 46.2],
      [135.5, 17.6, 46.2],
    ];
    pushLine(
      "ecg-waveform",
      [128, 19, 47],
      pathOf(tracePts.map((pt) => at(pt))),
      "green",
      {},
      1.6
    );
    faceLabels.push({
      id: "ecg-cal-text",
      transform: topMatrix([118, 28], 39.9, P, "x"),
      text: "25mm/s",
      size: 2.5,
      tone: "mid",
    });

    // 10-Lead Wires to Patient when `ecg_attached`
    if (visualFlags.includes("ecg_attached")) {
      const chestTarget = targets.chest_v1_v6 ?? [-15, 2, 40];
      const limbTarget = targets.limbs_ecg ?? [8, 17, 35];
      const hub = at([115, 20, 38]);
      wires.push({
        id: "ecg-wire-v",
        from: hub,
        via: [at([88, 26, 29]), at([34, 24, 32])],
        to: at(chestTarget),
        tone: "blue",
        flow: true,
      });
      wires.push({
        id: "ecg-wire-ra",
        from: hub,
        via: [at([86, 30, 28])],
        to: at(limbTarget),
        tone: "red",
      });
      wires.push({
        id: "ecg-wire-ll",
        from: hub,
        via: [at([92, 24, 27])],
        to: at([46, 11, 35]),
        tone: "green",
      });
    }
  } else if (rigKind === "arterial_agd") {
    // Magnified 3D Forearm/Wrist Vascular Rig + Ice Specimen Cup
    const bench: Plan = { x: 102, y: 18, w: 54, d: 44, r: 3 };
    buildSideBench(bench, 26);

    // Rolled wrist-extension towel pad
    const towel = orientedLimb3D(
      [119, 25, 30.8],
      [119, 41, 30.8],
      5.4,
      4.4,
      2.1,
      [0, 0, 1],
      3,
      P
    );
    pushSolid("agd-towel", towel.center, towel.paths, "lo", { crease: "faint" });

    // Magnified 3D Supine Forearm + Wrist + Palmar Hand
    const forearm = orientedLimb3D(
      [106, 33, 31.8],
      [121, 33, 32.8],
      9.4,
      5.2,
      2.3,
      [0, 0, 1],
      3,
      P
    );
    const palm = orientedLimb3D(
      [121, 33, 32.8],
      [131, 33, 32.0],
      10.2,
      3.8,
      1.6,
      [0, 0, 1],
      2,
      P
    );
    pushSolid("agd-forearm", forearm.center, forearm.paths, "hi", {
      target: "radial_artery_puncture",
    });
    pushSolid("agd-palm", palm.center, palm.paths, "hi", {
      target: "wrist_allen_test",
    });
    // Thumb & 4 supine fingers on the magnified AGD hand
    const thumb = orientedLimb3D(
      [124, 38, 32.2],
      [130, 42.5, 31.8],
      2.6,
      2.2,
      0.9,
      [0, 0, 1],
      2,
      P
    );
    pushSolid("agd-thumb", thumb.center, thumb.paths, "hi");
    for (let f = 0; f < 4; f++) {
      const fy = 36.8 - f * 2.5;
      const fin = orientedLimb3D(
        [131, fy, 31.9],
        [138.5, fy, 31.5],
        2.0,
        1.8,
        0.8,
        [0, 0, 1],
        2,
        P
      );
      pushSolid(`agd-finger-${f}`, fin.center, fin.paths, "hi");
    }

    // Radial Artery (lateral +y side), Ulnar Artery (medial -y side) & Superficial Palmar Arch!
    const radialLine = pathOf([
      at([107, 36.2, 34.6]),
      at([119, 36.0, 35.5]),
      at([126, 35.5, 34.4]),
      at([128.5, 33.0, 34.1]),
    ]);
    const ulnarLine = pathOf([
      at([107, 30.0, 34.6]),
      at([119, 30.2, 35.5]),
      at([126, 30.8, 34.4]),
      at([128.5, 33.0, 34.1]),
    ]);
    pushLine("agd-radial-art", [120, 36, 36], radialLine, "red", {}, 1.8);
    pushLine("agd-ulnar-art", [120, 30, 36], ulnarLine, "red", {}, 1.8);

    // Sterile Drape on wrist if placed
    if (drapePlaced) {
      const wrDrape: Plan = { x: 112, y: 26, w: 14, d: 15, r: 1.5 };
      pushSolid(
        "agd-drape",
        [119, 33.5, 36],
        slabOf(wrDrape, 35.4, 0.8, P, 3),
        "hi",
        { lit: true, target: "sterile_drape_zone" },
        2.0
      );
    }

    // Insulated Ice Specimen Container (`ice_container` at [144, 50, 34])
    pushSolid(
      "agd-ice-cup",
      [144, 50, 32],
      cylinder(144, 50, 5.8, 29, 7.6, P, 22, 0.4),
      "mid",
      {
        innerLine: sideArc(144, 50, 5.8, 34.8, P, 18),
        innerTone: "faint",
        target: "ice_container",
      },
      1.2
    );
    pushLine(
      "agd-ice-rim",
      [144, 50, 36.8],
      ring(144, 50, 4.4, 36.6, P, 18),
      "blue",
      {},
      1.5
    );
    // Ice cubes inside container
    pushSolid(
      "agd-ice-cube-1",
      [143, 49, 37],
      slabOf({ x: 141.5, y: 47.8, w: 3, d: 3, r: 0.5 }, 36.2, 1.8, P, 2),
      "hi",
      {},
      1.6
    );
    if (visualFlags.includes("agd_iced") || activeSceneTarget === "ice_container") {
      const icedSyr = orientedLimb3D(
        [144, 50, 35.5],
        [146, 51, 44.5],
        1.8,
        1.8,
        0.8,
        [0, 0, 1],
        2,
        P
      );
      pushSolid("agd-syr-iced", icedSyr.center, icedSyr.paths, "hi", { lit: true }, 1.9);
    }
  } else if (rigKind === "suture_bss") {
    // Minor Surgery Stand: Gooseneck Lamp + 3-Layer Skin Suture Pad + Interrupted Knots
    const bench: Plan = { x: 102, y: 18, w: 54, d: 42, r: 3 };
    buildSideBench(bench, 26);

    // Gooseneck Procedure Lamp
    pushSolid(
      "bss-lamp-base",
      [146, 24, 30],
      cylinder(146, 24, 3.8, 29, 2.0, P, 18),
      "mid"
    );
    tubeChunks3D(
      [
        [146, 24, 31],
        [147, 23, 46],
        [140, 28, 54],
        [131, 33, 50],
      ],
      1.0,
      P,
      3
    ).forEach((ch, idx) => {
      pushSolid(`bss-lamp-arm-${idx}`, ch.center, ch.paths, "mid");
    });
    const lampHead = orientedLimb3D(
      [133, 32, 51.5],
      [128, 35, 47.5],
      6.4,
      6.4,
      2.8,
      [0, 0, 1],
      3,
      P
    );
    pushSolid("bss-lamp-head", lampHead.center, lampHead.paths, "hi", { lit: true });

    // 3-Layer Anatomical Skin Suture Pad (`subcutis` + 2 `epidermis/dermis` wound lips)
    const subPlan: Plan = { x: 112, y: 26, w: 28, d: 22, r: 2.5 };
    pushSolid(
      "bss-subcutis",
      [126, 37, 30.2],
      slabOf(subPlan, 29, 2.4, P, 4),
      "lo",
      { target: "wound_center_asepsis" }
    );
    // Two dermal/epidermal lips flanking the laceration trough at y = 37
    const lipBack: Plan = { x: 112.5, y: 26.5, w: 27, d: 9.6, r: 2 };
    const lipFront: Plan = { x: 112.5, y: 37.9, w: 27, d: 9.6, r: 2 };
    pushSolid(
      "bss-lip-back",
      [126, 31.3, 32.5],
      slabOf(lipBack, 31.4, 2.2, P, 3, 0.4),
      "hi",
      { target: "wound_edges_suture" }
    );
    pushSolid(
      "bss-lip-front",
      [126, 42.7, 32.5],
      slabOf(lipFront, 31.4, 2.2, P, 3, 0.4),
      "hi",
      { target: "wound_edges_suture" }
    );
    // Red dermal wound incision line down the trough
    pushLine(
      "bss-wound-cleft",
      [126, 37, 33.6],
      lineOnTop([116, 37.2], [136, 37.2], 32.2, P),
      "red",
      {},
      1.4
    );

    // Sterile Fenestrated Drape around wound if `drapePlaced`
    if (drapePlaced) {
      const drOuter: Plan = { x: 108, y: 22, w: 36, d: 30, r: 2 };
      const drWindow: Plan = { x: 115, y: 31, w: 22, d: 12, r: 1.5 };
      pushLine(
        "bss-drape-outer",
        [126, 37, 34.2],
        planOutline(drOuter, 33.8, P, 4),
        "lit",
        {},
        2.1
      );
      pushLine(
        "bss-drape-win",
        [126, 37, 34.2],
        planOutline(drWindow, 33.8, P, 3),
        "hi",
        {},
        2.1
      );
    }

    // 3 Interrupted Surgeon's Knots (`2-1-1` pulled to wound side!) when `suture_knotted`
    if (visualFlags.includes("suture_knotted")) {
      for (const sx of [120, 126, 132]) {
        const stitchBridge = pathOf([
          at([sx, 34.6, 33.7]),
          at([sx, 37.2, 34.2]),
          at([sx, 39.8, 33.7]),
        ]);
        pushLine(`bss-stitch-${sx}`, [sx, 37, 34.4], stitchBridge, "lit", {}, 2.4);
        // Knot bead pulled neatly to one side (+y) + two 0.5cm cut tails
        pushSolid(
          `bss-knot-${sx}`,
          [sx, 39.6, 34.1],
          sphere3D([sx, 39.6, 34.1], 0.65, P, 10),
          "hi",
          { lit: true },
          2.5
        );
        pushLine(
          `bss-tail-a-${sx}`,
          [sx, 40, 34.5],
          segment([sx, 39.6, 34.2], [sx - 1.4, 41.2, 34.8], P),
          "hi",
          { free: true },
          2.6
        );
        pushLine(
          `bss-tail-b-${sx}`,
          [sx, 40, 34.5],
          segment([sx, 39.6, 34.2], [sx + 1.4, 41.0, 34.7], P),
          "hi",
          { free: true },
          2.6
        );
      }
    }
  } else if (rigKind === "rectal_dre") {
    // Sagittal Pelvic & Anterior Prostate Inspection Cutaway Block (`prostate_anterior`)
    const bench: Plan = { x: 108, y: 16, w: 44, d: 34, r: 3 };
    buildSideBench(bench, 26);

    const cutawayBlock: Plan = { x: 116, y: 21, w: 28, d: 22, r: 3 };
    pushSolid(
      "dre-block",
      [130, 32, 34],
      slabOf(cutawayBlock, 29, 11, P, 4, 0.6),
      "mid",
      {
        innerLine: sideSeam(cutawayBlock, 34.5, P, 4),
        innerTone: "faint",
        target: "prostate_anterior",
      }
    );
    // Rectal lumen channel & 12-o'clock Anterior Prostate lobe with median sulcus!
    const ampulla: Plan = { x: 121, y: 27, w: 18, d: 6.5, r: 2.5 };
    pushLine(
      "dre-ampulla",
      [130, 30, 40.2],
      planOutline(ampulla, 40.1, P, 4),
      "lo",
      {},
      1.2
    );
    pushSolid(
      "dre-prostate-lobe-l",
      [128, 25, 41],
      sphere3D([128, 25.5, 40.6], 3.1, P, 18),
      "hi",
      { lit: activeSceneTarget === "prostate_anterior", target: "prostate_anterior" },
      1.5
    );
    pushSolid(
      "dre-prostate-lobe-r",
      [132.5, 25, 41],
      sphere3D([132.5, 25.5, 40.6], 3.1, P, 18),
      "hi",
      { lit: activeSceneTarget === "prostate_anterior", target: "prostate_anterior" },
      1.5
    );
    // Median sulcus groove between prostate lobes
    pushLine(
      "dre-sulcus",
      [130.2, 25.5, 43],
      lineOnTop([130.25, 23], [130.25, 28.2], 42.8, P),
      "mid",
      {},
      1.9
    );
  } else if (rigKind === "catheter_foley") {
    // Urine Drainage Bag Hung on Front Bed Rail + Foley Catheter Tubing
    const bagPlan: Plan = { x: 26, y: 29.2, w: 13, d: 3.0, r: 1.2 };
    const bagZ = 7.5;
    const bagH = 14.5;
    pushSolid(
      "foley-bag",
      [32.5, 30.7, bagZ + bagH / 2],
      slabOf(bagPlan, bagZ, bagH, P, 3, 0.4),
      "hi",
      { crease: "lo" }
    );
    const bagTicks = sideTicks(
      bagPlan.x + 2,
      bagPlan.x + bagPlan.w - 2,
      2.5,
      2,
      bagPlan.y + bagPlan.d,
      bagZ + bagH - 2,
      [1.2, 2.4],
      P,
      "x"
    );
    pushLine("foley-bag-ticks", [32.5, 33, 16], bagTicks.minor + bagTicks.major, "lo", {}, 0.8);

    // Hanger hooks to bed rail
    pushLine("foley-hook-l", [28, 30, 23], segment([28, 30, 22], [28, 28, 25], P), "mid");
    pushLine("foley-hook-r", [37, 30, 23], segment([37, 30, 22], [37, 28, 25], P), "mid");

    // Balloon Inflation Y-Port Valve (`catheter_balloon_port`)
    const portPos = targets.catheter_balloon_port ?? [27.5, 10, 35];
    const yPort = orientedLimb3D(
      portPos,
      add3(portPos, [3.2, 3.8, 1.5]),
      1.8,
      1.8,
      0.7,
      [0, 0, 1],
      2,
      P
    );
    pushSolid("foley-yport", yPort.center, yPort.paths, "hi", {
      target: "catheter_balloon_port",
    });

    if (visualFlags.includes("catheter_inserted")) {
      const meatus = targets.urethral_meatus ?? [21.5, 4, 36.8];
      const tubeRoute: Point3[] = [
        meatus,
        portPos,
        [31, 22, 31],
        [32.5, 29.8, 22],
      ];
      tubeChunks3D(tubeRoute, 0.82, P, 3).forEach((ch, idx) => {
        pushSolid(`foley-tube-${idx}`, ch.center, ch.paths, "hi", { lit: idx === 0 }, 2.2);
      });
      // Urine fluid level seam inside bag
      pushLine(
        "foley-urine-level",
        [32.5, 33, 14],
        sideSeam(bagPlan, bagZ + 6.5, P, 3),
        "lit",
        {},
        1.1
      );
    }
  } else if (rigKind === "nasogastric_ngt") {
    const bench: Plan = { x: 108, y: 18, w: 44, d: 34, r: 3 };
    buildSideBench(bench, 26);

    // Coiled NGT on sterile bench + NEX ruler strip
    const coilPts: Point3[] = Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2.4;
      return [126 + 7.5 * Math.cos(a), 33 + 6.5 * Math.sin(a), 29.8 + i * 0.08];
    });
    tubeChunks3D(coilPts, 0.72, P, 2).forEach((ch, idx) => {
      pushSolid(`ngt-bench-coil-${idx}`, ch.center, ch.paths, "hi");
    });
    // Litmus / pH indicator strip pad
    pushSolid(
      "ngt-ph-strip",
      [142, 40, 29.5],
      slabOf({ x: 138, y: 37, w: 8, d: 5, r: 0.8 }, 29, 0.9, P, 2),
      "mid"
    );

    if (activeSceneTarget === "nose_ear_xiphoid") {
      // NEX (Nose -> Earlobe -> Xiphoid) anatomical measurement dashed guide
      const nose = targets.head_mouth_airway ?? [-38, 4, 43];
      const ear = add3(nose, [4.5, 5.5, -3.5]);
      const xiph = targets.epigastrium ?? [-8, 4, 40];
      wires.push({
        id: "nex-measure-wire",
        from: at(nose),
        via: [at(ear)],
        to: at(xiph),
        tone: "lit",
        flow: true,
      });
    }
  } else if (rigKind === "airway_intubation") {
    // STATICS Airway Kit Table
    const bench: Plan = { x: 106, y: 16, w: 48, d: 38, r: 3 };
    buildSideBench(bench, 26);

    // Ribbed Ambu Bag-Valve-Mask Resuscitator on bench
    const ambuBody = orientedLimb3D(
      [114, 28, 32.5],
      [129, 28, 32.5],
      8.2,
      7.8,
      3.8,
      [0, 0, 1],
      3,
      P
    );
    pushSolid("statics-ambu", ambuBody.center, ambuBody.paths, "hi");
    const ambuMask = cylinder(133, 28, 3.6, 29, 4.2, P, 18);
    pushSolid("statics-mask", [133, 28, 31], ambuMask, "mid");

    // Guedel OPA & Spare Cuffed ETT on bench
    const ettBench: Point3[] = [
      [115, 42, 29.8],
      [124, 45, 29.8],
      [135, 43, 30.2],
    ];
    tubeChunks3D(ettBench, 0.95, P, 3).forEach((ch, idx) => {
      pushSolid(`statics-ett-${idx}`, ch.center, ch.paths, "hi");
    });
    // Pilot balloon
    pushSolid("statics-pilot", [126, 47, 30], sphere3D([126, 47, 30], 1.5, P, 12), "mid");
  } else {
    // Default Clinical / Radiology / Prescription / Gastro / Uro Diagnostic Side Stand
    const bench: Plan = { x: 110, y: 18, w: 42, d: 32, r: 3 };
    buildSideBench(bench, 26);

    // Radiograph Film Jacket / Clinical Chart Clipboard + CTR Ruler + Reflex Hammer
    const chartPlan: Plan = { x: 116, y: 23, w: 20, d: 22, r: 1.5 };
    pushSolid(
      "diag-chart",
      [126, 34, 29.6],
      slabOf(chartPlan, 29, 1.2, P, 3),
      "hi"
    );
    pushSolid(
      "diag-clip",
      [117.5, 34, 30.5],
      slabOf({ x: 116.5, y: 30, w: 2.5, d: 8, r: 0.6 }, 30.2, 0.9, P, 2),
      "mid"
    );
    const rulerPlan: Plan = { x: 139, y: 23, w: 5, d: 22, r: 0.8 };
    pushSolid(
      "diag-ruler",
      [141.5, 34, 29.4],
      slabOf(rulerPlan, 29, 0.7, P, 2),
      "lo"
    );
    const rTicks = topTicks(25, 43, 3, 3, 139.5, 29.7, [1.5, 2.8], P, "y");
    pushLine("diag-ruler-ticks", [141.5, 34, 30], rTicks.minor + rTicks.major, "mid");
  }

  items.sort((a, b) => a.depth - b.depth);
  return { items, wires, faceLabels };
}

/* -------------------------------------------------------------------------- */
/* 3. 3D Articulated Examiner Hands + Active Medical Instrument Rig           */
/* -------------------------------------------------------------------------- */

export interface ExaminerHandsBuild {
  items: SortedRenderItem[];
  shadowPath: string;
}

/**
 * Builds the 3D articulated Left & Right Examiner Hands around local `[0, 0, 0]`
 * (where `[0, 0, 0]` is the exact working contact point on `sceneTarget`!),
 * wearing `"bare"` | `"clean"` | `"sterile"` material and gripping `activeTool`.
 */
export function buildExaminerHandsRig(
  gloveState: GloveState,
  activeTool: ToolId,
  handsWarmed: boolean
): ExaminerHandsBuild {
  const items: SortedRenderItem[] = [];
  const handClass =
    gloveState === "sterile"
      ? "osce-hand-sterile"
      : gloveState === "clean"
        ? "osce-hand-clean"
        : "osce-hand-bare";

  const handTone: Tone = "hi";
  const sterileLit = gloveState === "sterile";

  const addPart = (
    id: string,
    p0: Point3,
    p1: Point3,
    w: number,
    h: number,
    tone: Tone,
    opts: {
      lit?: boolean;
      className?: string;
      crease?: Tone | "none";
      bias?: number;
    } = {}
  ) => {
    const built = orientedLimb3D(p0, p1, w, h, Math.min(w, h) * 0.4, [0, 0, 1], 2, P);
    items.push({
      id,
      kind: "solid",
      depth: depthAt(built.center) + (opts.bias ?? 0),
      paths: built.paths,
      tone,
      crease: opts.crease ?? "faint",
      lit: opts.lit,
      className: opts.className,
    });
  };

  const addSphere = (
    id: string,
    c: Point3,
    r: number,
    tone: Tone,
    lit = false,
    className?: string,
    bias = 0
  ) => {
    items.push({
      id,
      kind: "solid",
      depth: depthAt(c) + bias,
      paths: sphere3D(c, r, P, 16),
      tone,
      lit,
      className,
    });
  };

  const addLine = (
    id: string,
    c: Point3,
    d: string,
    tone: LineTone,
    bias = 0.4,
    free = false
  ) => {
    items.push({
      id,
      kind: "line",
      depth: depthAt(c) + bias,
      d,
      tone,
      free,
    });
  };

  // --- Right Examiner Hand (Primary Dominant Clinical Hand, approaching from +x, +y, +z) ---
  const rCuffStart: Point3 =
    gloveState === "sterile" ? [17.5, 22.5, 18.5] : [14.5, 19.5, 15.5];
  const rWrist: Point3 = [9.5, 12.8, 10.6];
  const rPalmEnd: Point3 = [4.6, 6.6, 6.4];

  addPart("rh-cuff", rCuffStart, rWrist, 5.8, 4.8, gloveState === "bare" ? "mid" : handTone, {
    lit: sterileLit,
    className: handClass,
  });
  addPart("rh-palm", rWrist, rPalmEnd, 7.2, 3.2, handTone, {
    lit: sterileLit,
    className: handClass,
  });

  // Right Thumb (2 articulated phalanges curving inward)
  addPart("rh-thumb-1", [6.8, 9.6, 8.4], [3.6, 6.8, 5.4], 2.5, 2.2, handTone, {
    lit: sterileLit,
    className: handClass,
  });
  addPart("rh-thumb-2", [3.6, 6.8, 5.4], [1.5, 3.5, 2.8], 2.1, 1.9, handTone, {
    lit: sterileLit,
    className: handClass,
  });

  // Right 4 Articulated Fingers (Index, Middle, Ring, Little)
  for (let f = 0; f < 4; f++) {
    const spreadX = -1.8 + f * 1.6;
    const spreadY = 0.9 - f * 0.5;
    const knuckle: Point3 = [4.6 + spreadX, 6.6 + spreadY, 6.4 - f * 0.22];
    const pip: Point3 = [2.5 + spreadX * 0.8, 3.6 + spreadY * 0.7, 4.2 - f * 0.16];
    const tip: Point3 = [1.0 + spreadX * 0.65, 1.2 + spreadY * 0.5, 1.5];
    addPart(`rh-f${f}-p1`, knuckle, pip, 1.85, 1.75, handTone, {
      lit: sterileLit,
      className: handClass,
    });
    addPart(`rh-f${f}-p2`, pip, tip, 1.6, 1.5, handTone, {
      lit: sterileLit,
      className: handClass,
    });
  }

  // --- Left Examiner Hand (Stabilizing / Bimanual Hand, approaching from -x, +y, +z) ---
  const showLeftHand =
    activeTool !== "rx_pen" && activeTool !== "stethoscope";

  if (showLeftHand) {
    const lCuffStart: Point3 =
      gloveState === "sterile" ? [-15.5, 21.5, 18.0] : [-12.5, 18.2, 15.0];
    const lWrist: Point3 = [-8.0, 12.2, 10.2];
    const lPalmEnd: Point3 = [-4.2, 6.4, 6.2];

    addPart("lh-cuff", lCuffStart, lWrist, 5.5, 4.6, gloveState === "bare" ? "mid" : handTone, {
      lit: sterileLit,
      className: handClass,
    });
    addPart("lh-palm", lWrist, lPalmEnd, 6.8, 3.0, handTone, {
      lit: sterileLit,
      className: handClass,
    });
    addPart("lh-thumb", [-5.6, 9.0, 8.0], [-1.7, 3.6, 3.0], 2.2, 2.0, handTone, {
      lit: sterileLit,
      className: handClass,
    });
    for (let f = 0; f < 4; f++) {
      const sx = 1.6 - f * 1.5;
      const knuckle: Point3 = [-4.2 + sx, 6.4, 6.1 - f * 0.2];
      const tip: Point3 = [-1.3 + sx * 0.65, 1.5, 1.7];
      addPart(`lh-f${f}`, knuckle, tip, 1.75, 1.65, handTone, {
        lit: sterileLit,
        className: handClass,
      });
    }
  }

  // Subtle hand-warming friction cue when bare hands are warmed
  if (handsWarmed && gloveState === "bare" && activeTool === "none") {
    addLine(
      "warm-hands-arc",
      [0, 2.5, 3.5],
      ring(0, 2.2, 4.2, 2.4, P, 20),
      "lit",
      0.9
    );
  }

  // --- Active 3D Medical Instrument Held in Grip ---
  switch (activeTool) {
    case "stethoscope": {
      // Chestpiece diaphragm + bell at [0, 0, 0.2..2.8] + Y-tubing up toward examiner
      items.push({
        id: "tool-steth-diaphragm",
        kind: "solid",
        depth: depthAt([0, 0, 1.0]),
        paths: cylinder(0, 0, 3.8, 0.2, 1.6, P, 24, 0.3),
        tone: "hi",
        lit: true,
      });
      items.push({
        id: "tool-steth-bell",
        kind: "solid",
        depth: depthAt([0, 0, 2.4]),
        paths: cylinder(0, 0, 2.4, 1.8, 1.5, P, 20),
        tone: "mid",
      });
      tubeChunks3D(
        [
          [0, 0, 3.2],
          [2.5, 4.5, 9.5],
          [5.5, 12.5, 18.0],
          [7.0, 19.0, 26.0],
        ],
        0.85,
        P,
        3
      ).forEach((ch, idx) => {
        items.push({
          id: `tool-steth-tube-${idx}`,
          kind: "solid",
          depth: depthAt(ch.center),
          paths: ch.paths,
          tone: "mid",
        });
      });
      break;
    }

    case "ecg_leads": {
      // Suction bulb precordial electrode + colored lead manifold
      items.push({
        id: "tool-ecg-cup",
        kind: "solid",
        depth: depthAt([0, 0, 1.0]),
        paths: cylinder(0, 0, 2.4, 0.2, 1.8, P, 18),
        tone: "mid",
      });
      addSphere("tool-ecg-bulb", [0, 0, 3.8], 2.5, "hi", true);
      addLine("tool-ecg-lead-r", [3, 4, 4], segment([0, 0, 2.5], [9, 10, 6], P), "red");
      addLine("tool-ecg-lead-b", [2, 5, 4], segment([0, 0, 2.5], [8, 12, 5], P), "blue");
      break;
    }

    case "ngt_tube": {
      const ngtPts: Point3[] = [
        [0, 0, 0.4],
        [1.5, 3.5, 5.0],
        [5.5, 7.5, 9.5],
        [-2.5, 9.0, 11.5],
        [-6.5, 5.5, 8.0],
      ];
      tubeChunks3D(ngtPts, 0.78, P, 3).forEach((ch, idx) => {
        items.push({
          id: `tool-ngt-${idx}`,
          kind: "solid",
          depth: depthAt(ch.center),
          paths: ch.paths,
          tone: "hi",
          lit: idx === 0,
        });
      });
      break;
    }

    case "syringe_50":
    case "syringe_aqua":
    case "syringe_nacl_trap":
    case "lidocaine_syringe":
    case "agd_syringe": {
      const isLarge = activeTool === "syringe_50";
      const isAgd = activeTool === "agd_syringe";
      const barrelR = isLarge ? 3.2 : 1.9;
      const tipPt: Point3 = [0, 0, 0.4];
      const barrelStart: Point3 = isAgd ? [1.8, 2.2, 3.0] : [1.4, 1.8, 2.8];
      const barrelEnd: Point3 = isAgd
        ? [7.5, 8.8, 10.8]
        : isLarge
          ? [8.5, 10.2, 13.5]
          : [6.8, 8.2, 10.5];
      const plungerEnd = add3(barrelEnd, [3.2, 3.8, 4.4]);

      // Needle or catheter nozzle
      addLine("tool-syr-needle", lerp3(tipPt, barrelStart, 0.5), segment(tipPt, barrelStart, P), "lit");
      addPart("tool-syr-barrel", barrelStart, barrelEnd, barrelR, barrelR, "hi", {
        lit: true,
      });
      // Finger flange
      const flangeA = add3(barrelEnd, [-2.4, 1.8, 0]);
      const flangeB = add3(barrelEnd, [2.4, -1.8, 0]);
      addPart("tool-syr-flange", flangeA, flangeB, 1.6, 1.2, "mid");
      // Plunger rod & thumb rest
      addPart("tool-syr-plunger", barrelEnd, plungerEnd, barrelR * 0.52, barrelR * 0.52, "mid");
      if (isAgd) {
        // Arterial blood column hint inside heparinized AGD barrel
        addLine(
          "tool-agd-blood",
          lerp3(barrelStart, barrelEnd, 0.35),
          segment(lerp3(barrelStart, barrelEnd, 0.12), lerp3(barrelStart, barrelEnd, 0.52), P),
          "red",
          0.9
        );
      }
      break;
    }

    case "catheter_set": {
      const foleyPts: Point3[] = [
        [0, 0, 0.5],
        [2.5, 3.0, 4.2],
        [6.5, 7.0, 6.8],
        [11.5, 9.5, 5.2],
      ];
      tubeChunks3D(foleyPts, 0.92, P, 3).forEach((ch, idx) => {
        items.push({
          id: `tool-foley-${idx}`,
          kind: "solid",
          depth: depthAt(ch.center),
          paths: ch.paths,
          tone: "hi",
          lit: idx === 0,
        });
      });
      // Y-inflation sidearm
      addPart("tool-foley-y", [6.5, 7.0, 6.8], [9.2, 4.5, 8.8], 1.5, 1.5, "mid");
      break;
    }

    case "laryngoscope_left":
    case "laryngoscope_right_trap": {
      const sideSign = activeTool === "laryngoscope_left" ? -1 : 1;
      const handleBot: Point3 = [sideSign * 3.2, 3.5, 4.5];
      const handleTop: Point3 = [sideSign * 4.5, 6.5, 14.5];
      // Chrome battery handle
      addPart("tool-lary-handle", handleBot, handleTop, 3.2, 3.2, "hi", { lit: true });
      // Curved Macintosh #3 blade sweeping forward-down to glottis [0, 0, 0.8]
      const bladeMid: Point3 = [sideSign * 1.4, 1.8, 2.2];
      addPart("tool-lary-blade-1", handleBot, bladeMid, 2.4, 1.2, "hi");
      addPart("tool-lary-blade-2", bladeMid, [0, 0, 0.8], 2.0, 1.0, "hi", { lit: true });
      // Distal fiberoptic LED point
      addSphere("tool-lary-led", [0.2, 0.2, 1.1], 0.9, "hi", true);
      break;
    }

    case "ambu_bag": {
      // Mask cushion on airway [0, 0, 0..3.5] + self-inflating bag body
      items.push({
        id: "tool-ambu-mask",
        kind: "solid",
        depth: depthAt([0, 0, 1.8]),
        paths: cylinder(0, 0, 4.4, 0.3, 3.0, P, 20, 0.4),
        tone: "mid",
      });
      addPart("tool-ambu-valve", [0, 0, 3.3], [1.5, 2.0, 6.8], 3.0, 3.0, "hi");
      addPart("tool-ambu-bag", [1.5, 2.0, 6.8], [10.5, 9.5, 13.5], 8.2, 7.8, "hi", {
        lit: true,
      });
      break;
    }

    case "ett_tube": {
      const ettPts: Point3[] = [
        [0, 0, 0.4],
        [1.2, 2.0, 4.8],
        [3.8, 5.5, 10.5],
        [6.2, 8.0, 15.2],
      ];
      tubeChunks3D(ettPts, 1.1, P, 3).forEach((ch, idx) => {
        items.push({
          id: `tool-ett-${idx}`,
          kind: "solid",
          depth: depthAt(ch.center),
          paths: ch.paths,
          tone: "hi",
          lit: idx === 0,
        });
      });
      // Distal inflatable cuff & 15mm connector
      addSphere("tool-ett-cuff", [0.8, 1.2, 2.8], 1.8, "mid");
      addPart("tool-ett-conn", [5.8, 7.5, 14.5], [7.0, 9.0, 17.0], 2.4, 2.4, "hi");
      break;
    }

    case "suture_kit": {
      // Mayo-Hegar Needle Holder in Right Hand + Adson Forceps in Left Hand + Curved Needle & Thread
      addPart("tool-nh-shank-a", [0.4, 0.5, 1.0], [6.8, 8.2, 9.2], 1.1, 1.0, "hi", {
        lit: true,
      });
      addPart("tool-nh-shank-b", [0.4, 0.5, 1.0], [5.4, 9.4, 8.8], 1.1, 1.0, "mid");
      // Forceps in left hand stabilizing wound edge
      addLine("tool-adson-a", [-2, 3, 4], segment([-1.2, 0.6, 0.8], [-6.2, 7.8, 8.4], P), "hi");
      addLine("tool-adson-b", [-2, 3, 4], segment([-0.6, 1.2, 0.8], [-6.2, 7.8, 8.4], P), "mid");
      // Curved needle & suture loop
      const sutureArc = pathOf([
        at([-0.8, -0.4, 0.6]),
        at([0.4, 0.5, 1.0]),
        at([2.2, -1.8, 3.2]),
        at([-1.5, -2.5, 2.4]),
      ]);
      addLine("tool-suture-thread", [0, 0, 2], sutureArc, "lit", 1.2, true);
      break;
    }

    case "lubricant_gel": {
      addPart("tool-gel-tube", [1.5, 2.5, 3.2], [6.8, 8.5, 9.5], 3.8, 2.4, "hi", {
        lit: true,
      });
      addPart("tool-gel-nozzle", [0.2, 0.3, 0.8], [1.5, 2.5, 3.2], 1.2, 1.2, "mid");
      break;
    }

    case "alcohol_swab": {
      items.push({
        id: "tool-alc-pad",
        kind: "solid",
        depth: depthAt([0, 0, 0.8]),
        paths: slabOf({ x: -2.8, y: -2.4, w: 5.6, d: 4.8, r: 0.6 }, 0.3, 0.8, P, 2),
        tone: "hi",
        lit: true,
      });
      break;
    }

    case "povidone_swab": {
      // Sponge forceps gripping Povidone-soaked gauze ball
      addPart("tool-pov-clamp", [0.8, 1.2, 1.8], [7.2, 8.5, 9.5], 1.3, 1.2, "mid");
      addSphere("tool-pov-gauze", [0, 0, 1.4], 2.1, "hi", true);
      break;
    }

    case "sterile_drape": {
      items.push({
        id: "tool-drape-sheet",
        kind: "solid",
        depth: depthAt([0, 1, 2.0]),
        paths: slabOf({ x: -8, y: -6, w: 16, d: 12, r: 1.5 }, 1.0, 1.4, P, 3, 0.3),
        tone: "hi",
        lit: true,
      });
      break;
    }

    case "xray_film": {
      const filmSheet = orientedLimb3D(
        [-8, 1.5, 1.5],
        [8, 1.5, 1.5],
        1.0,
        14.0,
        0.4,
        [0, 0, 1],
        1,
        P
      );
      items.push({
        id: "tool-xray-sheet",
        kind: "solid",
        depth: depthAt([0, 1.5, 6]),
        paths: filmSheet.paths,
        tone: "hi",
        lit: true,
      });
      break;
    }

    case "rx_pen": {
      addPart("tool-rx-pen", [0, 0, 0.3], [4.8, 5.2, 11.8], 1.2, 1.2, "hi", {
        lit: true,
      });
      break;
    }

    case "none":
    default:
      break;
  }

  items.sort((a, b) => a.depth - b.depth);

  // Soft elliptical contact shadow projected onto target surface `[0, 0, 0]`
  const shadowPath = pathOf(circleRing(0, 0, 4.8, 20).map((pt) => at([pt[0], pt[1], 0.1])), true);

  return { items, shadowPath };
}
