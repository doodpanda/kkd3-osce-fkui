"use client";

import * as React from "react";
import * as THREE from "three";
import type {
  ClinicalCaseScenario,
  OsceRoomState,
  SimMode,
  StationAction,
  StationDefinition,
  ToolId,
} from "@/types/osce";
import {
  CAMERA_PRESETS,
  NEUTRAL_ANATOMY_ZONE_LABELS,
  computePatientPoseTarget,
  createOsceThreeScene,
  resolveQuickToolId,
  stepOsceThreeAnimation,
  syncVisualStateToThreeRig,
  type CameraPresetId,
  type OsceThreeSceneHandle,
  type QuickToolSlot,
} from "./three-rig-helpers";

export interface ThreeOsceRiggedStageProps {
  station: StationDefinition;
  activeCase: ClinicalCaseScenario;
  roomState: OsceRoomState;
  mode: SimMode;
  theme: "dark" | "light";
  guidedHighlightTarget?: string | null;
  onSelectTarget?: (sceneTarget: string) => void;
  onPerformActionFrom3d?: (action: StationAction) => void;
}

type ViewportControlMode = "hand" | "camera";

const QUICK_TOOL_OPTIONS: Array<{ slot: QuickToolSlot; label: string }> = [
  { slot: "auto_hand", label: "Tangan / Palpasi" },
  { slot: "stethoscope", label: "Stetoskop" },
  { slot: "prep_agent", label: "Jeli / Antiseptik" },
  { slot: "procedure_tool", label: "Instrumen Tindakan" },
];

const ORDERED_ANATOMY_TARGETS: string[] = Object.keys(
  NEUTRAL_ANATOMY_ZONE_LABELS
);

function chooseBestActionForTarget(
  station: StationDefinition,
  roomState: OsceRoomState,
  targetId: string,
  effectiveTool: ToolId,
  userPickedSlot: QuickToolSlot | null,
  handle: OsceThreeSceneHandle | null,
  cycleCount: number
): StationAction | null {
  let candidates = station.availableActions.filter(
    (act) => act.sceneTarget === targetId
  );

  // Proximity fallback on posed 3D skeleton if station binds a neighboring landmark ID
  if (candidates.length === 0 && handle) {
    const primaryAnchor = handle.targetAnchors[targetId];
    if (primaryAnchor) {
      const pPos = new THREE.Vector3();
      const cPos = new THREE.Vector3();
      primaryAnchor.getWorldPosition(pPos);

      let bestDist = 0.25;
      let nearestActionTarget: string | null = null;
      for (const act of station.availableActions) {
        const anc = handle.targetAnchors[act.sceneTarget];
        if (!anc) continue;
        anc.getWorldPosition(cPos);
        const d = pPos.distanceTo(cPos);
        if (d < bestDist) {
          bestDist = d;
          nearestActionTarget = act.sceneTarget;
        }
      }
      if (nearestActionTarget) {
        candidates = station.availableActions.filter(
          (act) => act.sceneTarget === nearestActionTarget
        );
      }
    }
  }

  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0]!;

  // Tool-aware filtering when user explicitly selected an instrument slot
  let filtered = candidates;
  if (userPickedSlot !== null) {
    if (userPickedSlot === "auto_hand") {
      const bareMatches = candidates.filter(
        (a) => !a.toolUsed || a.toolUsed === "none"
      );
      if (bareMatches.length > 0) filtered = bareMatches;
    } else if (userPickedSlot === "stethoscope") {
      const stethMatches = candidates.filter(
        (a) => a.toolUsed === "stethoscope"
      );
      if (stethMatches.length > 0) filtered = stethMatches;
    } else if (userPickedSlot === "prep_agent") {
      const prepMatches = candidates.filter(
        (a) =>
          a.toolUsed === "lubricant_gel" ||
          a.toolUsed === "povidone_swab" ||
          a.toolUsed === "alcohol_swab"
      );
      if (prepMatches.length > 0) filtered = prepMatches;
    } else if (userPickedSlot === "procedure_tool") {
      const exactMatches = candidates.filter(
        (a) => a.toolUsed === effectiveTool
      );
      if (exactMatches.length > 0) {
        filtered = exactMatches;
      } else {
        const anyToolMatches = candidates.filter(
          (a) => a.toolUsed && a.toolUsed !== "none"
        );
        if (anyToolMatches.length > 0) filtered = anyToolMatches;
      }
    }
  }

  // Prefer non-trap actions when resolving neutral physical hand placement
  const standardPool = filtered.filter((a) => !a.isTrapAction);
  const pool = standardPool.length > 0 ? standardPool : filtered;

  if (pool.length === 1) return pool[0]!;

  // Context-aware physical progression for multi-step zones (zero spoilers, purely state-driven)
  if (targetId === "chair_dialog") {
    if (!roomState.identityVerified) {
      const greet = pool.find((a) => /salam|identitas|sapa/i.test(a.id));
      if (greet) return greet;
    }
    if (!roomState.consentGiven) {
      const consent = pool.find((a) => /consent|izin|jelas/i.test(a.id));
      if (consent) return consent;
    }
  }

  if (targetId === "sink_faucet") {
    if (!roomState.handWashed) {
      const initialWash = pool.find(
        (a) => a.setsHandwash && !/akhir|penutup|selesai/i.test(a.id)
      );
      if (initialWash) return initialWash;
    } else if (!roomState.handsWarmed) {
      const warm = pool.find((a) => a.setsHandsWarmed);
      if (warm) return warm;
    }
  }

  // Prefer actions whose visualFlag has not yet been applied
  const unflagged = pool.find(
    (a) => a.addsVisualFlag && !roomState.visualFlags.includes(a.addsVisualFlag)
  );
  if (unflagged && cycleCount === 0) {
    return unflagged;
  }

  return pool[cycleCount % pool.length]!;
}

