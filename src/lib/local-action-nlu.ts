import type {
  ClinicalCaseScenario,
  OsceRoomState,
  StationAction,
  StationDefinition,
  StationId
} from "@/types/osce";

export interface LocalTranslateParams {
  station: StationDefinition;
  activeCase?: ClinicalCaseScenario;
  userText: string;
  currentRoomState?: OsceRoomState;
  performedActionIds?: string[];
}

export interface LocalTranslateResult {
  actionIds: string[];
  stepReadouts: Record<string, string>;
  narrative: string;
  unrecognizedHint?: string;
}

export interface TranslateActionApiResponse {
  ok: boolean;
  actionIds: string[];
  stepReadouts?: Record<string, string>;
  narrative: string;
  unrecognizedNote: string;
  usedAi: boolean;
  modelUsed?: string;
  error?: string;
}

interface MatchContext {
  station: StationDefinition;
  currentRoomState?: OsceRoomState;
  seenHandwash: boolean;
  seenExamOrTool: boolean;
  seenClosing: boolean;
}

interface ActionMatchRule {
  actionId: string;
  patterns: RegExp[];
  priority?: number;
  suppressInClause?: string[];
  guard?: (clause: string, ctx: MatchContext) => boolean;
}

interface ClauseCandidate {
  actionId: string;
  index: number;
  priority: number;
  actionOrder: number;
  suppressInClause: string[];
}

const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}]/gu;

