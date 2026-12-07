import {
  SHADES,
  boxCorners,
  cameraOf,
  coil,
  corners,
  cylinder,
  depthOf,
  dotGrid,
  fitProjection,
  haloOf,
  insetPlan,
  iso,
  knurl,
  lineOnTop,
  onTop,
  pathOf,
  planOutline,
  pointsAt,
  ring,
  segment,
  sideArc,
  sideMatrix,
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
  type Projection,
  type SolidPaths,
  type Tone,
} from "@/components/iso/iso-kit";
import type { PatientPosition, StationDefinition } from "@/types/osce";

export const STAGE_W = 684;
export const STAGE_H = 428;

export const SUITE_PLAN: Plan = {
  x: -168,
  y: -100,
  w: 336,
  d: 200,
  r: 9,
};

export const FLOOR_THICK = 10;
export const FOOT_H = 5;

const FIT_BOUNDS: Point3[] = [
  ...boxCorners(SUITE_PLAN, -FLOOR_THICK - FOOT_H, 84),
];

export const P: Projection = fitProjection(FIT_BOUNDS, STAGE_W, STAGE_H, {
  pad: 22,
  azimuth: 50,
  elevation: 32,
});

export const at = (point: Point3): Flat => iso(point, P);
export const depthAt = (point: Point3): number => depthOf(point, P);

/* -------------------------------------------------------------------------- */
/* 3D Vector & Arbitrary-Axis Convex Solid Builders (Pure TypeScript)         */
/* -------------------------------------------------------------------------- */

export const dot3 = (a: Point3, b: Point3): number =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const add3 = (a: Point3, b: Point3): Point3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];

export const sub3 = (a: Point3, b: Point3): Point3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];

export const mul3 = (a: Point3, k: number): Point3 => [
  a[0] * k,
  a[1] * k,
  a[2] * k,
];

export const len3 = (a: Point3): number => Math.hypot(a[0], a[1], a[2]);

export const unit3 = (a: Point3): Point3 => {
  const l = len3(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export const cross3 = (a: Point3, b: Point3): Point3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export const lerp3 = (a: Point3, b: Point3, t: number): Point3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export function viewVector(proj: Projection = P): Point3 {
  const { sinA, cosA, sinE, cosE } = cameraOf(proj);
  return [cosA * cosE, sinA * cosE, sinE];
}

export function lightVector(proj: Projection = P): Point3 {
  const { sinA, cosA } = cameraOf(proj);
  return unit3([-sinA, cosA, 1.18]);
}

function signedArea2D(pts: Flat[]): number {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i]!;
    const [bx, by] = pts[(i + 1) % pts.length]!;
    area += ax * by - bx * ay;
  }
  return area / 2;
}

const orient2D = (pts: Flat[]): Flat[] =>
  signedArea2D(pts) < 0 ? [...pts].reverse() : pts;

export function convexHull2D(points: Flat[]): Flat[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (sorted.length < 3) return sorted;
  const cross = (o: Flat, a: Flat, b: Flat) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Flat[] = [];
  for (const pt of sorted) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2]!, lower[lower.length - 1]!, pt) <= 1e-7
    ) {
      lower.pop();
    }
    lower.push(pt);
  }
  const upper: Flat[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const pt = sorted[i]!;
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2]!, upper[upper.length - 1]!, pt) <= 1e-7
    ) {
      upper.pop();
    }
    upper.push(pt);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** Counter-clockwise rounded rectangle in 2D cross-section plane [-w/2..w/2, -h/2..h/2] */
export function roundedRect2D(
  w: number,
  h: number,
  r: number,
  steps = 3
): Plane[] {
  const rad = Math.max(0, Math.min(r, w / 2 - 0.05, h / 2 - 0.05));
  if (rad <= 0.05) {
    return [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ];
  }
  const hw = w / 2 - rad;
  const hh = h / 2 - rad;
  const centers: [number, number, number][] = [
    [hw, -hh, -Math.PI / 2],
    [hw, hh, 0],
    [-hw, hh, Math.PI / 2],
    [-hw, -hh, Math.PI],
  ];
  const out: Plane[] = [];
  for (const [cx, cy, start] of centers) {
    for (let s = 0; s <= steps; s++) {
      const ang = start + (s / steps) * (Math.PI / 2);
      out.push([cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)]);
    }
  }
  return out;
}

export function circle2D(radius: number, steps = 20): Plane[] {
  return Array.from({ length: steps }, (_, i) => {
    const ang = (i / steps) * Math.PI * 2;
    return [radius * Math.cos(ang), radius * Math.sin(ang)] as Plane;
  });
}

/**
 * Extrudes any convex 2D cross-section along an arbitrary 3D axis `axisAlong`,
 * producing exact four-tone `SolidPaths` compatible with `<Solid>`.
 */
export function orientedPrism3D(
  origin: Point3,
  axisAlong: Point3,
  axisUpHint: Point3,
  profileCCW: Plane[],
  s0: number,
  s1: number,
  proj: Projection = P,
  options: { creaseAngleCos?: number; seamless?: boolean } = {}
): SolidPaths {
  const A = unit3(axisAlong);
  let upProj = sub3(axisUpHint, mul3(A, dot3(axisUpHint, A)));
  if (len3(upProj) < 1e-4) {
    const fallback: Point3 = Math.abs(A[2]) < 0.85 ? [0, 0, 1] : [1, 0, 0];
    upProj = sub3(fallback, mul3(A, dot3(fallback, A)));
  }
  const C = unit3(upProj);
  // Right-handed basis (B, C, A): B x C = A => B = C x A
  const B = unit3(cross3(C, A));

  const V = viewVector(proj);
  const L = lightVector(proj);
  const creaseCos = options.creaseAngleCos ?? 0.86;

  const ring0: Point3[] = profileCCW.map(([b, c]) =>
    add3(origin, add3(mul3(A, s0), add3(mul3(B, b), mul3(C, c))))
  );
  const ring1: Point3[] = profileCCW.map(([b, c]) =>
    add3(origin, add3(mul3(A, s1), add3(mul3(B, b), mul3(C, c))))
  );

  const flat0 = ring0.map((pt) => iso(pt, proj));
  const flat1 = ring1.map((pt) => iso(pt, proj));

  const hull = convexHull2D([...flat0, ...flat1]);
  const fill = pathOf(hull, true);
  const outline = pathOf(hull, true);

  const n = profileCCW.length;
  const sideNormals: Point3[] = profileCCW.map(([b0, c0], idx) => {
    const [b1, c1] = profileCCW[(idx + 1) % n]!;
    const db = b1 - b0;
    const dc = c1 - c0;
    // Outward normal in (B, C) for CCW polygon is (dc, -db)
    return unit3(add3(mul3(B, dc), mul3(C, -db)));
  });

  const sideVisible = sideNormals.map((norm) => dot3(norm, V) > 1e-5);
  const cap0Normal = mul3(A, -1);
  const cap1Normal = A;
  const cap0Visible = dot3(cap0Normal, V) > 1e-5;
  const cap1Visible = dot3(cap1Normal, V) > 1e-5;

  const shades: string[][] = Array.from({ length: SHADES }, () => []);
  const tops: string[] = [];

  const classifyFace = (norm: Point3, polyFlat: Flat[]) => {
    const orientedPoly = pathOf(orient2D(polyFlat), true);
    const lit = (dot3(norm, L) + 1) / 2;
    if (norm[2] > 0.66 && lit > 0.62) {
      tops.push(orientedPoly);
    } else {
      const bucket = Math.min(
        SHADES - 1,
        Math.max(0, Math.floor(lit * SHADES))
      );
      shades[bucket]!.push(orientedPoly);
    }
  };

  for (let i = 0; i < n; i++) {
    if (!sideVisible[i]) continue;
    const next = (i + 1) % n;
    classifyFace(sideNormals[i]!, [
      flat0[i]!,
      flat0[next]!,
      flat1[next]!,
      flat1[i]!,
    ]);
  }
  if (cap0Visible) {
    classifyFace(cap0Normal, [...flat0].reverse());
  }
  if (cap1Visible) {
    classifyFace(cap1Normal, flat1);
  }

  const creases: string[] = [];
  for (let i = 0; i < n; i++) {
    const prev = (i + n - 1) % n;
    if (
      sideVisible[prev] &&
      sideVisible[i] &&
      dot3(sideNormals[prev]!, sideNormals[i]!) < creaseCos
    ) {
      creases.push(pathOf([flat0[i]!, flat1[i]!]));
    }
    const next = (i + 1) % n;
    if (cap0Visible && sideVisible[i] && Math.abs(dot3(cap0Normal, sideNormals[i]!)) < creaseCos) {
      creases.push(pathOf([flat0[i]!, flat0[next]!]));
    }
    if (cap1Visible && sideVisible[i] && Math.abs(dot3(cap1Normal, sideNormals[i]!)) < creaseCos) {
      creases.push(pathOf([flat1[i]!, flat1[next]!]));
    }
  }

  return {
    fill,
    outline,
    crease: creases.join(""),
    top: tops.join(""),
    shades: shades.map((arr) => arr.join("")),
    seamless: options.seamless ?? true,
  };
}

/** Convenience builder for a 3D rounded box from point `p0` to `p1` with width `w`, thickness `h`, corner radius `r`. */
export function orientedLimb3D(
  p0: Point3,
  p1: Point3,
  w: number,
  h: number,
  r = Math.min(w, h) * 0.35,
  upHint: Point3 = [0, 0, 1],
  steps = 2,
  proj: Projection = P
): { paths: SolidPaths; center: Point3 } {
  const delta = sub3(p1, p0);
  const len = Math.max(0.5, len3(delta));
  const profile = roundedRect2D(w, h, r, steps);
  return {
    paths: orientedPrism3D(p0, delta, upHint, profile, 0, len, proj, {
      seamless: steps >= 2,
    }),
    center: lerp3(p0, p1, 0.5),
  };
}

