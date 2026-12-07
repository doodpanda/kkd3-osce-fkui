import {
  buildExaminerEvaluateSystemPrompt,
  buildNeutralActionNarrative,
  buildTranslatorSystemPrompt,
  formatAvailableActionsForPrompt,
  normalizeIndonesianClinicalStt,
  sanitizeAndGuardActionIds,
  sanitizeStepReadouts,
  stripForbiddenChars,
  translateFreeTextLocally
} from "@/lib/local-action-nlu";
import type {
  ClinicalCaseScenario,
  OsceRoomState,
  StationDefinition
} from "@/types/osce";

const NEBIUS_DIRECT_URL =
  "https://api.tokenfactory.us-north1.nebius.com/v1/chat/completions";

const FAST_TRANSLATE_MODELS = [
  "deepseek-ai/DeepSeek-V4.1-Flash-1017",
  "MiniMaxAI/MiniMax-M3.1-Flash",
  "zai-org/GLM-5.4"
];

const EXAMINER_FALLBACK_MODELS = [
  "deepseek-ai/DeepSeek-V4.1-Flash-1017",
  "zai-org/GLM-5.4",
  "MiniMaxAI/MiniMax-M3.1-Flash",
  "moonshotai/Kimi-K3.1-Pro"
];

const SPOILER_WARNING_REGEX =
  /\b(?:trap|jebakan|salah|keliru|seharusnya|wajib|lupa\s+cuci|belum\s+cuci|pelanggaran|peringatan|kontraindikasi)\b/i;

function cleanText(val: unknown): string {
  if (typeof val !== "string") return "";
  return stripForbiddenChars(val).replace(/\s{2,}/g, " ").trim();
}