export function ThreeOsceRiggedStage({
  station,
  activeCase,
  roomState,
  mode,
  theme,
  guidedHighlightTarget,
  onSelectTarget,
  onPerformActionFrom3d,
}: ThreeOsceRiggedStageProps): React.JSX.Element {
  // STRICT ZERO-SPOILER DISCIPLINE: never highlight guided targets in `osce_real`
  const guidedTarget =
    mode === "terpandu" ? (guidedHighlightTarget ?? null) : null;

  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const sceneHandleRef = React.useRef<OsceThreeSceneHandle | null>(null);

  const [webglUnavailable, setWebglUnavailable] = React.useState(false);
  const [controlMode, setControlMode] =
    React.useState<ViewportControlMode>("hand");
  const [activeCameraPreset, setActiveCameraPreset] =
    React.useState<CameraPresetId>("pov_dokter");
  const [pickedToolSlot, setPickedToolSlot] =
    React.useState<QuickToolSlot | null>(null);
  const [nearestTargetId, setNearestTargetId] = React.useState<string>(
    roomState.activeSceneTarget || "chair_dialog"
  );
  const [contactFeedbackPulse, setContactFeedbackPulse] =
    React.useState<boolean>(false);

  // Sync held tool back to `roomState.activeTool` whenever external AI/action changes `roomState`
  React.useEffect(() => {
    setPickedToolSlot(null);
  }, [roomState.activeTool, roomState.lastReadout, station.id]);

  const effectiveTool: ToolId = React.useMemo(() => {
    if (pickedToolSlot !== null) {
      return resolveQuickToolId(pickedToolSlot, station);
    }
    return roomState.activeTool;
  }, [pickedToolSlot, station, roomState.activeTool]);

  // Mutable animation & interaction state refs for 60fps loop without React re-renders
  const stationRef = React.useRef(station);
  stationRef.current = station;
  const roomStateRef = React.useRef(roomState);
  roomStateRef.current = roomState;
  const effectiveToolRef = React.useRef(effectiveTool);
  effectiveToolRef.current = effectiveTool;
  const guidedTargetRef = React.useRef(guidedTarget);
  guidedTargetRef.current = guidedTarget;
  const nearestTargetRef = React.useRef<string | null>(nearestTargetId);

  const userHandActiveRef = React.useRef(false);
  const userHandWorldRef = React.useRef(new THREE.Vector3(0.45, 0.95, 0.25));
  const handNormalWorldRef = React.useRef(new THREE.Vector3(0, 1, 0));
  const pressSpringPosRef = React.useRef(0);
  const pressSpringVelRef = React.useRef(0);
  const targetCycleMapRef = React.useRef<Record<string, number>>({});

  // Spherical camera orbit state & smooth goals
  const camOrbitCurrentRef = React.useRef({
    target: new THREE.Vector3(0.12, 0.84, -0.22),
    theta: 0.24,
    phi: 0.98,
    radius: 2.38,
  });
  const camOrbitGoalRef = React.useRef({
    target: new THREE.Vector3(0.12, 0.84, -0.22),
    theta: 0.24,
    phi: 0.98,
    radius: 2.38,
  });

  // Pointer orbit / touch pinch tracking
  const isOrbitDraggingRef = React.useRef(false);
  const isHandPointerDownRef = React.useRef(false);
  const lastPointerXYRef = React.useRef<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const activeTouchesRef = React.useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const lastPinchDistRef = React.useRef<number | null>(null);

  const raycasterRef = React.useRef(new THREE.Raycaster());
  const ndcVecRef = React.useRef(new THREE.Vector2());

  // Apply Camera Preset
  const applyCameraPreset = React.useCallback((presetId: CameraPresetId) => {
    const spec = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!spec) return;
    setActiveCameraPreset(presetId);
    camOrbitGoalRef.current.target.set(
      spec.target[0],
      spec.target[1],
      spec.target[2]
    );
    camOrbitGoalRef.current.theta = spec.theta;
    camOrbitGoalRef.current.phi = spec.phi;
    camOrbitGoalRef.current.radius = spec.radius;
  }, []);

  // Automatically glide 3D hand and gentle camera focus when Free-Text AI updates `roomState`
  React.useEffect(() => {
    userHandActiveRef.current = false;
    if (roomState.activeSceneTarget) {
      nearestTargetRef.current = roomState.activeSceneTarget;
      setNearestTargetId(roomState.activeSceneTarget);
    }
    // Tactile palpation pulse on action update
    pressSpringVelRef.current = -0.32;

    const handle = sceneHandleRef.current;
    if (handle && roomState.activeSceneTarget) {
      handle.scene.updateMatrixWorld(true);
      const anchor = handle.targetAnchors[roomState.activeSceneTarget];
      if (anchor) {
        const worldPt = new THREE.Vector3();
        anchor.getWorldPosition(worldPt);
        // Smoothly bias camera focus halfway toward active target without jarring user's angle
        camOrbitGoalRef.current.target.set(
          THREE.MathUtils.clamp(worldPt.x * 0.55, -1.35, 1.35),
          THREE.MathUtils.clamp(worldPt.y * 0.65 + 0.3, 0.68, 1.35),
          THREE.MathUtils.clamp(worldPt.z * 0.5 - 0.08, -1.05, 0.45)
        );
      }
    }
  }, [
    roomState.activeSceneTarget,
    roomState.lastReadout,
    roomState.patientPosition,
  ]);

  // Initialize WebGL Scene, ResizeObserver & 60fps Animation Loop
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = viewportRef.current;
    if (!canvas || !container) return;

    let handle: OsceThreeSceneHandle;
    try {
      handle = createOsceThreeScene(canvas, theme);
    } catch {
      setWebglUnavailable(true);
      return;
    }
    sceneHandleRef.current = handle;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      handle.camera.aspect = w / h;
      handle.camera.updateProjectionMatrix();
      handle.renderer.setSize(w, h, false);
    };
    updateSize();

    const resizeObs = new ResizeObserver(updateSize);
    resizeObs.observe(container);

    const onNativeWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      camOrbitGoalRef.current.radius = THREE.MathUtils.clamp(
        camOrbitGoalRef.current.radius + ev.deltaY * 0.0018,
        0.78,
        4.3
      );
    };
    canvas.addEventListener("wheel", onNativeWheel, { passive: false });

    let rafId = 0;
    let prevTimeMs = performance.now();
    const startTimeMs = prevTimeMs;

    const anchorPosTmp = new THREE.Vector3();
    const handGoalTmp = new THREE.Vector3();
    const normalMatrixTmp = new THREE.Matrix3();
    const worldNormalTmp = new THREE.Vector3();
    const upVec = new THREE.Vector3(0, 1, 0);
    const ringQuatTmp = new THREE.Quaternion();

    const animate = (nowMs: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - prevTimeMs) / 1000));
      prevTimeMs = nowMs;
      const elapsedSec = (nowMs - startTimeMs) / 1000;

      const curStation = stationRef.current;
      const curRoom = roomStateRef.current;
      const curTool = effectiveToolRef.current;

      syncVisualStateToThreeRig(handle, curStation, curRoom, curTool);

      const poseTarget = computePatientPoseTarget(
        curRoom.patientPosition,
        curStation.anatomyRigKind
      );

      // Update world matrices so bone-attached landmarks return exact live posed 3D positions
      handle.scene.updateMatrixWorld(true);

      // Resolve hand goal 3D world position
      if (userHandActiveRef.current) {
        handGoalTmp.copy(userHandWorldRef.current);
      } else {
        const activeKey = curRoom.activeSceneTarget || "chair_dialog";
        const activeAnchor = handle.targetAnchors[activeKey];
        if (activeAnchor) {
          activeAnchor.getWorldPosition(handGoalTmp);
          const locNorm = activeAnchor.userData.localNormal as
            | THREE.Vector3
            | undefined;
          if (locNorm) {
            normalMatrixTmp.getNormalMatrix(activeAnchor.matrixWorld);
            handNormalWorldRef.current
              .copy(locNorm)
              .applyMatrix3(normalMatrixTmp)
              .normalize();
          }
        } else {
          handGoalTmp.set(0.35, 0.95, 0.25);
        }
      }

      // Spring-damper for tactile press feedback
      const springForce =
        -180 * pressSpringPosRef.current - 20 * pressSpringVelRef.current;
      pressSpringVelRef.current += springForce * dt;
      pressSpringPosRef.current += pressSpringVelRef.current * dt;

      const activeNear = nearestTargetRef.current;
      const waterRunning =
        curRoom.activeSceneTarget === "sink_faucet" ||
        activeNear === "sink_faucet";

      stepOsceThreeAnimation(
        handle,
        poseTarget,
        curRoom.gloveState,
        curTool,
        handGoalTmp,
        activeNear,
        waterRunning,
        pressSpringPosRef.current,
        elapsedSec,
        dt
      );

      // Position 3D Hover Zone Ring Indicator under nearest landmark
      if (activeNear && handle.targetAnchors[activeNear]) {
        const nearAnchor = handle.targetAnchors[activeNear]!;
        nearAnchor.getWorldPosition(anchorPosTmp);
        const locNorm =
          (nearAnchor.userData.localNormal as THREE.Vector3 | undefined) ??
          upVec;
        normalMatrixTmp.getNormalMatrix(nearAnchor.matrixWorld);
        worldNormalTmp.copy(locNorm).applyMatrix3(normalMatrixTmp).normalize();

        handle.hoverRingGroup.visible = true;
        handle.hoverRingGroup.position
          .copy(anchorPosTmp)
          .addScaledVector(worldNormalTmp, 0.008);
        ringQuatTmp.setFromUnitVectors(upVec, worldNormalTmp);
        handle.hoverRingGroup.quaternion.copy(ringQuatTmp);
        const pulse = 1 + Math.sin(elapsedSec * 5.2) * 0.06;
        handle.hoverRingGroup.scale.setScalar(pulse);
      } else {
        handle.hoverRingGroup.visible = false;
      }

      // Guided Beacon Ring (STRICTLY `mode === "terpandu"` ONLY)
      const gTarget = guidedTargetRef.current;
      if (gTarget && handle.targetAnchors[gTarget]) {
        const gAnchor = handle.targetAnchors[gTarget]!;
        gAnchor.getWorldPosition(anchorPosTmp);
        const locNorm =
          (gAnchor.userData.localNormal as THREE.Vector3 | undefined) ?? upVec;
        normalMatrixTmp.getNormalMatrix(gAnchor.matrixWorld);
        worldNormalTmp.copy(locNorm).applyMatrix3(normalMatrixTmp).normalize();

        handle.guidedBeaconGroup.visible = true;
        handle.guidedBeaconGroup.position
          .copy(anchorPosTmp)
          .addScaledVector(worldNormalTmp, 0.012);
        ringQuatTmp.setFromUnitVectors(upVec, worldNormalTmp);
        handle.guidedBeaconGroup.quaternion.copy(ringQuatTmp);
        const gPulse = 1 + Math.sin(elapsedSec * 3.6) * 0.14;
        handle.guidedBeaconGroup.scale.setScalar(gPulse);
      } else {
        handle.guidedBeaconGroup.visible = false;
      }

      // Smoothly damp spherical camera orbit & target
      const curCam = camOrbitCurrentRef.current;
      const goalCam = camOrbitGoalRef.current;
      const camSpeed = 9.0;
      curCam.target.x = THREE.MathUtils.damp(
        curCam.target.x,
        goalCam.target.x,
        camSpeed,
        dt
      );
      curCam.target.y = THREE.MathUtils.damp(
        curCam.target.y,
        goalCam.target.y,
        camSpeed,
        dt
      );
      curCam.target.z = THREE.MathUtils.damp(
        curCam.target.z,
        goalCam.target.z,
        camSpeed,
        dt
      );
      curCam.theta = THREE.MathUtils.damp(
        curCam.theta,
        goalCam.theta,
        camSpeed,
        dt
      );
      curCam.phi = THREE.MathUtils.damp(curCam.phi, goalCam.phi, camSpeed, dt);
      curCam.radius = THREE.MathUtils.damp(
        curCam.radius,
        goalCam.radius,
        camSpeed,
        dt
      );

      const sinPhi = Math.sin(curCam.phi);
      handle.camera.position.set(
        curCam.target.x + curCam.radius * sinPhi * Math.sin(curCam.theta),
        curCam.target.y + curCam.radius * Math.cos(curCam.phi),
        curCam.target.z + curCam.radius * sinPhi * Math.cos(curCam.theta)
      );
      handle.camera.lookAt(curCam.target);

      handle.renderer.render(handle.scene, handle.camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener("wheel", onNativeWheel);
      resizeObs.disconnect();
      handle.dispose();
      sceneHandleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync Dark / Light theme dynamically without recreating WebGL context
  React.useEffect(() => {
    sceneHandleRef.current?.setTheme(theme);
  }, [theme]);

  // Raycast pointer onto anatomical body & equipment colliders + fallback 3D hover plane
  const updateHandFromClientPoint = React.useCallback(
    (clientX: number, clientY: number) => {
      const handle = sceneHandleRef.current;
      const canvas = canvasRef.current;
      if (!handle || !canvas) return;

      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      ndcVecRef.current.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );

      raycasterRef.current.setFromCamera(ndcVecRef.current, handle.camera);
      const hits = raycasterRef.current.intersectObjects(
        handle.colliders,
        false
      );

      const hitPoint = new THREE.Vector3();
      let directTarget: string | null = null;

      if (hits.length > 0) {
        // Prefer hit with explicit `sceneTarget` tag if close to first surface hit
        const firstHit = hits[0]!;
        hitPoint.copy(firstHit.point);
        for (const h of hits) {
          const tagged = h.object.userData?.sceneTarget as string | undefined;
          if (tagged && h.distance - firstHit.distance < 0.16) {
            directTarget = tagged;
            hitPoint.copy(h.point);
            break;
          }
        }
      } else {
        const planeHit = raycasterRef.current.ray.intersectPlane(
          handle.hoverFallbackPlane,
          hitPoint
        );
        if (!planeHit) return;
      }

      // Clamp within room bounds
      hitPoint.x = THREE.MathUtils.clamp(hitPoint.x, -2.35, 2.25);
      hitPoint.y = THREE.MathUtils.clamp(hitPoint.y, 0.35, 1.85);
      hitPoint.z = THREE.MathUtils.clamp(hitPoint.z, -1.68, 1.15);

      userHandActiveRef.current = true;
      userHandWorldRef.current.copy(hitPoint);

      // Find nearest anatomical/room landmark anchor in live 3D world space
      let bestId: string | null = directTarget;
      if (!bestId) {
        let bestDist = 0.48;
        const tmpPos = new THREE.Vector3();
        for (const [tId, anchor] of Object.entries(handle.targetAnchors)) {
          anchor.getWorldPosition(tmpPos);
          const dist = tmpPos.distanceTo(hitPoint);
          if (dist < bestDist) {
            bestDist = dist;
            bestId = tId;
          }
        }
      }

      if (bestId && bestId !== nearestTargetRef.current) {
        nearestTargetRef.current = bestId;
        setNearestTargetId(bestId);
      }
    },
    []
  );

  // Execute Physical Action at Current 3D Hand Position
  const executeActionAtHandPosition = React.useCallback(() => {
    const targetId = nearestTargetRef.current || roomState.activeSceneTarget;
    if (!targetId) return;

    // Tactile 3D downward press impulse
    pressSpringVelRef.current = -0.45;
    setContactFeedbackPulse(true);
    window.setTimeout(() => setContactFeedbackPulse(false), 320);

    const prevCount = targetCycleMapRef.current[targetId] ?? 0;
    const matchedAction = chooseBestActionForTarget(
      station,
      roomState,
      targetId,
      effectiveTool,
      pickedToolSlot,
      sceneHandleRef.current,
      prevCount
    );
    targetCycleMapRef.current[targetId] = prevCount + 1;

    if (matchedAction && onPerformActionFrom3d) {
      onPerformActionFrom3d(matchedAction);
    } else if (onSelectTarget) {
      onSelectTarget(matchedAction ? matchedAction.sceneTarget : targetId);
    }
  }, [
    station,
    roomState,
    effectiveTool,
    pickedToolSlot,
    onPerformActionFrom3d,
    onSelectTarget,
  ]);

  // Pointer & Wheel Handlers (Hand Raycast + Camera Orbit + Pinch Zoom)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);

    if (e.pointerType === "touch") {
      activeTouchesRef.current.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
      });
      if (activeTouchesRef.current.size === 2) {
        const pts = Array.from(activeTouchesRef.current.values());
        lastPinchDistRef.current = Math.hypot(
          pts[0]!.x - pts[1]!.x,
          pts[0]!.y - pts[1]!.y
        );
        isOrbitDraggingRef.current = true;
        isHandPointerDownRef.current = false;
        return;
      }
    }

    const wantsOrbit =
      controlMode === "camera" ||
      e.button === 2 ||
      e.button === 1 ||
      e.shiftKey ||
      e.altKey;

    if (wantsOrbit) {
      isOrbitDraggingRef.current = true;
      lastPointerXYRef.current = { x: e.clientX, y: e.clientY };
    } else {
      isHandPointerDownRef.current = true;
      updateHandFromClientPoint(e.clientX, e.clientY);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "touch" && activeTouchesRef.current.has(e.pointerId)) {
      activeTouchesRef.current.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
      });
      if (activeTouchesRef.current.size === 2) {
        const pts = Array.from(activeTouchesRef.current.values());
        const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
        if (lastPinchDistRef.current !== null) {
          const delta = lastPinchDistRef.current - dist;
          camOrbitGoalRef.current.radius = THREE.MathUtils.clamp(
            camOrbitGoalRef.current.radius + delta * 0.008,
            0.78,
            4.3
          );
        }
        lastPinchDistRef.current = dist;
        return;
      }
    }

    if (isOrbitDraggingRef.current) {
      const dx = e.clientX - lastPointerXYRef.current.x;
      const dy = e.clientY - lastPointerXYRef.current.y;
      lastPointerXYRef.current = { x: e.clientX, y: e.clientY };

      camOrbitGoalRef.current.theta -= dx * 0.0075;
      camOrbitGoalRef.current.phi = THREE.MathUtils.clamp(
        camOrbitGoalRef.current.phi - dy * 0.0065,
        0.28,
        1.42
      );
      return;
    }

    if (
      controlMode === "hand" &&
      (e.pointerType === "mouse" || isHandPointerDownRef.current)
    ) {
      updateHandFromClientPoint(e.clientX, e.clientY);
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    activeTouchesRef.current.delete(e.pointerId);
    if (activeTouchesRef.current.size < 2) {
      lastPinchDistRef.current = null;
    }
    isOrbitDraggingRef.current = false;
    isHandPointerDownRef.current = false;
  };

  const handleViewportKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      // Only trigger if focus is on the 3D stage wrapper itself, not an inner HUD button
      if (e.target === e.currentTarget) {
        e.preventDefault();
        executeActionAtHandPosition();
      }
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const idx = ORDERED_ANATOMY_TARGETS.indexOf(nearestTargetId);
      const step = e.key === "ArrowRight" ? 1 : -1;
      const nextIdx =
        (idx + step + ORDERED_ANATOMY_TARGETS.length) %
        ORDERED_ANATOMY_TARGETS.length;
      const nextTarget = ORDERED_ANATOMY_TARGETS[nextIdx]!;
      nearestTargetRef.current = nextTarget;
      setNearestTargetId(nextTarget);

      const handle = sceneHandleRef.current;
      const anchor = handle?.targetAnchors[nextTarget];
      if (anchor) {
        userHandActiveRef.current = true;
        anchor.getWorldPosition(userHandWorldRef.current);
      }
    } else if (e.key === "+" || e.key === "=") {
      camOrbitGoalRef.current.radius = Math.max(
        0.78,
        camOrbitGoalRef.current.radius - 0.18
      );
    } else if (e.key === "-") {
      camOrbitGoalRef.current.radius = Math.min(
        4.3,
        camOrbitGoalRef.current.radius + 0.18
      );
    }
  };

  const neutralZoneLabel =
    NEUTRAL_ANATOMY_ZONE_LABELS[nearestTargetId] ?? "Ruang Pemeriksaan OSCE";

  if (webglUnavailable) {
    return (
      <div
        className="osce-webgl-fallback"
        role="region"
        aria-label={`Ruang OSCE 3D ${station.shortTitle}`}
      >
        <div className="osce-webgl-fallback__header">
          <strong>Ruang Pemeriksaan OSCE 3D ({station.shortTitle})</strong>
          <span>
            Pasien: {activeCase.patientName} ({activeCase.age} th,{" "}
            {activeCase.sex})
          </span>
        </div>
        <p className="osce-webgl-fallback__coord">
          Posisi Tangan: {neutralZoneLabel}
        </p>
        <div className="osce-webgl-fallback__zones">
          {ORDERED_ANATOMY_TARGETS.slice(0, 12).map((tId) => (
            <button
              key={tId}
              type="button"
              className="osce-hud-btn"
              data-active={nearestTargetId === tId ? "true" : undefined}
              onClick={() => {
                nearestTargetRef.current = tId;
                setNearestTargetId(tId);
              }}
            >
              {NEUTRAL_ANATOMY_ZONE_LABELS[tId]}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="osce-hud-action-btn"
          onClick={executeActionAtHandPosition}
        >
          Lakukan Tindakan di Posisi Tangan
        </button>
      </div>
    );
  }

  return (
    <div
      ref={viewportRef}
      className="osce-webgl-viewport"
      data-control-mode={controlMode}
      tabIndex={0}
      role="application"
      aria-label={`Panggung 3D WebGL Ruang OSCE ${station.shortTitle}. Gunakan kursor atau sentuhan untuk menggerakkan tangan pemeriksa 3D, atau tekan panah kiri/kanan dan Enter.`}
      onKeyDown={handleViewportKeyDown}
    >
      {/* Top Overlay HUD: Control Mode + 5 Quick Camera Angles + Tool Picker */}
      <div className="osce-webgl-hud-top">
        <div className="osce-hud-row">
          <div
            className="osce-hud-segmented"
            role="group"
            aria-label="Mode interaksi kanvas 3D"
          >
            <button
              type="button"
              className="osce-hud-btn"
              data-active={controlMode === "hand" ? "true" : undefined}
              onClick={() => setControlMode("hand")}
            >
              Gerakkan Tangan 3D
            </button>
            <button
              type="button"
              className="osce-hud-btn"
              data-active={controlMode === "camera" ? "true" : undefined}
              onClick={() => setControlMode("camera")}
            >
              Putar Kamera 3D
            </button>
          </div>

          <div
            className="osce-hud-presets"
            role="group"
            aria-label="Sudut kamera cepat 3D"
          >
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="osce-hud-chip"
                data-active={
                  activeCameraPreset === preset.id ? "true" : undefined
                }
                onClick={() => applyCameraPreset(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="osce-hud-row osce-hud-row--tools">
          <span className="osce-hud-label">Alat di Tangan:</span>
          <div
            className="osce-hud-tools"
            role="group"
            aria-label="Pilih alat dari troli Mayo"
          >
            {QUICK_TOOL_OPTIONS.map((opt) => {
              const resolved = resolveQuickToolId(opt.slot, station);
              const isSelected =
                pickedToolSlot !== null
                  ? pickedToolSlot === opt.slot
                  : opt.slot === "auto_hand"
                    ? roomState.activeTool === "none"
                    : roomState.activeTool === resolved;
              return (
                <button
                  key={opt.slot}
                  type="button"
                  className="osce-hud-chip"
                  data-active={isSelected ? "true" : undefined}
                  onClick={() => setPickedToolSlot(opt.slot)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Real-time 60fps Three.js WebGL Canvas */}
      <canvas
        ref={canvasRef}
        className="osce-webgl-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onDoubleClick={executeActionAtHandPosition}
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* Bottom Overlay HUD: Neutral Physical Hand Coordinate + Direct Action Trigger */}
      <div className="osce-webgl-hud-bottom">
        <div
          className="osce-hud-coord-pill"
          data-pulse={contactFeedbackPulse ? "true" : undefined}
          aria-live="polite"
        >
          <span className="osce-hud-coord-dot" aria-hidden="true" />
          <span className="osce-hud-coord-text">
            Posisi Tangan: <strong>{neutralZoneLabel}</strong>
          </span>
        </div>

        <div className="osce-hud-trigger-cluster">
          <button
            type="button"
            className="osce-hud-action-btn"
            onClick={executeActionAtHandPosition}
          >
            Lakukan Tindakan di Posisi Tangan
          </button>
        </div>
      </div>
    </div>
  );
}