/** Smooth four-tone 3D sphere / joint / cranium / bulb solid */
export function sphere3D(
  center: Point3,
  radius: number,
  proj: Projection = P,
  steps = 28
): SolidPaths {
  const { k } = cameraOf(proj);
  const [cx, cy] = iso(center, proj);
  const sr = radius * k;
  const circlePts = (ox: number, oy: number, rx: number, ry: number, rot: number): Flat[] =>
    Array.from({ length: steps }, (_, i) => {
      const a = (i / steps) * Math.PI * 2;
      const u = rx * Math.cos(a);
      const v = ry * Math.sin(a);
      return [
        cx + ox + u * Math.cos(rot) - v * Math.sin(rot),
        cy + oy + u * Math.sin(rot) + v * Math.cos(rot),
      ];
    });

  const outer = circlePts(0, 0, sr, sr, 0);
  const shade1 = circlePts(-sr * 0.08, -sr * 0.1, sr * 0.88, sr * 0.88, -0.4);
  const shade2 = circlePts(-sr * 0.16, -sr * 0.2, sr * 0.72, sr * 0.72, -0.4);
  const shade3 = circlePts(-sr * 0.24, -sr * 0.28, sr * 0.54, sr * 0.54, -0.4);
  const topCap = circlePts(-sr * 0.31, -sr * 0.35, sr * 0.33, sr * 0.28, -0.45);

  return {
    fill: pathOf(outer, true),
    outline: pathOf(outer, true),
    crease: "",
    top: pathOf(topCap, true),
    shades: [
      pathOf(outer, true),
      pathOf(shade1, true),
      pathOf(shade2, true),
      pathOf(shade3, true),
    ],
    seamless: true,
  };
}

