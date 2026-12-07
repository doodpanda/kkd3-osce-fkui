import { NextRequest, NextResponse } from "next/server";
import { getStationById } from "@/data/stations-index";
import {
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

const FAST_TRANSLATE_MODELS = [
  "deepseek-ai/DeepSeek-V4.1-Flash-1017",
  "MiniMaxAI/MiniMax-M3.1-Flash",
  "zai-org/GLM-5.4"
];

const SPOILER_WARNING_REGEX =
  /\b(?:trap|jebakan|salah|keliru|seharusnya|wajib|lupa\s+cuci|belum\s+cuci|pelanggaran|peringatan|kontraindikasi)\b/i;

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

async function callNebiusTranslator(params: {
  station: StationDefinition;
  activeCase?: ClinicalCaseScenario;
  userText: string;
  currentRoomState?: OsceRoomState;
  performedActionIds?: string[];
  customKey?: string;
  customModel?: string;
}): Promise<{
  parsed: Record<string, unknown>;
  modelUsed: string;
}> {
  const {
    station,
    activeCase,
    userText,
    currentRoomState,
    performedActionIds,
    customKey,
    customModel
  } = params;

  const baseUrl = (
    process.env.NEBIUS_BASE_URL ||
    "https://api.tokenfactory.us-north1.nebius.com/v1"
  ).replace(/\/+$/, "");

  const apiKey = (
    customKey ||
    process.env.NEBIUS_API_KEY ||
    process.env.NEXT_PUBLIC_NEBIUS_API_KEY ||
    ""
  ).trim();
  if (!apiKey) {
    throw new Error("NEBIUS_API_KEY tidak tersedia.");
  }

  const trimmedModel = (customModel || "").trim();
  const models = Array.from(
    new Set([
      ...(trimmedModel ? [trimmedModel] : []),
      ...FAST_TRANSLATE_MODELS
    ])
  );

  const availableActions = formatAvailableActionsForPrompt(station, activeCase);
  const systemPrompt = buildTranslatorSystemPrompt();
  const normalizedText = normalizeIndonesianClinicalStt(userText);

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
    userText: stripForbiddenChars(userText),
    ...(normalizedText !== stripForbiddenChars(userText)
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

  const errors: string[] = [];
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18000);
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          max_tokens: 1500,
          temperature: 0.1,
          reasoning_effort: "low",
          ...(/deepseek/i.test(model)
            ? { chat_template_kwargs: { thinking: false, enable_thinking: false } }
            : {}),
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPayload }
          ]
        }),
        signal: controller.signal
      });
      clearTimeout(timer);

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        errors.push(`${model}: HTTP ${res.status} ${errBody.slice(0, 80)}`);
        continue;
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content.trim()) {
        errors.push(`${model}: empty content`);
        continue;
      }

      const parsed = extractJson(content);
      if (!parsed || !Array.isArray(parsed.actionIds)) {
        errors.push(`${model}: invalid JSON schema`);
        continue;
      }

      return { parsed, modelUsed: model };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "fetch error";
      errors.push(`${model}: ${msg}`);
    }
  }

  throw new Error(errors.join(" | "));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const stationId = typeof body?.stationId === "string" ? body.stationId : "";
    const caseId = typeof body?.caseId === "string" ? body.caseId : "";
    const userText = typeof body?.userText === "string" ? body.userText : "";
    const currentRoomState = body?.currentRoomState as
      | OsceRoomState
      | undefined;
    const performedActionIds = Array.isArray(body?.performedActionIds)
      ? (body.performedActionIds as string[])
      : undefined;
    const apiKey = typeof body?.apiKey === "string" ? body.apiKey : undefined;
    const model = typeof body?.model === "string" ? body.model : undefined;

    const station = getStationById(stationId);
    if (!station) {
      return NextResponse.json(
        {
          ok: false,
          actionIds: [],
          stepReadouts: {},
          narrative: "Stasiun OSCE tidak ditemukan.",
          unrecognizedNote: "",
          usedAi: false,
          error: "Stasiun OSCE tidak ditemukan."
        },
        { status: 400 }
      );
    }

    const activeCase =
      station.cases.find((c) => c.id === caseId) || station.cases[0];

    const cleanedText = stripForbiddenChars(userText);
    const localBaseline = translateFreeTextLocally({
      station,
      activeCase,
      userText: cleanedText,
      currentRoomState,
      performedActionIds
    });

    if (!cleanedText) {
      return NextResponse.json({
        ok: true,
        actionIds: [],
        stepReadouts: {},
        narrative: localBaseline.narrative,
        unrecognizedNote: stripForbiddenChars(
          localBaseline.unrecognizedHint || ""
        ),
        usedAi: false
      });
    }

    try {
      const { parsed, modelUsed } = await callNebiusTranslator({
        station,
        activeCase,
        userText: cleanedText,
        currentRoomState,
        performedActionIds,
        customKey: apiKey,
        customModel: model
      });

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

      const rawNarrative = stripForbiddenChars(
        typeof parsed.narrative === "string" ? parsed.narrative : ""
      );
      const rawNote = stripForbiddenChars(
        typeof parsed.unrecognizedNote === "string"
          ? parsed.unrecognizedNote
          : ""
      );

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

      return NextResponse.json({
        ok: true,
        actionIds: finalActionIds,
        stepReadouts,
        narrative: safeNarrative,
        unrecognizedNote: safeNote,
        usedAi: true,
        modelUsed
      });
    } catch {
      // Seamless fallback to local deterministic NLU so the 3D scene NEVER breaks
      return NextResponse.json({
        ok: true,
        actionIds: localBaseline.actionIds,
        stepReadouts: localBaseline.stepReadouts,
        narrative: localBaseline.narrative,
        unrecognizedNote:
          localBaseline.actionIds.length > 0
            ? ""
            : stripForbiddenChars(localBaseline.unrecognizedHint || ""),
        usedAi: false
      });
    }
  } catch {
    return NextResponse.json(
      {
        ok: false,
        actionIds: [],
        narrative: "Gagal memproses permintaan penerjemahan aksi.",
        unrecognizedNote: "",
        usedAi: false,
        error: "Permintaan tidak valid."
      },
      { status: 400 }
    );
  }
}
