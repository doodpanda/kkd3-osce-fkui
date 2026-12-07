import { NextRequest, NextResponse } from "next/server";

const FALLBACK_MODELS = [
  "zai-org/GLM-5.4",
  "moonshotai/Kimi-K3.1-Pro",
  "MiniMaxAI/MiniMax-M3.1-Flash",
  "deepseek-ai/DeepSeek-V4.1-Flash-1017"
];

function cleanText(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(/\u2014/g, " - ").replace(/\s{2,}/g, " ").trim();
}

function extractJson(raw: string): any {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const text = (fenced ? fenced[1] : raw).trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function callNebius(messages: Array<{ role: string; content: string }>, customKey?: string, customModel?: string) {
  const baseUrl = (process.env.NEBIUS_BASE_URL || "https://api.tokenfactory.us-north1.nebius.com/v1").replace(/\/+$/, "");
  const apiKey = (customKey || process.env.NEBIUS_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error("NEBIUS_API_KEY belum diset di environment server maupun Pengaturan AI.");
  }
  const models = Array.from(new Set([customModel || process.env.NEBIUS_MODEL || "zai-org/GLM-5.4", ...FALLBACK_MODELS]));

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
          max_tokens: 2400,
          temperature: 0.2,
          reasoning_effort: "low",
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
    } catch (e: any) {
      errors.push(`${model}: ${e?.message || "error"}`);
    }
  }
  throw new Error(errors.join(" | "));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action = "evaluate", stationTitle, caseSummary, tilikItems, performedActions, discrepancies, essayText, vivaHistory, studentReply, apiKey, model } = body;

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
        verdict: parsed.verdict || "Kurang Lengkap",
        reply: cleanText(parsed.reply || parsed.explanation || parsed.feedback || "Jawaban dicatat."),
        nextQuestion: cleanText(parsed.nextQuestion || "")
      });
    }

    const system = [
      "Anda adalah Penguji Resmi OSCE KKD 3 FKUI.",
      "PRINSIP PENILAIAN PENTING: JANGAN over-detailed atau mengada-ada di luar daftar tilik! Nilai HANYA berdasarkan poin-poin ringkas di `tilikItems`, log tindakan nyata mahasiswa (`performedActions`), catatan ketidaksesuaian/bypass (`discrepancies`), dan teks `essayText` mahasiswa.",
      "Untuk stasiun Radiologi: selain Salam & tindakan fisik awal, seluruh pelaporan dinilai dari `essayText` secara proporsional sesuai checkpoint tilik saja (tidak perlu menuntut rincian berlebih di luar tilik).",
      "Skor tiap baris tilik adalah 0 (tidak dilakukan/salah fatal), 1 (kurang lengkap/urutan terbalik/lupa prasyarat), atau 2 (tepat sesuai tilik). Catatan per baris maksimal 1 kalimat pendek.",
      "DILARANG memakai karakter em-dash atau emoji apa pun.",
      'Kembalikan HANYA JSON valid: {"rowGrades":[{"tilikId":"...","score":0,"note":"..."}],"overallFeedback":"2-3 kalimat ringkas evaluasi penguji","vivaQuestion":"1 pertanyaan lisan singkat sesuai kasus"}'
    ].join("\n");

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

    return NextResponse.json({
      ok: true,
      modelUsed,
      rowGrades: Array.isArray(parsed.rowGrades)
        ? parsed.rowGrades.map((r: any) => ({
            tilikId: String(r.tilikId || ""),
            score: Math.max(0, Math.min(2, Math.round(Number(r.score) || 0))),
            note: cleanText(r.note || "")
          }))
        : [],
      overallFeedback: cleanText(parsed.overallFeedback || ""),
      vivaQuestion: cleanText(parsed.vivaQuestion || "")
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: cleanText(err?.message || "Gagal menghubungi Penguji AI.") },
      { status: 502 }
    );
  }
}