/** Smooth 3D tube broken into depth-sortable solid chunks */
export function tubeChunks3D(
  controlPoints: Point3[],
  radius: number,
  proj: Projection = P,
  subdivPerSeg = 3
): Array<{ center: Point3; paths: SolidPaths }> {
  if (controlPoints.length < 2) return [];
  const sampled: Point3[] = [];
  for (let i = 0; i < controlPoints.length - 1; i++) {
    const p0 = controlPoints[Math.max(0, i - 1)]!;
    const p1 = controlPoints[i]!;
    const p2 = controlPoints[i + 1]!;
    const p3 = controlPoints[Math.min(controlPoints.length - 1, i + 2)]!;
    const steps = i === controlPoints.length - 2 ? subdivPerSeg + 1 : subdivPerSeg;
    for (let s = 0; s < steps; s++) {
      const t = s / subdivPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const coord = (k: 0 | 1 | 2) =>
        0.5 *
        (2 * p1[k] +
          (-p0[k] + p2[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
          (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      sampled.push([coord(0), coord(1), coord(2)]);
    }
  }

  const prof = circle2D(radius, 12);
  const chunks: Array<{ center: Point3; paths: SolidPaths }> = [];
  for (let i = 0; i < sampled.length - 1; i++) {
    const a = sampled[i]!;
    const b = sampled[i + 1]!;
    const segVec = sub3(b, a);
    const segLen = len3(segVec);
    if (segLen < 0.05) continue;
    // Slight 0.25 overlap avoids hairline gaps at bends
    const paths = orientedPrism3D(
      a,
      segVec,
      [0, 0, 1],
      prof,
      i === 0 ? 0 : -0.22,
      segLen + (i === sampled.length - 2 ? 0 : 0.22),
      proj,
      { creaseAngleCos: 0.2, seamless: true }
    );
    chunks.push({ center: lerp3(a, b, 0.5), paths });
  }
  return chunks;
}

/* -------------------------------------------------------------------------- */
/* Renderable Item Descriptors for Depth-Sorted Painter's Order               */
/* -------------------------------------------------------------------------- */

export interface SortedSolidItem {
  id: string;
  kind: "solid";
  depth: number;
  paths: SolidPaths;
  tone: Tone;
  crease?: Tone | "none";
  halo?: boolean;
  lit?: boolean;
  flat?: boolean;
  className?: string;
  innerLine?: string;
  innerTone?: LineTone;
  target?: string;
}

export interface SortedLineItem {
  id: string;
  kind: "line";
  depth: number;
  d: string;
  tone: LineTone;
  dotted?: boolean;
  dashed?: boolean;
  flow?: boolean;
  free?: boolean;
  className?: string;
  target?: string;
}

export interface SortedDotsItem {
  id: string;
  kind: "dots";
  depth: number;
  points: Flat[];
  size?: number;
  tone?: Tone;
  pulse?: boolean;
}

export type SortedRenderItem = SortedSolidItem | SortedLineItem | SortedDotsItem;

/* -------------------------------------------------------------------------- */
/* Static OSCE Clinical Suite Geometry (Computed Once at Module Load)         */
/* -------------------------------------------------------------------------- */

// 1. Floor Deck, 6 Leveling Feet, Ruler Strip & Serial Plate
const SUITE_FEET_XY: Plane[] = (
  [
    [SUITE_PLAN.x + 22, SUITE_PLAN.y + 20],
    [0, SUITE_PLAN.y + 20],
    [SUITE_PLAN.x + SUITE_PLAN.w - 22, SUITE_PLAN.y + 20],
    [SUITE_PLAN.x + 22, SUITE_PLAN.y + SUITE_PLAN.d - 20],
    [0, SUITE_PLAN.y + SUITE_PLAN.d - 20],
    [SUITE_PLAN.x + SUITE_PLAN.w - 22, SUITE_PLAN.y + SUITE_PLAN.d - 20],
  ] as Plane[]
).sort((a, b) => depthAt([a[0], a[1], -12]) - depthAt([b[0], b[1], -12]));

const SUITE_SCREWS_XY = corners(SUITE_PLAN, 11);

const FLOOR_RULER_PLAN: Plan = {
  x: -44,
  y: SUITE_PLAN.y + SUITE_PLAN.d - 11,
  w: 184,
  d: 6,
  r: 1,
};
const FLOOR_TICKS = topTicks(
  FLOOR_RULER_PLAN.x + 4,
  FLOOR_RULER_PLAN.x + FLOOR_RULER_PLAN.w - 4,
  4,
  5,
  FLOOR_RULER_PLAN.y + 0.6,
  0.6,
  [1.8, 3.4],
  P,
  "x"
);

const SERIAL_PLATE_PLAN: Plan = {
  x: -148,
  y: SUITE_PLAN.y + SUITE_PLAN.d - 16,
  w: 52,
  d: 10,
  r: 1.5,
};

function buildFloorTileGrid(): string {
  const lines: string[] = [];
  const inner = insetPlan(SUITE_PLAN, 14);
  for (let x = inner.x + 28; x < inner.x + inner.w - 8; x += 28) {
    lines.push(lineOnTop([x, inner.y], [x, inner.y + inner.d], 0, P));
  }
  for (let y = inner.y + 28; y < inner.y + inner.d - 8; y += 28) {
    lines.push(lineOnTop([inner.x, y], [inner.x + inner.w, y], 0, P));
  }
  return lines.join("");
}

// Back structural clinic dado plinths (low architectural rails that frame the suite without blocking sightlines)
const BACK_LEFT_PLINTH: Plan = { x: -162, y: -94, w: 6, d: 146, r: 1.2 };
const BACK_TOP_PLINTH: Plan = { x: -156, y: -94, w: 266, d: 6, r: 1.2 };

// 2. Clinical Sink & Prep Station (Back-Left Zone: x -154..-104, y -86..46)
const SINK_TOE_PLAN: Plan = { x: -151, y: -82, w: 41, d: 88, r: 2 };
const SINK_CAB_PLAN: Plan = { x: -154, y: -84, w: 46, d: 92, r: 3 };
const SINK_SPLASH_PLAN: Plan = { x: -154, y: -84, w: 7, d: 92, r: 1.5 };
const SINK_RIM_PLAN: Plan = { x: -143, y: -74, w: 30, d: 34, r: 4 };
const SINK_WELL_PLAN: Plan = insetPlan(SINK_RIM_PLAN, 3);
const FAUCET_X = -144;
const FAUCET_Y = -57;
const SINK_TOP_Z = 32;

const SOAP_X = -142;
const SOAP_Y = -31;

const GLOVE_CLEAN_PLAN: Plan = { x: -143, y: -20, w: 24, d: 13, r: 2 };
const GLOVE_STERILE_PLAN: Plan = { x: -138, y: -3, w: 26, d: 8.5, r: 1.4 };

const SHARPS_BIN_PLAN: Plan = { x: -148, y: 16, w: 24, d: 22, r: 3 };
const SHARPS_LID_PLAN: Plan = insetPlan(SHARPS_BIN_PLAN, -1);

// 3. Wall Dual-Bay Radiograph Illuminator Lightbox & Consultation Desk (Back Zone)
const LB_POST_L: Plan = { x: -86, y: -90, w: 4.5, d: 4.5, r: 1 };
const LB_POST_R: Plan = { x: -14, y: -90, w: 4.5, d: 4.5, r: 1 };
const LB_HOUSING: Plan = { x: -88, y: -88, w: 80, d: 8, r: 2 };
const LB_CLIP_BAR: Plan = { x: -86, y: -80.5, w: 76, d: 2.2, r: 0.6 };
const LB_LEDGE: Plan = { x: -87, y: -81, w: 78, d: 3.5, r: 0.8 };
const LB_Z0 = 40;
const LB_H = 42;
const LB_TICKS = sideTicks(
  LB_HOUSING.x + 6,
  LB_HOUSING.x + LB_HOUSING.w - 6,
  4,
  5,
  LB_HOUSING.y + LB_HOUSING.d,
  LB_Z0 + LB_H - 1,
  [1.4, 2.8],
  P,
  "x"
);

// Radiograph Film lines on the front y-face (y = LB_HOUSING.y + LB_HOUSING.d + 0.4 = -79.6)
const FILM_Y = LB_HOUSING.y + LB_HOUSING.d + 0.5;
const FILM_PLAN: Plan = { x: -74, y: -80.4, w: 52, d: 1.1, r: 0.4 };
function buildMountedXrayPaths(inverted: boolean): {
  outline: string;
  anatomy: string;
  markerTransform: string;
} {
  const cx = -48;
  const dir = inverted ? -1 : 1;
  const ribs: string[] = [];
  for (let level = 0; level < 5; level++) {
    const z = LB_Z0 + 32 - level * 4.4;
    // Right and left rib arcs
    ribs.push(
      pathOf([
        at([cx - 2 * dir, FILM_Y, z + 0.8]),
        at([cx - 11 * dir, FILM_Y, z]),
        at([cx - 17 * dir, FILM_Y, z - 2.2]),
      ])
    );
    ribs.push(
      pathOf([
        at([cx + 2 * dir, FILM_Y, z + 0.8]),
        at([cx + 11 * dir, FILM_Y, z]),
        at([cx + 17 * dir, FILM_Y, z - 2.2]),
      ])
    );
  }
  // Trachea, cardiac silhouette, and hemidiaphragms
  const trachea = segment([cx, FILM_Y, LB_Z0 + 36], [cx, FILM_Y, LB_Z0 + 26], P);
  const heart = pathOf(
    [
      at([cx - 4 * dir, FILM_Y, LB_Z0 + 24]),
      at([cx - 6 * dir, FILM_Y, LB_Z0 + 16]),
      at([cx - 5 * dir, FILM_Y, LB_Z0 + 11]),
      at([cx + 10 * dir, FILM_Y, LB_Z0 + 11]),
      at([cx + 11 * dir, FILM_Y, LB_Z0 + 17]),
      at([cx + 4 * dir, FILM_Y, LB_Z0 + 25]),
    ],
    true
  );
  const diaphragm = pathOf([
    at([cx - 18 * dir, FILM_Y, LB_Z0 + 9]),
    at([cx - 9 * dir, FILM_Y, LB_Z0 + 12]),
    at([cx, FILM_Y, LB_Z0 + 11]),
    at([cx + 9 * dir, FILM_Y, LB_Z0 + 11.4]),
    at([cx + 18 * dir, FILM_Y, LB_Z0 + 8.5]),
  ]);

  const outline = pathOf(
    [
      at([FILM_PLAN.x + 2, FILM_Y, LB_Z0 + 5]),
      at([FILM_PLAN.x + FILM_PLAN.w - 2, FILM_Y, LB_Z0 + 5]),
      at([FILM_PLAN.x + FILM_PLAN.w - 2, FILM_Y, LB_Z0 + LB_H - 4]),
      at([FILM_PLAN.x + 2, FILM_Y, LB_Z0 + LB_H - 4]),
    ],
    true
  );

  const markerX = inverted ? cx + 14 : cx - 18;
  const markerTransform = sideMatrix([markerX, FILM_Y], LB_Z0 + 35, P, "left");

  return {
    outline,
    anatomy: [trachea, heart, diaphragm, ...ribs].join(""),
    markerTransform,
  };
}

// Consultation & Prescription Desk (Back-Right: x 24..94, y -86..-50)
const DESK_PLAN: Plan = { x: 30, y: -84, w: 62, d: 32, r: 3 };
const DESK_TOP_Z = 27;
const DESK_H = 3.6;
const DESK_LEGS_XY = corners(DESK_PLAN, 5).sort(
  (a, b) => depthAt([a[0], a[1], 10]) - depthAt([b[0], b[1], 10])
);
const DESK_DRAWER_PLAN: Plan = { x: 66, y: -82, w: 22, d: 28, r: 1.5 };
const RX_PAD_PLAN: Plan = { x: 42, y: -76, w: 18, d: 21, r: 1 };

// Consultation Chair (`chair_dialog` at x 4..24, y -68..-48)
const CHAIR_SEAT_PLAN: Plan = { x: 4, y: -68, w: 20, d: 20, r: 3 };
const CHAIR_BACK_PLAN: Plan = { x: 4, y: -68, w: 4, d: 20, r: 1.5 };

// 4. Center Stage Examination Bed Frame (x -60..76, y -22..30)
export const BED_PLAN: Plan = { x: -60, y: -20, w: 136, d: 48, r: 3.5 };
const BED_CHASSIS_PLAN: Plan = insetPlan(BED_PLAN, 8);
const BED_CASTERS_XY = corners(BED_PLAN, 9).sort(
  (a, b) => depthAt([a[0], a[1], 4]) - depthAt([b[0], b[1], 4])
);
const BED_RAIL_TICKS = sideTicks(
  BED_PLAN.x + 10,
  BED_PLAN.x + BED_PLAN.w - 14,
  5,
  5,
  BED_PLAN.y + BED_PLAN.d,
  25.6,
  [1.4, 2.8],
  P,
  "x"
);
const BED_CRANK_COIL = coil(64, 73, [26, 19], 2.1, 4, "x", P);

// Oxygen cylinder under bed frame
const O2_CYL = orientedLimb3D(
  [-24, -4, 8.5],
  [22, -4, 8.5],
  8.4,
  8.4,
  4.1,
  [0, 0, 1],
  3,
  P
);

export const STATIC_ROOM_ART = {
  floor: {
    halo: haloOf(SUITE_PLAN, -FLOOR_THICK - FOOT_H, FLOOR_THICK, P),
    feet: SUITE_FEET_XY.map(([x, y]) => ({
      flange: cylinder(x, y, 7.2, -FLOOR_THICK - FOOT_H, 1.6, P, 24),
      pad: cylinder(x, y, 5.4, -FLOOR_THICK - FOOT_H + 1.6, FOOT_H - 1.6, P, 24),
    })),
    slab: slabOf(SUITE_PLAN, -FLOOR_THICK, FLOOR_THICK, P, 8, 1.5),
    slabSeam: sideSeam(SUITE_PLAN, -FLOOR_THICK / 2, P, 8),
    groove: planOutline(insetPlan(SUITE_PLAN, 5), 0, P, 8),
    grid: buildFloorTileGrid(),
    screwRings: SUITE_SCREWS_XY.map(([x, y]) => ring(x, y, 2.2, 0, P, 16)).join(""),
    screwDots: pointsAt(
      SUITE_SCREWS_XY.map(([x, y]) => [x, y, 0]),
      P
    ),
    rulerStrip: slabOf(FLOOR_RULER_PLAN, 0, 0.6, P, 3),
    rulerMinor: FLOOR_TICKS.minor,
    rulerMajor: FLOOR_TICKS.major,
    serialPlate: slabOf(SERIAL_PLATE_PLAN, 0, 0.8, P, 4),
    serialInset: planOutline(insetPlan(SERIAL_PLATE_PLAN, 1.5), 0.8, P, 4),
    serialRules: [0, 1, 2]
      .map((r) =>
        lineOnTop(
          [SERIAL_PLATE_PLAN.x + 6, SERIAL_PLATE_PLAN.y + 2.8 + r * 2.1],
          [
            SERIAL_PLATE_PLAN.x + (r === 2 ? 32 : 44),
            SERIAL_PLATE_PLAN.y + 2.8 + r * 2.1,
          ],
          0.8,
          P
        )
      )
      .join(""),
    serialScrews: pointsAt(
      [
        [SERIAL_PLATE_PLAN.x + 3.2, SERIAL_PLATE_PLAN.y + 5, 0.8],
        [
          SERIAL_PLATE_PLAN.x + SERIAL_PLATE_PLAN.w - 3.2,
          SERIAL_PLATE_PLAN.y + 5,
          0.8,
        ],
      ],
      P
    ),
    serialTextMatrix: topMatrix([SERIAL_PLATE_PLAN.x + 8, SERIAL_PLATE_PLAN.y + 7.8], 0.9, P, "x"),
    plinthLeft: slabOf(BACK_LEFT_PLINTH, 0, 26, P, 3, 0.4),
    plinthLeftSeam: sideSeam(BACK_LEFT_PLINTH, 14, P, 3),
    plinthTop: slabOf(BACK_TOP_PLINTH, 0, 26, P, 3, 0.4),
    plinthTopSeam: sideSeam(BACK_TOP_PLINTH, 14, P, 3),
  },

  sink: {
    halo: haloOf(SINK_CAB_PLAN, 0, 4, P),
    toeKick: slabOf(SINK_TOE_PLAN, 0, 3.5, P, 3),
    cabinet: slabOf(SINK_CAB_PLAN, 3.5, SINK_TOP_Z - 3.5, P, 5, 0.8),
    cabinetSeam: sideSeam(SINK_CAB_PLAN, 26, P, 5),
    doorSplit: segment([-108, -38, 4], [-108, -38, 25.5], P),
    handles: [
      slabOf({ x: -108.5, y: -48, w: 2.2, d: 6, r: 0.6 }, 16, 6, P, 2),
      slabOf({ x: -108.5, y: -34, w: 2.2, d: 6, r: 0.6 }, 16, 6, P, 2),
    ],
    backsplash: slabOf(SINK_SPLASH_PLAN, SINK_TOP_Z, 10, P, 3, 0.5),
    basinRim: slabOf(SINK_RIM_PLAN, SINK_TOP_Z, 1.3, P, 5, 0.4),
    basinCavity: slabOf(SINK_WELL_PLAN, SINK_TOP_Z + 0.2, 1.2, P, 4),
    basinInnerOutline: planOutline(insetPlan(SINK_WELL_PLAN, 2), SINK_TOP_Z + 1.3, P, 4),
    drainRing: ring(-128, -57, 2.8, SINK_TOP_Z + 1.3, P, 18),
    drainDots: dotGrid(-129.2, -58.2, 3, 3, 1.2, SINK_TOP_Z + 1.3, P),
    faucetBase: cylinder(FAUCET_X, FAUCET_Y, 3.4, SINK_TOP_Z + 1.3, 2.2, P, 20),
    faucetStem: cylinder(FAUCET_X, FAUCET_Y, 1.6, SINK_TOP_Z + 3.5, 13, P, 18),
    faucetArch: tubeChunks3D(
      [
        [FAUCET_X, FAUCET_Y, SINK_TOP_Z + 16],
        [FAUCET_X + 4, FAUCET_Y, SINK_TOP_Z + 20.5],
        [FAUCET_X + 11.5, FAUCET_Y, SINK_TOP_Z + 19.5],
        [FAUCET_X + 13.5, FAUCET_Y, SINK_TOP_Z + 14.5],
      ],
      1.35,
      P,
      3
    ),
    faucetNozzle: cylinder(FAUCET_X + 13.5, FAUCET_Y, 1.8, SINK_TOP_Z + 13, 1.8, P, 16),
    leverCold: slabOf({ x: FAUCET_X - 1.2, y: FAUCET_Y - 7.5, w: 2.4, d: 5.5, r: 0.8 }, SINK_TOP_Z + 3.8, 1.6, P, 2),
    leverHot: slabOf({ x: FAUCET_X - 1.2, y: FAUCET_Y + 2, w: 2.4, d: 5.5, r: 0.8 }, SINK_TOP_Z + 3.8, 1.6, P, 2),
    waterColumn: cylinder(FAUCET_X + 13.5, FAUCET_Y, 0.95, SINK_TOP_Z + 1.4, 11.6, P, 14),
    waterFlowLine: segment(
      [FAUCET_X + 13.5, FAUCET_Y, SINK_TOP_Z + 12.8],
      [FAUCET_X + 13.5, FAUCET_Y, SINK_TOP_Z + 1.5],
      P
    ),
    waterRipples: [
      ring(FAUCET_X + 13.5, FAUCET_Y, 3.2, SINK_TOP_Z + 1.4, P, 20),
      ring(FAUCET_X + 13.5, FAUCET_Y, 6.0, SINK_TOP_Z + 1.4, P, 24),
    ].join(""),
    soapBottle: cylinder(SOAP_X, SOAP_Y, 3.8, SINK_TOP_Z, 7.5, P, 22, 0.4),
    soapCollar: cylinder(SOAP_X, SOAP_Y, 2.1, SINK_TOP_Z + 7.5, 2.4, P, 18),
    soapKnurl: knurl(SOAP_X, SOAP_Y, 2.1, SINK_TOP_Z + 7.5, SINK_TOP_Z + 9.9, 16, P, 0.3),
    soapSpout: slabOf({ x: SOAP_X, y: SOAP_Y - 1, w: 6.5, d: 2, r: 0.8 }, SINK_TOP_Z + 9.9, 1.2, P, 2),
    cleanGloveBox: slabOf(GLOVE_CLEAN_PLAN, SINK_TOP_Z, 7.2, P, 4, 0.5),
    cleanGloveSlot: planOutline(insetPlan(GLOVE_CLEAN_PLAN, 4.2), SINK_TOP_Z + 7.2, P, 5),
    cleanGloveCuff: orientedLimb3D(
      [-131, -13.5, SINK_TOP_Z + 7.2],
      [-127, -11, SINK_TOP_Z + 11.5],
      5.2,
      1.6,
      0.7,
      [0, 0, 1],
      2,
      P
    ).paths,
    sterilePack: slabOf(GLOVE_STERILE_PLAN, SINK_TOP_Z, 1.8, P, 3, 0.3),
    sterileWallet: planOutline(insetPlan(GLOVE_STERILE_PLAN, 1.8), SINK_TOP_Z + 1.8, P, 3),
    sterileFoldLine: lineOnTop([-125, -2.5], [-125, 5], SINK_TOP_Z + 1.8, P),
    sharpsHalo: haloOf(SHARPS_BIN_PLAN, 0, 3, P),
    sharpsBody: slabOf(SHARPS_BIN_PLAN, 0, 21, P, 4, 0.6),
    sharpsSeam: sideSeam(SHARPS_BIN_PLAN, 15, P, 4),
    sharpsLid: slabOf(SHARPS_LID_PLAN, 21, 2.6, P, 4, 0.5),
    sharpsPort: cylinder(-136, 27, 4.8, 23.6, 1.5, P, 20),
    sharpsPortRing: ring(-136, 27, 3.0, 25.1, P, 16),
  },

  lightboxAndDesk: {
    postFlanges: [LB_POST_L, LB_POST_R].map((pl) => slabOf(insetPlan(pl, -2), 0, 2, P, 3)),
    posts: [LB_POST_L, LB_POST_R].map((pl) => slabOf(pl, 2, LB_Z0 + 6, P, 3)),
    housing: slabOf(LB_HOUSING, LB_Z0, LB_H, P, 4, 0.8),
    clipBar: slabOf(LB_CLIP_BAR, LB_Z0 + LB_H - 3.2, 3.2, P, 2, 0.3),
    ledge: slabOf(LB_LEDGE, LB_Z0 - 1.8, 2.2, P, 2, 0.3),
    dimmerKnob: cylinder(-18, -79, 2.2, LB_Z0 + 3, 2.2, P, 16),
    dimmerKnurl: knurl(-18, -79, 2.2, LB_Z0 + 3, LB_Z0 + 5.2, 12, P, 0.2),
    ticksMinor: LB_TICKS.minor,
    ticksMajor: LB_TICKS.major,
    filmSlab: slabOf(FILM_PLAN, LB_Z0 + 4.5, LB_H - 9, P, 2),
    xrayNormal: buildMountedXrayPaths(false),
    xrayInverted: buildMountedXrayPaths(true),

    deskHalo: haloOf(DESK_PLAN, 0, 3, P),
    deskLegs: DESK_LEGS_XY.map(([x, y]) => cylinder(x, y, 1.8, 0, DESK_TOP_Z, P, 16)),
    deskDrawer: slabOf(DESK_DRAWER_PLAN, DESK_TOP_Z - 9, 9, P, 3, 0.4),
    deskDrawerPull: slabOf({ x: 74, y: -54, w: 6, d: 1.8, r: 0.6 }, DESK_TOP_Z - 5.5, 1.5, P, 2),
    deskTop: slabOf(DESK_PLAN, DESK_TOP_Z, DESK_H, P, 5, 0.8),
    deskGroove: planOutline(insetPlan(DESK_PLAN, 2.5), DESK_TOP_Z + DESK_H, P, 4),
    rxPad: slabOf(RX_PAD_PLAN, DESK_TOP_Z + DESK_H, 1.1, P, 2),
    rxRules: [0, 1, 2, 3]
      .map((r) =>
        lineOnTop(
          [RX_PAD_PLAN.x + 2.5, RX_PAD_PLAN.y + 4 + r * 3.8],
          [RX_PAD_PLAN.x + RX_PAD_PLAN.w - 3, RX_PAD_PLAN.y + 4 + r * 3.8],
          DESK_TOP_Z + DESK_H + 1.1,
          P
        )
      )
      .join(""),
    stampBase: cylinder(68, -68, 2.8, DESK_TOP_Z + DESK_H, 1.8, P, 18),
    stampHandle: cylinder(68, -68, 1.5, DESK_TOP_Z + DESK_H + 1.8, 4.2, P, 16),
    penHolder: cylinder(76, -72, 2.4, DESK_TOP_Z + DESK_H, 5.2, P, 18),
    restingPen: orientedLimb3D(
      [76, -72, DESK_TOP_Z + DESK_H + 3],
      [79, -69, DESK_TOP_Z + DESK_H + 11.5],
      1.1,
      1.1,
      0.5,
      [0, 0, 1],
      2,
      P
    ).paths,

    chairHalo: haloOf(CHAIR_SEAT_PLAN, 0, 2, P),
    chairBase: slabOf(insetPlan(CHAIR_SEAT_PLAN, 3), 0, 2.2, P, 4),
    chairPost: cylinder(14, -58, 1.9, 2.2, 13.8, P, 16),
    chairSeat: slabOf(CHAIR_SEAT_PLAN, 16, 3.2, P, 4, 0.5),
    chairBack: slabOf(CHAIR_BACK_PLAN, 19.2, 16, P, 3, 0.5),
  },

  bedFrame: {
    halo: haloOf(BED_PLAN, 0, 4, P),
    casters: BED_CASTERS_XY.map(([x, y]) => ({
      wheel: cylinder(x, y, 3.6, 0, 4.2, P, 18),
      collar: cylinder(x, y, 4.6, 4.2, 1.6, P, 18),
    })),
    chassis: slabOf(BED_CHASSIS_PLAN, 5.8, 3, P, 4, 0.5),
    o2Tank: O2_CYL.paths,
    o2Valve: cylinder(24.5, -4, 2.2, 7.2, 2.8, P, 14),
    columns: [-24, 34].map((x) => ({
      outer: slabOf({ x: x - 5, y: 0, w: 10, d: 8, r: 2 }, 8.8, 7.2, P, 3),
      inner: slabOf({ x: x - 3.6, y: 1, w: 7.2, d: 6, r: 1.5 }, 16, 6, P, 3),
    })),
    pedal: slabOf({ x: 4, y: 24, w: 14, d: 4, r: 1 }, 6.5, 1.8, P, 2),
    deck: slabOf(BED_PLAN, 22, 4, P, 5, 0.8),
    deckSeam: sideSeam(BED_PLAN, 24, P, 5),
    railMinor: BED_RAIL_TICKS.minor,
    railMajor: BED_RAIL_TICKS.major,
    backGuardBar: slabOf({ x: -34, y: -21.5, w: 78, d: 2.2, r: 0.8 }, 34, 1.8, P, 2),
    backGuardPosts: [-30, -10, 10, 30, 40].map((x) =>
      cylinder(x, -20.4, 0.8, 26, 8, P, 10)
    ),
    frontTuckedRail: slabOf({ x: -24, y: 27.6, w: 68, d: 2, r: 0.8 }, 18.2, 2, P, 2),
    crankBoss: cylinder(74, 25, 2.8, 22.2, 2.4, P, 16),
    crankKnurl: knurl(74, 25, 2.8, 22.2, 24.6, 14, P, 0.2),
    crankCoilBack: BED_CRANK_COIL.back,
    crankCoilFront: BED_CRANK_COIL.front,
    handsetPuck: slabOf({ x: 60, y: 27.5, w: 6, d: 2.5, r: 0.8 }, 18, 6.5, P, 2, 0.3),
  },
};

/* -------------------------------------------------------------------------- */
/* Fixed Room Scene Targets (Non-Patient Stations & Fixtures)                 */
/* -------------------------------------------------------------------------- */

export const STATIC_ROOM_TARGETS: Record<string, Point3> = {
  chair_dialog: [14, -56, 36],
  sink_faucet: [-130, -57, 44],
  glove_box_clean: [-131, -13, 41],
  glove_pack_sterile: [-125, 1.5, 36],
  instrument_tray: [54, 70, 31],
  bed_position_control: [74, 26, 25],
  lightbox_frame: [-48, -79, 62],
  rx_desk: [52, -66, 33],
  ecg_monitor: [128, 20, 48],
  wrist_allen_test: [125, 36, 33],
  radial_artery_puncture: [119, 32, 33.5],
  ice_container: [144, 50, 34],
  wound_center_asepsis: [126, 35, 33],
  wound_edges_suture: [128, 39, 33.5],
  prostate_anterior: [130, 30, 39],
};

/* -------------------------------------------------------------------------- */
/* Dynamic 3-Segment Mattress + 3D Articulated Human Patient Model            */
/* -------------------------------------------------------------------------- */

export const POSITION_LABELS: Record<PatientPosition, string> = {
  duduk_konsultasi: "Duduk Konsultasi",
  telentang_datar: "Telentang Datar 0 deg",
  telentang_30: "Telentang Kepala 30 deg",
  telentang_lutut_fleksi: "Telentang Lutut Fleksi",
  duduk_pemeriksaan: "Duduk Tegak (Akses CVA)",
  semi_fowler: "Semi-Fowler 45 deg",
  miring_kiri_lld: "Miring Kiri (LLD Sims)",
  dorsal_recumbent: "Dorsal Recumbent / Litotomi",
  sniffing_airway: "Sniffing Position (Airway)",
};

export interface PosedPatientResult {
  items: SortedRenderItem[];
  targets: Record<string, Point3>;
  poseLabel: string;
}

export function buildArticulatedBedAndPatient(
  position: PatientPosition,
  clothingExposed: boolean,
  drapePlaced: boolean,
  rigKind: StationDefinition["anatomyRigKind"],
  visualFlags: string[]
): PosedPatientResult {
  const items: SortedRenderItem[] = [];
  const pushSolid = (
    id: string,
    center: Point3,
    paths: SolidPaths,
    tone: Tone,
    opts: Partial<Omit<SortedSolidItem, "id" | "kind" | "depth" | "paths" | "tone">> = {},
    depthBias = 0
  ) => {
    items.push({
      id,
      kind: "solid",
      depth: depthAt(center) + depthBias,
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
    opts: Partial<Omit<SortedLineItem, "id" | "kind" | "depth" | "d" | "tone">> = {},
    depthBias = 0.35
  ) => {
    if (!d) return;
    items.push({
      id,
      kind: "line",
      depth: depthAt(center) + depthBias,
      d,
      tone,
      ...opts,
    });
  };

  const BED_Y = 4;
  const MAT_Z = 26;
  const MAT_H = 4.2;

  // --- A. 3-Segment Hinged Mattress & Position Supports ---
  const headAngleDeg =
    position === "semi_fowler" ? 44 : position === "telentang_30" ? 30 : 0;
  const headRad = (headAngleDeg * Math.PI) / 180;

  if (headAngleDeg > 0) {
    const hinge: Point3 = [-8, BED_Y, MAT_Z + MAT_H / 2];
    const headTip: Point3 = [
      -8 - 46 * Math.cos(headRad),
      BED_Y,
      MAT_Z + MAT_H / 2 + 46 * Math.sin(headRad),
    ];
    const matBack = orientedLimb3D(hinge, headTip, 42, MAT_H, 2.2, [0, 0, 1], 3, P);
    pushSolid("mat-head-tilted", matBack.center, matBack.paths, "mid", {
      crease: "faint",
    });
    // Dual stainless backrest support struts
    for (const sy of [-12, 20]) {
      const strut = orientedLimb3D(
        [-28, sy, 26],
        [-28, sy, MAT_Z + 22 * Math.sin(headRad) + 2],
        2,
        2,
        0.8,
        [1, 0, 0],
        2,
        P
      );
      pushSolid(`mat-strut-${sy}`, strut.center, strut.paths, "lo", {}, -0.5);
    }
  } else {
    const matHeadPlan: Plan = { x: -56, y: -17, w: 48, d: 42, r: 2.5 };
    pushSolid(
      "mat-head-flat",
      [-32, BED_Y, MAT_Z + 2],
      slabOf(matHeadPlan, MAT_Z, MAT_H, P, 4, 0.6),
      "mid",
      { crease: "faint" }
    );
  }

  // Pelvic & Leg Mattress Segments
  const matMidPlan: Plan = { x: -7.5, y: -17, w: 33, d: 42, r: 2 };
  const matFootPlan: Plan = { x: 26, y: -17, w: 46, d: 42, r: 2.5 };
  pushSolid(
    "mat-mid",
    [9, BED_Y, MAT_Z + 2],
    slabOf(matMidPlan, MAT_Z, MAT_H, P, 4, 0.5),
    "mid",
    { crease: "faint" }
  );
  pushSolid(
    "mat-foot",
    [49, BED_Y, MAT_Z + 2],
    slabOf(matFootPlan, MAT_Z, MAT_H, P, 4, 0.6),
    "mid",
    { crease: "faint" }
  );

  // Pillow / Head Bolster
  if (position === "sniffing_airway") {
    // Elevated occipital airway pad
    const occPad: Plan = { x: -53, y: BED_Y - 8, w: 13, d: 16, r: 2.5 };
    pushSolid(
      "occipital-pad",
      [-46.5, BED_Y, MAT_Z + MAT_H + 2],
      slabOf(occPad, MAT_Z + MAT_H, 3.6, P, 4, 0.5),
      "hi",
      { crease: "faint" }
    );
  } else if (headAngleDeg === 0 && position !== "duduk_konsultasi" && position !== "duduk_pemeriksaan") {
    const pillow: Plan = { x: -53, y: BED_Y - 10, w: 14, d: 20, r: 3 };
    pushSolid(
      "head-pillow",
      [-46, BED_Y, MAT_Z + MAT_H + 1.5],
      slabOf(pillow, MAT_Z + MAT_H, 2.6, P, 4, 0.5),
      "lo",
      { crease: "faint" }
    );
  }

  // Knee Bolster in `telentang_lutut_fleksi`
  if (position === "telentang_lutut_fleksi") {
    const bolster = orientedLimb3D(
      [38, BED_Y - 13, MAT_Z + MAT_H + 3.2],
      [38, BED_Y + 13, MAT_Z + MAT_H + 3.2],
      9,
      6.4,
      2.8,
      [0, 0, 1],
      3,
      P
    );
    pushSolid("knee-bolster", bolster.center, bolster.paths, "lo", { crease: "faint" });
  }

  // Lithotomy Stirrups in `dorsal_recumbent`
  if (position === "dorsal_recumbent") {
    for (const side of [-1, 1] as const) {
      const sy = BED_Y + side * 21;
      const post = cylinder(48, sy, 1.1, 25, 19, P, 12);
      pushSolid(`stirrup-post-${side}`, [48, sy, 34], post, "mid");
      const cradle = orientedLimb3D(
        [44, sy, 44],
        [53, sy, 45.5],
        6.5,
        3.2,
        1.4,
        [0, 0, 1],
        2,
        P
      );
      pushSolid(`stirrup-cradle-${side}`, cradle.center, cradle.paths, "hi");
    }
  }

  // --- B. Compute Kinematic Skeleton Keypoints for All 9 Poses ---
  let pelvis0: Point3 = [10, BED_Y, 34];
  let pelvis1: Point3 = [21, BED_Y, 34];
  let abdomen0: Point3 = [-8, BED_Y, 34.4];
  let abdomen1: Point3 = [10, BED_Y, 34.2];
  let thorax0: Point3 = [-28, BED_Y, 35];
  let thorax1: Point3 = [-8, BED_Y, 34.6];
  let neck0: Point3 = [-34, BED_Y, 35.2];
  let neck1: Point3 = [-28, BED_Y, 35];
  let headCenter: Point3 = [-42, BED_Y, 37.2];
  let torsoUp: Point3 = [0, 0, 1];
  let torsoWidth = 20;
  let torsoThick = 9.4;

  let armL: [Point3, Point3, Point3] = [
    [-25, BED_Y - 12, 34.5],
    [-8, BED_Y - 14, 33.2],
    [10, BED_Y - 13.5, 32.5],
  ];
  let armR: [Point3, Point3, Point3] = [
    [-25, BED_Y + 12, 34.5],
    [-8, BED_Y + 14, 33.2],
    [10, BED_Y + 13.5, 32.5],
  ];
  let legL: [Point3, Point3, Point3] = [
    [21, BED_Y - 6.2, 33.8],
    [44, BED_Y - 6.5, 33.2],
    [66, BED_Y - 6.8, 32.8],
  ];
  let legR: [Point3, Point3, Point3] = [
    [21, BED_Y + 6.2, 33.8],
    [44, BED_Y + 6.5, 33.2],
    [66, BED_Y + 6.8, 32.8],
  ];

  if (position === "telentang_30" || position === "semi_fowler") {
    const c = Math.cos(headRad);
    const s = Math.sin(headRad);
    const along = (dist: number, lift = 4.6): Point3 => [
      -7 - dist * c + lift * s,
      BED_Y,
      MAT_Z + MAT_H + dist * s + lift * c,
    ];
    torsoUp = [s, 0, c];
    abdomen1 = [10, BED_Y, 34.2];
    abdomen0 = along(3, 4.4);
    thorax1 = along(3, 4.6);
    thorax0 = along(23, 5.0);
    neck1 = along(23, 4.6);
    neck0 = along(28.5, 4.6);
    headCenter = along(35.5, 5.8);

    const shZ = thorax0[2] - 1;
    const shX = thorax0[0] + 2;
    armL = [
      [shX, BED_Y - 12, shZ],
      [shX + 13, BED_Y - 14, 35.5],
      [14, BED_Y - 13, 33],
    ];
    armR = [
      [shX, BED_Y + 12, shZ],
      [shX + 13, BED_Y + 14, 35.5],
      [14, BED_Y + 13, 33],
    ];
    if (position === "semi_fowler") {
      // Slight comfortable knee bend in Semi-Fowler
      legL = [
        [21, BED_Y - 6.2, 33.8],
        [42, BED_Y - 6.5, 38.5],
        [64, BED_Y - 6.8, 33.0],
      ];
      legR = [
        [21, BED_Y + 6.2, 33.8],
        [42, BED_Y + 6.5, 38.5],
        [64, BED_Y + 6.8, 33.0],
      ];
    }
  } else if (position === "telentang_lutut_fleksi") {
    legL = [
      [21, BED_Y - 6.2, 33.8],
      [38, BED_Y - 6.5, 47.5],
      [56, BED_Y - 6.5, 32.8],
    ];
    legR = [
      [21, BED_Y + 6.2, 33.8],
      [38, BED_Y + 6.5, 47.5],
      [56, BED_Y + 6.5, 32.8],
    ];
  } else if (position === "dorsal_recumbent") {
    legL = [
      [20, BED_Y - 6.5, 34.0],
      [35, BED_Y - 17.5, 49.0],
      [49, BED_Y - 21.0, 46.2],
    ];
    legR = [
      [20, BED_Y + 6.5, 34.0],
      [35, BED_Y + 17.5, 49.0],
      [49, BED_Y + 21.0, 46.2],
    ];
  } else if (position === "sniffing_airway") {
    // Shifted toward head of bed, neck flexed forward-up onto occipital pad, head extended back
    pelvis0 = [4, BED_Y, 34];
    pelvis1 = [15, BED_Y, 34];
    abdomen0 = [-14, BED_Y, 34.4];
    abdomen1 = [4, BED_Y, 34.2];
    thorax0 = [-34, BED_Y, 35.2];
    thorax1 = [-14, BED_Y, 34.6];
    neck1 = [-34, BED_Y, 35.4];
    neck0 = [-41, BED_Y, 38.2];
    headCenter = [-48.5, BED_Y, 39.2];
    armL = [
      [-31, BED_Y - 12, 34.5],
      [-14, BED_Y - 14, 33.2],
      [4, BED_Y - 13.5, 32.5],
    ];
    armR = [
      [-31, BED_Y + 12, 34.5],
      [-14, BED_Y + 14, 33.2],
      [4, BED_Y + 13.5, 32.5],
    ];
    legL = [
      [15, BED_Y - 6.2, 33.8],
      [38, BED_Y - 6.5, 33.2],
      [60, BED_Y - 6.8, 32.8],
    ];
    legR = [
      [15, BED_Y + 6.2, 33.8],
      [38, BED_Y + 6.5, 33.2],
      [60, BED_Y + 6.8, 32.8],
    ];
  } else if (position === "miring_kiri_lld") {
    // Left Lateral Decubitus (Sims): patient on LEFT flank, ventral facing -y, back/sacrum facing +y!
    torsoUp = [0, -1, 0.15];
    torsoWidth = 10.5;
    torsoThick = 18.5;
    pelvis0 = [10, BED_Y + 2, 36.5];
    pelvis1 = [21, BED_Y + 3, 36.2];
    abdomen0 = [-7, BED_Y + 1, 36.8];
    abdomen1 = [10, BED_Y + 2, 36.5];
    thorax0 = [-26, BED_Y - 1, 37.2];
    thorax1 = [-7, BED_Y + 1, 36.8];
    neck1 = [-26, BED_Y - 1, 37.2];
    neck0 = [-32, BED_Y - 2, 37.4];
    headCenter = [-40, BED_Y - 3, 38.2];
    // Left (lower) arm tucked forward toward -y; Right (upper) arm flexed comfortably
    armL = [
      [-24, BED_Y - 3, 33.5],
      [-30, BED_Y - 13, 32.5],
      [-38, BED_Y - 11, 33.0],
    ];
    armR = [
      [-23, BED_Y + 1, 43.5],
      [-18, BED_Y - 9, 39.0],
      [-28, BED_Y - 12, 35.0],
    ];
    // Left (lower) leg slightly bent; Right (upper) leg sharply flexed toward abdomen (Sims pose!)
    legL = [
      [20, BED_Y + 2, 33.5],
      [38, BED_Y - 3, 33.0],
      [56, BED_Y + 2, 32.8],
    ];
    legR = [
      [19, BED_Y + 3, 39.5],
      [6, BED_Y - 9, 38.0],
      [22, BED_Y - 13, 34.2],
    ];
  } else if (position === "duduk_konsultasi") {
    // Seated upright on the front edge of the bed facing +y (consultation posture)
    torsoUp = [0, 1, 0];
    pelvis1 = [4, 15, 32.5];
    pelvis0 = [4, 15, 38.5];
    abdomen1 = [4, 15, 38.5];
    abdomen0 = [4, 15, 48.0];
    thorax1 = [4, 15, 48.0];
    thorax0 = [4, 15, 60.5];
    neck1 = [4, 15, 60.5];
    neck0 = [4, 15, 64.8];
    headCenter = [4, 15.5, 70.2];
    armL = [
      [-6, 15, 58.5],
      [-8, 18, 46.0],
      [-4, 24, 38.0],
    ];
    armR = [
      [14, 15, 58.5],
      [16, 18, 46.0],
      [12, 24, 38.0],
    ];
    legL = [
      [-1.5, 16, 33.5],
      [-2.5, 31, 32.5],
      [-2.5, 32, 13.5],
    ];
    legR = [
      [9.5, 16, 33.5],
      [10.5, 31, 32.5],
      [10.5, 32, 13.5],
    ];
  } else if (position === "duduk_pemeriksaan") {
    // Seated upright in center of bed rotated so posterior lumbar back & CVA face +x / +y!
    torsoUp = [-0.72, -0.68, 0.12];
    pelvis1 = [8, BED_Y, 32.5];
    pelvis0 = [7.2, BED_Y - 0.5, 38.5];
    abdomen1 = [7.2, BED_Y - 0.5, 38.5];
    abdomen0 = [5.8, BED_Y - 1.5, 48.2];
    thorax1 = [5.8, BED_Y - 1.5, 48.2];
    thorax0 = [4.2, BED_Y - 2.8, 60.5];
    neck1 = [4.2, BED_Y - 2.8, 60.5];
    neck0 = [3.5, BED_Y - 3.2, 64.8];
    headCenter = [2.8, BED_Y - 3.8, 70.2];
    // Arms folded forward away from posterior back
    armL = [
      [10, BED_Y - 10, 58.0],
      [4, BED_Y - 14, 47.0],
      [-4, BED_Y - 8, 45.0],
    ];
    armR = [
      [-2, BED_Y + 5, 58.0],
      [-8, BED_Y + 1, 47.0],
      [-5, BED_Y - 6, 45.0],
    ];
    legL = [
      [9, BED_Y - 6, 33.2],
      [-10, BED_Y - 12, 33.5],
      [-24, BED_Y - 6, 32.8],
    ];
    legR = [
      [5, BED_Y + 5, 33.2],
      [-14, BED_Y + 2, 33.5],
      [-24, BED_Y + 8, 32.8],
    ];
  }

  // --- C. Build 3D Anatomical Solids for the Patient ---
  const pelvSolid = orientedLimb3D(
    pelvis0,
    pelvis1,
    torsoWidth * 0.94,
    torsoThick * 0.92,
    3.6,
    torsoUp,
    3,
    P
  );
  const abdSolid = orientedLimb3D(
    abdomen0,
    abdomen1,
    torsoWidth * 0.92,
    torsoThick * 0.94,
    3.8,
    torsoUp,
    3,
    P
  );
  const thxSolid = orientedLimb3D(
    thorax0,
    thorax1,
    torsoWidth,
    torsoThick,
    4.0,
    torsoUp,
    3,
    P
  );
  const neckSolid = orientedLimb3D(neck0, neck1, 6.8, 6.6, 3.0, torsoUp, 2, P);
  const headPaths = sphere3D(headCenter, 6.6, P, 28);

  // Nose & Jaw detail on head
  const noseTip = add3(
    headCenter,
    position === "sniffing_airway"
      ? [-1.8, 0, 6.9]
      : mul3(unit3(torsoUp), 6.8)
  );
  const noseSolid = orientedLimb3D(
    lerp3(headCenter, noseTip, 0.55),
    noseTip,
    2.2,
    2.4,
    0.8,
    [1, 0, 0],
    2,
    P
  );

  const skinTone: Tone = "hi";
  pushSolid("pt-pelvis", pelvSolid.center, pelvSolid.paths, "mid", { crease: "faint" });
  pushSolid("pt-abdomen", abdSolid.center, abdSolid.paths, skinTone, { crease: "faint" });
  pushSolid("pt-thorax", thxSolid.center, thxSolid.paths, skinTone, { crease: "faint" });
  pushSolid("pt-neck", neckSolid.center, neckSolid.paths, skinTone, { crease: "none" });
  pushSolid("pt-head", headCenter, headPaths, skinTone);
  pushSolid("pt-nose", noseSolid.center, noseSolid.paths, skinTone, { crease: "none" }, 0.8);

  // Arms (Upper Arm + Forearm + Hand)
  for (const [tag, [sh, el, wr]] of [
    ["L", armL],
    ["R", armR],
  ] as const) {
    const upper = orientedLimb3D(sh, el, 5.2, 5.0, 2.2, [0, 0, 1], 2, P);
    const fore = orientedLimb3D(el, wr, 4.4, 4.2, 1.9, [0, 0, 1], 2, P);
    const handEnd = add3(wr, mul3(unit3(sub3(wr, el)), 4.6));
    const hand = orientedLimb3D(wr, handEnd, 4.2, 2.4, 1.0, [0, 0, 1], 2, P);
    pushSolid(`pt-uarm-${tag}`, upper.center, upper.paths, "mid", { crease: "faint" });
    pushSolid(`pt-farm-${tag}`, fore.center, fore.paths, skinTone, { crease: "faint" });
    pushSolid(`pt-hand-${tag}`, hand.center, hand.paths, skinTone, { crease: "none" });
  }

  // Legs (Thigh + Calf + Foot)
  for (const [tag, [hip, knee, ankle]] of [
    ["L", legL],
    ["R", legR],
  ] as const) {
    const thigh = orientedLimb3D(hip, knee, 7.2, 6.8, 3.0, [0, 0, 1], 2, P);
    const calf = orientedLimb3D(knee, ankle, 5.6, 5.4, 2.4, [0, 0, 1], 2, P);
    const footDir: Point3 =
      position === "duduk_konsultasi"
        ? [0, 5.8, -1.2]
        : position === "dorsal_recumbent"
          ? [2.5, 0, 5.8]
          : [1.5, 0, 6.2];
    const foot = orientedLimb3D(
      ankle,
      add3(ankle, footDir),
      4.6,
      3.4,
      1.4,
      [1, 0, 0],
      2,
      P
    );
    pushSolid(`pt-thigh-${tag}`, thigh.center, thigh.paths, "mid", { crease: "faint" });
    pushSolid(`pt-calf-${tag}`, calf.center, calf.paths, skinTone, { crease: "faint" });
    pushSolid(`pt-foot-${tag}`, foot.center, foot.paths, skinTone, { crease: "faint" });
  }

  // --- D. Hospital Gown Layer (`clothingExposed` false vs true) & Sterile Drape ---
  const thoraxSurface = add3(thxSolid.center, mul3(unit3(torsoUp), torsoThick * 0.52));
  const abdomenSurface = add3(abdSolid.center, mul3(unit3(torsoUp), torsoThick * 0.52));
  const pelvisSurface = add3(pelvSolid.center, mul3(unit3(torsoUp), torsoThick * 0.52));

  if (!clothingExposed) {
    // Closed Hospital Gown covering thorax & abdomen cleanly
    const gownStart = lerp3(thorax0, abdomen0, 0.08);
    const gownEnd = lerp3(abdomen1, pelvis1, 0.45);
    const gownCenterOffset = mul3(unit3(torsoUp), 0.7);
    const gown = orientedLimb3D(
      add3(gownStart, gownCenterOffset),
      add3(gownEnd, gownCenterOffset),
      torsoWidth + 2.2,
      torsoThick + 2.0,
      4.2,
      torsoUp,
      3,
      P
    );
    pushSolid(
      "pt-gown-closed",
      gown.center,
      gown.paths,
      "mid",
      {
        crease: "lo",
        className: "osce-gown-closed",
        target: "patient_gown",
      },
      1.1
    );
    // Gown centerline tie seam
    const seamA = add3(gownStart, mul3(unit3(torsoUp), torsoThick * 0.52 + 1.8));
    const seamB = add3(gownEnd, mul3(unit3(torsoUp), torsoThick * 0.52 + 1.8));
    pushLine("pt-gown-seam", gown.center, segment(seamA, seamB, P), "lo", {}, 1.5);
  } else {
    // Parted/Opened Hospital Gown folds along left & right lateral torso edges + anatomical surface cues!
    const axisTorso = unit3(sub3(pelvis0, thorax0));
    const latVec = unit3(cross3(torsoUp, axisTorso));
    for (const side of [-1, 1] as const) {
      const sideShift = add3(
        mul3(latVec, side * (torsoWidth * 0.46)),
        mul3(unit3(torsoUp), 0.9)
      );
      const fold = orientedLimb3D(
        add3(thorax0, sideShift),
        add3(abdomen1, sideShift),
        4.2,
        torsoThick * 0.85,
        1.8,
        torsoUp,
        2,
        P
      );
      pushSolid(
        `pt-gown-open-${side}`,
        fold.center,
        fold.paths,
        "lo",
        { crease: "faint", target: "patient_gown" },
        0.9
      );
    }

    // Anatomical Surface Landmarks when exposed (sternal line, costal arch, umbilicus, or CVA spine)
    if (position === "duduk_pemeriksaan") {
      // Spine spinous processes & posterior 12th rib CVA angle
      const backNorm = unit3([0.72, 0.68, 0.08]);
      const spineTop = add3(thorax0, mul3(backNorm, torsoThick * 0.52));
      const spineBot = add3(pelvis0, mul3(backNorm, torsoThick * 0.52));
      pushLine("pt-spine", thxSolid.center, segment(spineTop, spineBot, P), "mid", {}, 1.8);
      const cvaMid = lerp3(spineTop, spineBot, 0.58);
      pushLine(
        "pt-rib12-l",
        cvaMid,
        segment(cvaMid, add3(cvaMid, [4.5, -4.5, -2.5]), P),
        "lo",
        {},
        1.8
      );
      pushLine(
        "pt-rib12-r",
        cvaMid,
        segment(cvaMid, add3(cvaMid, [-4.5, 4.5, -2.5]), P),
        "lo",
        {},
        1.8
      );
    } else if (position !== "miring_kiri_lld") {
      // Sternum + Costal Arch + Umbilicus ring
      const sternTop = add3(lerp3(thorax0, thorax1, 0.2), mul3(unit3(torsoUp), torsoThick * 0.53));
      const xiphoid = add3(thorax1, mul3(unit3(torsoUp), torsoThick * 0.53));
      const axisT = unit3(sub3(pelvis0, thorax0));
      const latV = unit3(cross3(torsoUp, axisT));
      pushLine("pt-sternum", thoraxSurface, segment(sternTop, xiphoid, P), "lo", {}, 1.6);
      const costalArch = pathOf([
        at(add3(lerp3(abdomen0, abdomen1, 0.35), add3(mul3(latV, -7.5), mul3(unit3(torsoUp), torsoThick * 0.48)))),
        at(xiphoid),
        at(add3(lerp3(abdomen0, abdomen1, 0.35), add3(mul3(latV, 7.5), mul3(unit3(torsoUp), torsoThick * 0.48)))),
      ]);
      pushLine("pt-costal", abdomenSurface, costalArch, "lo", {}, 1.6);

      // 9-Region / 4-Quadrant Topographic Grid on Abdomen when in Gastro / Uronephro
      if (rigKind === "abdomen_gastro" || rigKind === "uronephro") {
        for (const frac of [0.33, 0.67]) {
          const rowMid = add3(lerp3(abdomen0, pelvis0, frac), mul3(unit3(torsoUp), torsoThick * 0.53));
          pushLine(
            `abd-grid-h-${frac}`,
            rowMid,
            segment(add3(rowMid, mul3(latV, -7.8)), add3(rowMid, mul3(latV, 7.8)), P),
            "faint",
            { dashed: true },
            1.7
          );
        }
        for (const side of [-3.6, 3.6]) {
          const colA = add3(abdomen0, add3(mul3(latV, side), mul3(unit3(torsoUp), torsoThick * 0.53)));
          const colB = add3(pelvis0, add3(mul3(latV, side), mul3(unit3(torsoUp), torsoThick * 0.53)));
          pushLine(`abd-grid-v-${side}`, abdomenSurface, segment(colA, colB, P), "faint", { dashed: true }, 1.7);
        }
      }

      // 4 Cardiac Valve Auscultation Discs on Thorax when in Precordial / ECG
      if (rigKind === "thorax_precordial" || rigKind === "ecg_12lead") {
        const valveOffsets: Array<[string, number, number]> = [
          ["aorta", 0.32, 3.2],
          ["pulmo", 0.32, -3.2],
          ["tricus", 0.72, -2.8],
          ["mitral", 0.84, -6.4],
        ];
        for (const [vName, tFrac, latOff] of valveOffsets) {
          const vp = add3(
            lerp3(thorax0, thorax1, tFrac),
            add3(mul3(latV, latOff), mul3(unit3(torsoUp), torsoThick * 0.54))
          );
          const puck = sphere3D(vp, 1.25, P, 14);
          pushSolid(`valve-puck-${vName}`, vp, puck, "hi", {}, 1.8);
        }
      }
    }
  }

  // Sterile Fenestrated Drape (`duk bolong steril`) on Patient when `drapePlaced`
  if (drapePlaced && rigKind !== "suture_bss" && rigKind !== "arterial_agd") {
    const drapePlan: Plan = { x: 8, y: BED_Y - 13, w: 24, d: 26, r: 2 };
    const drapeZ = pelvisSurface[2] + 0.4;
    pushSolid(
      "pt-sterile-drape",
      [20, BED_Y, drapeZ + 1],
      slabOf(drapePlan, drapeZ, 1.3, P, 3, 0.4),
      "hi",
      {
        lit: true,
        className: "osce-sterile-drape",
        target: "sterile_drape_zone",
      },
      2.2
    );
    const fenestration: Plan = { x: 15.5, y: BED_Y - 4.5, w: 9, d: 9, r: 1.5 };
    pushLine(
      "pt-drape-window",
      [20, BED_Y, drapeZ + 1.4],
      planOutline(fenestration, drapeZ + 1.35, P, 3),
      "mid",
      {},
      2.5
    );
  }

  // Visual Flags Mounted Directly on the Patient (`ngt_inserted`, `ett_inserted`, `catheter_inserted`, `ecg_attached`)
  if (visualFlags.includes("ngt_inserted")) {
    const ngtPts: Point3[] = [
      add3(noseTip, [2, 10, -3]),
      noseTip,
      lerp3(headCenter, neck0, 0.5),
      add3(thorax1, mul3(unit3(torsoUp), torsoThick * 0.56)),
    ];
    tubeChunks3D(ngtPts, 0.72, P, 3).forEach((ch, idx) => {
      pushSolid(`pt-ngt-${idx}`, ch.center, ch.paths, "hi", { lit: idx === 1 }, 2.6);
    });
  }

  if (visualFlags.includes("ngt_fixed")) {
    const tape = orientedLimb3D(
      add3(noseTip, [0, -1.8, 0.4]),
      add3(noseTip, [0, 1.8, 0.4]),
      1.6,
      0.8,
      0.3,
      [0, 0, 1],
      1,
      P
    );
    pushSolid("pt-ngt-tape", tape.center, tape.paths, "hi", { lit: true }, 2.9);
  }

  if (visualFlags.includes("ett_inserted")) {
    const mouthPt = add3(headCenter, [-0.5, 0, 6.2]);
    const ettPts: Point3[] = [
      add3(mouthPt, [-4, 2, 11]),
      add3(mouthPt, [-1.5, 0.5, 5]),
      mouthPt,
      neck0,
    ];
    tubeChunks3D(ettPts, 1.15, P, 3).forEach((ch, idx) => {
      pushSolid(`pt-ett-${idx}`, ch.center, ch.paths, "hi", { lit: idx === 0 }, 2.7);
    });
  }

  if (visualFlags.includes("ecg_attached")) {
    const axisT = unit3(sub3(pelvis0, thorax0));
    const latV = unit3(cross3(torsoUp, axisT));
    for (let v = 0; v < 6; v++) {
      const vp = add3(
        lerp3(thorax0, thorax1, 0.62 + v * 0.05),
        add3(mul3(latV, 2.5 - v * 2.1), mul3(unit3(torsoUp), torsoThick * 0.55))
      );
      pushSolid(`ecg-v-${v}`, vp, sphere3D(vp, 1.1, P, 12), "hi", { lit: v === 0 }, 2.4);
    }
  }

  // --- E. Compute Exact Dynamic 3D Coordinates for All Patient `sceneTarget`s ---
  const axisTorso = unit3(sub3(pelvis0, thorax0));
  const latRight = unit3(cross3(torsoUp, axisTorso)); // +y in supine = Patient's Right Side!
  const upSurf = (base: Point3, latOff = 0, upOff = torsoThick * 0.56): Point3 =>
    add3(base, add3(mul3(latRight, latOff), mul3(unit3(torsoUp), upOff)));

  const mouthTarget = add3(
    headCenter,
    position === "sniffing_airway" ? [-2.2, 0, 6.8] : mul3(unit3(torsoUp), 6.8)
  );

  const perianalPos: Point3 =
    position === "miring_kiri_lld"
      ? [19, BED_Y + 9.5, 36.8]
      : position === "dorsal_recumbent"
        ? [22.5, BED_Y, 35.5]
        : add3(pelvis1, [2, 0, 3]);

  const backCvaPos: Point3 =
    position === "duduk_pemeriksaan"
      ? [11.5, BED_Y + 4.5, 48.5]
      : upSurf(lerp3(thorax1, abdomen1, 0.4), 7.5, 2.0);

  const patientTargets: Record<string, Point3> = {
    patient_gown: upSurf(lerp3(thorax1, abdomen0, 0.5), 4, torsoThick * 0.62),
    sterile_drape_zone:
      rigKind === "suture_bss"
        ? [126, 35, 34]
        : rigKind === "arterial_agd"
          ? [122, 34, 34]
          : [21, BED_Y, 37.5],

    // Head / Airway / NGT
    head_mouth_airway: mouthTarget,
    nose_ear_xiphoid: lerp3(noseTip, upSurf(thorax1, 0), 0.38),
    vocal_cords: add3(mouthTarget, [2.2, 0, -1.2]),
    neck_trachea: add3(lerp3(neck0, neck1, 0.5), mul3(unit3(torsoUp), 4.2)),

    // Thorax / ECG / Heart
    chest_inspect: upSurf(lerp3(thorax0, thorax1, 0.5), 0),
    ictus_cordis_ics5: upSurf(lerp3(thorax0, thorax1, 0.84), -6.4),
    valve_aorta_ics2r: upSurf(lerp3(thorax0, thorax1, 0.32), 3.4),
    valve_pulmonal_ics2l: upSurf(lerp3(thorax0, thorax1, 0.32), -3.4),
    valve_tricuspid_ics4l: upSurf(lerp3(thorax0, thorax1, 0.72), -2.8),
    valve_mitral_apex: upSurf(lerp3(thorax0, thorax1, 0.84), -6.4),
    heart_percussion: upSurf(lerp3(thorax0, thorax1, 0.62), -1.5),
    limbs_ecg: add3(armR[2], [0, 0, 3.2]),
    chest_v1_v6: upSurf(lerp3(thorax0, thorax1, 0.68), -4.2),
    lungs_5point: upSurf(lerp3(thorax0, thorax1, 0.48), 5.6),

    // Abdomen / Uro / Rectal
    epigastrium: upSurf(lerp3(thorax1, abdomen0, 0.55), 0),
    abdomen_umbilicus: upSurf(lerp3(abdomen0, abdomen1, 0.62), 0),
    abdomen_4quad: upSurf(lerp3(abdomen0, abdomen1, 0.55), -4.2),
    liver_ruq: upSurf(lerp3(abdomen0, abdomen1, 0.34), 5.6),
    spleen_schuffner: upSurf(lerp3(abdomen0, abdomen1, 0.38), -6.2),
    mcburney_rlq: upSurf(lerp3(abdomen1, pelvis0, 0.35), 5.8),
    suprapubic_bladder: upSurf(lerp3(pelvis0, pelvis1, 0.45), 0),
    flank_ballottement: upSurf(lerp3(abdomen0, abdomen1, 0.52), 8.2, torsoThick * 0.35),
    back_cva: backCvaPos,
    legs_pretibial: add3(lerp3(legR[1], legR[2], 0.55), [0, 0, 3.6]),
    perianal_rectum: perianalPos,

    // Catheter / Thigh Targets on Patient
    urethral_meatus: [21.5, BED_Y, 36.8],
    catheter_balloon_port: [27.5, BED_Y + 6, 35.0],
    thigh_fixation: add3(lerp3(legR[0], legR[1], 0.38), [0, 0, 4.2]),
  };

  items.sort((a, b) => a.depth - b.depth);

  return {
    items,
    targets: { ...STATIC_ROOM_TARGETS, ...patientTargets },
    poseLabel: POSITION_LABELS[position],
  };
}
