import {
  buildNeutralActionNarrative,
  stripForbiddenChars,
  translateFreeTextLocally
} from "@/lib/local-action-nlu";
import type { OsceRoomState, StationDefinition } from "@/types/osce";

const NEBIUS_DIRECT_URL = "https://api.tokenfactory.us-north1.nebius.com/v1/chat/completions";

const FAST_TRANSLATE_MODELS = [
  "MiniMaxAI/MiniMax-M3.1-Flash",
  "zai-org/GLM-5.4",
  "deepseek-ai/DeepSeek-V4.1-Flash-1017"
];

const EXAMINER_FALLBACK_MODELS = [
  "zai-org/GLM-5.4",
  "moonshotai/Kimi-K3.1-Pro",
  "MiniMaxAI/MiniMax-M3.1-Flash",
  "deepseek-ai/DeepSeek-V4.1-Flash-1017"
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

function userExplicitlyMentionedSterile(userText: string): boolean {
  const lower = stripForbiddenChars(userText).toLowerCase();
  const re = /\b(?:steril|aseptik|bedah|tanpa\s+sentuh\s+sisi\s+luar)\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(lower)) !== null) {
    const prefix = lower.slice(Math.max(0, m.index - 24), m.index);
    if (!/\b(?:non|tidak|bukan|tanpa)\s*[- ]?\s*$/.test(prefix)) {
      return true;
    }
  }
  return false;
}

function sanitizeAndGuardActionIds(params: {
  station: StationDefinition;
  rawIds: unknown;
  userText: string;
  currentRoomState?: OsceRoomState;
}): string[] {
  const { station, rawIds, userText, currentRoomState } = params;
  if (!Array.isArray(rawIds)) return [];

  const availableMap = new Map(station.availableActions.map((a) => [a.id, a]));
  const hasBothGloves =
    availableMap.has("pakai_handscoen_steril") &&
    availableMap.has("pakai_handscoen_bersih");
  const sterileMentioned = userExplicitlyMentionedSterile(userText);
  const explicitInitialHw = /\b(?:awal|sebelum)\b/i.test(userText);

  const result: string[] = [];
  const seenNonPos = new Set<string>();
  let lastPosId: string | null = null;

  for (const raw of rawIds) {
    if (typeof raw !== "string") continue;
    let id = raw.trim();
    if (!availableMap.has(id)) continue;

    if (hasBothGloves && id === "pakai_handscoen_steril" && !sterileMentioned) {
      id = "pakai_handscoen_bersih";
    }

    if (
      id === "cuci_tangan_awal" &&
      currentRoomState?.handWashed &&
      !explicitInitialHw &&
      availableMap.has("cuci_tangan_akhir")
    ) {
      id = "cuci_tangan_akhir";
    }

    const act = availableMap.get(id)!;
    if (act.setsPosition) {
      if (lastPosId === id) continue;
      lastPosId = id;
    } else {
      if (seenNonPos.has(id)) continue;
      seenNonPos.add(id);
    }

    result.push(id);
  }

  return result;
}

function mergeWithLocalBaseline(params: {
  station: StationDefinition;
  llmActionIds: string[];
  baselineActionIds: string[];
}): string[] {
  const { station, llmActionIds, baselineActionIds } = params;
  if (baselineActionIds.length === 0) return llmActionIds;
  if (llmActionIds.length === 0) return [...baselineActionIds];

  const availableMap = new Map(station.availableActions.map((a) => [a.id, a]));
  const baselinePosCount = baselineActionIds.filter((id) =>
    Boolean(availableMap.get(id)?.setsPosition)
  ).length;
  const baselineHwCount = baselineActionIds.filter((id) =>
    Boolean(availableMap.get(id)?.setsHandwash)
  ).length;

  const merged = [...llmActionIds];
  let cursor = 0;

  for (let j = 0; j < baselineActionIds.length; j += 1) {
    const baseId = baselineActionIds[j];
    const baseAct = availableMap.get(baseId);
    if (!baseAct) continue;

    const foundAt = baseAct.setsPosition
      ? merged.indexOf(baseId, cursor)
      : merged.indexOf(baseId);
    if (foundAt !== -1) {
      if (foundAt >= cursor) {
        cursor = foundAt + 1;
      }
      continue;
    }

    const hasGloveConflict =
      Boolean(baseAct.setsGlove) &&
      merged.some((mId) => {
        const mAct = availableMap.get(mId);
        return (
          Boolean(mAct?.setsGlove) &&
          (baseAct.setsGlove === "bare") === (mAct?.setsGlove === "bare")
        );
      });
    if (hasGloveConflict) continue;

    const hasPosConflict =
      Boolean(baseAct.setsPosition) &&
      baselinePosCount <= 1 &&
      merged.some((mId) => Boolean(availableMap.get(mId)?.setsPosition));
    if (hasPosConflict) continue;

    const hasHwConflict =
      Boolean(baseAct.setsHandwash) &&
      baselineHwCount <= 1 &&
      merged.some((mId) => Boolean(availableMap.get(mId)?.setsHandwash));
    if (hasHwConflict) continue;

    const hasTrapCounterpart = merged.some((mId) => {
      const mAct = availableMap.get(mId);
      return (
        Boolean(mAct) &&
        Boolean(mAct?.isTrapAction) !== Boolean(baseAct.isTrapAction) &&
        mAct?.sceneTarget === baseAct.sceneTarget
      );
    });
    if (hasTrapCounterpart) continue;

    let insertAt = cursor;
    for (let k = j + 1; k < baselineActionIds.length; k += 1) {
      const nextIdx = merged.indexOf(baselineActionIds[k], cursor);
      if (nextIdx !== -1) {
        insertAt = nextIdx;
        break;
      }
    }

    if (
      baseAct.setsPosition &&
      ((insertAt > 0 && merged[insertAt - 1] === baseId) ||
        merged[insertAt] === baseId)
    ) {
      continue;
    }

    merged.splice(insertAt, 0, baseId);
    cursor = insertAt + 1;
  }

  return merged;
}