export function stripForbiddenChars(text: string): string {
  if (typeof text !== "string") return "";
  return text
    .replace(/[\u2014\u2013]/g, "-")
    .replace(EMOJI_REGEX, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function normalizeIndonesianClinicalStt(raw: string): string {
  let s = stripForbiddenChars(raw);
  if (!s) return "";

  // Common id-ID Web Speech API clinical phonetic substitutions
  s = s.replace(/\bcolok\s+(?:dulu|duber|kubur|lubur)\b/gi, "colok dubur");
  s = s.replace(
    /\bpola\s+atas\s+(?:poster|postat|prostat)\s+telaga\b/gi,
    "pole atas prostat teraba"
  );
  s = s.replace(/\b(?:pola|pol|pul)\s+atas\b/gi, "pole atas");
  s = s.replace(/\btelaga\b/gi, "teraba");
  s = s.replace(/\b(?:postat|poster|prostad|prostata)\b/gi, "prostat");
  s = s.replace(
    /\b(?:sprinkle|spingter|spinter|spincher|fingter|sfinkter)\b/gi,
    "sfingter"
  );
  s = s.replace(/\bjahe\b/gi, "jari");
  s = s.replace(/\busaha\b/gi, "saya");
  s = s.replace(/\bpemaksaan\b/gi, "pemeriksaan");
  s = s.replace(/\bmemaksakan\b/gi, "memeriksa");
  s = s.replace(/\blama\s+lengkap\b/gi, "nama lengkap");
  s = s.replace(
    /\blama\s+((?:dan|serta)\s+(?:tanggal|tgl|usia|umur))/gi,
    "nama $1"
  );
  s = s.replace(/\blama\s+(tanggal\s+lahir|tgl\s+lahir)/gi, "nama $1");

  // "lampu" -> "ampula" only in rectal/ampula context (never lampu tindakan/operasi/laringoskop/baca)
  s = s.replace(
    /\blampu\s+(rekti|rektum|recti|(?:tidak\s+)?kolaps)\b/gi,
    "ampula $1"
  );
  s = s.replace(
    /\b(sfingter|mukosa|prostat)\b([^.!?\n]{0,42}?)\blampu\b(?!\s+(?:tindakan|operasi|prosedur|laringoskop|baca))/gi,
    "$1$2ampula"
  );
  s = s.replace(
    /\blampu\b(?!\s+(?:tindakan|operasi|prosedur|laringoskop|baca))([^.!?\n]{0,32}?)\b(kolaps|rekti|rektum)\b/gi,
    "ampula$1$2"
  );

  // Common Indonesian clinical spelling & STT variants
  s = s.replace(/\bbernafas\b/gi, "bernapas");
  s = s.replace(/\bpernafasan\b/gi, "pernapasan");
  s = s.replace(/\bnafas\b/gi, "napas");
  s = s.replace(/\b(?:jelly|jelli)\b/gi, "jeli");
  s = s.replace(/\bkassa\b/gi, "kasa");
  s = s.replace(
    /\b(?:handscoon|handscone|henskun|handskun)\b/gi,
    "handscoen"
  );

  return s.replace(/\s{2,}/g, " ").trim();
}

const DIRECT_CONSENT_QUESTION_REGEX =
  /\b(?:(?:apakah|apa|kiranya)\s+(?:bapak|ibu|pak|bu|adik|kak|kakak|saudara|pasien|keluarga)\s+(?:bersedia|setuju|berkenan|mengizinkan|boleh|keberatan)|(?:boleh(?:kah)?|izinkan)\s+(?:saya|kami|dokter)\s+(?:melakukan|periksa|memeriksa|mulai|memulai|pasang|memasang)|(?:bapak|ibu|pak|bu)\s+(?:bersedia|setuju|berkenan)\s*(?:ya(?:\s+(?:pak|bu))?)?\s*\??\s*$)/i;

const NARRATIVE_CONSENT_ITEM_REGEX =
  /\b(?:(?:mohon|minta|meminta)\s+(?:informed\s+consent|inform\s+consent|persetujuan(?:\s+(?:bapak|ibu|pasien|keluarga|tindakan|pemeriksaan))?)|informed\s+consent|inform\s+consent)\b/i;

const FUTURE_CONSENT_EXPLANATION_REGEX =
  /\b(?:(?:jelaskan|menjelaskan)\s+(?:tujuan|prosedur|tahapan|indikasi|diagnosis|rencana|pemeriksaan|tindakan)|nanti\s+(?:(?:saya|kami|dokter|kita)\s+(?:akan\s+|izin\s+)?|(?:bapak|ibu|pasien)\s+(?:akan\s+|diminta\s+)|akan\s+(?:saya|kami|dilakukan|dimasukkan|dipasang|diperiksa))|(?:tujuan(?:nya)?|prosedur(?:nya)?|tahapan(?:nya)?)\s+(?:pemeriksaan\s+|tindakan\s+)?(?:ini\s+)?(?:adalah|yaitu|untuk)|mungkin\s+(?:nanti\s+)?(?:akan\s+|agak\s+|sedikit\s+)+(?:terasa\s+)?(?:tidak\s+nyaman|kurang\s+nyaman|risih|mengganjal|nyeri|sakit))\b/i;

const ORAL_FINDINGS_REPORT_CLAUSE_REGEX =
  /\b(?:izin\s+melaporkan|saya\s+laporkan|melaporkan\s+hasil|laporan\s+hasil|(?:dari\s+)?hasil\s+pemeriksaan(?:\s+tadi|\s+fisik|\s+colok\s+dubur|\s+abdomen|\s+prekordial|\s+jantung|\s+uronefrologi)?\s+(?:didapatkan|ditemukan|teraba|terdengar|tampak|adalah|yaitu|normal)|kesimpulan\s+(?:hasil\s+)?pemeriksaan)\b/i;

export function splitByConsentHorizon(rawText: string): {
  preConsentText: string;
  postConsentText: string;
  hasConsentRequest: boolean;
} {
  const normalized = normalizeIndonesianClinicalStt(rawText);
  if (!normalized) {
    return { preConsentText: "", postConsentText: "", hasConsentRequest: false };
  }

  const directMatch = DIRECT_CONSENT_QUESTION_REGEX.exec(normalized);
  if (directMatch && typeof directMatch.index === "number") {
    const afterMatchStart = directMatch.index + directMatch[0].length;
    const tail = normalized.slice(afterMatchStart);
    const postTransition =
      /(?:[?!.\n]+\s*|\b(?:baik\s+(?:terima\s+kasih|bapak|ibu|pak|bu)|terima\s+kasih\s+(?:bapak|ibu|pak|bu)|kalau\s+begitu|selanjutnya\s+saya|lalu\s+saya|kemudian\s+saya)\b)/i.exec(
        tail
      );
    if (!postTransition) {
      return {
        preConsentText: normalized,
        postConsentText: "",
        hasConsentRequest: true
      };
    }
    const splitAt =
      afterMatchStart +
      postTransition.index +
      (/^[?!.\n]+\s*$/.test(postTransition[0]) ? postTransition[0].length : 0);
    return {
      preConsentText: normalized.slice(0, splitAt).trim(),
      postConsentText: normalized
        .slice(splitAt)
        .replace(/^[\s,.;:!?-]+/, "")
        .trim(),
      hasConsentRequest: true
    };
  }

  const narrativeMatch = NARRATIVE_CONSENT_ITEM_REGEX.exec(normalized);
  if (narrativeMatch && typeof narrativeMatch.index === "number") {
    const afterMatchStart = narrativeMatch.index + narrativeMatch[0].length;
    const tail = normalized.slice(afterMatchStart);
    const sepMatch =
      /(?:[.,;!?\n]+|->|=>|\b(?:lalu|kemudian|habis\s+itu|setelah\s+itu|selanjutnya|berikutnya|dilanjutkan\s+dengan|dilanjutkan|terus|lanjut)\b)/i.exec(
        tail
      );
    if (!sepMatch) {
      return {
        preConsentText: normalized,
        postConsentText: "",
        hasConsentRequest: true
      };
    }
    const splitAt = afterMatchStart + sepMatch.index;
    return {
      preConsentText: normalized.slice(0, splitAt).trim(),
      postConsentText: normalized
        .slice(splitAt)
        .replace(
          /^(?:[\s,.;:!?-]+|->|=>|\b(?:lalu|kemudian|habis\s+itu|setelah\s+itu|selanjutnya|berikutnya|dilanjutkan\s+dengan|dilanjutkan|terus|lanjut)\b)+/i,
          ""
        )
        .trim(),
      hasConsentRequest: true
    };
  }

  return {
    preConsentText: "",
    postConsentText: normalized,
    hasConsentRequest: false
  };
}

export function isEntireUtteranceConsentOnly(rawText: string): boolean {
  const normalized = normalizeIndonesianClinicalStt(rawText);
  if (!normalized) return false;
  const horizon = splitByConsentHorizon(normalized);
  if (horizon.hasConsentRequest) {
    if (!horizon.postConsentText) return true;
    return !ACTION_VERB_PRESENCE_REGEX.test(
      horizon.postConsentText.toLowerCase()
    );
  }
  // Future explanation without post-consent transition (e.g. voice chunk cut off before "apakah bapak bersedia")
  if (
    FUTURE_CONSENT_EXPLANATION_REGEX.test(normalized) &&
    !/\b(?:lalu\s+saya|kemudian\s+saya|selanjutnya\s+saya|sekarang\s+saya\s+(?:cuci|pakai|memakai|masukkan|memasukkan|inspeksi|palpasi|auskultasi|perkusi))\b/i.test(
      normalized
    )
  ) {
    return true;
  }
  return false;
}

export function buildNeutralActionNarrative(
  station: StationDefinition,
  actionIds: string[]
): string {
  if (actionIds.length === 0) {
    return "Belum ada aksi ruang 3D yang cocok dengan kalimat tersebut.";
  }
  const labels = actionIds
    .map((id) => {
      const act = station.availableActions.find((a) => a.id === id);
      return act ? stripForbiddenChars(act.shortLabel || act.label) : id;
    })
    .filter(Boolean);

  if (labels.length === 1) {
    return stripForbiddenChars(`Menjalankan 1 aksi 3D: ${labels[0]}.`);
  }
  return stripForbiddenChars(
    `Menjalankan ${labels.length} aksi 3D berurutan: ${labels.join(" -> ")}.`
  );
}

const NEGATION_TAIL_REGEX =
  /\b(?:tanpa|tidak|jangan|hindari|menghindari|bukan|dilarang|enggak|gak|ga|belum|non)\s*(?:[-]\s*)?(?:perlu\s+|boleh\s+|usah\s+|sampai\s+|ikut\s+|melakukan\s+|memakai\s+|menggunakan\s+|pakai\s+)?$/;

const POSITIVE_PIVOT_REGEX = /\b(?:tetapi|tapi|namun|melainkan|kecuali)\b/;

function isMatchNegated(clause: string, matchIndex: number): boolean {
  if (matchIndex <= 0) return false;
  const windowStart = Math.max(0, matchIndex - 34);
  const prefix = clause.slice(windowStart, matchIndex);
  if (POSITIVE_PIVOT_REGEX.test(prefix)) {
    const parts = prefix.split(POSITIVE_PIVOT_REGEX);
    const afterPivot = parts[parts.length - 1] || "";
    return NEGATION_TAIL_REGEX.test(afterPivot);
  }
  if (NEGATION_TAIL_REGEX.test(prefix)) {
    return true;
  }
  // Check within 2 intervening words (e.g. "tanpa pernah mengungkit", "jangan sekali-kali pakai")
  return /\b(?:tanpa|tidak|jangan|hindari|bukan|dilarang|non)(?:[- ]+\w+){0,2}\s+$/.test(
    prefix
  );
}

function findEarliestValidMatch(
  clause: string,
  patterns: RegExp[]
): number | null {
  let bestIndex: number | null = null;
  for (const rawPattern of patterns) {
    const patternExpectsNegation =
      /\\b(?:tanpa|tidak)|\(\?:tanpa/.test(rawPattern.source);
    const flags = rawPattern.flags.includes("g")
      ? rawPattern.flags
      : `${rawPattern.flags}g`;
    const re = new RegExp(rawPattern.source, flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(clause)) !== null) {
      const idx = m.index;
      const matchedText = m[0] || "";
      const hasInternalNegation =
        !patternExpectsNegation &&
        /\b(?:tanpa|tidak|jangan|hindari|bukan|dilarang)\b/.test(matchedText);
      if (!isMatchNegated(clause, idx) && !hasInternalNegation) {
        if (bestIndex === null || idx < bestIndex) {
          bestIndex = idx;
        }
        break;
      }
      if (matchedText.length === 0) {
        re.lastIndex += 1;
      }
    }
  }
  return bestIndex;
}

function protectTextForSplitting(raw: string): string {
  let s = normalizeIndonesianClinicalStt(raw).toLowerCase();
  // Normalize common clinical abbreviations that contain periods or slashes
  s = s.replace(/(\d),(\d)/g, "$1.$2");
  s = s.replace(/(\d)\.(\d)/g, "$1__DOT__$2");
  s = s.replace(
    /\b(dr|tn|ny|nn|an|sdr|no|fls|fl|tab|caps|syr|gtt|auric|sin|dext|pc|ac|prn|ics|laas|lmcs|lmcd|lps|st|sp)\./g,
    "$1 "
  );
  s = s.replace(
    /\ba\.\s*(radialis|ulnaris|karotis|brakialis|femoralis|renalis|hepatika)\b/g,
    "arteri $1"
  );
  s = s.replace(/\bm\.\s*(rectus)\b/g, "muskulus $1");
  s = s.replace(/\bp\.c\.?/g, "pc");
  s = s.replace(/\ba\.c\.?/g, "ac");
  s = s.replace(/\bp\.r\.n\.?/g, "prn");
  s = s.replace(/\br\s*\/\s*l\b/g, "marker rl");
  s = s.replace(/\br\s*\//g, "resep_r ");
  s = s.replace(/\bmm\s*\/\s*(?:s|detik|dtk|sec)\b/g, "mms");
  s = s.replace(/\bmm\s*\/\s*mv\b/g, "mmmv");
  s = s.replace(/\bmg\s*\/\s*kg(?:bb)?\b/g, "mgkgbb");
  s = s.replace(/\bx\s*\/\s*menit\b/g, "xmenit");
  return s;
}

function restoreProtectedTokens(s: string): string {
  return s
    .replace(/__DOT__/g, ".")
    .replace(/[^a-z0-9\s.%+/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface ClauseSegment {
  stepIndex: number;
  text: string;
}

const STEP_SPLIT_REGEX =
  /(?:\r?\n|[.;!?]+|->|=>|\b(?:lalu|kemudian|habis\s+itu|setelah\s+itu|selanjutnya|berikutnya|dilanjutkan\s+dengan|dilanjutkan|terus|lanjut)\b)/i;

const ACTION_VERB_PRESENCE_REGEX =
  /\b(?:salam|selamat|assalamualaikum|permisi|halo|sapa|menyapa|perkenalkan|memperkenalkan|kenalkan|identitas|identifikasi|mengidentifikasi|nama|izin|consent|persetujuan|setuju|bersedia|jelaskan|menjelaskan|cuci|mencuci|wastafel|handrub|hangatkan|menghangatkan|gosok|menggosok|pakai|memakai|kenakan|mengenakan|gunakan|menggunakan|lepas|melepas|melepaskan|buka|membuka|membukakan|angkat|mengangkat|singkap|menyingkap|turunkan|menurunkan|tanggalkan|menanggalkan|paparkan|memaparkan|tirai|minta|meminta|instruksi|instruksikan|menginstruksikan|posisikan|memposisikan|atur|mengatur|tidur|tiduran|berbaring|baring|telentang|supine|duduk|miring|litotomi|dorsal|sniffing|tengadah|tekuk|menekuk|fleksi|inspeksi|menginspeksi|lihat|melihat|amati|mengamati|palpasi|mempalpasi|raba|meraba|tekan|menekan|kompresi|perkusi|memperkusi|ketok|mengetok|ketuk|mengetuk|auskultasi|mengauskultasi|dengar|mendengar|mendengarkan|pasang|memasang|nyalakan|menyalakan|oles|oleskan|mengoles|mengoleskan|bubuhkan|membubuhkan|lumasi|melumasi|licinkan|melicinkan|semprot|menyemprot|menyemprotkan|instilasi|masukkan|memasukkan|insersi|dorong|mendorong|kembangkan|mengembangkan|inflasi|isi|mengisi|suntik|menyuntik|menyuntikkan|infiltrasi|tusuk|menusuk|menusukkan|pungsi|memungsi|jepit|menjepit|simpul|menyimpul|ikat|mengikat|potong|memotong|gunting|menggunting|tutup|menutup|balut|membalut|fiksasi|memfiksasi|plester|memplester|ukur|mengukur|cek|mengecek|periksa|memeriksa|putar|memutar|tarik|menarik|bersihkan|membersihkan|seka|menyeka|verifikasi|memverifikasi|konfirmasi|mengkonfirmasi|mengonfirmasi|allen|ganjal|mengganjal|buang|membuang|keluarkan|mengeluarkan|simpan|menyimpan|taruh|menaruh|biarkan|membiarkan|kocok|mengocok|skrining|tanya|menanyakan|edukasi|mengedukasi|laporkan|melaporkan|lapor|sampaikan|menyampaikan|rapikan|merapikan)\b/;

const INHERITABLE_CLINICAL_VERB_REGEX =
  /\b(jelaskan\s+prosedur|jelaskan\s+tujuan|menjelaskan\s+prosedur|auskultasi|dengar|mendengarkan|perkusi|ketok|ketuk|palpasi|raba|meraba|inspeksi|pasang|memasang|edukasi)\b/;

function splitIntoChronologicalClauses(rawText: string): ClauseSegment[] {
  const protectedText = protectTextForSplitting(rawText);
  const rawSteps = protectedText
    .split(STEP_SPLIT_REGEX)
    .map((part) => part.trim())
    .filter(Boolean);

  const segments: ClauseSegment[] = [];
  rawSteps.forEach((stepStr, stepIndex) => {
    const commaParts = stepStr
      .split(/,+/)
      .map((p) => restoreProtectedTokens(p))
      .filter(Boolean);

    let inheritedVerb = "";
    for (const part of commaParts) {
      const verbMatch = part.match(INHERITABLE_CLINICAL_VERB_REGEX);
      if (verbMatch) {
        inheritedVerb = verbMatch[1];
        segments.push({ stepIndex, text: part });
      } else if (
        inheritedVerb &&
        (!ACTION_VERB_PRESENCE_REGEX.test(part) ||
          (inheritedVerb.startsWith("jelaskan") &&
            /\b(?:persetujuan|consent|setuju|bersedia)\b/.test(part)))
      ) {
        segments.push({ stepIndex, text: `${inheritedVerb} ${part}` });
      } else {
        if (ACTION_VERB_PRESENCE_REGEX.test(part)) {
          inheritedVerb = "";
        }
        segments.push({ stepIndex, text: part });
      }
    }
  });

  return segments;
}

function hasSterileSpecifier(clause: string): boolean {
  const re = /\b(?:steril|aseptik|bedah|tanpa\s+sentuh\s+sisi\s+luar)\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clause)) !== null) {
    if (!isMatchNegated(clause, m.index)) {
      return true;
    }
  }
  return false;
}

function buildUniversalRules(station: StationDefinition): ActionMatchRule[] {
  const hasBothGloves =
    station.availableActions.some((a) => a.id === "pakai_handscoen_steril") &&
    station.availableActions.some((a) => a.id === "pakai_handscoen_bersih");

  const hasSeparateLepasGlove = station.availableActions.some(
    (a) => a.id === "lepas_handscoen"
  );
  const hasSplitGreetingIdentity =
    station.availableActions.some((a) => a.id === "salam_perkenalan") &&
    station.availableActions.some((a) => a.id === "verifikasi_identitas");
  const hasRapikanPakaian = station.availableActions.some(
    (a) => a.id === "rapikan_pakaian_pasien"
  );

  const rules: ActionMatchRule[] = [
    // 1a. Greeting & Self-Introduction (atomic)
    {
      actionId: hasSplitGreetingIdentity ? "salam_perkenalan" : "salam_identitas",
      priority: 16,
      patterns: [
        /\b(?:selamat\s+(?:pagi|siang|sore|malam)|assalamualaikum|halo\s+(?:pak|bu|kak|adik)|permisi\s+(?:pak|bu|bapak|ibu)|menyapa|sapa\s+pasien|beri\s+salam|ucapkan\s+salam|\bsalam\b)/,
        /\b(?:perkenalkan|memperkenalkan\s+diri|kenalkan\s+(?:nama\s+)?saya|nama\s+saya\s+(?:dr|dokter|mahasiswa)|saya\s+(?:dr|dokter)\b)/
      ]
    },
    // 1b. Patient Identity Verification (atomic)
    {
      actionId: hasSplitGreetingIdentity ? "verifikasi_identitas" : "salam_identitas",
      priority: 17,
      patterns: [
        /\b(?:cek|mengecek|verifikasi|memverifikasi|konfirmasi|mengkonfirmasi|mengonfirmasi|tanya|menanyakan|sebutkan|menyebutkan|identifikasi|mengidentifikasi)\s+(?:identitas|nama|tanggal\s+lahir|tgl\s+lahir|umur|usia|alamat|rekam\s+medis|gelang)/,
        /\b(?:nama\s+lengkap(?:\s+(?:bapak|ibu|pasien|adik))?|nama\s+(?:bapak|ibu|adik|pasien)\s+siapa|siapa\s+nama\s+(?:bapak|ibu|adik|pasien)|nama\s+(?:dan|serta)\s+(?:tanggal\s+lahir|umur|usia)|tanggal\s+lahir(?:\s+(?:bapak|ibu|pasien))?|tgl\s+lahir|identitas\s+pasien|identifikasi\s+pasien|dengan\s+(?:bapak|ibu|saudara|adik)\s+siapa)/
      ]
    },

    // 2. Informed Consent (suppressed if "izin" is strictly clothing exposure or chaperone)
    {
      actionId: "informed_consent",
      priority: 14,
      patterns: [
        /\b(?:informed\s+consent|inform\s+consent|persetujuan\s+(?:tertulis|tindakan|pemeriksaan|pasien|keluarga)|(?:minta|meminta|mohon)\s+persetujuan)/,
        /\b(?:jelaskan|menjelaskan)\s+(?:tujuan|prosedur|tahapan|rencana\s+(?:tindakan|terapi|pengobatan|pemberian)|pemeriksaan|tindakan)/,
        /\b(?:(?:apakah|apa|kiranya)\s+(?:bapak|ibu|pak|bu|adik|kak|saudara|pasien|keluarga)\s+(?:bersedia|setuju|berkenan|mengizinkan|boleh)|pasien\s+(?:setuju|bersedia)|boleh(?:kah)?\s+(?:saya|kami)\s+(?:periksa|memeriksa|lakukan|melakukan|pasang|memasang))/,
        /\bnanti\s+(?:(?:saya|kami|dokter|kita)\s+akan|(?:bapak|ibu|pasien)\s+(?:akan|diminta))/,
        /\b(?:minta\s+izin|meminta\s+izin|izin)\s+(?:untuk\s+)?(?:periksa|memeriksa|pemeriksaan|melakukan|tindakan|pasang|memasang|ambil\s+darah|pungsi|jahit|intubasi|kateter|ngt|colok\s+dubur|rekam|baca\s+foto)/
      ]
    },

    // 3. Clothing Exposure & Privacy Curtain (opening, NOT re-dressing at closing)
    {
      actionId: "izin_buka_pakaian",
      priority: 24,
      suppressInClause: ["informed_consent"],
      guard: (clause) =>
        !/\b(?:pakai|memakai|kenakan|mengenakan|berpakaian|merapikan|rapikan)\b.{0,24}\b(?:kembali|lagi|pakaian|baju|kemeja|celana)\b/.test(
          clause
        ),
      patterns: [
        /\b(?:buka|membuka|membukakan|angkat|mengangkat|singkap|menyingkap|lepas|melepas|melepaskan|tanggalkan|menanggalkan|turunkan|menurunkan|gulung|menggulung)\b.{0,32}\b(?:baju|pakaian|kemeja|kaos|celana|pakaian\s+bawah|pakaian\s+atas|dada|penutup\s+luka)/,
        /\b(?:paparkan|memaparkan|ekspos)\b.{0,28}\b(?:dada|toraks|perut|abdomen|pinggang|pergelangan|area\s+luka|ekstremitas|genital|perianal|lipat\s+selangkangan|inguinal)/,
        /\b(?:tutup|menutup|pasang|memasang|tarik|menarik|jaga|menjaga)\s+(?:tirai|gorden|privasi)/
      ]
    },

    // 4. Handwashing: Initial vs Closing (strictly handwash only!)
    {
      actionId: "cuci_tangan_awal",
      priority: 18,
      guard: (clause, ctx) => {
        if (
          /\b(?:akhir|penutup|sesudah|setelah|selesai|pasca|kembali)\b/.test(
            clause
          ) ||
          /\b(?:lepas|melepas|melepaskan|buang|membuang)\b.{0,26}\b(?:handscoen|handschoen|hanskun|sarung\s+tangan|apd)\b/.test(
            clause
          )
        ) {
          return false;
        }
        if (/\b(?:awal|sebelum|terlebih\s+dahulu|dahulu|dulu|pertama)\b/.test(clause)) {
          return true;
        }
        if (ctx.seenClosing) return false;
        if (ctx.seenHandwash && ctx.seenExamOrTool) return false;
        if (ctx.currentRoomState?.handWashed) return false;
        return true;
      },
      patterns: [
        /\b(?:cuci\s+tangan|mencuci\s+tangan|handwash|hand\s+hygiene|handrub|kebersihan\s+tangan|6\s+langkah\s+who|ke\s+wastafel)/
      ]
    },
    {
      actionId: "cuci_tangan_akhir",
      priority: 18,
      guard: (clause, ctx) => {
        if (/\b(?:awal|sebelum|terlebih\s+dahulu)\b/.test(clause)) return false;
        if (
          /\b(?:akhir|penutup|sesudah|setelah|selesai|pasca|cuci\s+tangan\s+kembali|mencuci\s+tangan\s+kembali)\b/.test(
            clause
          )
        ) {
          return true;
        }
        if (
          /\b(?:lepas|melepas|melepaskan|buang|membuang)\b.{0,26}\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan|apd)\b/.test(
            clause
          )
        ) {
          return true;
        }
        if (ctx.seenClosing) return true;
        if (ctx.seenHandwash && ctx.seenExamOrTool) return true;
        if (ctx.currentRoomState?.handWashed) return true;
        return false;
      },
      patterns: [
        /\b(?:cuci\s+tangan|mencuci\s+tangan|handwash|hand\s+hygiene|handrub|kebersihan\s+tangan|6\s+langkah\s+who)/,
        ...(hasSeparateLepasGlove
          ? []
          : [
              /\b(?:lepas|melepas|melepaskan|buka|membuka|buang|membuang)\b.{0,26}\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan|apd)\b/
            ])
      ]
    },

    // 5. Hand Warming (pf-prekordial, pf-gastro)
    {
      actionId: "hangatkan_tangan",
      priority: 22,
      patterns: [
        /\b(?:hangatkan|menghangatkan|gosok|menggosok)\b.{0,28}\b(?:telapak\s+tangan|tangan|stetoskop|membran|diafragma)/
      ]
    },

    // 6. Removing Gloves (atomic)
    {
      actionId: "lepas_handscoen",
      priority: 30,
      suppressInClause: ["pakai_handscoen_bersih", "pakai_handscoen_steril"],
      patterns: [
        /\b(?:lepas|melepas|melepaskan|buka|membuka|buang|membuang)\b.{0,28}\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan|glove)\b/
      ]
    },

    // 7. Sterile Gloves vs Clean/Non-Sterile Gloves
    {
      actionId: "pakai_handscoen_steril",
      priority: 26,
      suppressInClause: ["pakai_handscoen_bersih"],
      guard: (clause) =>
        hasSterileSpecifier(clause) &&
        !/\b(?:lepas|melepas|melepaskan|buang|membuang|cek|mengecek|periksa|memeriksa|lihat|melihat|amati|mengamati)\b.{0,22}\b(?:handscoen|handschoen|hanskun|sarung\s+tangan)\b/.test(
          clause
        ),
      patterns: [
        /\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan|glove)\b/
      ]
    },
    {
      actionId: "pakai_handscoen_bersih",
      priority: 20,
      guard: (clause) => {
        if (
          /\b(?:lepas|melepas|melepaskan|buang|membuang|cek|mengecek|periksa|memeriksa|lihat|melihat|amati|mengamati)\b.{0,22}\b(?:handscoen|handschoen|hanskun|sarung\s+tangan)\b/.test(
            clause
          )
        ) {
          return false;
        }
        if (hasBothGloves && hasSterileSpecifier(clause)) {
          return false;
        }
        return true;
      },
      patterns: [
        /\b(?:pakai|memakai|kenakan|mengenakan|gunakan|menggunakan|pasang|memasang|ambil|mengambil)\b.{0,28}\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan|glove)\b/,
        /\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan)\s+(?:bersih|biasa|non\s*steril|non-steril|pemeriksaan|kotak)\b/,
        /^(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan)$/
      ]
    },

    // 8a. Re-dressing patient when dedicated action exists
    ...(hasRapikanPakaian
      ? [
          {
            actionId: "rapikan_pakaian_pasien",
            priority: 22,
            patterns: [
              /\b(?:pakai|memakai|kenakan|mengenakan|merapikan|rapikan)\b.{0,24}\b(?:pakaian|baju|kemeja|celana)(?:\s+kembali|\s+lagi)?\b/,
              /\bberpakaian\s+kembali\b/
            ]
          }
        ]
      : []),

    // 8b. Generic Closing / Education / Report
    {
      actionId: "edukasi_penutup",
      priority: 14,
      patterns: [
        ...(!hasRapikanPakaian
          ? [
              /\b(?:pakai|memakai|kenakan|mengenakan|merapikan|rapikan)\b.{0,24}\b(?:pakaian|baju|kemeja|celana)(?:\s+kembali|\s+lagi)?\b/,
              /\bberpakaian\s+kembali\b/
            ]
          : []),
        /\b(?:laporkan|melaporkan|sampaikan|menyampaikan)\s+(?:hasil|kesimpulan|ringkasan|temuan|kesan|laporan)/,
        ORAL_FINDINGS_REPORT_CLAUSE_REGEX,
        /\b(?:edukasi|mengedukasi)\s+(?:pasien|keluarga|penutup|perawatan)/,
        /\b(?:penutup\s+pemeriksaan|selesai\s+pemeriksaan\s+dan\s+lapor|terima\s+kasih\s+(?:pak|bu|bapak|ibu)\s+pemeriksaan\s+(?:sudah\s+|telah\s+)?selesai|pemeriksaan\s+(?:sudah\s+|telah\s+)?selesai)\b/
      ]
    }
  ];

  return rules;
}

