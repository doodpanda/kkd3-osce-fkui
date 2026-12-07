import {
  SimMode,
  StationDefinition,
  StationEvaluationResult,
  StationId
} from "@/types/osce";

export type ThemeMode = "dark" | "light";

export interface AiExaminerSettings {
  enabled: boolean;
  apiKey: string;
  model: string;
}

export interface StationAttemptRecord {
  id: string;
  stationId: StationId;
  caseId: string;
  mode: SimMode;
  totalScore: number;
  maxScore: number;
  percentage: number;
  globalRating: StationEvaluationResult["globalRating"];
  passed: boolean;
  discrepancyCount: number;
  completedAt: string;
}

export interface StationProgressStats {
  attemptsCount: number;
  completedCasesCount: number;
  totalCases: number;
  bestPercentage: number | null;
  bestRating: StationEvaluationResult["globalRating"] | null;
  lastMode: SimMode | null;
  passedOnce: boolean;
}

export interface GlobalProgressSummary {
  totalStations: number;
  attemptedStations: number;
  passedStations: number;
  totalCasesAvailable: number;
  completedUniqueCases: number;
  totalAttempts: number;
  averageBestPercentage: number | null;
}

const KEYS = {
  THEME: "kkd3_theme_v2",
  MODE: "kkd3_sim_mode_v2",
  TIMER: "kkd3_timer_sec_v2",
  BELL: "kkd3_bell_enabled_v2",
  AI_SETTINGS: "kkd3_ai_settings_v3",
  LEGACY_AI_SETTINGS_V2: "kkd3_ai_settings_v2",
  PROGRESS: "kkd3_station_progress_v2"
} as const;

const ENV_DEFAULT_KEY = (process.env.NEXT_PUBLIC_NEBIUS_API_KEY || "").trim();

export const AVAILABLE_AI_MODELS = [
  {
    id: "deepseek-ai/DeepSeek-V4.1-Flash-1017",
    label: "DeepSeek-V4.1-Flash (Cepat & Direkomendasikan)"
  },
  {
    id: "MiniMaxAI/MiniMax-M3.1-Flash",
    label: "MiniMax-M3.1-Flash (Cepat)"
  },
  {
    id: "zai-org/GLM-5.4",
    label: "GLM-5.4 (Penguji Mendalam)"
  },
  {
    id: "moonshotai/Kimi-K3.1-Pro",
    label: "Kimi-K3.1-Pro"
  }
] as const;

export const DEFAULT_AI_SETTINGS: AiExaminerSettings = {
  enabled: true,
  apiKey: ENV_DEFAULT_KEY,
  model: "deepseek-ai/DeepSeek-V4.1-Flash-1017"
};

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function applyDocumentTheme(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
  if (document.body) {
    document.body.setAttribute("data-theme", theme);
  }
}