function extractJson(raw: string): Record<string, unknown> | null {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fenced = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : withoutThink).trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function translateActionDirectBrowser(params: {
  station: StationDefinition;
  activeCase?: ClinicalCaseScenario;
  userText: string;
  currentRoomState?: OsceRoomState;
  performedActionIds?: string[];
  apiKey: string;
  model?: string;
}): Promise<{
  actionIds: string[];
  stepReadouts: Record<string, string>;
  narrative: string;
  unrecognizedNote: string;
  usedAi: boolean;
  modelUsed?: string;
}> {
  const {
    station,
    activeCase,
    userText,
    currentRoomState,
    performedActionIds,
    apiKey,
    model
  } = params;
  const trimmedKey = (
    apiKey ||
    process.env.NEXT_PUBLIC_NEBIUS_API_KEY ||
    ""
  ).trim();
  const cleanedText = stripForbiddenChars(userText);

  const localBaseline = translateFreeTextLocally({
    station,
    activeCase,
    userText: cleanedText,
    currentRoomState,
    performedActionIds
  });

  if (!trimmedKey || !cleanedText) {
    return {
      actionIds: localBaseline.actionIds,
      stepReadouts: localBaseline.stepReadouts,
      narrative: localBaseline.narrative,
      unrecognizedNote:
        localBaseline.actionIds.length > 0
          ? ""
          : stripForbiddenChars(localBaseline.unrecognizedHint || ""),
      usedAi: false
    };
  }

  const trimmedModel = (model || "").trim();
  const models = Array.from(
    new Set([
      ...(trimmedModel ? [trimmedModel] : []),
      ...FAST_TRANSLATE_MODELS
    ])
  );

  const availableActions = formatAvailableActionsForPrompt(station, activeCase);
  const systemPrompt = buildTranslatorSystemPrompt();
  const normalizedText = normalizeIndonesianClinicalStt(cleanedText);

  const userPayload = JSON.stringify({
    stationId: station.id,
    stationTitle: stripForbiddenChars(station.title),
    patientProfile: activeCase
      ? {
          name: activeCase.patientName,
          age: activeCase.age,
          sex: activeCase.sex,
          dob: activeCase.dob,
          mrn: activeCase.mrn,
          ...(activeCase.prescription
            ? {
                weightKg: activeCase.prescription.weightKg,
                allergyHistory: activeCase.prescription.allergyHistory
              }
            : {})
        }
      : undefined,
    userText: cleanedText,
    ...(normalizedText !== cleanedText
      ? { sttNormalizedText: normalizedText }
      : {}),
    roomContext: currentRoomState
      ? {
          patientPosition: currentRoomState.patientPosition,
          handWashed: currentRoomState.handWashed,
          consentGiven: currentRoomState.consentGiven,
          gloveState: currentRoomState.gloveState,
          clothingExposed: currentRoomState.clothingExposed,
          visualFlags: currentRoomState.visualFlags
        }
      : undefined,
    ...(performedActionIds && performedActionIds.length > 0
      ? { performedActionIds }
      : {}),
    availableActions
  });

  for (const candidateModel of models) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 18000);
      const res = await fetch(NEBIUS_DIRECT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${trimmedKey}`
        },
        body: JSON.stringify({
          model: candidateModel,
          max_tokens: 1500,
          temperature: 0.1,
          reasoning_effort: "low",
          ...(/deepseek/i.test(candidateModel)
            ? { chat_template_kwargs: { thinking: false, enable_thinking: false } }
            : {}),
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPayload }
          ]
        }),
        signal: controller.signal
      });
      window.clearTimeout(timer);

      if (!res.ok) continue;
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content.trim()) continue;

      const parsed = extractJson(content);
      if (!parsed || !Array.isArray(parsed.actionIds)) continue;

      const finalActionIds = sanitizeAndGuardActionIds({
        station,
        rawIds: parsed.actionIds,
        userText: cleanedText,
        currentRoomState
      });

      const stepReadouts = sanitizeStepReadouts({
        station,
        activeCase,
        actionIds: finalActionIds,
        rawStepReadouts: parsed.stepReadouts,
        userText: cleanedText
      });

      const rawNarrative = cleanText(parsed.narrative);
      const rawNote = cleanText(parsed.unrecognizedNote);

      const safeNarrative =
        finalActionIds.length > 0
          ? !rawNarrative || SPOILER_WARNING_REGEX.test(rawNarrative)
            ? buildNeutralActionNarrative(station, finalActionIds)
            : rawNarrative
          : rawNarrative || localBaseline.narrative;

      const safeNote =
        finalActionIds.length > 0
          ? ""
          : !rawNote || SPOILER_WARNING_REGEX.test(rawNote)
            ? stripForbiddenChars(localBaseline.unrecognizedHint || "")
            : rawNote;

      return {
        actionIds: finalActionIds,
        stepReadouts,
        narrative: safeNarrative,
        unrecognizedNote: safeNote,
        usedAi: true,
        modelUsed: candidateModel
      };
    } catch {
      // Try next fallback model
    }
  }

  return {
    actionIds: localBaseline.actionIds,
    stepReadouts: localBaseline.stepReadouts,
    narrative: localBaseline.narrative,
    unrecognizedNote:
      localBaseline.actionIds.length > 0
        ? ""
        : stripForbiddenChars(localBaseline.unrecognizedHint || ""),
    usedAi: false
  };
}

export async function callExaminerDirectBrowser(payload: {
  action: "evaluate" | "viva";
  stationTitle: string;
  caseSummary: string;
  tilikItems?: Array<{
    id: string;
    stepNumber: number;
    label: string;
    criteria: string;
    evaluatedFromEssay: boolean;
  }>;
  performedActions?: unknown;
  discrepancies?: unknown;
  essayText: string;
  vivaHistory?: unknown;
  studentReply?: string;
  apiKey: string;
  model?: string;
}): Promise<{
  ok: boolean;
  modelUsed?: string;
  verdict?: string;
  reply?: string;
  nextQuestion?: string;
  rowGrades?: Array<{ tilikId: string; score: number; note: string }>;
  dismissedDiscrepancyIds?: string[];
  overallFeedback?: string;
  vivaQuestion?: string;
}> {
  const trimmedKey = (
    payload.apiKey ||
    process.env.NEXT_PUBLIC_NEBIUS_API_KEY ||
    ""
  ).trim();
  if (!trimmedKey) {
    return { ok: false };
  }

  const preferredModel = (
    payload.model || "deepseek-ai/DeepSeek-V4.1-Flash-1017"
  ).trim();
  const models = Array.from(
    new Set([
      ...(preferredModel ? [preferredModel] : []),
      ...EXAMINER_FALLBACK_MODELS
    ])
  );

  const system =
    payload.action === "viva"
      ? [
          "Anda adalah Penguji OSCE KKD 3 FKUI.",
          "Berikan tanggapan singkat, padat, langsung ke poin tilik (maksimal 2-3 kalimat, tidak bertele-tele, tanpa em-dash, tanpa emoji).",
          'Kembalikan HANYA JSON: {"verdict":"Tepat|Kurang Lengkap|Perlu Koreksi","reply":"...","nextQuestion":"..."}'
        ].join("\n")
      : buildExaminerEvaluateSystemPrompt();

  const user =
    payload.action === "viva"
      ? JSON.stringify({
          stationTitle: payload.stationTitle,
          caseSummary: payload.caseSummary,
          essayText: payload.essayText,
          vivaHistory: payload.vivaHistory,
          studentReply: payload.studentReply
        })
      : JSON.stringify({
          stationTitle: payload.stationTitle,
          caseSummary: payload.caseSummary,
          tilikItems: payload.tilikItems,
          performedActions: payload.performedActions,
          discrepancies: payload.discrepancies,
          essayText: payload.essayText
        });

  for (const candidateModel of models) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 35000);
      const res = await fetch(NEBIUS_DIRECT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${trimmedKey}`
        },
        body: JSON.stringify({
          model: candidateModel,
          max_tokens: 2600,
          temperature: 0.1,
          reasoning_effort: "low",
          ...(/deepseek/i.test(candidateModel)
            ? { chat_template_kwargs: { thinking: false, enable_thinking: false } }
            : {}),
          messages: [
            { role: "system", content: system },
            { role: "user", content: user }
          ]
        }),
        signal: controller.signal
      });
      window.clearTimeout(timer);

      if (!res.ok) continue;
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content.trim()) continue;
      const parsed = extractJson(content);
      if (!parsed) continue;

      if (payload.action === "viva") {
        return {
          ok: true,
          modelUsed: candidateModel,
          verdict:
            typeof parsed.verdict === "string" && parsed.verdict.trim()
              ? cleanText(parsed.verdict)
              : "Kurang Lengkap",
          reply: cleanText(
            parsed.reply ||
              parsed.explanation ||
              parsed.feedback ||
              "Jawaban dicatat."
          ),
          nextQuestion: cleanText(parsed.nextQuestion || "")
        };
      }

      const dismissedDiscrepancyIds = Array.isArray(
        parsed.dismissedDiscrepancyIds
      )
        ? parsed.dismissedDiscrepancyIds
            .filter(
              (id: unknown): id is string =>
                typeof id === "string" && id.trim().length > 0
            )
            .map((id: string) => id.trim())
        : [];

      return {
        ok: true,
        modelUsed: candidateModel,
        rowGrades: Array.isArray(parsed.rowGrades)
          ? parsed.rowGrades.map((r: unknown) => {
              const row = (r && typeof r === "object" ? r : {}) as Record<
                string,
                unknown
              >;
              return {
                tilikId: String(row.tilikId || ""),
                score: Math.max(
                  0,
                  Math.min(2, Math.round(Number(row.score) || 0))
                ),
                note: cleanText(row.note || "")
              };
            })
          : [],
        dismissedDiscrepancyIds,
        overallFeedback: cleanText(parsed.overallFeedback || ""),
        vivaQuestion: cleanText(parsed.vivaQuestion || "")
      };
    } catch {
      // Try next fallback model
    }
  }

  return { ok: false };
}
