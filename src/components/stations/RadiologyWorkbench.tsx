"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ClinicalCaseScenario, SimMode } from "@/types/osce";
import "./radiology.css";

export interface RadiologyWorkbenchProps {
  activeCase: ClinicalCaseScenario;
  mode: SimMode;
  filmMounted: boolean;
  filmInvertedMount?: boolean;
  isSubmitted: boolean;
  essayText: string;
  onEssayChange: (next: string) => void;
}

type FilmViewMode = "primary" | "companion" | "compare";
type SubdrawerKind = "window" | "ctr" | null;
type CaliperHandleKey = "midline" | "rightHeart" | "leftHeart" | "thoraxLeft" | "thoraxRight";

interface CtrHandlesState {
  midlineX: number;
  rightHeartX: number;
  leftHeartX: number;
  heartYRight: number;
  heartYLeft: number;
  innerThoraxLeftX: number;
  innerThoraxRightX: number;
  thoraxY: number;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionResultEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0?: { transcript?: string };
  }>;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const DEFAULT_STUDENT_CTR: CtrHandlesState = {
  midlineX: 50,
  rightHeartX: 37,
  leftHeartX: 68,
  heartYRight: 60,
  heartYLeft: 65,
  innerThoraxLeftX: 13,
  innerThoraxRightX: 87,
  thoraxY: 75,
};

