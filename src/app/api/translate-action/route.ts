import { NextRequest, NextResponse } from "next/server";
import { getStationById } from "@/data/stations-index";
import {
  buildNeutralActionNarrative,
  stripForbiddenChars,
  translateFreeTextLocally
} from "@/lib/local-action-nlu";
import type { OsceRoomState, StationDefinition } from "@/types/osce";

const FAST_TRANSLATE_MODELS = [
  "MiniMaxAI/MiniMax-M3.1-Flash",
  "zai-org/GLM-5.4",
  "deepseek-ai/DeepSeek-V4.1-Flash-1017"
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

  const availableMap = new Map(
    station.availableActions.map((a) => [a.id, a])
  );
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

    // Enforce sterile vs non-sterile glove distinction when student didn't specify "steril"
    if (
      hasBothGloves &&
      id === "pakai_handscoen_steril" &&
      !sterileMentioned
    ) {
      id = "pakai_handscoen_bersih";
    }

    // Enforce closing handwash if hands were already washed earlier in session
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

  const availableMap = new Map(
    station.availableActions.map((a) => [a.id, a])
  );
  const baselinePosCount = baselineActionIds.filter(
    (id) => Boolean(availableMap.get(id)?.setsPosition)
  ).length;
  const baselineHwCount = baselineActionIds.filter(
    (id) => Boolean(availableMap.get(id)?.setsHandwash)
  ).length;

  const merged = [...llmActionIds];
  let cursor = 0;

  for (let j = 0; j < baselineActionIds.length; j += 1) {
    const baseId = baselineActionIds[j];
    const baseAct = availableMap.get(baseId);
    if (!baseAct) continue;

    // Locate baseId at or after cursor (or anywhere for non-position actions)
    const foundAt = baseAct.setsPosition
      ? merged.indexOf(baseId, cursor)
      : merged.indexOf(baseId);
    if (foundAt !== -1) {
      if (foundAt >= cursor) {
        cursor = foundAt + 1;
      }
      continue;
    }

    // Conflict guards: skip if LLM already selected a mutually-exclusive counterpart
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

    // Anchor chronologically before the earliest subsequent baseline item present in merged, or at cursor
    let insertAt = cursor;
    for (let k = j + 1; k < baselineActionIds.length; k += 1) {
      const nextIdx = merged.indexOf(baselineActionIds[k], cursor);
      if (nextIdx !== -1) {
        insertAt = nextIdx;
        break;
      }
    }

    // Avoid back-to-back duplicate position actions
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

async function callNebiusTranslator(params: {
  station: StationDefinition;
  userText: string;
  currentRoomState?: OsceRoomState;
  baselineActionIds: string[];
  customKey?: string;
  customModel?: string;
}): Promise<{
  parsed: Record<string, unknown>;
  modelUsed: string;
}> {
  const {
    station,
    userText,
    currentRoomState,
    baselineActionIds,
    customKey,
    customModel
  } = params;

  const baseUrl = (
    process.env.NEBIUS_BASE_URL ||
    "https://api.tokenfactory.us-north1.nebius.com/v1"
  ).replace(/\/+$/, "");

  const apiKey = (customKey || process.env.NEBIUS_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error("NEBIUS_API_KEY tidak tersedia.");
  }

  const trimmedModel = (customModel || "").trim();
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
    "   - Banyak `label` di `availableActions` merangkum beberapa sub-detail sekaligus (misal 'Auskultasi Katup Aorta ... Sambil Raba Karotis' atau 'Kembangkan Balon dengan Aquabidest ... & Sambung Urine Bag'). Jika mahasiswa menyebut tindakan intinya saja (misal 'auskultasi katup aorta' atau 'isi balon aquabidest'), TETAP petakan ke ID tersebut.",
    "   - Perhatikan `localBaselineHintIds` sebagai referensi sinonim klinis lokal: jangan membuang ID yang memang disebut eksplisit di `userText`.",
    "2. DILARANG KERAS menambahkan sendiri langkah prasyarat lain yang sama sekali TIDAK disebutkan mahasiswa! Contoh: jika mahasiswa hanya menulis 'saya palpasi perut kanan bawah', kembalikan HANYA `[\"palpasi_mcburney\"]` tanpa menambah cuci tangan, informed consent, posisi, atau auskultasi.",
    "3. Perhatikan pembedaan klinis secara ketat:",
    "   - Sarung tangan: pada stasiun yang memiliki `pakai_handscoen_steril` dan `pakai_handscoen_bersih` (seperti kateter atau bss), jika mahasiswa hanya menulis 'pakai handscoen' atau 'pakai sarung tangan' TANPA kata 'steril'/'aseptik'/'bedah', WAJIB petakan ke `pakai_handscoen_bersih`!",
    "   - Jebakan prosedur (`isTrapAction: true`): petakan ke ID trap HANYA jika mahasiswa benar-benar melakukan kesalahan tersebut (misal isi balon pakai NaCl, pegang laringoskop tangan kanan, ungkit gigi atas, oles vaselin/minyak di NGT, suntik lidokain tanpa aspirasi, pegang jarum dengan jari, pasang film terbalik, kecepatan 50 mm/s). Jika mahasiswa menulis kalimat negasi yang benar seperti 'tanpa mengungkit gigi' atau 'bukan vaselin', JANGAN pilih ID trap!",
    "   - Posisi pasien: bedakan secara presisi antara berbaring telentang datar vs tekuk/fleksi lutut, duduk tegak, setengah duduk/semi-fowler, miring kiri/LLD/Sims, dorsal recumbent/litotomi, atau sniffing/head-tilt chin-lift.",
    "   - Cuci tangan: gunakan `cuci_tangan_awal` di awal pemeriksaan (saat `handWashed` masih false), dan `cuci_tangan_akhir` di akhir pemeriksaan atau bila `handWashed` sudah true.",
    "4. `narrative` harus berupa 1 kalimat netral deskriptif tentang aksi 3D yang dijalankan, TANPA memberi peringatan, TANPA menyebut kata 'trap'/'jebakan'/'salah'/'seharusnya', TANPA karakter em-dash, dan TANPA emoji.",
    "5. `unrecognizedNote` diisi string kosong `\"\"` bila `actionIds` tidak kosong. Bila `actionIds` kosong, beri saran cara menulis kalimat tindakan langsung tanpa membocorkan jawaban daftar tilik.",
    'Kembalikan HANYA JSON valid: {"actionIds":["..."],"narrative":"...","unrecognizedNote":""}'
  ].join("\n");

  const userPayload = JSON.stringify({
    stationId: station.id,
    stationTitle: stripForbiddenChars(station.title),
    userText: stripForbiddenChars(userText),
    roomContext: currentRoomState
      ? {
          patientPosition: currentRoomState.patientPosition,
          handWashed: currentRoomState.handWashed,
          gloveState: currentRoomState.gloveState,
          clothingExposed: currentRoomState.clothingExposed,
          visualFlags: currentRoomState.visualFlags
        }
      : undefined,
    localBaselineHintIds: baselineActionIds,
    availableActions
  });

  const errors: string[] = [];
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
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
          narrative: "Stasiun OSCE tidak ditemukan.",
          unrecognizedNote: "",
          usedAi: false,
          error: "Stasiun OSCE tidak ditemukan."
        },
        { status: 400 }
      );
    }

    const cleanedText = stripForbiddenChars(userText);
    const localBaseline = translateFreeTextLocally({
      station,
      userText: cleanedText,
      currentRoomState,
      performedActionIds
    });

    if (!cleanedText) {
      return NextResponse.json({
        ok: true,
        actionIds: [],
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
        userText: cleanedText,
        currentRoomState,
        baselineActionIds: localBaseline.actionIds,
        customKey: apiKey,
        customModel: model
      });

      let finalActionIds = sanitizeAndGuardActionIds({
        station,
        rawIds: parsed.actionIds,
        userText: cleanedText,
        currentRoomState
      });

      // Merge any deterministic local baseline clause match that a fast flash LLM accidentally omitted
      finalActionIds = mergeWithLocalBaseline({
        station,
        llmActionIds: finalActionIds,
        baselineActionIds: localBaseline.actionIds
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