export function loadTheme(): ThemeMode {
  if (!isBrowser()) return "dark";
  try {
    const raw = window.localStorage.getItem(KEYS.THEME);
    return raw === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function saveTheme(theme: ThemeMode): void {
  applyDocumentTheme(theme);
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPreferredMode(): SimMode {
  if (!isBrowser()) return "terpandu";
  try {
    const raw = window.localStorage.getItem(KEYS.MODE);
    return raw === "osce_real" ? "osce_real" : "terpandu";
  } catch {
    return "terpandu";
  }
}

export function savePreferredMode(mode: SimMode): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.MODE, mode);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPreferredTimerSec(fallbackSec = 420): number {
  if (!isBrowser()) return fallbackSec;
  try {
    const raw = window.localStorage.getItem(KEYS.TIMER);
    if (raw === null) return fallbackSec;
    const parsed = Number(raw);
    if (parsed === 0 || parsed === 300 || parsed === 420) return parsed;
    return fallbackSec;
  } catch {
    return fallbackSec;
  }
}

export function savePreferredTimerSec(sec: number): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.TIMER, String(sec));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadBellEnabled(): boolean {
  if (!isBrowser()) return true;
  try {
    const raw = window.localStorage.getItem(KEYS.BELL);
    if (raw === null) return true;
    return raw !== "false";
  } catch {
    return true;
  }
}

export function saveBellEnabled(enabled: boolean): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.BELL, String(enabled));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAiSettings(): AiExaminerSettings {
  if (!isBrowser()) return { ...DEFAULT_AI_SETTINGS };
  try {
    let incomingHashKey = "";
    if (window.location.hash && window.location.hash.includes("apikey=")) {
      const rawHash = window.location.hash.replace(/^#\/?/, "");
      const qPart = rawHash.includes("?") ? rawHash.slice(rawHash.indexOf("?") + 1) : rawHash;
      const params = new URLSearchParams(qPart);
      incomingHashKey = (params.get("apikey") || "").trim();
      if (incomingHashKey) {
        try {
          window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        } catch {
          // Ignore history API restrictions
        }
      }
    }

    const rawV3 = window.localStorage.getItem(KEYS.AI_SETTINGS);
    const rawLegacyV2 = !rawV3
      ? window.localStorage.getItem(KEYS.LEGACY_AI_SETTINGS_V2)
      : null;
    const parsed = rawV3
      ? JSON.parse(rawV3)
      : rawLegacyV2
        ? JSON.parse(rawLegacyV2)
        : {};

    const storedKey = typeof parsed.apiKey === "string" ? parsed.apiKey.trim() : "";
    const storedModel = typeof parsed.model === "string" ? parsed.model.trim() : "";
    const hasExplicitModelOverride = Boolean(
      rawV3 && parsed.explicitModelOverride === true
    );

    const resolvedModel =
      !storedModel ||
      (storedModel === "zai-org/GLM-5.4" && !hasExplicitModelOverride)
        ? DEFAULT_AI_SETTINGS.model
        : storedModel;

    const resolved: AiExaminerSettings = {
      enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : true,
      apiKey: incomingHashKey || storedKey || ENV_DEFAULT_KEY,
      model: resolvedModel
    };
    if (incomingHashKey || (!rawV3 && rawLegacyV2)) {
      window.localStorage.setItem(
        KEYS.AI_SETTINGS,
        JSON.stringify({
          ...resolved,
          explicitModelOverride: hasExplicitModelOverride
        })
      );
    }
    return resolved;
  } catch {
    return { ...DEFAULT_AI_SETTINGS };
  }
}

export function saveAiSettings(settings: AiExaminerSettings): void {
  if (!isBrowser()) return;
  try {
    const cleanModel =
      typeof settings.model === "string" && settings.model.trim()
        ? settings.model.trim()
        : DEFAULT_AI_SETTINGS.model;
    const cleanKey =
      typeof settings.apiKey === "string" && settings.apiKey.trim()
        ? settings.apiKey.trim()
        : ENV_DEFAULT_KEY;
    window.localStorage.setItem(
      KEYS.AI_SETTINGS,
      JSON.stringify({
        enabled: settings.enabled,
        apiKey: cleanKey,
        model: cleanModel,
        explicitModelOverride: cleanModel !== DEFAULT_AI_SETTINGS.model
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProgressRecords(): StationAttemptRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEYS.PROGRESS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StationAttemptRecord =>
        Boolean(item && typeof item.stationId === "string" && typeof item.caseId === "string")
    );
  } catch {
    return [];
  }
}

export function recordStationAttempt(result: StationEvaluationResult): StationAttemptRecord[] {
  const current = loadProgressRecords();
  const nextEntry: StationAttemptRecord = {
    id: `${result.stationId}_${result.caseId}_${Date.now()}`,
    stationId: result.stationId,
    caseId: result.caseId,
    mode: result.mode,
    totalScore: result.totalScore,
    maxScore: result.maxScore,
    percentage: result.percentage,
    globalRating: result.globalRating,
    passed: result.passed,
    discrepancyCount: result.discrepancies.length,
    completedAt: new Date().toISOString()
  };

  const updated = [nextEntry, ...current].slice(0, 300);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(KEYS.PROGRESS, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function clearAllProgress(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(KEYS.PROGRESS);
  } catch {
    // Ignore errors
  }
}

export function getStationStats(
  records: StationAttemptRecord[],
  station: StationDefinition
): StationProgressStats {
  const stationRecords = records.filter((r) => r.stationId === station.id);
  if (stationRecords.length === 0) {
    return {
      attemptsCount: 0,
      completedCasesCount: 0,
      totalCases: station.cases.length,
      bestPercentage: null,
      bestRating: null,
      lastMode: null,
      passedOnce: false
    };
  }

  const validCaseIds = new Set(station.cases.map((c) => c.id));
  const completedCases = new Set(
    stationRecords.filter((r) => validCaseIds.has(r.caseId)).map((r) => r.caseId)
  );

  let bestRecord = stationRecords[0];
  for (const rec of stationRecords) {
    if (rec.percentage > bestRecord.percentage) {
      bestRecord = rec;
    }
  }

  return {
    attemptsCount: stationRecords.length,
    completedCasesCount: completedCases.size,
    totalCases: station.cases.length,
    bestPercentage: bestRecord.percentage,
    bestRating: bestRecord.globalRating,
    lastMode: stationRecords[0].mode,
    passedOnce: stationRecords.some((r) => r.passed)
  };
}

export function getGlobalProgressSummary(
  records: StationAttemptRecord[],
  stations: StationDefinition[]
): GlobalProgressSummary {
  const totalCasesAvailable = stations.reduce((acc, s) => acc + s.cases.length, 0);
  let attemptedStations = 0;
  let passedStations = 0;
  let completedUniqueCases = 0;
  const bestPercentages: number[] = [];

  for (const station of stations) {
    const stats = getStationStats(records, station);
    if (stats.attemptsCount > 0) {
      attemptedStations += 1;
      if (stats.passedOnce) passedStations += 1;
      if (stats.bestPercentage !== null) {
        bestPercentages.push(stats.bestPercentage);
      }
    }
    completedUniqueCases += stats.completedCasesCount;
  }

  const averageBestPercentage =
    bestPercentages.length > 0
      ? Math.round(bestPercentages.reduce((a, b) => a + b, 0) / bestPercentages.length)
      : null;

  return {
    totalStations: stations.length,
    attemptedStations,
    passedStations,
    totalCasesAvailable,
    completedUniqueCases,
    totalAttempts: records.length,
    averageBestPercentage
  };
}