function sanitizeText(val: string | undefined | null): string {
  if (!val) return "";
  return val.replace(/\u2014/g, " - ");
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function extractMarkerShort(markerText: string): string {
  const clean = sanitizeText(markerText).trim();
  if (!clean) return "R / L";
  if (/L\s*AP\s*SUPINE/i.test(clean)) return "L AP SUPINE";
  if (/\bDx\b/i.test(clean) && /\bSin\b/i.test(clean)) return "Dx / Sin";
  if (/\bSin\b/i.test(clean)) return "Sin";
  if (/tidak tampak|tanpa marker/i.test(clean)) return "Anatomis";
  const quoted = clean.match(/['"]([RLD]|Dx|Sin|AP|PA)['"]/i);
  if (quoted?.[1]) return quoted[1].toUpperCase();
  if (/\bmarker\s+L\b/i.test(clean) || /^L\b/.test(clean)) return "L";
  if (/\bmarker\s+D\b/i.test(clean) || /^D\b/.test(clean)) return "D";
  if (/\bmarker\s+R\b/i.test(clean) || /^R\b/.test(clean)) return "R";
  return clean.length <= 14 ? clean : "R / L";
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

const TOP_RULER_TICKS = [0, 5, 10, 15, 20, 25, 30, 35];
const LEFT_RULER_TICKS = [5, 10, 15, 20, 25, 30, 35];

export function RadiologyWorkbench({
  activeCase,
  mode,
  filmMounted,
  filmInvertedMount = false,
  isSubmitted,
  essayText,
  onEssayChange,
}: RadiologyWorkbenchProps): React.JSX.Element {
  const uid = useId();
  const rad = activeCase.radiology;

  // PACS state
  const [filmMode, setFilmMode] = useState<FilmViewMode>("primary");
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [inverted, setInverted] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [manualFlip, setManualFlip] = useState<boolean>(false);
  const [openDrawer, setOpenDrawer] = useState<SubdrawerKind>(null);
  const [ctrActive, setCtrActive] = useState<boolean>(false);
  const [studentCtr, setStudentCtr] = useState<CtrHandlesState>(DEFAULT_STUDENT_CTR);
  const [roisVisible, setRoisVisible] = useState<boolean>(false);
  const [activeRoiId, setActiveRoiId] = useState<string | null>(null);
  const [imgStatus, setImgStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retryCount, setRetryCount] = useState<number>(0);

  // Guided key drawer state (terpandu only)
  const [isKeyOpen, setIsKeyOpen] = useState<boolean>(false);

  // Web Speech API state
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [speechInterim, setSpeechInterim] = useState<string>("");
  const [speechError, setSpeechError] = useState<string>("");

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const speechRef = useRef<SpeechRecognitionInstance | null>(null);
  const essayRef = useRef<string>(essayText);
  const onEssayChangeRef = useRef<(next: string) => void>(onEssayChange);

  useEffect(() => {
    essayRef.current = essayText;
  }, [essayText]);

  useEffect(() => {
    onEssayChangeRef.current = onEssayChange;
  }, [onEssayChange]);

  // Pointer & pinch tracking refs
  const dragRef = useRef<
    | { type: "pan"; pointerId: number; startX: number; startY: number; origX: number; origY: number }
    | { type: "caliper"; pointerId: number; handleKey: CaliperHandleKey }
    | null
  >(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; startZoom: number } | null>(null);

  const stopSpeechDictation = useCallback(() => {
    if (speechRef.current) {
      try {
        speechRef.current.onresult = null;
        speechRef.current.onerror = null;
        speechRef.current.onend = null;
        speechRef.current.abort();
      } catch {
        // Ignore cleanup exception
      }
      speechRef.current = null;
    }
    setIsRecording(false);
    setSpeechInterim("");
  }, []);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      stopSpeechDictation();
    };
  }, [stopSpeechDictation]);

  // Reset PACS & drawers when case changes
  useEffect(() => {
    stopSpeechDictation();
    setFilmMode("primary");
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setInverted(false);
    setBrightness(100);
    setContrast(100);
    setManualFlip(false);
    setOpenDrawer(null);
    setCtrActive(false);
    setStudentCtr(DEFAULT_STUDENT_CTR);
    setRoisVisible(false);
    setActiveRoiId(null);
    setIsKeyOpen(false);
    setSpeechError("");
    setRetryCount(0);
    setImgStatus("loading");
  }, [activeCase.id, stopSpeechDictation]);

  // Unlock / lock ROIs when submission status changes
  useEffect(() => {
    if (isSubmitted) {
      stopSpeechDictation();
      const rois = rad?.rois ?? [];
      if (rois.length > 0) {
        setRoisVisible(true);
        setActiveRoiId((prev) => prev ?? rois[0].id);
      }
    } else {
      setRoisVisible(false);
      setActiveRoiId(null);
    }
  }, [isSubmitted, rad?.rois, stopSpeechDictation]);

  const canViewFilm = filmMounted || isSubmitted || mode === "osce_real";
  const effectiveFlipped = Boolean(filmInvertedMount) !== manualFlip;

  const activeFilmSrc = useMemo(() => {
    if (!rad) return "";
    const base =
      filmMode === "companion" && rad.companionImagePath
        ? rad.companionImagePath
        : rad.imagePath;
    if (!base) return "";
    return retryCount > 0 ? `${base}?retry=${retryCount}` : base;
  }, [rad, filmMode, retryCount]);

  // Reset loading state whenever active image source or film visibility changes
  useEffect(() => {
    if (!canViewFilm || filmMode === "compare") return;
    if (!activeFilmSrc) {
      setImgStatus("error");
      return;
    }
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setImgStatus("ready");
    } else {
      setImgStatus("loading");
    }
  }, [activeFilmSrc, canViewFilm, filmMode]);

  const filterCss = useMemo(() => {
    const parts: string[] = [];
    if (inverted) parts.push("invert(1)");
    if (brightness !== 100) parts.push(`brightness(${brightness}%)`);
    if (contrast !== 100) parts.push(`contrast(${contrast}%)`);
    return parts.length > 0 ? parts.join(" ") : "none";
  }, [inverted, brightness, contrast]);

  const clampPanOffset = useCallback(
    (nx: number, ny: number, z: number): { x: number; y: number } => {
      if (z <= 1.001 || !viewportRef.current || !stageRef.current) {
        return { x: 0, y: 0 };
      }
      const baseW = stageRef.current.offsetWidth || 320;
      const baseH = stageRef.current.offsetHeight || 360;
      const vpW = viewportRef.current.clientWidth || 320;
      const vpH = viewportRef.current.clientHeight || 360;
      const maxX = Math.max(24, (baseW * z - vpW) / 2 + 48);
      const maxY = Math.max(24, (baseH * z - vpH) / 2 + 48);
      return {
        x: clamp(nx, -maxX, maxX),
        y: clamp(ny, -maxY, maxY),
      };
    },
    []
  );

  const applyZoom = useCallback(
    (targetZoom: number, focalClientX?: number, focalClientY?: number) => {
      if (!canViewFilm || filmMode === "compare") return;
      const nextZ = clamp(targetZoom, 1, 4);
      setZoom((prevZ) => {
        if (Math.abs(nextZ - prevZ) < 0.001) return prevZ;
        if (nextZ <= 1.001) {
          setPan({ x: 0, y: 0 });
          return 1;
        }
        if (focalClientX != null && focalClientY != null && viewportRef.current) {
          const vpRect = viewportRef.current.getBoundingClientRect();
          const cx = vpRect.left + vpRect.width / 2;
          const cy = vpRect.top + vpRect.height / 2;
          const dx = focalClientX - cx;
          const dy = focalClientY - cy;
          const ratio = nextZ / prevZ;
          setPan((prevPan) =>
            clampPanOffset(
              dx - (dx - prevPan.x) * ratio,
              dy - (dy - prevPan.y) * ratio,
              nextZ
            )
          );
        } else {
          setPan((prevPan) => clampPanOffset(prevPan.x, prevPan.y, nextZ));
        }
        return nextZ;
      });
    },
    [canViewFilm, filmMode, clampPanOffset]
  );

  // Attach non-passive wheel zoom listener to viewport
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const handleWheel = (e: WheelEvent) => {
      if (!canViewFilm || filmMode === "compare") return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      applyZoom(zoom + delta, e.clientX, e.clientY);
    };
    vp.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      vp.removeEventListener("wheel", handleWheel);
    };
  }, [canViewFilm, filmMode, zoom, applyZoom]);

  const mapFilmX = useCallback(
    (xPct: number) => (effectiveFlipped ? 100 - xPct : xPct),
    [effectiveFlipped]
  );

  const unmapFilmX = useCallback(
    (stageXPct: number) => (effectiveFlipped ? 100 - stageXPct : stageXPct),
    [effectiveFlipped]
  );

  const moveCaliperHandle = useCallback((handleKey: CaliperHandleKey, filmXPct: number, filmYPct: number) => {
    const yClamped = clamp(filmYPct, 18, 92);
    setStudentCtr((prev) => {
      if (handleKey === "midline") {
        return { ...prev, midlineX: clamp(filmXPct, 20, 80) };
      }
      if (handleKey === "rightHeart") {
        return { ...prev, rightHeartX: clamp(filmXPct, 5, 92), heartYRight: yClamped };
      }
      if (handleKey === "leftHeart") {
        return { ...prev, leftHeartX: clamp(filmXPct, 8, 96), heartYLeft: yClamped };
      }
      if (handleKey === "thoraxLeft") {
        return { ...prev, innerThoraxLeftX: clamp(filmXPct, 2, 48), thoraxY: yClamped };
      }
      return { ...prev, innerThoraxRightX: clamp(filmXPct, 52, 98), thoraxY: yClamped };
    });
  }, []);

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canViewFilm || filmMode === "compare") return;
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;

    const handleEl = target.closest("[data-caliper-handle]") as HTMLElement | null;
    if (handleEl && ctrActive) {
      e.preventDefault();
      e.stopPropagation();
      const handleKey = handleEl.getAttribute("data-caliper-handle") as CaliperHandleKey;
      dragRef.current = { type: "caliper", pointerId: e.pointerId, handleKey };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture failure
      }
      return;
    }

    if (target.closest("[data-roi-id]") && zoom <= 1.001) return;

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchRef.current = {
        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
        startZoom: zoom,
      };
      dragRef.current = null;
      setIsPanning(false);
      return;
    }

    if (zoom > 1.001 && pointersRef.current.size === 1) {
      e.preventDefault();
      dragRef.current = {
        type: "pan",
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origX: pan.x,
        origY: pan.y,
      };
      setIsPanning(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture failure
      }
    }
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointersRef.current.size === 2 && pinchRef.current && pinchRef.current.dist > 12) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      applyZoom(pinchRef.current.startZoom * (dist / pinchRef.current.dist), midX, midY);
      return;
    }

    const activeDrag = dragRef.current;
    if (!activeDrag || activeDrag.pointerId !== e.pointerId) return;

    if (activeDrag.type === "caliper" && stageRef.current) {
      e.preventDefault();
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const stageXPct = ((e.clientX - rect.left) / rect.width) * 100;
      const stageYPct = ((e.clientY - rect.top) / rect.height) * 100;
      moveCaliperHandle(activeDrag.handleKey, unmapFilmX(stageXPct), stageYPct);
      return;
    }

    if (activeDrag.type === "pan") {
      e.preventDefault();
      const dx = e.clientX - activeDrag.startX;
      const dy = e.clientY - activeDrag.startY;
      setPan(clampPanOffset(activeDrag.origX + dx, activeDrag.origY + dy, zoom));
    }
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    if (dragRef.current && dragRef.current.pointerId === e.pointerId) {
      dragRef.current = null;
      setIsPanning(false);
    }
  };

  const handleLightboxKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const tag = target.tagName.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;

    if (e.key === "Escape") {
      if (activeRoiId) {
        e.preventDefault();
        setActiveRoiId(null);
        return;
      }
      if (openDrawer) {
        e.preventDefault();
        setOpenDrawer(null);
        return;
      }
    }

    const handleEl = target.closest?.("[data-caliper-handle]") as HTMLElement | null;
    if (handleEl && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const key = handleEl.getAttribute("data-caliper-handle") as CaliperHandleKey;
      const step = e.shiftKey ? 2.0 : 0.6;
      const dirX = effectiveFlipped ? -1 : 1;
      let curX = studentCtr.midlineX;
      let curY = studentCtr.thoraxY;
      if (key === "rightHeart") {
        curX = studentCtr.rightHeartX;
        curY = studentCtr.heartYRight;
      } else if (key === "leftHeart") {
        curX = studentCtr.leftHeartX;
        curY = studentCtr.heartYLeft;
      } else if (key === "thoraxLeft") {
        curX = studentCtr.innerThoraxLeftX;
        curY = studentCtr.thoraxY;
      } else if (key === "thoraxRight") {
        curX = studentCtr.innerThoraxRightX;
        curY = studentCtr.thoraxY;
      }

      if (e.key === "ArrowLeft") curX -= step * dirX;
      if (e.key === "ArrowRight") curX += step * dirX;
      if (e.key === "ArrowUp") curY -= step;
      if (e.key === "ArrowDown") curY += step;
      moveCaliperHandle(key, curX, curY);
      return;
    }

    if (!canViewFilm) return;

    if (e.key === "i" || e.key === "I") {
      e.preventDefault();
      setInverted((v) => !v);
      return;
    }
    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      applyZoom(zoom + 0.25);
      return;
    }
    if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      applyZoom(zoom - 0.25);
      return;
    }
    if (e.key === "0") {
      e.preventDefault();
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setInverted(false);
      setBrightness(100);
      setContrast(100);
      setManualFlip(false);
      return;
    }
    if (zoom > 1.001 && target === stageRef.current && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const step = 36;
      const dx = e.key === "ArrowLeft" ? step : e.key === "ArrowRight" ? -step : 0;
      const dy = e.key === "ArrowUp" ? step : e.key === "ArrowDown" ? -step : 0;
      setPan((prev) => clampPanOffset(prev.x + dx, prev.y + dy, zoom));
    }
  };

  const ctrMetrics = useMemo(() => {
    const a = Math.abs(studentCtr.midlineX - studentCtr.rightHeartX);
    const b = Math.abs(studentCtr.leftHeartX - studentCtr.midlineX);
    const ab = a + b;
    const c = Math.max(5, Math.abs(studentCtr.innerThoraxRightX - studentCtr.innerThoraxLeftX));
    const pct = (ab / c) * 100;
    return { a, b, ab, c, pct };
  }, [studentCtr]);

  const toggleVoiceDictation = () => {
    if (isSubmitted) return;
    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      setSpeechError("Peramban ini belum mendukung Web Speech API (gunakan Chrome/Edge atau ketik langsung di lembar essay).");
      return;
    }

    if (isRecording) {
      stopSpeechDictation();
      return;
    }

    stopSpeechDictation();
    setSpeechError("");

    try {
      const rec = new SpeechCtor();
      rec.lang = "id-ID";
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let finalChunk = "";
        let interimChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i]?.[0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalChunk += `${piece} `;
          } else {
            interimChunk += piece;
          }
        }
        if (finalChunk.trim()) {
          const current = essayRef.current;
          const sep = current && !/\s$/.test(current) ? " " : "";
          const cleaned = sanitizeText(finalChunk).trim();
          onEssayChangeRef.current(`${current}${sep}${cleaned}`);
        }
        setSpeechInterim(sanitizeText(interimChunk).trim());
      };

      rec.onerror = (event) => {
        const code = event?.error || "unknown";
        if (code === "not-allowed" || code === "service-not-allowed") {
          setSpeechError("Izin mikrofon ditolak oleh peramban. Izinkan akses mikrofon atau ketik langsung pada lembar essay.");
        } else if (code === "no-speech") {
          setSpeechError("Suara belum terdeteksi. Klik Dikte Suara kembali saat siap berbicara.");
        } else if (code !== "aborted") {
          setSpeechError(`Dikte suara berhenti (${code}). Anda tetap dapat mengetik langsung.`);
        }
        stopSpeechDictation();
      };

      rec.onend = () => {
        if (speechRef.current === rec) {
          speechRef.current = null;
          setIsRecording(false);
          setSpeechInterim("");
        }
      };

      speechRef.current = rec;
      rec.start();
      setIsRecording(true);
    } catch {
      setSpeechError("Gagal memulai pengenalan suara pada perangkat ini.");
      stopSpeechDictation();
    }
  };

  if (!rad) {
    return (
      <div className="rad-workbench">
        <section className="rad-lightbox" aria-label="Iluminator Radiografi Kosong">
          <div className="rad-viewport">
            <div className="rad-unmounted-prompt" role="status">
              <p className="rad-state-title">Data Radiografi Tidak Tersedia</p>
              <p className="rad-state-desc">
                Pilih kasus pada stasiun Radiologi untuk memuat foto sinar-X ke meja baca iluminator.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const rois = rad.rois ?? [];
  const activeRoiIndex = activeRoiId ? rois.findIndex((r) => r.id === activeRoiId) : -1;
  const activeRoi = activeRoiIndex >= 0 ? rois[activeRoiIndex] : null;

  const vbW = 1000;
  const vbH = Math.max(420, Math.round(1000 * (rad.height / Math.max(1, rad.width))));
  const minVbDim = Math.min(vbW, vbH);

  const markerShort = extractMarkerShort(rad.markerText);
  const showFlipAlertBadge =
    manualFlip || (Boolean(filmInvertedMount) && (mode === "terpandu" || isSubmitted));

  const wordCount = countWords(essayText);

  const insertMeasuredCtrToEssay = () => {
    if (isSubmitted) return;
    const snippet = `CTR ${ctrMetrics.pct.toFixed(0)}%`;
    const sep = essayText && !/\s$/.test(essayText) ? " " : "";
    onEssayChange(`${essayText}${sep}${snippet}`);
  };

  return (
    <div className="rad-workbench">
      <div className="rad-workbench__grid">
        {/* LEFT COLUMN: HOSPITAL PACS DIAGNOSTIC ILLUMINATOR */}
        <section
          className="rad-lightbox"
          aria-label="Meja Baca Iluminator PACS Radiologi"
          onKeyDown={handleLightboxKeyDown}
        >
          {/* Film Identity Header Strip */}
          <div className="rad-film-strip">
            <div className="rad-film-top-row">
              <div className="rad-film-id-grid">
                <div className="rad-id-cell">
                  <span className="rad-id-label">NO. RM</span>
                  <span className="rad-id-value rad-id-value--mono">
                    {sanitizeText(activeCase.mrn)}
                  </span>
                </div>
                <div className="rad-id-cell">
                  <span className="rad-id-label">PASIEN (USIA / JK)</span>
                  <span className="rad-id-value">{sanitizeText(activeCase.patientName)}</span>
                  <span className="rad-id-sub">
                    {activeCase.age} th ({activeCase.sex}) · TTL {sanitizeText(activeCase.dob)}
                  </span>
                </div>
                <div className="rad-id-cell">
                  <span className="rad-id-label">
                    {isSubmitted ? "MODALITAS & PROYEKSI" : "MODALITAS FILM"}
                  </span>
                  <span className="rad-id-value">
                    {isSubmitted
                      ? `${sanitizeText(rad.modality)} (${sanitizeText(rad.projection)})`
                      : sanitizeText(rad.modality)}
                  </span>
                </div>
              </div>

              <div
                className={`rad-marker-badge ${showFlipAlertBadge ? "is-flipped" : ""}`}
                title={
                  isSubmitted
                    ? sanitizeText(rad.markerText)
                    : "Periksa kesesuaian marker R/L pada sudut film radiografi"
                }
              >
                <span className="rad-marker-badge__tag">MARKER</span>
                <span className="rad-marker-badge__code">
                  {showFlipAlertBadge ? `${markerShort} [TERBALIK]` : markerShort}
                </span>
              </div>
            </div>

            <div className="rad-film-status-row">
              <div className="rad-film-caption">
                {isSubmitted ? (
                  <>
                    <strong>Diagnosis Kasus:</strong> {sanitizeText(activeCase.title)}
                  </>
                ) : (
                  <>
                    <strong>{sanitizeText(activeCase.blindTitle)}</strong> · Keluhan:{" "}
                    {sanitizeText(activeCase.chiefComplaint)}
                  </>
                )}
              </div>

              {isSubmitted ? (
                <span className="rad-status-pill rad-status-pill--unlocked">
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                    <circle cx="10" cy="10" r="7" />
                    <polyline points="6.5,10.2 9,12.7 13.8,7.5" />
                  </svg>
                  Pin ROI & Kunci Terbuka
                </span>
              ) : (
                <span className="rad-status-pill rad-status-pill--locked">
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                    <rect x="4.5" y="9" width="11" height="8" rx="1.8" />
                    <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
                  </svg>
                  Pin ROI Terkunci Saat Ujian
                </span>
              )}
            </div>
          </div>

          {/* 2-Film Companion Switcher Bar (e.g. cxr-10 PA Erect vs cxr-10b AP Supine) */}
          {rad.companionImagePath && (
            <div className="rad-companion-bar">
              <span className="rad-companion-label">
                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="2.5" y="4" width="10" height="12" rx="1.5" />
                  <path d="M14.5 6h2a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 16.5 17h-7A1.5 1.5 0 0 1 8 15.5" />
                </svg>
                Perbandingan 2 Film:
              </span>
              <div className="rad-companion-tabs" role="tablist" aria-label="Pilih posisi film radiografi">
                <button
                  type="button"
                  role="tab"
                  className="rad-companion-tab"
                  aria-selected={filmMode === "primary"}
                  disabled={!canViewFilm}
                  onClick={() => {
                    setFilmMode("primary");
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                >
                  {isSubmitted ? `Film Utama (${sanitizeText(rad.projection)})` : "Film A (Utama)"}
                </button>
                <button
                  type="button"
                  role="tab"
                  className="rad-companion-tab"
                  aria-selected={filmMode === "companion"}
                  disabled={!canViewFilm}
                  onClick={() => {
                    setFilmMode("companion");
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                >
                  {isSubmitted
                    ? sanitizeText(rad.companionLabel || "Film Pembanding AP Supine")
                    : "Film B (Pembanding)"}
                </button>
                <button
                  type="button"
                  role="tab"
                  className="rad-companion-tab"
                  aria-selected={filmMode === "compare"}
                  disabled={!canViewFilm}
                  onClick={() => {
                    setFilmMode("compare");
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                >
                  Sandingkan 2 Film
                </button>
              </div>
            </div>
          )}

          {/* PACS Manipulation Toolbar */}
          <div className="rad-toolbar" role="toolbar" aria-label="Alat manipulasi PACS">
            <div className="rad-tool-group">
              <button
                type="button"
                className="rad-tool-btn"
                aria-label="Perkecil zoom foto"
                title="Perkecil Zoom (-)"
                disabled={!canViewFilm || filmMode === "compare" || zoom <= 1.001}
                onClick={() => applyZoom(zoom - 0.25)}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="9" cy="9" r="6" />
                  <line x1="6" y1="9" x2="12" y2="9" />
                  <line x1="13.5" y1="13.5" x2="17.5" y2="17.5" />
                </svg>
              </button>
              <button
                type="button"
                className="rad-tool-btn rad-zoom-readout rad-tool-btn--keep-label"
                aria-label="Reset zoom ke 100 persen"
                title="Klik untuk reset zoom ke 100%"
                disabled={!canViewFilm || filmMode === "compare"}
                onClick={() => applyZoom(1)}
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                className="rad-tool-btn"
                aria-label="Perbesar zoom foto"
                title="Perbesar Zoom (+)"
                disabled={!canViewFilm || filmMode === "compare" || zoom >= 3.999}
                onClick={() => applyZoom(zoom + 0.25)}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="9" cy="9" r="6" />
                  <line x1="9" y1="6" x2="9" y2="12" />
                  <line x1="6" y1="9" x2="12" y2="9" />
                  <line x1="13.5" y1="13.5" x2="17.5" y2="17.5" />
                </svg>
              </button>
              <button
                type="button"
                className="rad-tool-btn"
                aria-pressed={inverted}
                disabled={!canViewFilm}
                title="Film Negatif / Invert (Pintasan: I)"
                onClick={() => setInverted((v) => !v)}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="15" height="15" rx="2.5" />
                  <path d="M10 2.5v15H5a2.5 2.5 0 0 1-2.5-2.5V5A2.5 2.5 0 0 1 5 2.5h5Z" fill="currentColor" stroke="none" />
                </svg>
                <span className="rad-btn-text">Negatif</span>
              </button>
              <button
                type="button"
                className="rad-tool-btn"
                aria-expanded={openDrawer === "window"}
                disabled={!canViewFilm}
                title="Windowing: Kecerahan & Kontras"
                onClick={() => setOpenDrawer((cur) => (cur === "window" ? null : "window"))}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="10" cy="10" r="7" />
                  <path d="M10 3a7 7 0 0 1 0 14V3Z" fill="currentColor" stroke="none" />
                </svg>
                <span className="rad-btn-text">Window</span>
              </button>
            </div>

            <div className="rad-tool-group">
              <button
                type="button"
                className="rad-tool-btn"
                aria-pressed={manualFlip}
                disabled={!canViewFilm}
                title="Balik Orientasi Horizontal R/L"
                onClick={() => setManualFlip((v) => !v)}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <line x1="10" y1="2.5" x2="10" y2="17.5" strokeDasharray="2.5 2" />
                  <polygon points="2.5,6 7.5,10 2.5,14" />
                  <polygon points="17.5,6 12.5,10 17.5,14" fill="currentColor" />
                </svg>
                <span className="rad-btn-text">Balik R/L</span>
              </button>

              <button
                type="button"
                className="rad-tool-btn rad-tool-btn--keep-label"
                aria-expanded={openDrawer === "ctr"}
                aria-pressed={ctrActive || openDrawer === "ctr"}
                disabled={!canViewFilm}
                title="Kaliper Pengukuran CTR (A + B) / C"
                onClick={() => {
                  if (openDrawer === "ctr") {
                    setOpenDrawer(null);
                  } else {
                    setOpenDrawer("ctr");
                    if (rad.organCategory === "toraks") {
                      if (filmMode !== "primary") {
                        setFilmMode("primary");
                        setZoom(1);
                        setPan({ x: 0, y: 0 });
                      }
                      setCtrActive(true);
                    }
                  }
                }}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <line x1="3" y1="5" x2="3" y2="15" />
                  <line x1="17" y1="5" x2="17" y2="15" />
                  <line x1="3" y1="10" x2="17" y2="10" />
                  <polyline points="6,7.5 3.3,10 6,12.5" />
                  <polyline points="14,7.5 16.7,10 14,12.5" />
                </svg>
                <span className="rad-btn-text">CTR</span>
              </button>

              <button
                type="button"
                className="rad-tool-btn rad-tool-btn--keep-label"
                aria-pressed={isSubmitted && roisVisible}
                aria-disabled={!isSubmitted || rois.length === 0}
                disabled={!isSubmitted || rois.length === 0}
                title={
                  isSubmitted
                    ? "Tampilkan atau sembunyikan pin patologi ROI"
                    : "Terkunci hingga station diselesaikan"
                }
                onClick={() => {
                  if (!isSubmitted || rois.length === 0) return;
                  if (filmMode !== "primary") {
                    setFilmMode("primary");
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }
                  setRoisVisible((v) => {
                    const next = !v;
                    if (!next) setActiveRoiId(null);
                    else if (!activeRoiId && rois[0]) setActiveRoiId(rois[0].id);
                    return next;
                  });
                }}
              >
                {isSubmitted ? (
                  <>
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <circle cx="10" cy="10" r="5.5" />
                      <circle cx="10" cy="10" r="1.6" fill="currentColor" stroke="none" />
                      <line x1="10" y1="1.8" x2="10" y2="4.5" />
                      <line x1="10" y1="15.5" x2="10" y2="18.2" />
                      <line x1="1.8" y1="10" x2="4.5" y2="10" />
                      <line x1="15.5" y1="10" x2="18.2" y2="10" />
                    </svg>
                    <span className="rad-btn-text">Pin ROI</span>
                    <span className="rad-count-chip">{rois.length}</span>
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <rect x="4.5" y="9" width="11" height="8" rx="1.8" />
                      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
                    </svg>
                    <span className="rad-btn-text">ROI Terkunci</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="rad-tool-btn"
                aria-label="Reset seluruh tampilan film"
                title="Reset Zoom, Window & Orientasi (0)"
                disabled={!canViewFilm}
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                  setInverted(false);
                  setBrightness(100);
                  setContrast(100);
                  setManualFlip(false);
                }}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4.2 7.5A6.5 6.5 0 1 1 5 14" />
                  <polyline points="3.5,3.5 4,7.8 8.3,7.3" />
                </svg>
              </button>
            </div>
          </div>

          {/* Post-Submit CTR Validity / Inverted Mount Diagnostic Alert */}
          {((isSubmitted && rad.organCategory === "toraks" && !rad.ctrValid) ||
            (filmInvertedMount && (mode === "terpandu" || isSubmitted))) && (
            <div className="rad-postsubmit-strip">
              {filmInvertedMount && (mode === "terpandu" || isSubmitted) && (
                <div className="rad-lb-alert rad-lb-alert--warn" role="alert" style={{ marginBottom: isSubmitted && rad.organCategory === "toraks" && !rad.ctrValid ? 8 : 0 }}>
                  <strong>Peringatan Pemasangan Film Terbalik (R/L Tertukar)</strong>
                  Film dipasang terbalik secara horizontal pada meja iluminator sehingga sisi kanan dan kiri pasien tampak tertukar. Pastikan marker R berada di sisi kiri pemeriksa.
                </div>
              )}
              {isSubmitted && rad.organCategory === "toraks" && !rad.ctrValid && (
                <div className="rad-lb-alert rad-lb-alert--error" role="alert">
                  <strong>Peringatan Validitas CTR: Nilai CTR Tidak Valid pada Foto Ini</strong>
                  {sanitizeText(
                    rad.ctrInvalidReason ||
                      "Proyeksi AP/Supine atau batas jantung tertutup opasitas menyebabkan perhitungan CTR tidak valid untuk menyimpulkan kardiomegali."
                  )}
                </div>
              )}
            </div>
          )}

          {/* Windowing Subdrawer */}
          {canViewFilm && openDrawer === "window" && (
            <div className="rad-subdrawer">
              <div className="rad-subdrawer-head">
                <h3 className="rad-subdrawer-title">Windowing Radiografi (Kecerahan & Kontras)</h3>
                <button type="button" className="rad-chip-btn" onClick={() => setOpenDrawer(null)}>
                  Tutup Panel
                </button>
              </div>
              <div className="rad-window-grid">
                <div className="rad-slider-field">
                  <div className="rad-slider-label-row">
                    <label htmlFor={`${uid}-brightness`}>Kecerahan (Brightness)</label>
                    <span className="rad-slider-val">{brightness}%</span>
                  </div>
                  <input
                    id={`${uid}-brightness`}
                    className="rad-range-input"
                    type="range"
                    min={50}
                    max={180}
                    step={5}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                  />
                </div>
                <div className="rad-slider-field">
                  <div className="rad-slider-label-row">
                    <label htmlFor={`${uid}-contrast`}>Kontras Densitas (Contrast)</label>
                    <span className="rad-slider-val">{contrast}%</span>
                  </div>
                  <input
                    id={`${uid}-contrast`}
                    className="rad-range-input"
                    type="range"
                    min={50}
                    max={220}
                    step={5}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="rad-preset-row">
                <button
                  type="button"
                  className={`rad-chip-btn ${brightness === 100 && contrast === 100 && !inverted ? "is-active" : ""}`}
                  onClick={() => {
                    setBrightness(100);
                    setContrast(100);
                    setInverted(false);
                  }}
                >
                  Standar (100/100)
                </button>
                <button
                  type="button"
                  className="rad-chip-btn"
                  onClick={() => {
                    setBrightness(108);
                    setContrast(145);
                    setInverted(false);
                  }}
                >
                  Parenkim & Milier
                </button>
                <button
                  type="button"
                  className="rad-chip-btn"
                  onClick={() => {
                    setBrightness(92);
                    setContrast(165);
                    setInverted(false);
                  }}
                >
                  Tulang & Korteks
                </button>
                <button
                  type="button"
                  className="rad-chip-btn"
                  onClick={() => {
                    setBrightness(105);
                    setContrast(155);
                    setInverted(true);
                  }}
                >
                  Pleura / Selang Negatif
                </button>
              </div>
            </div>
          )}

          {/* CTR Caliper Subdrawer */}
          {canViewFilm && openDrawer === "ctr" && (
            <div className="rad-subdrawer">
              <div className="rad-subdrawer-head">
                <h3 className="rad-subdrawer-title">Kaliper CTR: (A + B) / C</h3>
                <div className="rad-preset-row">
                  {rad.organCategory === "toraks" && (
                    <button
                      type="button"
                      className={`rad-chip-btn ${ctrActive ? "is-active" : ""}`}
                      onClick={() => {
                        if (filmMode !== "primary") {
                          setFilmMode("primary");
                          setZoom(1);
                          setPan({ x: 0, y: 0 });
                        }
                        setCtrActive((v) => !v);
                      }}
                    >
                      {ctrActive ? "Garis Kaliper Aktif" : "Tampilkan Garis Kaliper"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="rad-chip-btn"
                    onClick={() => {
                      setCtrActive(false);
                      setOpenDrawer(null);
                    }}
                  >
                    Tutup Kaliper
                  </button>
                </div>
              </div>

              {rad.organCategory !== "toraks" ? (
                <div className="rad-lb-alert rad-lb-alert--warn">
                  <strong>Khusus Foto Polos Toraks Proyeksi PA Erect</strong>
                  Pengukuran CTR = (A + B) / C hanya digunakan pada Foto Polos Toraks proyeksi PA Erect. Pada{" "}
                  {sanitizeText(rad.modality)}, evaluasi item sistematis sesuai organ terkait.
                </div>
              ) : (
                <>
                  <p className="rad-id-sub" style={{ margin: 0 }}>
                    Geser langsung kelima titik kaliper pada foto (atau gunakan tombol panah saat titik difokuskan) untuk mengukur batas kanan jantung (A), batas kiri jantung (B), dan diameter dalam toraks (C).
                  </p>
                  <div className="rad-ctr-metrics">
                    <div className="rad-ctr-stat">
                      <span className="rad-ctr-stat__label">A (Jantung Kanan)</span>
                      <span className="rad-ctr-stat__val">{ctrMetrics.a.toFixed(1)}%</span>
                    </div>
                    <div className="rad-ctr-stat">
                      <span className="rad-ctr-stat__label">B (Jantung Kiri)</span>
                      <span className="rad-ctr-stat__val">{ctrMetrics.b.toFixed(1)}%</span>
                    </div>
                    <div className="rad-ctr-stat">
                      <span className="rad-ctr-stat__label">C (Diameter Toraks)</span>
                      <span className="rad-ctr-stat__val">{ctrMetrics.c.toFixed(1)}%</span>
                    </div>
                    <div className="rad-ctr-stat rad-ctr-stat--highlight">
                      <span className="rad-ctr-stat__label">CTR = (A + B) / C</span>
                      <span className="rad-ctr-stat__val">{ctrMetrics.pct.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="rad-preset-row">
                    {!isSubmitted && (
                      <button type="button" className="rad-chip-btn is-active" onClick={insertMeasuredCtrToEssay}>
                        Sisipkan CTR ({ctrMetrics.pct.toFixed(0)}%) ke Essay
                      </button>
                    )}
                    <button
                      type="button"
                      className="rad-chip-btn"
                      onClick={() => setStudentCtr(DEFAULT_STUDENT_CTR)}
                    >
                      Reset Kaliper
                    </button>
                  </div>

                  {isSubmitted && (
                    <div
                      className={`rad-lb-alert ${rad.ctrValid ? "rad-lb-alert--valid" : "rad-lb-alert--error"}`}
                      role="status"
                    >
                      {rad.ctrValid ? (
                        <>
                          <strong>
                            CTR Valid pada Proyeksi PA Erect
                            {rad.ctrPercent != null ? ` (Rujukan Kasus: ${rad.ctrPercent}%)` : ""}
                          </strong>
                          Hasil ukur kaliper Anda: {ctrMetrics.pct.toFixed(1)}%. Pada proyeksi PA Erect inspirasi cukup, nilai CTR {"<="} 50% tergolong ukuran jantung normal dan {">"} 50% menunjukkan kardiomegali.
                        </>
                      ) : (
                        <>
                          <strong>CTR Tidak Valid pada Foto Ini</strong>
                          {sanitizeText(
                            rad.ctrInvalidReason ||
                              "Proyeksi AP/Supine atau siluet batas jantung tertutup opasitas membuat angka CTR tidak dapat dijadikan dasar kardiomegali."
                          )}
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Millimeter-Calibrated Lightbox Bezel & Radiograph Stage */}
          <div className="rad-bezel">
            <div className="rad-ruler-corner" aria-hidden="true">
              cm
            </div>
            <div className="rad-ruler-top" aria-hidden="true">
              {TOP_RULER_TICKS.map((cm) => (
                <span key={`t-${cm}`}>{cm}</span>
              ))}
            </div>
            <div className="rad-ruler-left" aria-hidden="true">
              {LEFT_RULER_TICKS.map((cm) => (
                <span key={`l-${cm}`}>{cm}</span>
              ))}
            </div>

            <div
              ref={viewportRef}
              className={`rad-viewport ${
                canViewFilm && filmMode !== "compare" && zoom > 1.001 ? "is-zoomed" : ""
              } ${isPanning ? "is-panning" : ""} ${
                canViewFilm && filmMode === "compare" ? "is-side-by-side" : ""
              }`}
              onPointerDown={handleViewportPointerDown}
              onPointerMove={handleViewportPointerMove}
              onPointerUp={handleViewportPointerUp}
              onPointerCancel={handleViewportPointerUp}
            >
              {!canViewFilm ? (
                <div className="rad-unmounted-prompt" role="status">
                  <span className="rad-unmounted-icon" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <rect x="3" y="4" width="18" height="14" rx="2" />
                      <line x1="8" y1="21" x2="16" y2="21" />
                      <line x1="12" y1="18" x2="12" y2="21" />
                      <path d="M9 8h6M9 12h6" />
                    </svg>
                  </span>
                  <p className="rad-state-title">Meja Baca Iluminator Siaga</p>
                  <p className="rad-state-desc">
                    Nyalakan iluminator & pasang film sesuai marker R/L pada panel tindakan terlebih dahulu
                  </p>
                  <p className="rad-state-sub">
                    Urutan ruang OSCE: Salam & identifikasi pasien -&gt; Informed consent -&gt; Cuci tangan -&gt; Pasang film di lightbox.
                  </p>
                </div>
              ) : filmMode === "compare" && rad.companionImagePath ? (
                <div className="rad-compare-grid">
                  <figure className="rad-compare-card">
                    <div className="rad-compare-card__head">
                      <span>{isSubmitted ? `Film Utama: ${sanitizeText(rad.projection)}` : "Film A (Utama)"}</span>
                      <span className="rad-id-label">{markerShort}</span>
                    </div>
                    <img
                      className="rad-compare-card__img"
                      src={rad.imagePath}
                      alt={
                        isSubmitted
                          ? `Foto utama ${sanitizeText(activeCase.title)} (${sanitizeText(rad.projection)})`
                          : `Film radiografi utama pasien ${sanitizeText(activeCase.patientName)}`
                      }
                      width={rad.width}
                      height={rad.height}
                      style={{
                        aspectRatio: `${rad.width} / ${rad.height}`,
                        filter: filterCss,
                        transform: effectiveFlipped ? "scaleX(-1)" : "none",
                      }}
                      fetchPriority="high"
                      decoding="async"
                    />
                  </figure>

                  <figure className="rad-compare-card">
                    <div className="rad-compare-card__head">
                      <span>
                        {isSubmitted
                          ? sanitizeText(rad.companionLabel || "Film Pembanding AP Supine")
                          : "Film B (Pembanding)"}
                      </span>
                      <span className="rad-id-label">Pembanding</span>
                    </div>
                    <img
                      className="rad-compare-card__img"
                      src={rad.companionImagePath}
                      alt={
                        isSubmitted
                          ? `Foto pembanding ${sanitizeText(rad.companionLabel || "AP Supine")}`
                          : `Film radiografi pembanding pasien ${sanitizeText(activeCase.patientName)}`
                      }
                      width={rad.width}
                      height={rad.height}
                      style={{
                        aspectRatio: `${rad.width} / ${rad.height}`,
                        filter: filterCss,
                        transform: effectiveFlipped ? "scaleX(-1)" : "none",
                      }}
                      decoding="async"
                    />
                  </figure>
                </div>
              ) : (
                <>
                  <div
                    ref={stageRef}
                    className="rad-stage"
                    tabIndex={0}
                    aria-label=" Area foto rontgen interaktif. Gunakan tombol tambah atau kurang untuk zoom dan tombol panah untuk menggeser."
                    style={{
                      transform: `translate3d(${pan.x.toFixed(1)}px, ${pan.y.toFixed(1)}px, 0) scale(${zoom.toFixed(3)})`,
                    }}
                  >
                    <img
                      ref={imgRef}
                      className="rad-film-img"
                      src={activeFilmSrc}
                      alt={
                        isSubmitted
                          ? `Foto radiografi ${sanitizeText(activeCase.title)} (${sanitizeText(rad.projection)})`
                          : `Film radiografi ${sanitizeText(rad.modality)} atas nama ${sanitizeText(activeCase.patientName)}`
                      }
                      width={rad.width}
                      height={rad.height}
                      style={{
                        aspectRatio: `${rad.width} / ${rad.height}`,
                        filter: filterCss,
                        transform: effectiveFlipped ? "scaleX(-1)" : "none",
                      }}
                      fetchPriority="high"
                      decoding="async"
                      onLoad={() => setImgStatus("ready")}
                      onError={() => setImgStatus("error")}
                    />

                    {/* 1:1 SVG Overlay for CTR Caliper & Post-Submit ROI Pathology Pins */}
                    <svg
                      className="rad-overlay-svg"
                      viewBox={`0 0 ${vbW} ${vbH}`}
                      aria-label="Lapisan kaliper CTR dan pin patologi ROI"
                    >
                      {/* Interactive CTR (A+B)/C Vector Layer */}
                      {filmMode === "primary" && rad.organCategory === "toraks" && ctrActive && (() => {
                        const midX = (mapFilmX(studentCtr.midlineX) / 100) * vbW;
                        const rhX = (mapFilmX(studentCtr.rightHeartX) / 100) * vbW;
                        const lhX = (mapFilmX(studentCtr.leftHeartX) / 100) * vbW;
                        const tlX = (mapFilmX(studentCtr.innerThoraxLeftX) / 100) * vbW;
                        const trX = (mapFilmX(studentCtr.innerThoraxRightX) / 100) * vbW;
                        const hyR = (studentCtr.heartYRight / 100) * vbH;
                        const hyL = (studentCtr.heartYLeft / 100) * vbH;
                        const ty = (studentCtr.thoraxY / 100) * vbH;
                        const topSpineY = vbH * 0.14;
                        const botSpineY = Math.min(vbH * 0.9, ty + vbH * 0.08);
                        const invalidPostSubmit = isSubmitted && !rad.ctrValid;

                        const aLineClass = invalidPostSubmit
                          ? "rad-ctr-line rad-ctr-line--invalid"
                          : "rad-ctr-line rad-ctr-line--a";
                        const bLineClass = invalidPostSubmit
                          ? "rad-ctr-line rad-ctr-line--invalid"
                          : "rad-ctr-line rad-ctr-line--b";

                        const cBadgeLabel = invalidPostSubmit
                          ? `CTR TIDAK VALID (${ctrMetrics.pct.toFixed(0)}%)`
                          : `C (CTR ${ctrMetrics.pct.toFixed(1)}%)`;
                        const cBadgeWidth = Math.max(146, Math.round(cBadgeLabel.length * 10.2 + 24));

                        const handles: Array<{
                          key: CaliperHandleKey;
                          x: number;
                          y: number;
                          stroke: string;
                          xy: boolean;
                          label: string;
                        }> = [
                          {
                            key: "midline",
                            x: midX,
                            y: topSpineY + 52,
                            stroke: "#EDF2F7",
                            xy: false,
                            label: "Geser garis tengah prosesus spinosus",
                          },
                          {
                            key: "rightHeart",
                            x: rhX,
                            y: hyR,
                            stroke: "#22B8CF",
                            xy: true,
                            label: "Geser batas kanan jantung maksimal (A)",
                          },
                          {
                            key: "leftHeart",
                            x: lhX,
                            y: hyL,
                            stroke: "#66D9E8",
                            xy: true,
                            label: "Geser batas kiri jantung maksimal (B)",
                          },
                          {
                            key: "thoraxLeft",
                            x: tlX,
                            y: ty,
                            stroke: "#FFD43B",
                            xy: true,
                            label: "Geser dinding dalam toraks kanan (C1)",
                          },
                          {
                            key: "thoraxRight",
                            x: trX,
                            y: ty,
                            stroke: "#FFD43B",
                            xy: true,
                            label: "Geser dinding dalam toraks kiri (C2)",
                          },
                        ];

                        return (
                          <g key="ctr-layer">
                            <line
                              className="rad-ctr-line rad-ctr-line--midline"
                              x1={midX}
                              y1={topSpineY}
                              x2={midX}
                              y2={botSpineY}
                            />
                            <line className="rad-ctr-line rad-ctr-line--c" x1={tlX} y1={ty} x2={trX} y2={ty} />
                            <line className="rad-ctr-line rad-ctr-line--c" x1={tlX} y1={ty - 16} x2={tlX} y2={ty + 16} />
                            <line className="rad-ctr-line rad-ctr-line--c" x1={trX} y1={ty - 16} x2={trX} y2={ty + 16} />

                            <line className={aLineClass} x1={rhX} y1={hyR} x2={midX} y2={hyR} />
                            <line className={aLineClass} x1={rhX} y1={hyR - 14} x2={rhX} y2={hyR + 14} />

                            <line className={bLineClass} x1={midX} y1={hyL} x2={lhX} y2={hyL} />
                            <line className={bLineClass} x1={lhX} y1={hyL - 14} x2={lhX} y2={hyL + 14} />

                            <g transform={`translate(${midX}, ${topSpineY + 14})`}>
                              <rect className="rad-svg-pill-bg" x={-52} y={-13} width={104} height={26} rx={5} />
                              <text className="rad-svg-pill-text" fontSize={15}>
                                MIDLINE
                              </text>
                            </g>
                            <g transform={`translate(${(rhX + midX) / 2}, ${hyR - 20})`}>
                              <rect className="rad-svg-pill-bg" x={-22} y={-13} width={44} height={26} rx={5} />
                              <text className="rad-svg-pill-text" fontSize={16}>
                                A
                              </text>
                            </g>
                            <g transform={`translate(${(midX + lhX) / 2}, ${hyL - 20})`}>
                              <rect className="rad-svg-pill-bg" x={-22} y={-13} width={44} height={26} rx={5} />
                              <text className="rad-svg-pill-text" fontSize={16}>
                                B
                              </text>
                            </g>
                            <g transform={`translate(${(tlX + trX) / 2}, ${ty + 22})`}>
                              <rect
                                className="rad-svg-pill-bg"
                                x={-cBadgeWidth / 2}
                                y={-13}
                                width={cBadgeWidth}
                                height={26}
                                rx={5}
                              />
                              <text className="rad-svg-pill-text" fontSize={15}>
                                {cBadgeLabel}
                              </text>
                            </g>

                            {handles.map((h) => (
                              <g
                                key={h.key}
                                className={`rad-ctr-handle ${h.xy ? "rad-ctr-handle--xy" : ""}`}
                                data-caliper-handle={h.key}
                                role="slider"
                                tabIndex={0}
                                aria-label={h.label}
                                aria-valuemin={2}
                                aria-valuemax={98}
                                aria-valuenow={Math.round((h.x / vbW) * 100)}
                                transform={`translate(${h.x}, ${h.y})`}
                              >
                                <circle className="rad-ctr-handle-hit" r={28} />
                                <circle className="rad-ctr-handle-knob" r={11} stroke={h.stroke} />
                                <line x1={-5} y1={0} x2={5} y2={0} stroke={h.stroke} strokeWidth={2} vectorEffect="non-scaling-stroke" />
                                <line x1={0} y1={-5} x2={0} y2={5} stroke={h.stroke} strokeWidth={2} vectorEffect="non-scaling-stroke" />
                              </g>
                            ))}
                          </g>
                        );
                      })()}

                      {/* ROI Pathology Pins (Strictly Locked until isSubmitted === true) */}
                      {isSubmitted && roisVisible && filmMode === "primary" &&
                        rois.map((roi, idx) => {
                          const cx = (mapFilmX(clamp(roi.x, 2, 98)) / 100) * vbW;
                          const cy = (clamp(roi.y, 2, 98) / 100) * vbH;
                          const radPx = Math.max(26, (clamp(roi.r, 4, 34) / 100) * minVbDim);
                          const hitRad = Math.max(radPx, 32);
                          const isActive = activeRoiId === roi.id;
                          const code = `P${idx + 1}`;
                          const tagY = cy - radPx > 32 ? cy - radPx - 16 : cy + radPx + 18;

                          return (
                            <g
                              key={roi.id}
                              className={`rad-roi-node ${isActive ? "is-active" : ""}`}
                              data-roi-id={roi.id}
                              role="button"
                              tabIndex={0}
                              aria-pressed={isActive}
                              aria-label={`${code}: ${sanitizeText(roi.label)}`}
                              onClick={() => setActiveRoiId((cur) => (cur === roi.id ? null : roi.id))}
                              onKeyDown={(ev) => {
                                if (ev.key === "Enter" || ev.key === " ") {
                                  ev.preventDefault();
                                  setActiveRoiId((cur) => (cur === roi.id ? null : roi.id));
                                }
                              }}
                            >
                              <circle className="rad-roi-hit" cx={cx} cy={cy} r={hitRad} />
                              <circle className="rad-roi-halo" cx={cx} cy={cy} r={radPx + 6} />
                              <circle className="rad-roi-ring" cx={cx} cy={cy} r={radPx} />
                              <g transform={`translate(${cx}, ${tagY})`}>
                                <polygon
                                  className="rad-roi-tag-bg"
                                  points="-25,-13 25,-13 31,-6 31,6 25,13 -25,13 -31,6 -31,-6"
                                />
                                <text className="rad-roi-tag-text" fontSize={15}>
                                  {code}
                                </text>
                              </g>
                            </g>
                          );
                        })}
                    </svg>
                  </div>

                  {/* Loading State */}
                  {imgStatus === "loading" && (
                    <div className="rad-state-overlay" role="status" aria-live="polite">
                      <div className="rad-skeleton-film" aria-hidden="true" />
                      <p className="rad-state-title">Memuat Film Radiografi...</p>
                      <p className="rad-state-desc">Menyiapkan citra diagnostik pada meja baca iluminator.</p>
                    </div>
                  )}

                  {/* Error State */}
                  {imgStatus === "error" && (
                    <div className="rad-state-overlay" role="alert">
                      <p className="rad-state-title">Gagal Memuat Film Radiografi</p>
                      <p className="rad-state-desc">
                        Berkas citra <code>{activeFilmSrc || "(kosong)"}</code> belum berhasil dimuat. Silakan coba muat ulang film.
                      </p>
                      <button
                        type="button"
                        className="rad-chip-btn is-active"
                        onClick={() => {
                          setImgStatus("loading");
                          setRetryCount((c) => c + 1);
                        }}
                      >
                        Muat Ulang Film
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Unlocked ROI Clinical Callout Card (Post-Submit Only) */}
          {isSubmitted && roisVisible && activeRoi && filmMode === "primary" && (
            <div className="rad-roi-callout">
              <div className="rad-roi-callout__head">
                <div>
                  <span className="rad-roi-badge">
                    P{activeRoiIndex + 1} · Pin {activeRoiIndex + 1} / {rois.length}
                  </span>
                  <h4 className="rad-roi-callout__title">{sanitizeText(activeRoi.label)}</h4>
                </div>
                <div className="rad-roi-callout__nav">
                  {rois.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="rad-tool-btn"
                        aria-label="Pin ROI sebelumnya"
                        onClick={() => {
                          const prevIdx = (activeRoiIndex - 1 + rois.length) % rois.length;
                          setActiveRoiId(rois[prevIdx].id);
                        }}
                      >
                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <polyline points="12.5,5 7.5,10 12.5,15" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="rad-tool-btn"
                        aria-label="Pin ROI berikutnya"
                        onClick={() => {
                          const nextIdx = (activeRoiIndex + 1) % rois.length;
                          setActiveRoiId(rois[nextIdx].id);
                        }}
                      >
                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <polyline points="7.5,5 12.5,10 7.5,15" />
                        </svg>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="rad-tool-btn"
                    aria-label="Tutup detail ROI"
                    onClick={() => setActiveRoiId(null)}
                  >
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <line x1="5.5" y1="5.5" x2="14.5" y2="14.5" />
                      <line x1="14.5" y1="5.5" x2="5.5" y2="14.5" />
                    </svg>
                  </button>
                </div>
              </div>
              <p className="rad-roi-finding">
                <strong>Temuan Radiologis:</strong> {sanitizeText(activeRoi.finding)}
              </p>
              {rois.length > 1 && (
                <div className="rad-preset-row">
                  {rois.map((r, idx) => (
                    <button
                      key={r.id}
                      type="button"
                      className={`rad-chip-btn ${r.id === activeRoi.id ? "is-active" : ""}`}
                      onClick={() => setActiveRoiId(r.id)}
                    >
                      P{idx + 1}: {sanitizeText(r.label)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Lightbox Footer Shortcut Strip */}
          <div className="rad-lightbox-footer">
            <span>
              Meja Baca Iluminator PACS ·{" "}
              {canViewFilm ? "Geser untuk pan saat diperbesar" : "Menunggu pemasangan film di panel tindakan"}
            </span>
            <span className="rad-shortcut-hint">Scroll: Zoom · Geser: Pan · [I]: Negatif · [0]: Reset</span>
          </div>
        </section>

        {/* RIGHT COLUMN: PURE ESSAY REPORTING COMPOSER (SELAIN SALAM) */}
        <section className="rad-essay-panel" aria-label="Lembar Essay Pelaporan Radiologi">
          <div className="rad-essay-head">
            <div className="rad-essay-title-group">
              <h3 className="rad-essay-title">Lembar Essay Pelaporan Radiologi</h3>
              <p className="rad-essay-subtitle">
                {mode === "terpandu"
                  ? "Selain sapaan & tindakan ruang OSCE, tuliskan pembacaan foto secara ringkas sesuai poin tilik."
                  : "Tuliskan laporan pembacaan radiologi Anda secara mandiri (selain sapaan & tindakan awal)."}
              </p>
            </div>
            <span className="rad-word-counter" aria-live="polite">
              {wordCount} kata · {essayText.length} karakter
            </span>
          </div>

          {/* Concise 1-Line Structure Reminder (STRICTLY mode === "terpandu" ONLY!) */}
          {mode === "terpandu" && !isSubmitted && (
            <div className="rad-guided-reminder">
              <strong>Pengingat Urutan Ringkas:</strong> Tulis ringkas sesuai tilik: Kalimat pembuka proyeksi & posisi -&gt; Kelayakan PIRA/Rule of Twos -&gt; Struktur sistematis utama -&gt; Kesan/Diagnosis & DDx
            </div>
          )}

          {/* Voice Dictation & Utility Row */}
          {!isSubmitted && (
            <div className="rad-composer-bar">
              <button
                type="button"
                className="rad-voice-btn"
                aria-pressed={isRecording}
                onClick={toggleVoiceDictation}
                title={
                  speechSupported
                    ? "Dikte laporan lisan Bahasa Indonesia (Web Speech API id-ID)"
                    : "Cek dukungan dikte suara di peramban ini"
                }
              >
                {isRecording ? (
                  <>
                    <span className="rad-rec-dot" aria-hidden="true" />
                    Hentikan Dikte Suara
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <rect x="7" y="2.5" width="6" height="10" rx="3" />
                      <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0" />
                      <line x1="10" y1="15" x2="10" y2="18" />
                      <line x1="7" y1="18" x2="13" y2="18" />
                    </svg>
                    Dikte Suara (id-ID)
                  </>
                )}
              </button>

              {essayText.trim().length > 0 && (
                <button
                  type="button"
                  className="rad-secondary-btn"
                  onClick={() => onEssayChange("")}
                >
                  Kosongkan Lembar
                </button>
              )}
            </div>
          )}

          {/* Speech Live / Error Status Banner */}
          {isRecording && (
            <div className="rad-speech-banner rad-speech-banner--live" role="status" aria-live="polite">
              {speechInterim
                ? `Mendikte (id-ID): "${speechInterim}..."`
                : "Mikrofon aktif (Bahasa Indonesia). Ucapkan laporan radiologi Anda..."}
            </div>
          )}
          {!isRecording && speechError && (
            <div className="rad-speech-banner rad-speech-banner--error" role="alert">
              {speechError}
            </div>
          )}

          {/* Main Essay Textarea */}
          <div>
            <label htmlFor={`${uid}-rad-essay`} className="rad-essay-label">
              {isSubmitted ? "Laporan Essay Anda (Terkumpul)" : "Naskah Pelaporan Radiologi"}
            </label>
            <textarea
              id={`${uid}-rad-essay`}
              className="rad-essay-textarea"
              value={essayText}
              readOnly={isSubmitted}
              onChange={(e) => onEssayChange(sanitizeText(e.target.value))}
              placeholder={
                mode === "terpandu"
                  ? "Contoh alur ringkas: Ini adalah foto polos toraks proyeksi PA posisi berdiri. Penetrasi dan inspirasi cukup, tidak tampak rotasi, foto layak baca. Jantung tidak membesar (CTR < 50%), aorta dan trakea di tengah..."
                  : "Tuliskan laporan pembacaan radiologi Anda..."
              }
            />
          </div>

          {/* Optional Collapsible Self-Study Key Drawer (STRICTLY mode === "terpandu" ONLY before submit!) */}
          {mode === "terpandu" && !isSubmitted && (
            <div className="rad-key-drawer">
              <button
                type="button"
                className="rad-key-toggle"
                aria-expanded={isKeyOpen}
                onClick={() => setIsKeyOpen((v) => !v)}
              >
                <span>Lihat Kunci Ringkas Kasus (Belajar Mandiri)</span>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  {isKeyOpen ? (
                    <polyline points="5,12.5 10,7.5 15,12.5" />
                  ) : (
                    <polyline points="5,7.5 10,12.5 15,7.5" />
                  )}
                </svg>
              </button>
              {isKeyOpen && (
                <div className="rad-key-body">
                  <div className="rad-key-points">
                    <div className="rad-key-point">
                      <span className="rad-key-point__tag">1. Proyeksi & Kelayakan</span>
                      {sanitizeText(rad.conciseExpectedPoints.proyeksiKelayakan)}
                    </div>
                    <div className="rad-key-point">
                      <span className="rad-key-point__tag">2. Temuan Sistematis Inti</span>
                      {sanitizeText(rad.conciseExpectedPoints.temuanInti)}
                    </div>
                    <div className="rad-key-point">
                      <span className="rad-key-point__tag">3. Kesan / Diagnosis & DDx</span>
                      {sanitizeText(rad.conciseExpectedPoints.kesanDiagnosis)}
                    </div>
                  </div>
                  <div>
                    <span className="rad-key-point__tag" style={{ display: "block", marginBottom: 4 }}>
                      Contoh Essay Ringkas Sesuai Tilik:
                    </span>
                    <div className="rad-key-sample">{sanitizeText(rad.sampleEssay)}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Post-Submit Reference Key Comparison (Both Modes After Submit) */}
          {isSubmitted && (
            <div className="rad-key-drawer">
              <div className="rad-key-body" style={{ borderTop: 0 }}>
                <strong style={{ fontSize: "0.875rem" }}>
                  Kunci Pelaporan Ringkas Sesuai Tilik FKUI
                </strong>
                <div className="rad-key-points">
                  <div className="rad-key-point">
                    <span className="rad-key-point__tag">Proyeksi & Kelayakan</span>
                    {sanitizeText(rad.conciseExpectedPoints.proyeksiKelayakan)}
                  </div>
                  <div className="rad-key-point">
                    <span className="rad-key-point__tag">Temuan Sistematis Inti</span>
                    {sanitizeText(rad.conciseExpectedPoints.temuanInti)}
                  </div>
                  <div className="rad-key-point">
                    <span className="rad-key-point__tag">Kesan / Diagnosis & DDx</span>
                    {sanitizeText(rad.conciseExpectedPoints.kesanDiagnosis)}
                  </div>
                </div>
                <div>
                  <span className="rad-key-point__tag" style={{ display: "block", marginBottom: 4 }}>
                    Contoh Essay Baku FKUI:
                  </span>
                  <div className="rad-key-sample">{sanitizeText(rad.sampleEssay)}</div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