const STATION_SPECIFIC_RULES: Record<StationId, ActionMatchRule[]> = {
  radiologi: [
    {
      actionId: "cek_formulir_permintaan",
      priority: 22,
      patterns: [
        /\b(?:cek|verifikasi|periksa|konfirmasi)\b.{0,28}\b(?:surat\s+pengantar|surat\s+permintaan|formulir\s+radiologi|6\s+komponen)/
      ]
    },
    {
      actionId: "jelaskan_indikasi_kontraindikasi_xray",
      priority: 21,
      patterns: [
        /\b(?:indikasi|kontraindikasi)\b.{0,24}\b(?:sinar-x|rontgen|radiologi|xray|foto)/,
        /\b(?:tanya|skrining|cek)\b.{0,22}\b(?:hamil|kehamilan|hpht)\b/
      ]
    },
    {
      actionId: "informed_consent",
      priority: 18,
      patterns: [/\b(?:tujuan\s+pembacaan\s+foto|izin\s+baca\s+foto)/]
    },
    {
      actionId: "pasang_film_terbalik_trap",
      priority: 35,
      suppressInClause: ["pasang_film_lightbox"],
      patterns: [
        /\b(?:pasang|letakkan|taruh|tempel)\b.{0,30}\b(?:film|foto|rontgen)\b.{0,30}\b(?:terbalik|tertukar)\b/,
        /\b(?:film|foto|marker)\b.{0,20}\b(?:terbalik|tertukar)\b/,
        /\btanpa\s+(?:cek|mengecek|memeriksa|melihat)\s+(?:orientasi\s+)?marker\b/
      ]
    },
    {
      actionId: "pasang_film_lightbox",
      priority: 22,
      guard: (clause) =>
        !/\b(?:rapikan|merapikan|matikan|mematikan|lepas|turunkan)\b.{0,24}\b(?:film|foto|iluminator|lightbox|viewing\s+box)\b/.test(
          clause
        ),
      patterns: [
        /\b(?:pasang|memasang|letakkan|taruh|tempel|gantung)\b.{0,28}\b(?:film|foto|rontgen|radiograf|sinar-x|xray)\b/,
        /\b(?:nyalakan|hidupkan)\b.{0,20}\b(?:iluminator|lightbox|viewing\s+box|lampu\s+baca)\b/,
        /\bsesuai\s+(?:orientasi\s+)?marker\b/
      ]
    },
    {
      actionId: "rapikan_iluminator",
      priority: 28,
      suppressInClause: ["pasang_film_lightbox"],
      patterns: [
        /\b(?:rapikan|merapikan|matikan|mematikan|lepas|turunkan)\b.{0,22}\b(?:film|foto|iluminator|lightbox|viewing\s+box)\b/
      ]
    },
    {
      actionId: "edukasi_penutup",
      priority: 20,
      patterns: [/\b(?:rencana\s+tindak\s+lanjut|ringkasan\s+hasil\s+foto)/]
    }
  ],

  "pf-prekordial": [
    {
      actionId: "instruksi_posisi_lutut_fleksi_salah",
      priority: 30,
      suppressInClause: ["instruksi_posisi_supine"],
      patterns: [
        /\b(?:tekuk|menekuk|fleksi|ditekuk|lipat)\b.{0,20}\blutut\b/,
        /\blutut\b.{0,20}\b(?:tekuk|ditekuk|fleksi|dilipat)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_lld",
      priority: 28,
      suppressInClause: ["instruksi_posisi_supine"],
      patterns: [
        /\b(?:miring\s+(?:ke\s+)?kiri|left\s+lateral\s+decubitus|\blld\b|dekubitus\s+lateral\s+kiri)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_duduk_salah",
      priority: 28,
      suppressInClause: ["instruksi_posisi_supine"],
      patterns: [
        /\b(?:posisi\s+duduk|duduk\s+tegak|minta\s+(?:pasien|bapak|ibu)\s+duduk|instruksikan\s+duduk)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_supine",
      priority: 18,
      patterns: [
        /\b(?:berbaring|tidur|tiduran|posisi|kembali)\s+(?:telentang|terlentang|supine|datar)\b/,
        /\b(?:telentang|terlentang|supine)\b/,
        /\b(?:berbaring|tiduran|rebahan)\s+di\s+(?:tempat\s+tidur|ranjang|kasur|bed)\b/,
        /\bminta\s+(?:pasien|bapak|ibu)\s+(?:berbaring|tiduran)\b/
      ]
    },
    {
      actionId: "inspeksi_habitus",
      priority: 22,
      patterns: [
        /\b(?:inspeksi|amati|lihat|nilai|menilai|sebutkan)\b.{0,28}\b(?:habitus|atletikus|piknikus|astenikus|postur\s+tubuh)\b/,
        /\bhabitus\b/
      ]
    },
    {
      actionId: "inspeksi_dada_iktus",
      priority: 20,
      patterns: [
        /\b(?:inspeksi|amati|lihat)\b.{0,28}\b(?:prekordial|dada|toraks|iktus|ictus|bentuk\s+dada|simetrisitas)\b/
      ]
    },
    {
      actionId: "palpasi_karakter_getaran",
      priority: 24,
      patterns: [
        /\b(?:cek|nilai|evaluasi|raba|palpasi)\b.{0,24}\b(?:thrill|heaving|lifting|tapping|getaran\s+bising)\b/,
        /\b(?:thrill|heaving|lifting|tapping)\b/
      ]
    },
    {
      actionId: "palpasi_iktus_lokasi",
      priority: 22,
      patterns: [
        /\b(?:palpasi|raba|meraba)\b.{0,28}\b(?:iktus|ictus|apeks|prekordial|jantung|dada)\b/
      ]
    },
    {
      actionId: "perkusi_batas_kiri",
      priority: 23,
      patterns: [
        /\bperkusi\b.{0,30}\b(?:batas\s+kiri|laas|aksilaris\s+anterior\s+kiri)\b/,
        /\bperkusi\s+(?:seluruh\s+)?batas(?:-batas)?\s+jantung\b(?!.{0,18}\b(?:kanan|pinggang)\b)/
      ]
    },
    {
      actionId: "perkusi_pinggang_jantung",
      priority: 24,
      patterns: [
        /\bperkusi\b.{0,30}\b(?:pinggang\s+jantung|parasternalis?\s+kiri|ics\s*(?:3|iii))\b/,
        /\bpinggang\s+jantung\b/,
        /\bperkusi\s+(?:seluruh\s+)?batas(?:-batas)?\s+jantung\b(?!.{0,18}\b(?:kiri|kanan)\b)/
      ]
    },
    {
      actionId: "perkusi_batas_kanan",
      priority: 23,
      patterns: [
        /\bperkusi\b.{0,30}\b(?:batas\s+kanan|lmcd|sonor.{0,15}redup\s+hepar|parasternalis?\s+(?:kanan|dekstra)|korpus\s+sternalis)\b/,
        /\bperkusi\s+(?:seluruh\s+)?batas(?:-batas)?\s+jantung\b(?!.{0,18}\b(?:kiri|pinggang)\b)/
      ]
    },
    {
      actionId: "palpasi_karotis_banding",
      priority: 21,
      patterns: [
        /\b(?:raba|meraba|palpasi|bandingkan)\b.{0,25}\b(?:pulsasi\s+)?(?:arteri\s+)?karotis\b/
      ]
    },
    {
      actionId: "auskultasi_aorta_ics2r",
      priority: 23,
      patterns: [
        /\b(?:auskultasi|dengar|mendengarkan)\b.{0,30}\b(?:katup\s+)?(?:aorta|ics\s*(?:2|ii)\s*(?:parasternalis?\s*)?(?:kanan|dekstra))\b/,
        /\b(?:auskultasi|dengar|mendengarkan)\s+(?:4|empat|keempat|seluruh|semua)\s+katup(?:\s+jantung)?\b/
      ]
    },
    {
      actionId: "auskultasi_pulmonal_ics2l",
      priority: 23,
      patterns: [
        /\b(?:auskultasi|dengar|mendengarkan)\b.{0,30}\b(?:katup\s+)?(?:pulmonal|ics\s*(?:2|ii)\s*(?:parasternalis?\s*)?(?:kiri|sinistra))\b/,
        /\b(?:auskultasi|dengar|mendengarkan)\s+(?:4|empat|keempat|seluruh|semua)\s+katup(?:\s+jantung)?\b/
      ]
    },
    {
      actionId: "auskultasi_trikuspid_ics4l",
      priority: 23,
      patterns: [
        /\b(?:auskultasi|dengar|mendengarkan)\b.{0,30}\b(?:katup\s+)?(?:trikuspid|ics\s*(?:4|iv)\s*(?:parasternalis?\s*)?(?:kiri|sinistra))\b/,
        /\b(?:auskultasi|dengar|mendengarkan)\s+(?:4|empat|keempat|seluruh|semua)\s+katup(?:\s+jantung)?\b/
      ]
    },
    {
      actionId: "auskultasi_mitral_ics5",
      priority: 23,
      patterns: [
        /\b(?:auskultasi|dengar|mendengarkan)\b.{0,30}\b(?:katup\s+)?(?:mitral|apeks|ics\s*(?:5|v)\s*(?:midklavikula|lmcs))\b/,
        /\b(?:auskultasi|dengar|mendengarkan)\s+(?:4|empat|keempat|seluruh|semua)\s+katup(?:\s+jantung)?\b/
      ]
    }
  ],

  ekg: [
    {
      actionId: "instruksi_lepas_logam",
      priority: 24,
      patterns: [
        /\b(?:lepas|melepas|melepaskan|tanggalkan)\b.{0,28}\b(?:logam|besi|aksesoris|jam\s+tangan|perhiasan|koin|ikat\s+pinggang|sabuk|hp|handphone|telepon)\b/
      ]
    },
    {
      actionId: "informed_consent",
      priority: 20,
      patterns: [/\btidak\s+(?:nyetrum|menyetrum)\b/]
    },
    {
      actionId: "instruksi_posisi_semi_fowler_salah",
      priority: 30,
      suppressInClause: ["instruksi_posisi_supine"],
      patterns: [
        /\b(?:semi\s*fowler|semi-fowler|setengah\s+duduk|(?:duduk|sandaran|elevasi|kepala)\s*45\s*derajat)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_duduk_salah",
      priority: 29,
      suppressInClause: ["instruksi_posisi_supine"],
      patterns: [
        /\b(?:posisi\s+duduk|duduk\s+tegak|minta\s+(?:pasien|bapak|ibu)\s+duduk)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_supine",
      priority: 18,
      patterns: [
        /\b(?:berbaring|tidur|tiduran|posisi)\s+(?:telentang|terlentang|supine|datar)\b/,
        /\b(?:berbaring|tiduran|rebahan)\s+di\s+(?:tempat\s+tidur|ranjang|kasur|bed)\b/,
        /\b(?:telentang|terlentang|supine)\b/,
        /\btanpa\s+menyentuh\s+besi\b/
      ]
    },
    {
      actionId: "asepsis_alkohol_kulit",
      priority: 22,
      patterns: [
        /\b(?:bersihkan|membersihkan|usap|mengusap|swab|desinfeksi|asepsis)\b.{0,35}\b(?:alkohol|kapas\s+alkohol)\b/,
        /\bkapas\s+alkohol\b/
      ]
    },
    {
      actionId: "lepas_elektroda_ekg",
      priority: 29,
      patterns: [
        /\b(?:lepas|melepas|melepaskan|cabut|mencabut)\b.{0,25}\b(?:elektroda|sadapan|lead|kabel\s+ekg)\b/
      ]
    },
    {
      actionId: "bersihkan_gel_dada",
      priority: 30,
      suppressInClause: ["oles_gel_elektrolit"],
      patterns: [
        /\b(?:bersihkan|membersihkan|lap|mengelap|usap|mengusap|seka|menyeka|hapus|menghapus)\b.{0,28}\b(?:sisa\s+)?(?:gel|jeli|dada)\b/
      ]
    },
    {
      actionId: "oles_gel_elektrolit",
      priority: 21,
      patterns: [
        /\b(?:oles|oleskan|mengoles|mengoleskan|bubuhkan|membubuhkan|beri|memberi|memberikan|taruh|menaruh|kasih)\b.{0,25}\b(?:gel|jeli)(?:\s+elektrolit)?\b/,
        /\bgel\s+elektrolit\b/
      ]
    },
    {
      actionId: "pasang_ekstremitas_terbalik_trap",
      priority: 36,
      suppressInClause: ["pasang_ekstremitas_4lead"],
      patterns: [
        /\b(?:sadapan|elektroda|kabel)\s+ekstremitas\b.{0,25}\b(?:terbalik|tertukar)\b/,
        /\bmerah\b.{0,20}\b(?:lengan\s+kiri|tangan\s+kiri|\bla\b)\b/,
        /\bkuning\b.{0,20}\b(?:lengan\s+kanan|tangan\s+kanan|\bra\b)\b/
      ]
    },
    {
      actionId: "pasang_ekstremitas_4lead",
      priority: 22,
      patterns: [
        /\b(?:pasang|memasang|hubungkan)\b.{0,30}\b(?:sadapan\s+ekstremitas|elektroda\s+(?:ekstremitas|lempeng|penjepit)|4\s*(?:sadapan|lead)\s*ekstremitas|kabel\s+ekstremitas)\b/,
        /\bmerah\b.{0,25}\bkuning\b.{0,25}\bhijau\b.{0,25}\bhitam\b/,
        /\b(?:pasang|memasang)\s+(?:seluruh\s+|semua\s+)?12\s*(?:sadapan|lead)\b/
      ]
    },
    {
      actionId: "pasang_prekordial_ics2_trap",
      priority: 36,
      suppressInClause: ["pasang_v1", "pasang_v2"],
      patterns: [
        /\bv1\b.{0,30}\b(?:sela\s+iga\s*(?:2|ii)|ics\s*(?:2|ii)|bawah\s+klavikula)\b/,
        /\btanpa\s+(?:menghitung|hitung|meraba)\s+angulus\s+sterni\b/
      ]
    },
    {
      actionId: "pasang_v1",
      priority: 22,
      patterns: [
        /\bv1\b(?!\s*(?:sampai|s\/d|hingga|-)\s*v6)/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "pasang_v2",
      priority: 22,
      patterns: [
        /\bv2\b/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "pasang_v4",
      priority: 22,
      patterns: [
        /\bv4\b/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "pasang_v3",
      priority: 22,
      patterns: [
        /\bv3\b/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "pasang_v5",
      priority: 22,
      patterns: [
        /\bv5\b/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "pasang_v6",
      priority: 22,
      patterns: [
        /\bv6\b/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "kalibrasi_50mms_trap",
      priority: 36,
      suppressInClause: ["set_kalibrasi_25mms", "rekam_ekg_12lead"],
      patterns: [
        /\b50\s*(?:mms|mm\s+per\s+detik|mm\s+detik)\b/,
        /\btanpa\s+(?:cek|mengecek|verifikasi)\s+kalibrasi\b/
      ]
    },
    {
      actionId: "set_kalibrasi_25mms",
      priority: 23,
      patterns: [
        /\b(?:25\s*mms|10\s*mmmv|kalibrasi\s+(?:standar|25|ekg)|atur\s+kalibrasi|cek\s+kalibrasi)\b/
      ]
    },
    {
      actionId: "rekam_ekg_12lead",
      priority: 22,
      patterns: [
        /\b(?:rekam|merekam|cetak|mencetak|print|mulai\s+rekam)\s+(?:ekg|12\s*sadapan|rekaman|kertas\s+ekg)\b/
      ]
    },
    {
      actionId: "edukasi_penutup",
      priority: 18,
      patterns: [
        /\b(?:labeli|beri\s+label|tulis\s+identitas|catat\s+jam)\b.{0,25}\b(?:kertas\s+ekg|lembar\s+ekg|ekg)\b/
      ]
    }
  ],

  "pf-gastro": [
    {
      actionId: "posisi_telentang_fleksi",
      priority: 30,
      suppressInClause: ["posisi_telentang_datar"],
      patterns: [
        /\b(?:tekuk|menekuk|ditekuk|fleksi|difleksikan|lipat)\b.{0,22}\b(?:lutut|tungkai)\b/,
        /\b(?:lutut|tungkai)\b.{0,22}\b(?:tekuk|ditekuk|fleksi|difleksikan|lipat)\b/
      ]
    },
    {
      actionId: "posisi_telentang_datar",
      priority: 18,
      patterns: [
        /\b(?:berbaring|tidur|posisi)\s+(?:telentang|terlentang|supine|datar|lurus)\b/,
        /\btanpa\s+menekuk\s+lutut\b/,
        /\b(?:telentang|terlentang|supine)\s+(?:lurus|datar)\b/,
        /\bminta\s+(?:pasien|bapak|ibu)\s+(?:berbaring|tidur\s+telentang)\b/
      ]
    },
    {
      actionId: "inspeksi_inguinal",
      priority: 23,
      patterns: [
        /\b(?:inspeksi|amati|lihat|cek)\b.{0,28}\b(?:inguinal|lipat\s+selangkangan|selangkangan|hernia)\b/,
        /\b(?:lipat\s+selangkangan|regio\s+inguinalis?)\b/
      ]
    },
    {
      actionId: "inspeksi_abdomen",
      priority: 20,
      patterns: [
        /\b(?:inspeksi|amati|lihat)\b.{0,28}\b(?:abdomen|perut|kontur|venektasi|umbilikus|dinding\s+perut|kulit\s+perut|caput\s+medusae|spider\s+naevi)\b/
      ]
    },
    {
      actionId: "auskultasi_bunyi_tambahan",
      priority: 23,
      patterns: [
        /\b(?:bruit|venous\s+hum|venous\s+hump|succussion\s+splash|friction\s+rub)\b/
      ]
    },
    {
      actionId: "auskultasi_bising_usus",
      priority: 22,
      patterns: [
        /\b(?:auskultasi|dengar|mendengarkan)\b.{0,30}\b(?:abdomen|perut|bising\s+usus|peristaltik|periumbilikal)\b/,
        /\bbising\s+usus\b/
      ]
    },
    {
      actionId: "perkusi_batas_hepar",
      priority: 24,
      patterns: [
        /\bperkusi\b.{0,28}\b(?:batas\s+hepar|paru[- ]?hepar|hepar|hati|liver\s+span|pekak\s+hati)\b/,
        /\bliver\s+span\b/
      ]
    },
    {
      actionId: "tes_shifting_dullness",
      priority: 24,
      patterns: [
        /\b(?:shifting\s+dullness|pekak\s+beralih|cairan\s+bebas|cek\s+asites|tes\s+asites|undulasi|puddle\s+sign)\b/
      ]
    },
    {
      actionId: "perkusi_9_regio",
      priority: 21,
      patterns: [
        /\bperkusi\b.{0,28}\b(?:9\s*regio|sembilan\s*regio|4\s*kuadran|empat\s*kuadran|kuadran|seluruh\s+perut|abdomen|perut)\b/
      ]
    },
    {
      actionId: "tanya_area_nyeri",
      priority: 23,
      patterns: [
        /\b(?:tanya|menanyakan|konfirmasi)\b.{0,28}\b(?:bagian|area|lokasi|daerah|sebelah\s+mana)?\s*(?:perut\s+)?(?:yang\s+)?(?:nyeri|sakit)\b/
      ]
    },
    {
      actionId: "palpasi_mcburney_lepas_ketok",
      priority: 29,
      suppressInClause: ["palpasi_superfisial_9_regio", "palpasi_dalam_9_regio"],
      patterns: [
        /\b(?:blumberg|nyeri\s+lepas|nyeri\s+ketok)\b/
      ]
    },
    {
      actionId: "palpasi_mcburney_tekan",
      priority: 28,
      suppressInClause: ["palpasi_superfisial_9_regio", "palpasi_dalam_9_regio"],
      patterns: [
        /\b(?:mc\s*burney|mcburney|nyeri\s+tekan\s+(?:titik\s+)?mc\s*burney|defans\s+muskular)\b/,
        /\b(?:palpasi|raba|tekan)\b.{0,28}\b(?:mc\s*burney|mcburney|iliaka\s+kanan)\b/
      ]
    },
    {
      actionId: "palpasi_hepar_kiri",
      priority: 28,
      suppressInClause: ["palpasi_superfisial_9_regio", "palpasi_dalam_9_regio"],
      patterns: [
        /\b(?:hepar|hati)\b.{0,28}\b(?:lobus\s+kiri|kiri|umbilikus.{0,16}epigastrium|xifoideus)\b/,
        /\blobus\s+kiri\s+(?:hepar|hati)\b/,
        /\b(?:palpasi|raba|meraba)\b.{0,25}\b(?:hepar|hati)\s+(?:kanan\s+(?:dan|&|serta)\s+kiri|kedua\s+lobus|lobus\s+kanan\s+(?:dan|&)\s+kiri)\b/
      ]
    },
    {
      actionId: "palpasi_hepar_kanan",
      priority: 27,
      suppressInClause: ["palpasi_superfisial_9_regio", "palpasi_dalam_9_regio"],
      guard: (clause) =>
        !/\blobus\s+kiri\b/.test(clause) || /\b(?:kanan|kedua\s+lobus)\b/.test(clause),
      patterns: [
        /\b(?:palpasi|raba|meraba)\b.{0,25}\b(?:hepar|hati|bawah\s+arkus\s+kosta\s+kanan)\b/
      ]
    },
    {
      actionId: "palpasi_limpa",
      priority: 27,
      suppressInClause: ["palpasi_superfisial_9_regio", "palpasi_dalam_9_regio"],
      patterns: [
        /\b(?:palpasi|raba|meraba)\b.{0,25}\b(?:limpa|lien|schuffner)\b/,
        /\bgaris\s+schuffner\b/
      ]
    },
    {
      actionId: "ballottement_ginjal_kanan",
      priority: 26,
      guard: (clause) =>
        !/\b(?:ginjal|balotemen|ballotement|ballottement)\s+kiri\b/.test(clause) ||
        /\b(?:kanan|kedua|bilateral)\b/.test(clause),
      patterns: [
        /\b(?:balotemen|ballotement|ballottement|bimanual\s+ginjal)\b/,
        /\b(?:palpasi|raba|meraba|periksa)\b.{0,25}\bginjal\b/
      ]
    },
    {
      actionId: "ballottement_ginjal_kiri",
      priority: 26,
      guard: (clause) =>
        !/\b(?:ginjal|balotemen|ballotement|ballottement)\s+kanan\b/.test(clause) ||
        /\b(?:kiri|kedua|bilateral)\b/.test(clause),
      patterns: [
        /\b(?:balotemen|ballotement|ballottement|bimanual\s+ginjal)\b/,
        /\b(?:palpasi|raba|meraba|periksa)\b.{0,25}\bginjal\b/
      ]
    },
    {
      actionId: "palpasi_dalam_9_regio",
      priority: 21,
      guard: (clause) =>
        !/\bpalpasi\s+superfisial\b/.test(clause) ||
        /\b(?:dalam|2\s*tangan)\b/.test(clause),
      patterns: [
        /\bpalpasi\s+(?:dalam|superfisial\s+(?:dan|&|lalu)\s+dalam|2\s*tangan|9\s*regio|sembilan\s*regio|seluruh\s+(?:regio|abdomen|perut))\b/,
        /\b(?:palpasi|raba|meraba)\s+(?:abdomen|perut|dinding\s+perut)\b/
      ]
    },
    {
      actionId: "palpasi_superfisial_9_regio",
      priority: 20,
      guard: (clause) =>
        !/\bpalpasi\s+dalam\b/.test(clause) || /\bsuperfisial\b/.test(clause),
      patterns: [
        /\bpalpasi\s+(?:superfisial|9\s*regio|sembilan\s*regio|4\s*kuadran|umum|seluruh)\b/,
        /\b(?:palpasi|raba|meraba)\s+(?:abdomen|perut|dinding\s+perut)\b/
      ]
    }
  ],

  "pf-uronefro": [
    {
      actionId: "tanya_status_bak",
      priority: 24,
      patterns: [
        /\b(?:tanya|menanyakan|konfirmasi|apakah)\b.{0,28}\b(?:sudah\s+(?:bak|kencing|berkemih|buang\s+air\s+kecil)|riwayat\s+berkemih|kapan\s+terakhir\s+(?:bak|kencing|berkemih))\b/
      ]
    },
    {
      actionId: "posisi_miring_kiri_salah",
      priority: 30,
      suppressInClause: ["posisi_telentang_uro"],
      patterns: [
        /\b(?:miring\s+(?:ke\s+)?kiri|left\s+lateral\s+decubitus|\blld\b)\b/
      ]
    },
    {
      actionId: "posisi_duduk_cva",
      priority: 28,
      suppressInClause: ["posisi_telentang_uro"],
      patterns: [
        /\b(?:minta|instruksikan|posisikan|atur|silakan)\b.{0,20}\bduduk\b/,
        /\b(?:posisi\s+duduk|duduk\s+tegak)\b/
      ]
    },
    {
      actionId: "posisi_telentang_uro",
      priority: 18,
      patterns: [
        /\b(?:berbaring|tidur|tiduran|posisi)\s+(?:telentang|terlentang|supine|datar)\b/,
        /\b(?:berbaring|tiduran|rebahan)\s+di\s+(?:tempat\s+tidur|ranjang|kasur|bed)\b/,
        /\b(?:telentang|terlentang|supine)\b/
      ]
    },
    {
      actionId: "inspeksi_uro",
      priority: 20,
      patterns: [
        /\b(?:inspeksi|amati|lihat)\b.{0,28}\b(?:abdomen|perut|flank|pinggang|suprasimfisis|suprapubik)\b/
      ]
    },
    {
      actionId: "ballottement_ginjal_kanan",
      priority: 24,
      guard: (clause) =>
        !/\b(?:ginjal|balotemen|ballotement|ballottement)\s+kiri\b/.test(clause) ||
        /\b(?:kanan|kedua|bilateral)\b/.test(clause),
      patterns: [
        /\b(?:balotemen|ballottement|ballotement|bimanual\s+ginjal)\b/,
        /\b(?:palpasi|raba|meraba)\b.{0,25}\bginjal\b/
      ]
    },
    {
      actionId: "ballottement_ginjal_kiri",
      priority: 24,
      guard: (clause) =>
        !/\b(?:ginjal|balotemen|ballotement|ballottement)\s+kanan\b/.test(clause) ||
        /\b(?:kiri|kedua|bilateral)\b/.test(clause),
      patterns: [
        /\b(?:balotemen|ballottement|ballotement|bimanual\s+ginjal)\b/,
        /\b(?:palpasi|raba|meraba)\b.{0,25}\bginjal\b/
      ]
    },
    {
      actionId: "palpasi_buli_suprapubik",
      priority: 24,
      patterns: [
        /\b(?:palpasi|raba|meraba|tekan)\b.{0,28}\b(?:buli|buli-buli|kandung\s+kemih|vesika|suprapubik|suprasimfisis|simfisis)\b/,
        /\bperiksa\s+(?:buli|kandung\s+kemih)\b/
      ]
    },
    {
      actionId: "perkusi_buli_suprapubik",
      priority: 24,
      patterns: [
        /\bperkusi\b.{0,28}\b(?:buli|buli-buli|kandung\s+kemih|vesika|suprapubik|suprasimfisis|simfisis)\b/,
        /\bperiksa\s+(?:buli|kandung\s+kemih)\b/
      ]
    },
    {
      actionId: "ketok_cva_kanan",
      priority: 25,
      guard: (clause) =>
        !/\b(?:cva|kostovertebra|pinggang)\s+kiri\b/.test(clause) ||
        /\b(?:kanan|kedua|bilateral)\b/.test(clause),
      patterns: [
        /\b(?:ketok|ketuk|perkusi|nyeri\s+ketok)\b.{0,28}\b(?:cva|kostovertebra|costovertebral|pinggang\s+belakang|punggung\s+bawah|sudut\s+iga)\b/,
        /\bnyeri\s+ketok\s+cva\b/
      ]
    },
    {
      actionId: "ketok_cva_kiri",
      priority: 25,
      guard: (clause) =>
        !/\b(?:cva|kostovertebra|pinggang)\s+kanan\b/.test(clause) ||
        /\b(?:kiri|kedua|bilateral)\b/.test(clause),
      patterns: [
        /\b(?:ketok|ketuk|perkusi|nyeri\s+ketok)\b.{0,28}\b(?:cva|kostovertebra|costovertebral|pinggang\s+belakang|punggung\s+bawah|sudut\s+iga)\b/,
        /\bnyeri\s+ketok\s+cva\b/
      ]
    },
    {
      actionId: "inspeksi_kedua_kaki",
      priority: 23,
      patterns: [
        /\b(?:inspeksi|lihat|amati|bandingkan)\b.{0,28}\b(?:kedua\s+)?(?:kaki|tungkai|ekstremitas\s+bawah)\b/
      ]
    },
    {
      actionId: "edema_pretibial",
      priority: 24,
      patterns: [
        /\b(?:pretibial|atas\s+tibia|tibia|tulang\s+kering)\b/,
        /\b(?:cek|periksa|palpasi|tekan)\b.{0,25}\b(?:pitting\s+)?(?:edema|udem)\b(?!.{0,18}\b(?:maleolus|dorsum\s+pedis)\b)/
      ]
    },
    {
      actionId: "edema_maleolus_medial",
      priority: 25,
      patterns: [
        /\b(?:maleolus|mata\s+kaki|retromaleolar|3\s*(?:titik|lokasi)\s*edema)\b/,
        /\b(?:cek|periksa|palpasi)\s+pitting\s+edema\s+(?:kedua\s+)?(?:tungkai|kaki)\b/
      ]
    },
    {
      actionId: "edema_dorsum_pedis",
      priority: 25,
      patterns: [
        /\b(?:dorsum\s+pedis|punggung\s+kaki|3\s*(?:titik|lokasi)\s*edema)\b/,
        /\b(?:cek|periksa|palpasi)\s+pitting\s+edema\s+(?:kedua\s+)?(?:tungkai|kaki)\b/
      ]
    }
  ],

  "colok-dubur": [
    {
      actionId: "izin_pendamping_perawat",
      priority: 23,
      patterns: [
        /\b(?:pendamping|perawat\s+pendamping|chaperone|didampingi\s+perawat)\b/
      ]
    },
    {
      actionId: "izin_buka_pakaian",
      priority: 24,
      patterns: [
        /\b(?:(?:minta|meminta)\s+(?:pasien|bapak|ibu)\s+berkemih|kosongkan\s+kandung\s+kemih|buang\s+air\s+kecil\s+(?:dahulu|dulu))\b/
      ]
    },
    {
      actionId: "siapkan_alat_rt",
      priority: 21,
      patterns: [
        /\b(?:siapkan|menyiapkan|cek|mengecek)\s+(?:kelengkapan\s+)?alat\b/
      ]
    },
    {
      actionId: "posisi_litotomi",
      priority: 29,
      suppressInClause: ["posisi_miring_kiri", "posisi_telentang_datar_salah"],
      patterns: [
        /\b(?:litotomi|dorsal\s+recumbent|lutut[- ]panggul\s+fleksi|mengangkang|kedua\s+lutut\s+ditekuk\s+terbuka)\b/
      ]
    },
    {
      actionId: "posisi_telentang_datar_salah",
      priority: 26,
      suppressInClause: ["posisi_miring_kiri"],
      patterns: [
        /\b(?:telentang|terlentang|supine)\s+(?:lurus|datar|biasa)\b/,
        /\b(?:berbaring|tidur|tiduran)\s+(?:telentang|terlentang|supine)(?!\s+.{0,18}\b(?:litotomi|fleksi\s+terbuka))\b/
      ]
    },
    {
      actionId: "posisi_miring_kiri",
      priority: 22,
      suppressInClause: ["posisi_telentang_datar_salah"],
      guard: (clause) =>
        !/\b(?:telentang|terlentang|supine|litotomi|dorsal\s+recumbent)\b/.test(
          clause
        ),
      patterns: [
        /\b(?:miring\s+(?:ke\s+)?kiri|tidur\s+miring|berbaring\s+miring|left\s+lateral\s+decubitus|\blld\b|posisi\s+sims|\bsims\b|membelakangi\s+(?:saya|pemeriksa))\b/,
        /\b(?:berbaring|tiduran|rebahan|naik)\b.{0,24}\b(?:tempat\s+tidur|ranjang|kasur|bed)\b/,
        /\b(?:silakan|boleh|minta|meminta)\b.{0,24}\b(?:berbaring|tiduran)\b/
      ]
    },
    {
      actionId: "keluarkan_jari_rektum",
      priority: 30,
      patterns: [
        /\b(?:tarik|menarik|keluarkan|mengeluarkan|cabut|mencabut)\b.{0,20}\b(?:jari|telunjuk)\b/
      ]
    },
    {
      actionId: "cek_handscoen_fdl",
      priority: 30,
      patterns: [
        /\b(?:cek|mengecek|periksa|memeriksa|lihat|melihat|amati|mengamati|inspeksi)\b.{0,25}\b(?:handscoen|handschoen|hanskun|sarung\s+tangan)\b/,
        /\b(?:feses|tinja|darah|lendir)\s+(?:di|pada)\s+(?:handscoen|sarung\s+tangan|jari)\b/
      ]
    },
    {
      actionId: "bersihkan_anus_kasa",
      priority: 30,
      suppressInClause: ["inspeksi_perianal", "oles_jeli_tepi_anus"],
      patterns: [
        /\b(?:bersihkan|membersihkan|seka|menyeka|usap|mengusap|lap|mengelap)\b.{0,32}\b(?:anus|dubur|perianal)\b.{0,24}\b(?:kasa|tisu|tissue)?\b/
      ]
    },
    {
      actionId: "inspeksi_perianal",
      priority: 22,
      guard: (clause) =>
        !/\b(?:bersihkan|membersihkan|seka|menyeka|usap|mengusap|lap|mengelap|oles|oleskan|mengoles|mengoleskan)\b.{0,30}\b(?:anus|dubur|perianal)\b/.test(
          clause
        ),
      patterns: [
        /\b(?:inspeksi|menginspeksi|lihat|melihat|amati|mengamati|buka\s+kedua\s+(?:bokong|gluteus)|membuka\s+kedua\s+(?:bokong|gluteus)|regangkan\s+bokong)\b.{0,32}\b(?:perianal|sekitar\s+anus|bagian\s+luar\s+anus|anus|dubur|bokong|gluteus|hemoroid|fisura|fistula)\b/
      ]
    },
    {
      actionId: "oles_jeli_tepi_anus",
      priority: 24,
      patterns: [
        /\b(?:oles|oleskan|mengoles|mengoleskan|beri)\b.{0,28}\b(?:jeli|gel|pelumas|lubrikan)\b.{0,24}\b(?:tepi\s+anus|anus)\b/
      ]
    },
    {
      actionId: "oles_jeli_jari",
      priority: 23,
      patterns: [
        /\b(?:oles|oleskan|mengoles|mengoleskan|beri|memberi|memberikan|lumasi|melumasi|licinkan|melicinkan|kasih|aplikasikan)\b.{0,32}\b(?:jeli|gel|pelumas|lubrikan)\b/
      ]
    },
    {
      actionId: "insersi_jari_rektum",
      priority: 24,
      patterns: [
        /\b(?:insersi|masukkan|memasukkan)\b.{0,28}\b(?:satu\s+)?(?:jari|telunjuk)\b/
      ]
    },
    {
      actionId: "nilai_sfingter_ani",
      priority: 25,
      patterns: [
        /\b(?:tonus|sfingter|jepitan\s+anus)\b/
      ]
    },
    {
      actionId: "nilai_ampula_mukosa",
      priority: 25,
      patterns: [
        /\b(?:putar|memutar)\b.{0,28}\b(?:searah\s+)?(?:jarum\s+jam|360\s*derajat|melingkar|jari)\b/,
        /\b(?:nilai|menilai|evaluasi|mengevaluasi|raba|meraba|periksa|memeriksa)\b.{0,32}\b(?:mukosa|ampula|dinding\s+rektum|lumen\s+rektum|semua\s+bagian\s+anal|bagian\s+anal|massa\s+rektum)\b/
      ]
    },
    {
      actionId: "evaluasi_prostat",
      priority: 26,
      patterns: [
        /\b(?:prostat|arah\s+jam\s*12|jam\s*12|sulkus\s+medianus|pole\s+atas|porsio|serviks)\b/
      ]
    }
  ],

  ngt: [
    {
      actionId: "pasang_handuk_dada",
      priority: 25,
      patterns: [
        /\b(?:pasang|letakkan|taruh|beri)\b.{0,24}\b(?:handuk|pengalas|alas)\b.{0,20}\bdada\b/,
        /\bhanduk\s+di\s+dada\b/
      ]
    },
    {
      actionId: "posisi_semi_fowler",
      priority: 28,
      suppressInClause: ["posisi_telentang_datar_ngt"],
      patterns: [
        /\b(?:semi\s*fowler|semi-fowler|setengah\s+duduk|(?:duduk|sandaran|elevasi|kepala)\s*45\s*derajat|posisi\s+duduk|duduk\s+tegak)\b/
      ]
    },
    {
      actionId: "posisi_telentang_datar_ngt",
      priority: 18,
      patterns: [
        /\b(?:berbaring|tidur|posisi)\s+(?:telentang|terlentang|supine|datar|lurus)\b/,
        /\btanpa\s+elevasi\s+kepala\b/
      ]
    },
    {
      actionId: "siapkan_alat_ngt",
      priority: 21,
      patterns: [
        /\b(?:siapkan|periksa|cek)\b.{0,28}\b(?:alat|peralatan|nierbeken|kalungkan\s+stetoskop)\b/
      ]
    },
    {
      actionId: "cek_patensi_hidung",
      priority: 23,
      patterns: [
        /\b(?:patensi|kelapangan)\s+(?:lubang\s+)?(?:hidung|nostril)\b/,
        /\b(?:cek|mengecek|periksa|memeriksa|lihat|melihat)\b.{0,22}\b(?:lubang\s+hidung|hidung|nostril)\b/
      ]
    },
    {
      actionId: "ukur_ulang_nex",
      priority: 26,
      patterns: [
        /\b(?:ulangi|ulang|kedua\s+kali|2\s*kali|dua\s+kali)\b.{0,25}\b(?:ukur|pengukuran|nex)\b/,
        /\b(?:ukur|pengukuran)\b.{0,25}\b(?:ulang|sekali\s+lagi|2\s*kali|dua\s+kali)\b/
      ]
    },
    {
      actionId: "ukur_panjang_nex",
      priority: 24,
      patterns: [
        /\b(?:ukur|mengukur|pengukuran)\b.{0,30}\b(?:nex|panjang\s+(?:pipa|selang|ngt)|telinga.{0,20}hidung|xifoideus)\b/,
        /\bnex\b/
      ]
    },
    {
      actionId: "lubrikasi_vaselin_trap",
      priority: 36,
      suppressInClause: ["lubrikasi_ujung_ngt"],
      patterns: [
        /\b(?:vaselin|vaseline|minyak\s+mineral|baby\s+oil|pelumas\s+minyak|salep\s+minyak|\bminyak\b)\b/
      ]
    },
    {
      actionId: "lubrikasi_ujung_ngt",
      priority: 22,
      patterns: [
        /\b(?:lubrikasi|melubrikasi|lumasi|melumasi|licinkan|melicinkan|celupkan|oles|oleskan|mengoles|mengoleskan|beri)\b.{0,30}\b(?:air|jeli|gel|pelumas|lubrikan|larut\s+air|ujung\s+(?:pipa|selang|ngt))\b/
      ]
    },
    {
      actionId: "insersi_ngt_menelan",
      priority: 24,
      patterns: [
        /\b(?:insersi|masukkan|memasukkan|dorong|mendorong)\b.{0,30}\b(?:pipa|selang|ngt|dasar\s+hidung)\b/,
        /\b(?:minta|meminta)\s+(?:pasien|bapak|ibu)\s+(?:fleksi\s+leher|menunduk|menelan)\b/
      ]
    },
    {
      actionId: "verifikasi_udara_epigastrium",
      priority: 25,
      patterns: [
        /\b(?:insuflasi|semprot|menyemprotkan|masukkan|memasukkan)\b.{0,25}\budara\b/,
        /\bauskultasi\s+(?:epigastrium|lambung)\b/
      ]
    },
    {
      actionId: "aspirasi_cairan_lambung",
      priority: 25,
      patterns: [
        /\baspirasi\s+(?:cairan\s+|isi\s+)?lambung\b/
      ]
    },
    {
      actionId: "fiksasi_plester_ngt",
      priority: 24,
      patterns: [
        /\b(?:fiksasi|memfiksasi|plester|memplester)\b.{0,28}\b(?:kupu-kupu|butterfly|hidung|pipi|ngt|selang|pipa)\b/
      ]
    },
    {
      actionId: "tutup_sambung_ujung_ngt",
      priority: 24,
      patterns: [
        /\b(?:tutup\s+(?:klem|ujung|stopper)|klem\s+ujung|sambung(?:kan)?\s+(?:ke\s+)?(?:kantong|drainase|urine\s+bag))\b/
      ]
    }
  ],

  kateter: [
    {
      actionId: "instruksi_posisi_dorsal_recumbent",
      priority: 28,
      suppressInClause: ["instruksi_posisi_supine"],
      patterns: [
        /\b(?:dorsal\s+recumbent|litotomi|lutut\s+fleksi\s+(?:dan\s+)?abduksi|lutut\s+ditekuk\s+dibuka|mengangkang)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_duduk_distraktor",
      priority: 28,
      suppressInClause: ["instruksi_posisi_supine"],
      patterns: [
        /\b(?:posisi\s+duduk|duduk\s+tegak|minta\s+(?:pasien|bapak|ibu)\s+duduk)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_supine",
      priority: 18,
      patterns: [
        /\b(?:berbaring|tidur|tiduran|posisi)\s+(?:telentang|terlentang|supine|datar)\b/,
        /\b(?:berbaring|tiduran|rebahan)\s+di\s+(?:tempat\s+tidur|ranjang|kasur|bed)\b/,
        /\b(?:telentang|terlentang|supine)\b/
      ]
    },
    {
      actionId: "siapkan_set_kateter",
      priority: 22,
      patterns: [
        /\b(?:siapkan|menyiapkan|buka|membuka)\b.{0,28}\b(?:set\s+kateter|alat\s+kateter|nierbeken|spuit\s+10\s*cc|urine\s+bag)\b/
      ]
    },
    {
      actionId: "asepsis_genitalia",
      priority: 24,
      patterns: [
        /\b(?:asepsis|antisepsis|desinfeksi|bersihkan|membersihkan|usap|mengusap)\b.{0,30}\b(?:meatus|glans|penis|vulva|labia|povidon|betadine|kemaluan|genital)\b/
      ]
    },
    {
      actionId: "pasang_duk_bolong_kateter",
      priority: 24,
      guard: (clause) => !/\b(?:lepas|melepas|melepaskan)\s+duk\b/.test(clause),
      patterns: [
        /\b(?:pasang|memasang|letakkan)\s+duk\s+(?:bolong\s+)?(?:steril)?\b/,
        /\bduk\s+bolong\b/
      ]
    },
    {
      actionId: "instilasi_jeli_uretra",
      priority: 24,
      patterns: [
        /\b(?:instilasi|semprot|semprotkan|menyemprotkan|masukkan|memasukkan|oles|oleskan|mengoles|mengoleskan|beri)\b.{0,28}\b(?:jeli|gel|lubrikan|pelumas|lidokain\s+jeli)\b/,
        /\b(?:pegang|memegang)\s+penis\s+(?:tegak\s+lurus|90\s*derajat)\b/
      ]
    },
    {
      actionId: "insersi_kateter_foley",
      priority: 24,
      patterns: [
        /\b(?:insersi|masukkan|memasukkan|pasang|memasang|dorong)\b.{0,28}\b(?:kateter|foley|selang\s+kateter)\b/
      ]
    },
    {
      actionId: "inflasi_balon_nacl_trap",
      priority: 36,
      suppressInClause: ["inflasi_balon_aquabidest"],
      patterns: [
        /\b(?:nacl|natrium\s+klorida|garam\s+fisiologis|saline|0\.9%)\b/
      ]
    },
    {
      actionId: "inflasi_balon_aquabidest",
      priority: 24,
      patterns: [
        /\b(?:inflasi|kembangkan|mengembangkan|isi|mengisi)\b.{0,25}\bbalon\b/,
        /\b(?:aquabidest|aquadest|air\s+steril|\bwfi\b)\b/
      ]
    },
    {
      actionId: "tarik_lembut_sambung_urine_bag",
      priority: 24,
      patterns: [
        /\b(?:tarik\s+(?:kateter\s+)?(?:lembut|perlahan)|traksi\s+lembut|kembalikan\s+preputium|sambung(?:kan)?\s+(?:ke\s+)?urine\s+bag)\b/
      ]
    },
    {
      actionId: "fiksasi_kateter_paha",
      priority: 25,
      suppressInClause: ["pasang_duk_bolong_kateter"],
      patterns: [
        /\b(?:lepas\s+duk|fiksasi)\b.{0,28}\b(?:kateter|plester|paha|inguinal|bolong)?\b/,
        /\bgantung\s+urine\s+bag\b/
      ]
    }
  ],

  intubasi: [
    {
      actionId: "salam_perkenalan",
      priority: 18,
      patterns: [
        /\b(?:cek\s+kesadaran|nilai\s+gcs|nilai\s+indikasi\s+(?:intubasi|jalan\s+napas))\b/
      ]
    },
    {
      actionId: "pakai_masker_goggle",
      priority: 24,
      patterns: [
        /\b(?:goggle|kacamata\s+pelindung|masker(?:\s+dan\s+goggle)?|apd\s+lengkap)\b/
      ]
    },
    {
      actionId: "pasang_iv_monitor",
      priority: 24,
      patterns: [
        /\b(?:jalur\s+iv|iv\s+line|infus|pasang\s+monitor|monitor\s+tanda\s+vital)\b/
      ]
    },
    {
      actionId: "cek_alat_statics",
      priority: 30,
      suppressInClause: ["laringoskopi_kiri_valekula", "insersi_ett_cabut_stylet", "kembangkan_balon_ett"],
      patterns: [
        /\b(?:statics|tes\s+lampu\s+laringoskop|cek\s+lampu\s+laringoskop|cek\s+(?:bocor\s+)?(?:cuff|balon)\s+ett|tes\s+(?:bocor\s+)?(?:cuff|balon)\s+ett|pasang\s+stylet|mandrin)\b/,
        /\b(?:siapkan|cek)\s+(?:kelengkapan\s+)?alat\s+(?:intubasi|jalan\s+napas|laringoskop)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_semi_fowler_distraktor",
      priority: 30,
      suppressInClause: ["instruksi_posisi_sniffing"],
      patterns: [
        /\b(?:semi\s*fowler|semi-fowler|setengah\s+(?:duduk|tegak)|(?:duduk|sandaran|elevasi)\s*45\s*derajat)\b/
      ]
    },
    {
      actionId: "instruksi_posisi_sniffing",
      priority: 24,
      patterns: [
        /\b(?:sniffing|head[- ]?tilt|chin[- ]?lift|ganjal\s+oksipital|bantal\s+tipis|ekstensi\s+kepala|tengadahkan\s+kepala|buka\s+jalan\s+napas)\b/
      ]
    },
    {
      actionId: "preoksigenasi_bvm_ce",
      priority: 24,
      patterns: [
        /\b(?:preoksigenasi|ventilasi\s+(?:bvm|bag|ambu)|bvm|bag[- ]?valve[- ]?mask|ambu\s*bag|c[- ]?e\s+clamp|oksigen\s+100)\b/
      ]
    },
    {
      actionId: "anestesi_topikal_xylocaine",
      priority: 26,
      patterns: [
        /\b(?:xylocaine|xilokain|lidokain\s+spray|analgesia\s+topikal|anestesi\s+(?:topikal|spray|semprot|orofaring)|semprot\s+(?:xylocaine|xilokain|anestesi|orofaring))\b/
      ]
    },
    {
      actionId: "sedasi_dan_sellick",
      priority: 26,
      patterns: [
        /\b(?:sellick|tekan\s+krikoid|krikoid|sedasi|pelumpuh\s+otot)\b/
      ]
    },
    {
      actionId: "laringoskopi_kanan_trap",
      priority: 36,
      suppressInClause: ["laringoskopi_kiri_valekula"],
      patterns: [
        /\blaringoskop\b.{0,25}\btangan\s+kanan\b/,
        /\btangan\s+kanan\b.{0,25}\blaringoskop\b/
      ]
    },
    {
      actionId: "ungkit_gigi_atas_trap",
      priority: 35,
      suppressInClause: ["laringoskopi_kiri_valekula"],
      patterns: [
        /\b(?:ungkit|mengungkit|congkel|mencongkel)\b.{0,25}\b(?:gigi|laringoskop)\b/,
        /\b(?:tumpu|menumpu|bertumpu)\b.{0,22}\bgigi\b/
      ]
    },
    {
      actionId: "laringoskopi_kiri_valekula",
      priority: 24,
      guard: (clause) =>
        !/\b(?:tes\s+lampu|cek\s+lampu|statics|rapikan|dekontaminasi)\b.{0,25}\blaringoskop\b/.test(
          clause
        ),
      patterns: [
        /\b(?:laringoskop|laringoskopi|valekula|cross[- ]?finger|bilah\s+macintosh)\b/
      ]
    },
    {
      actionId: "insersi_ett_cabut_stylet",
      priority: 25,
      patterns: [
        /\b(?:insersi|masukkan|memasukkan|pasang)\b.{0,25}\b(?:ett|pipa\s+endotrakeal|tube)\b/,
        /\bcabut\s+stylet\b/
      ]
    },
    {
      actionId: "kembangkan_balon_ett",
      priority: 26,
      patterns: [
        /\b(?:kembangkan|isi|inflasi)\b.{0,22}\b(?:balon|cuff)\b/
      ]
    },
    {
      actionId: "auskultasi_epigastrium_dulu",
      priority: 25,
      patterns: [
        /\b(?:auskultasi|dengar|mendengarkan)\b.{0,25}\b(?:epigastrium|lambung|ulu\s+hati)\b/,
        /\b(?:auskultasi|konfirmasi)\s+5\s*titik\b/
      ]
    },
    {
      actionId: "auskultasi_paru_4titik",
      priority: 24,
      patterns: [
        /\b(?:auskultasi|dengar|mendengarkan)\b.{0,28}\b(?:4\s*titik|empat\s*titik|paru|apeks|basal|dada\s+kanan)\b/,
        /\b(?:auskultasi\s+5\s*titik|konfirmasi\s+5\s*titik)\b/
      ]
    },
    {
      actionId: "cek_pengembunan_ett",
      priority: 25,
      patterns: [
        /\b(?:pengembunan|embun|uap\s+air)\b.{0,22}\b(?:ett|pipa)?\b/
      ]
    },
    {
      actionId: "fiksasi_opa_plester",
      priority: 25,
      patterns: [
        /\b(?:pasang\s+opa|pipa\s+orofaring|oropharyngeal|bite[- ]?block|guedel|mayo)\b/,
        /\b(?:fiksasi|plester)\b.{0,25}\b(?:ett|bibir)\b/
      ]
    }
  ],

  agd: [
    {
      actionId: "cek_alat_agd",
      priority: 21,
      patterns: [
        /\b(?:cek|periksa|siapkan)\s+(?:kelengkapan\s+)?alat\b/
      ]
    },
    {
      actionId: "heparin_berlebih_trap",
      priority: 36,
      suppressInClause: ["siapkan_spuit_heparin"],
      patterns: [
        /\bheparin\b.{0,28}\b(?:penuh|berlebih|berlebihan|banyak)\b/,
        /\bheparin\b.{0,24}(?<![.\d])(?:1\.5|1|2)\s*ml\b/,
        /\btanpa\s+membuang\s+kelebihan(?:\s+heparin)?\b/
      ]
    },
    {
      actionId: "siapkan_spuit_heparin",
      priority: 23,
      patterns: [
        /\b(?:siapkan|bilas|isi|masukkan)\b.{0,28}\b(?:spuit|heparin)\b/,
        /\bheparin\s*0\.1\s*(?:ml|cc)\b/
      ]
    },
    {
      actionId: "modified_allen_test",
      priority: 26,
      patterns: [
        /\b(?:allen\s*test|tes\s+allen|uji\s+allen)\b/,
        /\b(?:tekan|kompresi)\b.{0,25}\bradialis\b.{0,25}\bulnaris\b/
      ]
    },
    {
      actionId: "ganjal_dan_palpasi_radialis",
      priority: 23,
      patterns: [
        /\b(?:ganjal|pengalas|gulungan\s+handuk|dorsofleksi|hiperekstensi)\b/,
        /\b(?:raba|meraba|palpasi)\b.{0,25}\b(?:pulsasi|denyut|arteri\s+radialis|radialis)\b/
      ]
    },
    {
      actionId: "asepsis_alkohol_radialis",
      priority: 24,
      patterns: [
        /\b(?:asepsis|desinfeksi|bersihkan|usap|swab)\b.{0,28}\b(?:alkohol|kapas\s+alkohol)\b/,
        /\bregangkan\s+kulit\s+(?:dengan\s+)?2\s*jari\b/
      ]
    },
    {
      actionId: "pungsi_arteri_radialis",
      priority: 25,
      guard: (clause) =>
        !/\b(?:lokasi|bekas|tempat|area)\s+pungsi\b/.test(clause) ||
        /\b(?:tusuk|menusuk|menusukkan|lakukan\s+pungsi)\b/.test(clause),
      patterns: [
        /\b(?:pungsi|tusuk|menusuk|menusukkan|insersi\s+jarum|ambil\s+darah\s+arteri)\b.{0,32}\b(?:arteri|radialis|30|45|bevel|sudut)?\b/,
        /\b(?:sudut\s*30[- ]?45|bevel\s+(?:menghadap\s+)?(?:ke\s+)?atas)\b/
      ]
    },
    {
      actionId: "kompresi_arteri_5menit",
      priority: 30,
      suppressInClause: ["pungsi_arteri_radialis"],
      patterns: [
        /\b(?:tekan|kompresi)\b.{0,30}\b(?:kasa\s+steril|5\s*menit|10\s*menit|5[- ]10\s*menit|lokasi\s+pungsi|bekas\s+tusukan)\b/,
        /\bcabut\s+jarum\b.{0,25}\btekan\b/
      ]
    },
    {
      actionId: "tutup_kasa_betadine_plester",
      priority: 26,
      patterns: [
        /\b(?:kasa\s+betadine|tutup\s+plester|plester\s+bekas\s+tusukan)\b/
      ]
    },
    {
      actionId: "sampel_berudara_tanpa_es_trap",
      priority: 36,
      suppressInClause: ["buang_gelembung_tutup_karet", "simpan_sampel_wadah_es"],
      patterns: [
        /\bbiarkan\s+gelembung\s+udara\b/,
        /\bkocok\s+(?:spuit\s+)?kuat\b/,
        /\b(?:suhu\s+ruang|tanpa\s+(?:wadah\s+)?es|terbuka\s+di\s+meja)\b/
      ]
    },
    {
      actionId: "buang_gelembung_tutup_karet",
      priority: 25,
      patterns: [
        /\b(?:buang|keluarkan)\s+gelembung\s+udara\b/,
        /\b(?:karet|gabus|kedap\s+udara|gulung\s+(?:lembut|pelan))\b/
      ]
    },
    {
      actionId: "simpan_sampel_wadah_es",
      priority: 24,
      patterns: [
        /\b(?:wadah\s+es|ice\s+box|cool\s*box|simpan\s+di\s+es|masukkan\s+(?:ke\s+)?es)\b/
      ]
    },
    {
      actionId: "buang_jarum_safety_box",
      priority: 25,
      patterns: [/\bsafety\s+box\b/]
    },
    {
      actionId: "cek_perfusi_distal",
      priority: 24,
      patterns: [
        /\b(?:cek|periksa|evaluasi)\s+(?:ulang\s+)?(?:perfusi\s+distal|crt|nadi\s+distal)\b/
      ]
    }
  ],

  bss: [
    {
      actionId: "instruksi_posisi_miring_distraktor",
      priority: 30,
      suppressInClause: ["posisi_luka_bawah_lampu"],
      patterns: [
        /\b(?:miring\s+(?:ke\s+)?kiri|left\s+lateral\s+decubitus|\blld\b)\b/
      ]
    },
    {
      actionId: "posisi_luka_bawah_lampu",
      priority: 20,
      patterns: [
        /\b(?:arahkan|nyalakan)\s+lampu\s+(?:tindakan|operasi|prosedur)\b/,
        /\b(?:berbaring|tidur|posisikan\s+pasien)\s+(?:telentang|nyaman)\b/
      ]
    },
    {
      actionId: "siapkan_instrumen_bss",
      priority: 22,
      patterns: [
        /\b(?:siapkan|buka)\b.{0,30}\b(?:set\s+instrumen|alat\s+bedah|bedah\s+minor|needle\s+holder|hecting\s+set)\b/
      ]
    },
    {
      actionId: "asepsis_sentrifugal_luka",
      priority: 24,
      patterns: [
        /\b(?:asepsis|antisepsis|desinfeksi|bersihkan\s+luka|usap)\b.{0,32}\b(?:povidon|betadine|sentrifugal|melingkar|tepi\s+luka)\b/
      ]
    },
    {
      actionId: "pasang_wound_dressing",
      priority: 28,
      suppressInClause: ["pasang_duk_steril_bss"],
      patterns: [
        /\b(?:tutup\s+(?:luka\s+dengan\s+)?kasa|wound\s+dressing|balut\s+luka|dressing\s+kasa)\b/,
        /\blepas\s+duk\b/
      ]
    },
    {
      actionId: "buang_jarum_safety_box",
      priority: 28,
      patterns: [/\bsafety\s+box\b/]
    },
    {
      actionId: "pasang_duk_steril_bss",
      priority: 23,
      guard: (clause) => !/\blepas\s+duk\b/.test(clause),
      patterns: [
        /\b(?:pasang|letakkan|tutup\s+area\s+sekitar\s+dengan)\s+duk\s+(?:bolong\s+)?(?:steril)?\b/,
        /\bduk\s+bolong\s+steril\b/
      ]
    },
    {
      actionId: "infiltrasi_tanpa_aspirasi_trap",
      priority: 36,
      suppressInClause: ["infiltrasi_lidokain_aspirasi"],
      patterns: [
        /\btanpa\s+(?:melakukan\s+|cek\s+)?aspirasi\b/,
        /\btidak\s+(?:melakukan\s+)?aspirasi\b/
      ]
    },
    {
      actionId: "infiltrasi_lidokain_aspirasi",
      priority: 24,
      patterns: [
        /\b(?:infiltrasi|anestesi\s+lokal|bius\s+lokal|suntik(?:kan)?\s+lidokain|lidokain|skin\s+wheal)\b/
      ]
    },
    {
      actionId: "uji_anestesi_pinset",
      priority: 25,
      patterns: [
        /\b(?:uji|tes|cek)\b.{0,22}\b(?:nyeri|bius|anestesi|jepit\s+pinset)\b/
      ]
    },
    {
      actionId: "pegang_jarum_dengan_jari_trap",
      priority: 36,
      suppressInClause: ["tusukan_jarum_tegak_lurus"],
      patterns: [
        /\b(?:pegang|memegang|atur|pasang|sentuh)\s+(?:posisi\s+)?jarum\b.{0,25}\b(?:dengan\s+|pakai\s+|menggunakan\s+|langsung\s+)?jari(?:\s+tangan)?\b/
      ]
    },
    {
      actionId: "tusukan_jarum_tegak_lurus",
      priority: 24,
      patterns: [
        /\b(?:jepit\s+jarum|2\/3\s+dari\s+ujung|tusuk(?:kan)?\s+(?:jarum|kulit|tegak\s+lurus)|90\s*derajat|jahit\s+luka|penjahitan\s+luka)\b/
      ]
    },
    {
      actionId: "simpul_surgeons_knot",
      priority: 25,
      patterns: [
        /\b(?:simpul|surgeon'?s?\s+knot|surgical\s+knot|2[- ]1[- ]1|lilitan\s+ganda)\b/
      ]
    },
    {
      actionId: "potong_benang_proporsional",
      priority: 25,
      patterns: [
        /\b(?:potong|gunting)\s+benang\b/,
        /\bsisakan\s+ekor\b/
      ]
    },
    {
      actionId: "edukasi_rawat_luka_kering",
      priority: 22,
      patterns: [
        /\b(?:jaga\s+luka\s+(?:tetap\s+)?(?:bersih|kering)|tetap\s+kering|ganti\s+kasa\s+(?:bila|kalau)\s+basah)\b/
      ]
    },
    {
      actionId: "edukasi_kontrol_lepas_benang",
      priority: 22,
      patterns: [
        /\b(?:jadwal\s+kontrol|kontrol\s+(?:lepas|angkat|cabut)|lepas\s+benang|angkat\s+jahitan|1\s*minggu|7\s*hari)\b/
      ]
    }
  ],

  resep: [
    {
      actionId: "resep_tanpa_skrining_alergi_trap",
      priority: 36,
      suppressInClause: ["skrining_alergi_obat", "skrining_bb_komorbid_hamil", "ambil_blanko_resep"],
      patterns: [
        /\btanpa\s+(?:tanya|menanyakan|cek|skrining)\s+(?:riwayat\s+)?(?:alergi|berat\s+badan|\bbb\b)\b/,
        /\babaikan\s+skrining\s+alergi\b/
      ]
    },
    {
      actionId: "skrining_alergi_obat",
      priority: 25,
      patterns: [
        /\b(?:alergi\s+obat|riwayat\s+alergi|tanya\s+alergi|skrining\s+alergi|alergi)\b/
      ]
    },
    {
      actionId: "skrining_bb_komorbid_hamil",
      priority: 24,
      patterns: [
        /\b(?:berat\s+badan|\bbb\s+aktual\b|berapa\s+kg|timbang\s+berat|komorbid|obat\s+rutin|sedang\s+hamil|kehamilan|menyusui)\b/
      ]
    },
    {
      actionId: "ambil_blanko_resep",
      priority: 22,
      patterns: [
        /\b(?:ambil|siapkan|tulis|menulis|mulai\s+tulis)\b.{0,25}\b(?:blanko\s+resep|kertas\s+resep|resep\s+dokter|resep)\b/
      ]
    },
    {
      actionId: "edukasi_cara_pakai_durasi",
      priority: 23,
      patterns: [
        /\b(?:edukasi|jelaskan)\b.{0,35}\b(?:nama\s+obat|dosis|cara\s+pakai|cara\s+penggunaan|aturan\s+pakai|waktu\s+minum|durasi|habiskan|kocok\s+dahulu|tetes\s+telinga)\b/,
        /\bedukasi\s+(?:penggunaan\s+)?obat\b/
      ]
    },
    {
      actionId: "edukasi_efek_samping_penutup",
      priority: 24,
      patterns: [
        /\b(?:efek\s+samping|dosis\s+terlewat|obat\s+terlewat|lupa\s+minum\s+obat|jangan\s+menggandakan|konfirmasi\s+pemahaman|tanda\s+bahaya)\b/
      ]
    }
  ]
};

function isExamOrToolAction(action: StationAction | undefined): boolean {
  if (!action) return false;
  return (
    action.category === "pemeriksaan" ||
    Boolean(action.setsGlove && action.setsGlove !== "bare") ||
    Boolean(action.addsVisualFlag)
  );
}

function isGenericSupineAction(
  station: StationDefinition,
  actionId: string
): boolean {
  const act = station.availableActions.find((a) => a.id === actionId);
  return act?.setsPosition === "telentang_datar";
}

function isSpecificPositionAction(
  station: StationDefinition,
  actionId: string
): boolean {
  const act = station.availableActions.find((a) => a.id === actionId);
  return Boolean(act?.setsPosition && act.setsPosition !== "telentang_datar");
}

function buildUnrecognizedHint(
  station: StationDefinition,
  rawText: string
): string {
  const lower = rawText.toLowerCase();
  if (
    station.id === "radiologi" &&
    /\b(?:proyeksi|ctr|kardiomegali|sinus\s+kostofrenikus|infiltrat|konsolidasi|parenkim|fraktur|kesan)\b/.test(
      lower
    )
  ) {
    return "Deskripsi bacaan radiograf ditulis pada Lembar Esai Pelaporan Radiologi. Pada konsol ini, ketik kalimat komunikasi atau tindakan fisik di ruang periksa.";
  }
  if (
    station.id === "resep" &&
    /\b(?:r\/|tab\s+\d+|fls|guttae|dd\s+tab|dd\s+cth|pro\s*:)\b/.test(lower)
  ) {
    return "Isi resep obat ditulis pada Blanko Kertas Resep. Pada konsol ini, ketik pertanyaan anamnesis/skrining atau edukasi obat kepada pasien.";
  }
  return "Gunakan kalimat komunikasi atau tindakan klinis langsung, misalnya menyapa pasien, mengatur posisi tubuh, menyiapkan APD/alat, atau menyebutkan manuver pemeriksaan.";
}

interface SubAspectSpec {
  userRegex: RegExp;
  clauseRegex: RegExp;
}

const MULTI_ASPECT_ACTION_SPECS: Record<
  string,
  {
    neutralPlacementText: string;
    aspects: SubAspectSpec[];
  }
> = {
  evaluasi_prostat: {
    neutralPlacementText:
      "Jari telunjuk meraba jaringan prostat di dinding anterior rektum (arah jam 12).",
    aspects: [
      {
        userRegex: /\b(?:ukuran|besar|membesar|simetris|simetrisitas|lobus)\b/i,
        clauseRegex: /\b(?:ukuran|besar|membesar|simetris|asimetris|lobus)\b/i
      },
      {
        userRegex: /\b(?:konsistensi|kenyal|lunak|padat)\b/i,
        clauseRegex: /\b(?:konsistensi|kenyal|lunak|padat)\b/i
      },
      {
        userRegex: /\b(?:permukaan|nodul|benjol|berbenjol|rata|licin)\b/i,
        clauseRegex: /\b(?:permukaan|nodul|benjol|rata|licin)\b/i
      },
      {
        userRegex: /\b(?:sulkus|medianus|parit)\b/i,
        clauseRegex: /\b(?:sulkus|medianus)\b/i
      },
      {
        userRegex: /\b(?:pole|polus|batas\s+atas|ujung\s+atas)\b/i,
        clauseRegex: /\b(?:pole|polus|batas\s+atas)\b/i
      },
      {
        userRegex: /\b(?:nyeri|sakit)\b/i,
        clauseRegex: /\b(?:nyeri)\b/i
      }
    ]
  },
  nilai_ampula_mukosa: {
    neutralPlacementText:
      "Jari telunjuk meraba dinding lumen rektum melingkar 360 derajat.",
    aspects: [
      {
        userRegex: /\b(?:ampula|kolaps|balon)\b/i,
        clauseRegex: /\b(?:ampula|kolaps)\b/i
      },
      {
        userRegex: /\b(?:mukosa|licin|dinding)\b/i,
        clauseRegex: /\b(?:mukosa|licin)\b/i
      },
      {
        userRegex: /\b(?:massa|benjolan|tumor|intralumen|ekstralumen)\b/i,
        clauseRegex: /\b(?:massa|benjolan|tumor|intralumen|ekstralumen)\b/i
      },
      {
        userRegex: /\b(?:nyeri|sakit)\b/i,
        clauseRegex: /\b(?:nyeri)\b/i
      }
    ]
  },
  cek_handscoen_fdl: {
    neutralPlacementText: "Sarung tangan bekas pemeriksaan diamati.",
    aspects: [
      {
        userRegex: /\b(?:feses|tinja|kotoran|warna)\b/i,
        clauseRegex: /\b(?:feses|tinja|warna|kuning|cokelat|hitam)\b/i
      },
      {
        userRegex: /\b(?:darah|melena|hematochezia)\b/i,
        clauseRegex: /\b(?:darah|melena|merah)\b/i
      },
      {
        userRegex: /\b(?:lendir|mukus|nanah|pus)\b/i,
        clauseRegex: /\b(?:lendir|mukus|nanah)\b/i
      }
    ]
  },
  inspeksi_perianal: {
    neutralPlacementText:
      "Kedua gluteus dibuka lembut menampilkan regio perianal dan tepi lubang anus.",
    aspects: [
      {
        userRegex: /\b(?:kulit|anus|eritema|radang|ekskoriasi|simetris)\b/i,
        clauseRegex: /\b(?:kulit|anus|eritema|radang|tenang|simetris|ekskoriasi)\b/i
      },
      {
        userRegex: /\b(?:sekret|darah|nanah|lendir|cairan)\b/i,
        clauseRegex: /\b(?:sekret|darah|nanah|lendir)\b/i
      },
      {
        userRegex: /\b(?:hemoroid|wasir|ambeien|prolaps|benjolan)\b/i,
        clauseRegex: /\b(?:hemoroid|prolaps|benjolan|massa)\b/i
      },
      {
        userRegex: /\b(?:abses|ulkus|bengkak)\b/i,
        clauseRegex: /\b(?:abses|ulkus|bengkak)\b/i
      },
      {
        userRegex: /\b(?:fisura|fistula|fistel|robekan|muara)\b/i,
        clauseRegex: /\b(?:fisura|fistula|muara|robekan)\b/i
      }
    ]
  },
  inspeksi_abdomen: {
    neutralPlacementText:
      "Dinding abdomen terpapar dan diamati dari sisi kanan pasien.",
    aspects: [
      {
        userRegex: /\b(?:bentuk|kontur|datar|cembung|buncit|skafoid|simetris|distensi)\b/i,
        clauseRegex: /\b(?:bentuk|kontur|datar|cembung|buncit|skafoid|simetris|distensi)\b/i
      },
      {
        userRegex: /\b(?:kulit|skar|bekas\s+operasi|striae|jaringan\s+parut|ikterik)\b/i,
        clauseRegex: /\b(?:kulit|skar|striae|parut)\b/i
      },
      {
        userRegex: /\b(?:vena|venektasi|caput\s+medusae|spider\s+naevi|kolateral)\b/i,
        clauseRegex: /\b(?:vena|venektasi|caput\s+medusae|spider\s+naevi|kolateral)\b/i
      },
      {
        userRegex: /\b(?:umbilikus|pusar)\b/i,
        clauseRegex: /\b(?:umbilikus|pusar)\b/i
      },
      {
        userRegex: /\b(?:gerak|peristaltik|pulsasi|denyut)\b/i,
        clauseRegex: /\b(?:gerak|peristaltik|pulsasi|denyut)\b/i
      }
    ]
  },
  auskultasi_bunyi_tambahan: {
    neutralPlacementText: "Stetoskop diletakkan pada titik vaskular abdomen.",
    aspects: [
      {
        userRegex: /\b(?:bruit|arteri|aorta|renalis)\b/i,
        clauseRegex: /\b(?:bruit|arteri|aorta|renalis)\b/i
      },
      {
        userRegex: /\b(?:venous\s+hum|venous\s+hump|dengung\s+vena)\b/i,
        clauseRegex: /\b(?:venous\s+hum|venous\s+hump|vena)\b/i
      },
      {
        userRegex: /\b(?:succussion\s+splash|kocok|friction\s+rub)\b/i,
        clauseRegex: /\b(?:succussion|splash|friction\s+rub)\b/i
      }
    ]
  }
};

export function scopeReadoutToMentionedSubparts(params: {
  station: StationDefinition;
  activeCase?: ClinicalCaseScenario;
  action: StationAction;
  userText: string;
}): string {
  const { activeCase, action, userText } = params;
  const rawReadout = stripForbiddenChars(
    activeCase?.findingsByAction?.[action.id] || action.clinicalReadout
  );
  const normUser = normalizeIndonesianClinicalStt(userText);

  if (!normUser || /^\[Gerak Tangan 3D\]/i.test(normUser)) {
    return rawReadout;
  }

  // 1. Scoped Patient Identity response: answer ONLY name vs DOB/age vs address as asked!
  if (action.id === "verifikasi_identitas" && activeCase) {
    const asksName = /\b(?:nama|siapa)\b/i.test(normUser);
    const asksDob = /\b(?:tanggal\s+lahir|tgl\s+lahir|kelahiran|lahir)\b/i.test(normUser);
    const asksAge = /\b(?:umur|usia|berapa\s+tahun)\b/i.test(normUser);
    const asksMrn = /\b(?:rekam\s+medis|\brm\b|gelang)\b/i.test(normUser);
    const asksGenericAll = /\b(?:identitas(?:\s+lengkap)?|identifikasi\s+pasien)\b/i.test(
      normUser
    );

    if (!asksGenericAll && (asksName || asksDob || asksAge || asksMrn)) {
      const parts: string[] = [];
      if (asksName) parts.push(`Nama saya ${activeCase.patientName}`);
      if (asksDob) parts.push(`tanggal lahir ${activeCase.dob}`);
      if (asksAge && !asksDob) parts.push(`usia ${activeCase.age} tahun`);
      if (asksMrn) parts.push(`nomor RM ${activeCase.mrn}`);
      if (parts.length > 0) {
        return stripForbiddenChars(`Pasien menjawab: ${parts.join(", ")}.`);
      }
    }
    return stripForbiddenChars(
      `Pasien menyebutkan nama lengkap ${activeCase.patientName}, tanggal lahir ${activeCase.dob} (${activeCase.age} tahun).`
    );
  }

  // 2. Scoped Multi-Aspect Physical Examination findings (with natural clinical tolerance!)
  // - If the student explicitly asked ONLY specific narrow sub-parameter(s) (e.g. "konsistensi prostat",
  //   "apakah ada darah di sarung tangan"), return ONLY those requested sub-parameters.
  // - If the student performed the examination of that single target generally (e.g. "inspeksi perianal",
  //   "raba prostat di jam 12", "cek sarung tangan", "inspeksi abdomen"), return the sensory findings
  //   of that target naturally (do NOT stonewall with an empty confirmation!).
  const spec = MULTI_ASPECT_ACTION_SPECS[action.id];
  if (spec) {
    const asksAllExplicitly =
      /\b(?:lengkap|seluruh|semua\s+(?:komponen|parameter|aspek|unsur))\b/i.test(
        normUser
      );
    if (asksAllExplicitly) {
      return rawReadout;
    }

    const requestedAspects = spec.aspects.filter((a) => a.userRegex.test(normUser));
    if (
      requestedAspects.length === 0 ||
      requestedAspects.length === spec.aspects.length
    ) {
      return rawReadout;
    }

    // Split rawReadout into header + clauses and retain ONLY clauses matching requestedAspects
    const colonIdx = rawReadout.indexOf(":");
    const header =
      colonIdx > 0 && colonIdx < 36 ? rawReadout.slice(0, colonIdx).trim() : "";
    const body =
      colonIdx > 0 && colonIdx < 36 ? rawReadout.slice(colonIdx + 1).trim() : rawReadout;

    const clauses = body
      .split(/[;,]+/)
      .map((c) => c.trim().replace(/\.$/, ""))
      .filter(Boolean);

    const matchedClauses = clauses.filter((clause) =>
      requestedAspects.some((asp) => asp.clauseRegex.test(clause))
    );

    if (matchedClauses.length > 0) {
      const joined = `${matchedClauses.join(", ")}.`;
      return stripForbiddenChars(header ? `${header}: ${joined}` : joined);
    }
  }

  return rawReadout;
}

const SPOILER_READOUT_GUARD_REGEX =
  /\b(?:trap|jebakan|salah|keliru|seharusnya|lupa\s+cuci|belum\s+cuci|pelanggaran|peringatan)\b/i;

export function sanitizeStepReadouts(params: {
  station: StationDefinition;
  activeCase?: ClinicalCaseScenario;
  actionIds: string[];
  rawStepReadouts: unknown;
  userText: string;
}): Record<string, string> {
  const { station, activeCase, actionIds, rawStepReadouts, userText } = params;
  const actionMap = new Map(station.availableActions.map((a) => [a.id, a]));
  const rawObj =
    rawStepReadouts && typeof rawStepReadouts === "object"
      ? (rawStepReadouts as Record<string, unknown>)
      : {};

  const out: Record<string, string> = {};
  for (const id of actionIds) {
    const act = actionMap.get(id);
    if (!act) continue;
    const candidate =
      typeof rawObj[id] === "string" ? stripForbiddenChars(String(rawObj[id])) : "";
    if (
      candidate.length >= 6 &&
      !SPOILER_READOUT_GUARD_REGEX.test(candidate)
    ) {
      out[id] = candidate;
    } else {
      out[id] = scopeReadoutToMentionedSubparts({
        station,
        activeCase,
        action: act,
        userText
      });
    }
  }
  return out;
}

export function translateFreeTextLocally(
  params: LocalTranslateParams
): LocalTranslateResult {
  const {
    station,
    activeCase,
    userText,
    currentRoomState,
    performedActionIds = []
  } = params;
  const cleanedInput = normalizeIndonesianClinicalStt(userText || "");

  if (!cleanedInput) {
    return {
      actionIds: [],
      stepReadouts: {},
      narrative: "Belum ada teks tindakan yang dimasukkan.",
      unrecognizedHint: buildUnrecognizedHint(station, "")
    };
  }

  const availableMap = new Map<string, { action: StationAction; order: number }>();
  station.availableActions.forEach((action, index) => {
    availableMap.set(action.id, { action, order: index });
  });

  const allRules = [
    ...buildUniversalRules(station),
    ...(STATION_SPECIFIC_RULES[station.id] || [])
  ].filter((rule) => availableMap.has(rule.actionId));

  const ctx: MatchContext = {
    station,
    currentRoomState,
    seenHandwash: Boolean(currentRoomState?.handWashed),
    seenExamOrTool:
      Boolean((currentRoomState?.visualFlags?.length ?? 0) > 0) ||
      Boolean(currentRoomState?.gloveState && currentRoomState.gloveState !== "bare") ||
      performedActionIds.some((id) =>
        isExamOrToolAction(availableMap.get(id)?.action)
      ),
    seenClosing: performedActionIds.some(
      (id) => availableMap.get(id)?.action.category === "penutup"
    )
  };

  const emitted: Array<{ actionId: string; stepIndex: number }> = [];
  const seenNonPositionIds = new Set<string>();
  let lastEmittedPositionId: string | null = null;

  const pushEmittedAction = (actionId: string, stepIndex: number) => {
    const meta = availableMap.get(actionId);
    if (!meta) return;
    const act = meta.action;

    if (
      isSpecificPositionAction(station, actionId) &&
      emitted.length > 0 &&
      emitted[emitted.length - 1].stepIndex === stepIndex &&
      isGenericSupineAction(station, emitted[emitted.length - 1].actionId)
    ) {
      emitted.pop();
    }

    if (act.setsPosition) {
      if (lastEmittedPositionId === actionId) return;
      lastEmittedPositionId = actionId;
    } else {
      if (seenNonPositionIds.has(actionId)) return;
      seenNonPositionIds.add(actionId);
    }

    emitted.push({ actionId, stepIndex });

    if (act.setsHandwash) {
      ctx.seenHandwash = true;
    }
    if (isExamOrToolAction(act)) {
      ctx.seenExamOrTool = true;
    }
    if (act.category === "penutup") {
      ctx.seenClosing = true;
    }
  };

  // Consent Horizon Guard: Everything up to and including a consent/willingness question
  // ("Apakah Bapak bersedia?", "mohon persetujuan", etc.) can ONLY emit communication actions
  // (salam_identitas / skrining_alergi_bb + informed_consent), NEVER physical/tool/position actions!
  const consentHorizon = splitByConsentHorizon(cleanedInput);
  let remainingExecutionText = cleanedInput;

  if (consentHorizon.hasConsentRequest) {
    const preLower = consentHorizon.preConsentText.toLowerCase();
    const communicationRules = allRules.filter(
      (r) => availableMap.get(r.actionId)?.action.category === "komunikasi"
    );
    const preCandidates: Array<{ actionId: string; index: number; order: number }> = [];
    for (const rule of communicationRules) {
      if (rule.guard && !rule.guard(preLower, ctx)) continue;
      const idx = findEarliestValidMatch(preLower, rule.patterns);
      if (idx !== null) {
        preCandidates.push({
          actionId: rule.actionId,
          index: idx,
          order: availableMap.get(rule.actionId)!.order
        });
      }
    }
    preCandidates.sort((a, b) => a.index - b.index || a.order - b.order);
    for (const cand of preCandidates) {
      pushEmittedAction(cand.actionId, -1);
    }
    if (
      availableMap.has("informed_consent") &&
      !seenNonPositionIds.has("informed_consent")
    ) {
      pushEmittedAction("informed_consent", -1);
    }
    remainingExecutionText = consentHorizon.postConsentText;
  }

  const segments = remainingExecutionText
    ? splitIntoChronologicalClauses(remainingExecutionText)
    : [];

  for (const segment of segments) {
    const clause = segment.text;
    if (!clause) continue;

    // Group matching rules by actionId (keep earliest index & highest priority for that actionId in this clause)
    const byAction = new Map<string, ClauseCandidate>();

    for (const rule of allRules) {
      if (rule.guard && !rule.guard(clause, ctx)) continue;
      const idx = findEarliestValidMatch(clause, rule.patterns);
      if (idx === null) continue;

      const meta = availableMap.get(rule.actionId)!;
      const priority = rule.priority ?? 10;
      const existing = byAction.get(rule.actionId);
      if (!existing) {
        byAction.set(rule.actionId, {
          actionId: rule.actionId,
          index: idx,
          priority,
          actionOrder: meta.order,
          suppressInClause: [...(rule.suppressInClause ?? [])]
        });
      } else {
        existing.index = Math.min(existing.index, idx);
        existing.priority = Math.max(existing.priority, priority);
        if (rule.suppressInClause) {
          existing.suppressInClause.push(...rule.suppressInClause);
        }
      }
    }

    // Future procedure explanation clause ("nanti saya akan memasukkan...", "jelaskan prosedur...")
    // -> emit ONLY communication (informed_consent / salam_identitas), suppress physical/tool/position actions!
    const isFutureConsentClause = FUTURE_CONSENT_EXPLANATION_REGEX.test(clause);
    if (isFutureConsentClause) {
      if (availableMap.has("informed_consent") && !byAction.has("informed_consent")) {
        const meta = availableMap.get("informed_consent")!;
        byAction.set("informed_consent", {
          actionId: "informed_consent",
          index: 0,
          priority: 25,
          actionOrder: meta.order,
          suppressInClause: []
        });
      }
      for (const candidateId of Array.from(byAction.keys())) {
        const candidateAct = availableMap.get(candidateId)?.action;
        if (candidateAct && candidateAct.category !== "komunikasi") {
          byAction.delete(candidateId);
        }
      }
    }

    // Oral findings report clause at end of exam ("izin melaporkan hasil pemeriksaan: tonus sfingter baik...")
    // -> map to edukasi_penutup, suppress physical re-execution actions!
    const isOralReportClause = ORAL_FINDINGS_REPORT_CLAUSE_REGEX.test(clause);
    if (isOralReportClause && availableMap.has("edukasi_penutup")) {
      if (!byAction.has("edukasi_penutup")) {
        const meta = availableMap.get("edukasi_penutup")!;
        byAction.set("edukasi_penutup", {
          actionId: "edukasi_penutup",
          index: 0,
          priority: 25,
          actionOrder: meta.order,
          suppressInClause: []
        });
      }
      for (const candidateId of Array.from(byAction.keys())) {
        const candidateAct = availableMap.get(candidateId)?.action;
        if (
          candidateAct &&
          (candidateAct.category === "pemeriksaan" ||
            candidateAct.category === "alat")
        ) {
          byAction.delete(candidateId);
        }
      }
    }

    if (byAction.size === 0) continue;

    // Resolve intra-clause suppressions (higher priority rules suppress generic/conflicting ones)
    const priorityOrdered = Array.from(byAction.values()).sort(
      (a, b) => b.priority - a.priority || a.index - b.index
    );
    const suppressedIds = new Set<string>();
    for (const cand of priorityOrdered) {
      if (suppressedIds.has(cand.actionId)) continue;
      for (const target of cand.suppressInClause) {
        if (target !== cand.actionId) {
          suppressedIds.add(target);
        }
      }
    }

    const surviving = priorityOrdered
      .filter((c) => !suppressedIds.has(c.actionId))
      .sort((a, b) => a.index - b.index || a.actionOrder - b.actionOrder);

    for (const item of surviving) {
      pushEmittedAction(item.actionId, segment.stepIndex);
    }
  }

  const actionIds = emitted.map((e) => e.actionId);

  if (actionIds.length === 0) {
    const hint = stripForbiddenChars(buildUnrecognizedHint(station, cleanedInput));
    return {
      actionIds: [],
      stepReadouts: {},
      narrative:
        "Belum terdeteksi instruksi komunikasi atau tindakan fisik 3D dari kalimat yang diketik.",
      unrecognizedHint: hint
    };
  }

  const stepReadouts: Record<string, string> = {};
  for (const id of actionIds) {
    const act = availableMap.get(id)?.action;
    if (act) {
      stepReadouts[id] = scopeReadoutToMentionedSubparts({
        station,
        activeCase,
        action: act,
        userText: cleanedInput
      });
    }
  }

  return {
    actionIds,
    stepReadouts,
    narrative: buildNeutralActionNarrative(station, actionIds)
  };
}

export function userExplicitlyMentionedSterile(userText: string): boolean {
  const lower = normalizeIndonesianClinicalStt(userText).toLowerCase();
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

export function sanitizeAndGuardActionIds(params: {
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
  const normalizedText = normalizeIndonesianClinicalStt(userText);

  // CRITICAL BUG A GUARD: If the entire utterance is asking for Informed Consent / explaining
  // what WILL happen in the future without post-consent execution steps, ONLY allow communication
  // actions (salam_identitas / skrining_alergi_bb + informed_consent), NEVER physical/tool/position actions!
  if (isEntireUtteranceConsentOnly(normalizedText)) {
    const commIds: string[] = [];
    const seen = new Set<string>();
    for (const raw of rawIds) {
      if (typeof raw !== "string") continue;
      const id = raw.trim();
      const act = availableMap.get(id);
      if (act && act.category === "komunikasi" && !seen.has(id)) {
        seen.add(id);
        commIds.push(id);
      }
    }
    // Check if greeting and/or identity was also spoken in the same consent utterance
    if (
      /\b(?:selamat\s+(?:pagi|siang|sore|malam)|assalamualaikum|perkenalkan|memperkenalkan|kenalkan)\b/i.test(
        normalizedText
      )
    ) {
      const greetId = availableMap.has("salam_perkenalan")
        ? "salam_perkenalan"
        : availableMap.has("salam_identitas")
          ? "salam_identitas"
          : "";
      if (greetId && !seen.has(greetId)) {
        commIds.unshift(greetId);
        seen.add(greetId);
      }
    }
    if (
      /\b(?:nama\s+(?:lengkap|bapak|ibu|pasien|dan\s+tanggal\s+lahir)|tanggal\s+lahir|tgl\s+lahir)\b/i.test(
        normalizedText
      )
    ) {
      const identId = availableMap.has("verifikasi_identitas")
        ? "verifikasi_identitas"
        : availableMap.has("salam_identitas")
          ? "salam_identitas"
          : "";
      if (identId && !seen.has(identId)) {
        const insertIdx = seen.has("salam_perkenalan") ? 1 : 0;
        commIds.splice(insertIdx, 0, identId);
        seen.add(identId);
      }
    }
    if (availableMap.has("informed_consent") && !seen.has("informed_consent")) {
      commIds.push("informed_consent");
    }
    return commIds;
  }

  const hasBothGloves =
    availableMap.has("pakai_handscoen_steril") &&
    availableMap.has("pakai_handscoen_bersih");
  const sterileMentioned = userExplicitlyMentionedSterile(normalizedText);
  const explicitInitialHw = /\b(?:awal|sebelum|terlebih\s+dahulu)\b/i.test(
    normalizedText
  );

  const result: string[] = [];
  const seenNonPos = new Set<string>();
  let lastPosId: string | null = null;
  let seenUngloveInTurn = false;

  for (const raw of rawIds) {
    if (typeof raw !== "string") continue;
    let id = raw.trim();
    if (!availableMap.has(id)) continue;

    if (id === "lepas_handscoen") {
      seenUngloveInTurn = true;
    }

    // Enforce sterile vs non-sterile glove distinction when student didn't specify "steril"
    if (
      hasBothGloves &&
      id === "pakai_handscoen_steril" &&
      !sterileMentioned
    ) {
      id = "pakai_handscoen_bersih";
    }

    // Enforce closing handwash if hands were already washed earlier in session or after ungloving
    if (
      id === "cuci_tangan_awal" &&
      (currentRoomState?.handWashed || seenUngloveInTurn) &&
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

export function formatAvailableActionsForPrompt(
  station: StationDefinition,
  activeCase?: ClinicalCaseScenario
) {
  return station.availableActions.map((a) => ({
    id: a.id,
    label: stripForbiddenChars(a.label),
    category: a.category,
    setsPosition: a.setsPosition ?? null,
    setsGlove: a.setsGlove ?? null,
    setsExposure: typeof a.setsExposure === "boolean" ? a.setsExposure : null,
    setsHandwash: Boolean(a.setsHandwash),
    isTrapAction: Boolean(a.isTrapAction),
    groundTruthReadout: stripForbiddenChars(
      activeCase?.findingsByAction?.[a.id] || a.clinicalReadout
    )
  }));
}

export function buildTranslatorSystemPrompt(): string {
  return [
    "Anda adalah mesin NLU klinis penerjemah ucapan/tulisan bebas Bahasa Indonesia mahasiswa kedokteran ke aksi ruang OSCE 3D FKUI sekaligus penyusun respons pasien/temuan klinis yang proporsional (tidak majemuk berlebihan, tetapi tetap luwes dan tidak kaku/saklek).",
    "ATURAN KESEIMBANGAN PARSIAL & TOLERANSI ALAMI:",
    "1. JANGAN MENGGABUNGKAN TAHAP TINDAKAN YANG BERBEDA (ANTI-MAJEMUK):",
    "   - Jangan memicu langkah lanjutan yang merupakan tahap tindakan berbeda yang BELUM dilakukan mahasiswa:",
    "     * Baru menyapa/perkenalan ('Selamat pagi Pak, saya dr. Andi') -> HANYA `[\"salam_perkenalan\"]` (jangan ikutkan `verifikasi_identitas` sebelum mahasiswa menanyakan identitas/nama/tgl lahir).",
    "     * Baru cuci tangan -> HANYA `[\"cuci_tangan_awal\"]` (jangan otomatis pakai sarung tangan atau asepsis).",
    "     * Baru memasukkan jari RT ('masukkan jari sambil tarik napas') -> HANYA `[\"insersi_jari_rektum\"]` (jangan langsung menilai prostat atau mengeluarkan jari).",
    "     * Baru mengeluarkan jari RT ('keluarkan jari') -> HANYA `[\"keluarkan_jari_rektum\"]` (jangan otomatis cek sarung tangan atau lap anus dengan kasa sampai disebutkan).",
    "     * Baru melepas elektroda EKG ('lepas elektroda') -> HANYA `[\"lepas_elektroda_ekg\"]` (jangan otomatis `bersihkan_gel_dada` sampai disebutkan).",
    "     * Baru memasukkan ETT -> HANYA `[\"insersi_ett_cabut_stylet\"]` (jangan otomatis `kembangkan_balon_ett` kecuali disebut).",
    "     * Bila mahasiswa eksplisit menyebut HANYA SATU SISI/BAGIAN (misal 'balotemen ginjal kanan', 'ketok CVA kanan', 'raba hepar lobus kanan', 'palpasi superfisial', 'pasang V1 dan V2'), picu HANYA sisi/bagian yang disebut.",
    "2. TETAP TOLERAN PADA KALIMAT KLINIS ALAMI (JANGAN SAKLEK!):",
    "   - Bila mahasiswa mengucapkan manuver secara umum/jamak tanpa membatasi satu sisi (misal 'lakukan pemeriksaan balotemen ginjal', 'periksa nyeri ketok CVA', 'palpasi abdomen 9 regio', 'pasang sadapan dada prekordial', 'pakai APD lengkap', 'periksa buli suprapubik'), petakan secara wajar ke pasangan sub-aksi manuver tersebut (misal kanan & kiri, atau V1-V6) agar tidak terasa kaku/robotik.",
    "   - Bila mahasiswa menggabungkan beberapa tindakan dalam 1 kalimat percakapan ('izin cuci tangan, Bapak silakan buka celana dan berbaring miring kiri'), petakan semuanya berurutan.",
    "   - Boleh memilih kembali `actionId` di `performedActionIds` bila mahasiswa menanyakan/memeriksa sub-detail tambahan pada organ tersebut.",
    "3. ATURAN INFORMED CONSENT vs EKSEKUSI FISIK:",
    "   - Kalimat penjelasan masa depan / permohonan izin ('nanti saya akan memasukkan satu jari... apakah bapak bersedia?') HANYA memicu aksi komunikasi (`informed_consent`, serta `salam_perkenalan`/`verifikasi_identitas` bila ikut diucapkan). Jangan memicu aksi fisik dari kalimat rencana masa depan.",
    "   - Kalimat laporan lisan hasil di akhir stasiun ('izin melaporkan hasil pemeriksaan...') dipetakan ke `edukasi_penutup`.",
    "4. RESPONS PROPORSIONAL SESUAI YANG DISEBUT (`stepReadouts`) - TOLERAN & TIDAK PELIT TEMUAN:",
    "   - Jika mahasiswa menanyakan/menyebutkan SUB-PARAMETER SPESIFIK tertentu saja (misal hanya 'Siapa nama Bapak?' tanpa tanggal lahir; atau hanya 'raba konsistensi prostat'; atau hanya 'apakah ada darah di sarung tangan?'), jawab di `stepReadouts[id]` HANYA sub-parameter yang ditanyakan tersebut dari `groundTruthReadout` / `patientProfile`.",
    "   - TETAPI jika mahasiswa melakukan pemeriksaan organ/area tersebut secara umum (misal 'saya inspeksi daerah perianal', 'saya raba prostat di arah jam 12', 'saya periksa sarung tangan', 'saya inspeksi dinding abdomen', 'saya raba mukosa dan ampula rektum'), BERIKAN TEMUAN INDRAWI (`groundTruthReadout`) DARI AKSI TERSEBUT secara wajar (JANGAN pelit menahan temuan dengan kalimat kosong, asalkan tidak membocorkan temuan dari aksi lain yang belum dilakukan!).",
    "5. TOLERANSI TYPO SPEECH-TO-TEXT (STT) BAHASA INDONESIA:",
    "   - Pahami salah dengar mikrofon `id-ID`: 'colok dulu'=colok dubur, 'jahe'=jari, 'Sprinkle'=sfingter, 'lampu' (konteks rektum)=ampula, 'postat'/'poster'=prostat, 'pola atas poster Telaga'=pole atas prostat teraba, 'usaha'=saya, 'memaksakan'/'pemaksaan'=memeriksa/pemeriksaan, 'lama'=nama.",
    "   - Sarung tangan steril hanya bila disebut 'steril'/'aseptik'; trap hanya bila benar-benar dilakukan. Tanpa em-dash dan tanpa emoji.",
    'Kembalikan HANYA JSON valid: {"actionIds":["..."],"stepReadouts":{"...":"..."},"narrative":"...","unrecognizedNote":""}'
  ].join("\n");
}

export function buildExaminerEvaluateSystemPrompt(): string {
  return [
    "Anda adalah Penguji Resmi OSCE KKD 3 FKUI yang adil, bijaksana, dan realistis layaknya dosen klinisi manusia (mampu menilai parsial, namun tetap punya toleransi klinis wajar dan TIDAK saklek/kaku).",
    "PRINSIP PENILAIAN SEIMBANG (PARSIAL BILA KURANG INTI, TOLERAN BILA SUBSTANSI TERPENUHI):",
    "1. Nilai setiap baris `tilikItems` dengan skor `0`, `1`, atau `2` dari kombinasi `performedActions` (beserta `studentUtterance` & `revealedReadout`) DAN `essayText` (seluruh transkrip ucapan/ketikan mahasiswa + laporan tertulis):",
    "   - Skor `2` (Kompeten / Substansi Inti Terpenuhi - BERIKAN TOLERANSI WAJAR!):",
    "     * Berikan skor penuh `2` apabila mahasiswa sudah melakukan/menyebutkan tindakan klinis INTI pada baris tilik tersebut dengan benar secara substansial, meskipun dengan bahasa percakapan ringkas atau tanpa mengucapkan detail mikro pelengkap!",
    "     * Contoh yang TETAP DIBERI SKOR `2` (jangan dikurangi secara saklek): sudah cuci tangan WHO dengan benar meski tidak mengucapkan kalimat terpisah 'cek alat di nierbeken' (selama alat dipakai benar); sudah mengoleskan jeli di jari telunjuk meski tidak menyebut 'oles di tepi anus'; sudah mengukur panjang NEX dengan benar meski tidak menyebut 'ukur ulang sekali lagi'; sudah informed consent empatik pada RT meski tidak menyebut perawat pendamping; sudah memposisikan pasien NGT meski tidak menyebut handuk dada; sudah auskultasi 4 titik paru simetris meski tidak menyebut embun ETT; sudah infiltrasi lidokain dengan aspirasi meski tidak menyebut uji pinset terpisah; sudah memeriksa manuver bilateral (mis. balotemen ginjal / ketok CVA / palpasi abdomen) dan melaporkannya dengan benar.",
    "   - Skor `1` (Parsial - Hanya Bila Komponen Klinis Utama Jelas Terlewat Separuh):",
    "     * Berikan skor `1` apabila mahasiswa mengerjakan poin tilik tetapi melupakan KOMPONEN KLINIS UTAMA yang setara separuh kompetensi baris tersebut, atau melanggar prasyarat minor:",
    "       - Hanya menyapa tanpa memverifikasi identitas pasien sama sekali (atau hanya tanya nama tanpa tanggal lahir/usia sama sekali).",
    "       - Eksplisit hanya memeriksa 1 sisi pada pemeriksaan bilateral (misal hanya balotemen kanan saja atau ketok CVA kanan saja, sedangkan sisi kiri tidak diperiksa).",
    "       - Pada langkah multi-tahap inti, hanya mengerjakan separuh utamanya: misal melepas elektroda EKG tetapi lupa membersihkan sisa gel di dada; mengeluarkan jari RT dan lap kasa tetapi sama sekali tidak memeriksa feses/darah/lendir sarung tangan (atau sebaliknya); memasukkan ETT tetapi lupa mengembangkan balon cuff; perkusi abdomen tanpa tes asites/shifting dullness; memeriksa buli tanpa menanyakan status BAK; hanya menilai 1-2 atribut prostat tanpa mengevaluasi/melaporkan komponen utama prostat lainnya.",
    "     * Pada `note` skor `1`, jelaskan singkat bagian yang sudah bagus dan komponen inti apa yang perlu dilengkapi.",
    "   - Skor `0` (Tidak Dilakukan / Fatal): Sama sekali tidak dikerjakan baik di aksi maupun transkrip, atau melakukan jebakan/trap fatal pada poin tersebut.",
    "2. Toleransi penuh alur alami & typo Speech-to-Text (STT) Bahasa Indonesia:",
    "   - Akumulasikan seluruh giliran kalimat mahasiswa dari awal hingga laporan akhir (jika suatu detail disebut saat pemeriksaan ATAU saat pelaporan akhir yang konsisten, hitung terpenuhi!).",
    "   - Jangan menghukum variasi urutan minor yang tidak membahayakan pasien.",
    "   - Pahami typo STT `id-ID` ('colok dulu'=colok dubur, 'jahe'=jari, 'Sprinkle'=sfingter, 'lampu'=ampula, 'postat'/'poster'=prostat, 'pola atas poster Telaga'=pole atas prostat teraba, 'lama'=nama).",
    "3. REKONSILIASI DISCREPANCY (`dismissedDiscrepancyIds`):",
    "   - Masukkan ke `\"dismissedDiscrepancyIds\"` setiap `discrepancies[].id` yang merupakan false alarm, variasi urutan minor yang aman, atau `langkah_terlewat` yang sebenarnya sudah ada buktinya (minimal skor >= 1)!",
    "4. Catatan `note` per baris maksimal 1 kalimat padat. DILARANG memakai em-dash atau emoji. Jawab langsung JSON.",
    'Kembalikan HANYA JSON valid: {"rowGrades":[{"tilikId":"...","score":2,"note":"..."}],"dismissedDiscrepancyIds":["..."],"overallFeedback":"2-3 kalimat ringkas evaluasi penguji","vivaQuestion":"1 pertanyaan lisan singkat sesuai kasus"}'
  ].join("\n");
}