export async function translateActionDirectBrowser(params: {
  station: StationDefinition;
  userText: string;
  currentRoomState?: OsceRoomState;
  performedActionIds?: string[];
  apiKey: string;
  model?: string;
}): Promise<{
  actionIds: string[];
  narrative: string;
  unrecognizedNote: string;
  usedAi: boolean;
  modelUsed?: string;
}> {
  const { station, userText, currentRoomState, performedActionIds, apiKey, model } = params;
  const trimmedKey = apiKey.trim();
  const cleanedText = stripForbiddenChars(userText);

  const localBaseline = translateFreeTextLocally({
    station,
    userText: cleanedText,
    currentRoomState,
    performedActionIds
  });

  if (!trimmedKey || !cleanedText) {
    return {
      actionIds: localBaseline.actionIds,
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
      ...(trimmedModel && FAST_TRANSLATE_MODELS.includes(trimmedModel)
        ? [trimmedModel]
        : []),
      ...FAST_TRANSLATE_MODELS,
      ...(trimmedModel ? [trimmedModel] : [])
    ])
  );

  const availableActions = station.availableActions.map((a) => ({
    id: a.id,
    label: stripForbiddenChars(a.label),
    category: a.category,
    isTrapAction: Boolean(a.isTrapAction)
  }));

  const systemPrompt = [
    "Anda adalah mesin NLU penerjemah tindakan bebas Bahasa Indonesia ke animasi ruang OSCE 3D FKUI.",
    "ATURAN WAJIB:",
    "1. Petakan SETIAP tindakan yang ditulis atau diinstruksikan mahasiswa di `userText` ke dalam `actionIds` dalam URUTAN KRONOLOGIS persis sesuai kalimat mahasiswa.",
    "   - Jika satu kalimat menyebutkan beberapa objek berurutan (misal 'auskultasi katup mitral lalu katup aorta', atau 'palpasi hepar, limpa, dan McBurney'), petakan SEMUA objek yang disebutkan secara berurutan!",
    "   - Banyak `label` di `availableActions` merangkum beberapa sub-detail sekaligus. Jika mahasiswa menyebut tindakan intinya saja, TETAP petakan ke ID tersebut.",
    "   - Perhatikan `localBaselineHintIds` sebagai referensi sinonim klinis lokal: jangan membuang ID yang memang disebut eksplisit di `userText`.",
    "2. DILARANG KERAS menambahkan sendiri langkah prasyarat lain yang sama sekali TIDAK disebutkan mahasiswa! Contoh: jika mahasiswa hanya menulis 'saya palpasi perut kanan bawah', kembalikan HANYA `[\"palpasi_mcburney\"]` tanpa menambah cuci tangan, informed consent, posisi, atau auskultasi.",
    "3. Perhatikan pembedaan klinis secara ketat:",
    "   - Sarung tangan: pada stasiun yang memiliki `pakai_handscoen_steril` dan `pakai_handscoen_bersih`, jika mahasiswa hanya menulis 'pakai handscoen' atau 'pakai sarung tangan' TANPA kata 'steril'/'aseptik'/'bedah', WAJIB petakan ke `pakai_handscoen_bersih`!",
    "   - Jebakan prosedur (`isTrapAction: true`): petakan ke ID trap HANYA jika mahasiswa benar-benar melakukan kesalahan tersebut. Jika mahasiswa menulis kalimat negasi yang benar seperti 'tanpa mengungkit gigi' atau 'bukan vaselin', JANGAN pilih ID trap!",
    "   - Posisi pasien: bedakan secara presisi antara berbaring telentang datar vs tekuk/fleksi lutut, duduk tegak, setengah duduk/semi-fowler, miring kiri/LLD/Sims, dorsal recumbent/litotomi, atau sniffing/head-tilt chin-lift.",
    "   - Cuci tangan: gunakan `cuci_tangan_awal` di awal pemeriksaan (saat `handWashed` masih false), dan `cuci_tangan_akhir` di akhir pemeriksaan atau bila `handWashed` sudah true.",
    "4. `narrative` harus berupa 1 kalimat netral deskriptif tentang aksi 3D yang dijalankan, TANPA memberi peringatan, TANPA menyebut kata 'trap'/'jebakan'/'salah'/'seharusnya', TANPA karakter em-dash, dan TANPA emoji.",
    "5. `unrecognizedNote` diisi string kosong `\"\"` bila `actionIds` tidak kosong. Bila `actionIds` kosong, beri saran cara menulis kalimat tindakan langsung tanpa membocorkan jawaban daftar tilik.",
    'Kembalikan HANYA JSON valid: {"actionIds":["..."],"narrative":"...","unrecognizedNote":""}'
  ].join("\n");

  const userPayload = JSON.stringify({
    stationId: station.id,
    stationTitle: stripForbiddenChars(station.title),
    userText: cleanedText,
    roomContext: currentRoomState
      ? {
          patientPosition: currentRoomState.patientPosition,
          handWashed: currentRoomState.handWashed,
          gloveState: currentRoomState.gloveState,
          clothingExposed: currentRoomState.clothingExposed,
          visualFlags: currentRoomState.visualFlags
        }
      : undefined,
    localBaselineHintIds: localBaseline.actionIds,
    availableActions
  });

  for (const candidateModel of models) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 14000);
      const res = await fetch(NEBIUS_DIRECT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${trimmedKey}`
        },
        body: JSON.stringify({
          model: candidateModel,
          max_tokens: 900,
          temperature: 0.1,
          reasoning_effort: "low",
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

      let finalActionIds = sanitizeAndGuardActionIds({
        station,
        rawIds: parsed.actionIds,
        userText: cleanedText,
        currentRoomState
      });

      finalActionIds = mergeWithLocalBaseline({
        station,
        llmActionIds: finalActionIds,
        baselineActionIds: localBaseline.actionIds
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
  overallFeedback?: string;
  vivaQuestion?: string;
}> {
  const trimmedKey = (payload.apiKey || "").trim();
  if (!trimmedKey) {
    return { ok: false };
  }

  const models = Array.from(
    new Set([payload.model || "zai-org/GLM-5.4", ...EXAMINER_FALLBACK_MODELS])
  );

  const system =
    payload.action === "viva"
      ? [
          "Anda adalah Penguji OSCE KKD 3 FKUI.",
          "Berikan tanggapan singkat, padat, langsung ke poin tilik (maksimal 2-3 kalimat, tidak bertele-tele, tanpa em-dash, tanpa emoji).",
          'Kembalikan HANYA JSON: {"verdict":"Tepat|Kurang Lengkap|Perlu Koreksi","reply":"...","nextQuestion":"..."}'
        ].join("\n")
      : [
          "Anda adalah Penguji Resmi OSCE KKD 3 FKUI.",
          "PRINSIP PENILAIAN PENTING: JANGAN over-detailed atau mengada-ada di luar daftar tilik! Nilai HANYA berdasarkan poin-poin ringkas di `tilikItems`, log tindakan nyata mahasiswa (`performedActions`), catatan ketidaksesuaian/bypass (`discrepancies`), dan teks `essayText` mahasiswa.",
          "Untuk stasiun Radiologi: selain Salam & tindakan fisik awal, seluruh pelaporan dinilai dari `essayText` secara proporsional sesuai checkpoint tilik saja (tidak perlu menuntut rincian berlebih di luar tilik).",
          "Skor tiap baris tilik adalah 0 (tidak dilakukan/salah fatal), 1 (kurang lengkap/urutan terbalik/lupa prasyarat), atau 2 (tepat sesuai tilik). Catatan per baris maksimal 1 kalimat pendek.",
          "DILARANG memakai karakter em-dash atau emoji apa pun.",
          'Kembalikan HANYA JSON valid: {"rowGrades":[{"tilikId":"...","score":0,"note":"..."}],"overallFeedback":"2-3 kalimat ringkas evaluasi penguji","vivaQuestion":"1 pertanyaan lisan singkat sesuai kasus"}'
        ].join("\n");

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
      const timer = window.setTimeout(() => controller.abort(), 32000);
      const res = await fetch(NEBIUS_DIRECT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${trimmedKey}`
        },
        body: JSON.stringify({
          model: candidateModel,
          max_tokens: 2400,
          temperature: 0.2,
          reasoning_effort: "low",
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
          verdict: typeof parsed.verdict === "string" ? parsed.verdict : "Kurang Lengkap",
          reply: cleanText(parsed.reply || parsed.explanation || parsed.feedback || "Jawaban dicatat."),
          nextQuestion: cleanText(parsed.nextQuestion || "")
        };
      }

      return {
        ok: true,
        modelUsed: candidateModel,
        rowGrades: Array.isArray(parsed.rowGrades)
          ? parsed.rowGrades.map((r: unknown) => {
              const row = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
              return {
                tilikId: String(row.tilikId || ""),
                score: Math.max(0, Math.min(2, Math.round(Number(row.score) || 0))),
                note: cleanText(row.note || "")
              };
            })
          : [],
        overallFeedback: cleanText(parsed.overallFeedback || ""),
        vivaQuestion: cleanText(parsed.vivaQuestion || "")
      };
    } catch {
      // Try next fallback model
    }
  }

  return { ok: false };
}
