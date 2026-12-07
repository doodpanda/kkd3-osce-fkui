import { NextRequest, NextResponse } from "next/server";
import {
  buildExaminerEvaluateSystemPrompt,
  stripForbiddenChars
} from "@/lib/local-action-nlu";

const FALLBACK_MODELS = [
  "deepseek-ai/DeepSeek-V4.1-Flash-1017",
  "zai-org/GLM-5.4",
  "MiniMaxAI/MiniMax-M3.1-Flash",
  "moonshotai/Kimi-K3.1-Pro"
];

function cleanText(val: unknown): string {
  if (typeof val !== "string") return "";
  return stripForbiddenChars(val).replace(/\s{2,}/g, " ").trim();
}

function extractJson(raw: string): Record<string, unknown> | null {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fenced = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const text = (fenced ? fenced[1] : withoutThink).trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function callNebius(
  messages: Array<{ role: string; content: string }>,
  customKey?: string,
  customModel?: string
) {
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
    throw new Error(
      "NEBIUS_API_KEY belum diset di environment server maupun Pengaturan AI."
    );
  }

  const preferredModel = (
    customModel ||
    process.env.NEBIUS_MODEL ||
    "deepseek-ai/DeepSeek-V4.1-Flash-1017"
  ).trim();

  const models = Array.from(
    new Set([
      ...(preferredModel ? [preferredModel] : []),
      ...FALLBACK_MODELS
    ])
  );

  const errors: string[] = [];
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 35000);
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          max_tokens: 2600,
          temperature: 0.1,
          reasoning_effort: "low",
          ...(/deepseek/i.test(model)
            ? { chat_template_kwargs: { thinking: false, enable_thinking: false } }
            : {}),
          messages
        }),
        signal: controller.signal
      });
      clearTimeout(timer);

      if (!res.ok) {
        const t = await res.text().catch(() => "");
        errors.push(`${model}: HTTP ${res.status} ${t.slice(0, 80)}`);
        continue;
      }
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content.trim()) {
        errors.push(`${model}: empty content`);
        continue;
      }
      const parsed = extractJson(content);
      if (!parsed) {
        errors.push(`${model}: invalid JSON`);
        continue;
      }
      return { parsed, modelUsed: model };
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "error";
      errors.push(`${model}: ${msg}`);
    }
  }
  throw new Error(errors.join(" | "));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      action = "evaluate",
      stationTitle,
      caseSummary,
      tilikItems,
      performedActions,
      discrepancies,
      essayText,
      vivaHistory,
      studentReply,
      apiKey,
      model
    } = body;

    if (action === "viva") {
      const system = [
        "Anda adalah Penguji OSCE KKD 3 FKUI.",
        "Berikan tanggapan singkat, padat, langsung ke poin tilik (maksimal 2-3 kalimat, tidak bertele-tele, tanpa em-dash, tanpa emoji).",
        'Kembalikan HANYA JSON: {"verdict":"Tepat|Kurang Lengkap|Perlu Koreksi","reply":"...","nextQuestion":"..."}'
      ].join("\n");

      const user = JSON.stringify({
        stationTitle,
        caseSummary,
        essayText,
        vivaHistory,
        studentReply
      });

      const { parsed, modelUsed } = await callNebius(
        [
          { role: "system", content: system },
          { role: "user", content: user }
        ],
        apiKey,
        model
      );

      return NextResponse.json({
        ok: true,
        modelUsed,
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
      });
    }

    const system = buildExaminerEvaluateSystemPrompt();

    const user = JSON.stringify({
      stationTitle,
      caseSummary,
      tilikItems,
      performedActions,
      discrepancies,
      essayText
    });

    const { parsed, modelUsed } = await callNebius(
      [
        { role: "system", content: system },
        { role: "user", content: user }
      ],
      apiKey,
      model
    );

    const dismissedDiscrepancyIds = Array.isArray(parsed.dismissedDiscrepancyIds)
      ? parsed.dismissedDiscrepancyIds
          .filter(
            (id: unknown): id is string =>
              typeof id === "string" && id.trim().length > 0
          )
          .map((id: string) => id.trim())
      : [];

    return NextResponse.json({
      ok: true,
      modelUsed,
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
    });
  } catch (err: unknown) {
    const errMsg =
      err instanceof Error ? err.message : "Gagal menghubungi Penguji AI.";
    return NextResponse.json(
      { ok: false, error: cleanText(errMsg) },
      { status: 502 }
    );
  }
}
