import type {
  OsceRoomState,
  StationAction,
  StationDefinition,
  StationId
} from "@/types/osce";

export interface LocalTranslateParams {
  station: StationDefinition;
  userText: string;
  currentRoomState?: OsceRoomState;
  performedActionIds?: string[];
}

export interface LocalTranslateResult {
  actionIds: string[];
  narrative: string;
  unrecognizedHint?: string;
}

export interface TranslateActionApiResponse {
  ok: boolean;
  actionIds: string[];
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

  const rules: ActionMatchRule[] = [
    // 1. Greeting & Patient Identity
    {
      actionId: "salam_identitas",
      priority: 15,
      patterns: [
        /\b(?:selamat\s+(?:pagi|siang|sore|malam)|assalamualaikum|halo\s+(?:pak|bu|kak|adik)|menyapa|sapa\s+pasien|beri\s+salam|ucapkan\s+salam|\bsalam\b)/,
        /\b(?:perkenalkan|memperkenalkan\s+diri|kenalkan\s+saya|saya\s+(?:dr|dokter)\b)/,
        /\b(?:cek|mengecek|verifikasi|memverifikasi|konfirmasi|mengkonfirmasi|mengonfirmasi|tanya|menanyakan|sebutkan|menyebutkan|identifikasi|mengidentifikasi)\s+(?:identitas|nama|tanggal\s+lahir|tgl\s+lahir|umur|usia|rekam\s+medis|gelang)/,
        /\b(?:nama\s+lengkap|nama\s+(?:dan|serta)\s+tanggal\s+lahir|tanggal\s+lahir|tgl\s+lahir|identitas\s+pasien|identifikasi\s+pasien|dengan\s+(?:bapak|ibu|saudara|adik)\s+siapa)/
      ]
    },

    // 2. Informed Consent (suppressed if "izin" is strictly clothing exposure)
    {
      actionId: "informed_consent",
      priority: 14,
      patterns: [
        /\b(?:informed\s+consent|inform\s+consent|persetujuan\s+(?:tindakan|pemeriksaan|pasien|keluarga)|(?:minta|meminta|mohon)\s+persetujuan)/,
        /\b(?:jelaskan|menjelaskan)\s+(?:tujuan|prosedur|tahapan|indikasi|diagnosis|rencana\s+(?:tindakan|terapi|pengobatan|pemberian)|pemeriksaan|tindakan)/,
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
        /\b(?:paparkan|memaparkan|ekspos)\b.{0,28}\b(?:dada|toraks|perut|abdomen|pinggang|pergelangan|area\s+luka|ekstremitas|genital|perianal)/,
        /\b(?:tutup|menutup|pasang|memasang|tarik|menarik|jaga|menjaga)\s+(?:tirai|gorden|privasi)/
      ]
    },

    // 4. Handwashing: Initial vs Closing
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

    // 6. Removing Gloves (for stations with dedicated lepas_handscoen: colok-dubur, ngt)
    {
      actionId: "lepas_handscoen",
      priority: 30,
      suppressInClause: ["pakai_handscoen_bersih", "pakai_handscoen_steril"],
      patterns: [
        /\b(?:lepas|melepas|melepaskan|buka|membuka|buang|membuang)\b.{0,28}\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan|glove|apd)\b/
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
        // On stations with both sterile and clean gloves (kateter, bss),
        // only pick clean gloves when sterile is NOT specified (or negated like non-steril).
        if (hasBothGloves && hasSterileSpecifier(clause)) {
          return false;
        }
        return true;
      },
      patterns: [
        /\b(?:pakai|memakai|kenakan|mengenakan|gunakan|menggunakan|pasang|memasang|ambil|mengambil)\b.{0,28}\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan|glove|apd)\b/,
        /\b(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan)\s+(?:bersih|biasa|non\s*steril|non-steril|pemeriksaan|kotak)\b/,
        /^(?:handscoen|handschoen|handscoon|hanskun|sarung\s+tangan|pakai\s+apd)$/
      ]
    },

    // 8. Generic Closing / Education / Report (station-specific rules add extra triggers)
    {
      actionId: "edukasi_penutup",
      priority: 14,
      patterns: [
        /\b(?:pakai|memakai|kenakan|mengenakan|merapikan|rapikan)\b.{0,24}\b(?:pakaian|baju|kemeja|celana)(?:\s+kembali|\s+lagi)?\b/,
        /\bberpakaian\s+kembali\b/,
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
      actionId: "salam_identitas",
      priority: 18,
      patterns: [
        /\b(?:cek|verifikasi|periksa|konfirmasi)\b.{0,25}\b(?:surat\s+pengantar|surat\s+permintaan|formulir\s+radiologi|6\s+komponen)/
      ]
    },
    {
      actionId: "informed_consent",
      priority: 18,
      patterns: [
        /\b(?:tanya|skrining|cek)\b.{0,20}\b(?:hamil|kehamilan|hpht)\b/,
        /\b(?:tujuan\s+pembacaan\s+foto|izin\s+baca\s+foto)/
      ]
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
      actionId: "edukasi_penutup",
      priority: 26,
      suppressInClause: ["pasang_film_lightbox"],
      patterns: [
        /\b(?:rapikan|merapikan|matikan|mematikan)\b.{0,20}\b(?:film|iluminator|lightbox)\b/,
        /\b(?:rencana\s+tindak\s+lanjut|ringkasan\s+hasil\s+foto)/
      ]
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
      actionId: "inspeksi_prekordial",
      priority: 20,
      patterns: [
        /\b(?:inspeksi|amati|lihat)\b.{0,28}\b(?:prekordial|dada|toraks|habitus|iktus|ictus|bentuk\s+dada)\b/,
        /\b(?:nilai|menilai)\s+habitus\b/
      ]
    },
    {
      actionId: "palpasi_iktus_kordis",
      priority: 22,
      patterns: [
        /\b(?:palpasi|raba|meraba)\b.{0,28}\b(?:iktus|ictus|apeks|prekordial|jantung|dada)\b/,
        /\b(?:cek|nilai|evaluasi|raba)\b.{0,20}\b(?:thrill|heaving|lifting|tapping)\b/
      ]
    },
    {
      actionId: "perkusi_batas_kiri_pinggang",
      priority: 22,
      patterns: [
        /\bperkusi\b.{0,30}\b(?:batas\s+kiri|pinggang\s+jantung|laas|aksilaris\s+anterior\s+kiri|parasternalis?\s+kiri)\b/,
        // Generic "perkusi batas jantung" without specifying only kanan triggers both kiri and kanan
        /\bperkusi\s+(?:batas\s+|batas-batas\s+)?jantung\b(?!.{0,15}\bkanan\b)/
      ]
    },
    {
      actionId: "perkusi_batas_kanan",
      priority: 22,
      patterns: [
        /\bperkusi\b.{0,30}\b(?:batas\s+kanan|lmcd|sonor.{0,15}redup\s+hepar|parasternalis?\s+(?:kanan|dekstra))\b/,
        /\bperkusi\s+(?:batas\s+|batas-batas\s+)?jantung\b(?!.{0,15}\b(?:kiri|pinggang)\b)/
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
      actionId: "informed_consent",
      priority: 20,
      patterns: [
        /\b(?:lepas|melepas|melepaskan)\b.{0,25}\b(?:logam|jam\s+tangan|perhiasan|koin|ikat\s+pinggang|sabuk|hp|handphone|telepon)\b/,
        /\btidak\s+(?:nyetrum|menyetrum)\b/
      ]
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
      actionId: "bersihkan_gel_dada",
      priority: 30,
      suppressInClause: ["oles_gel_elektrolit"],
      patterns: [
        /\b(?:lepas|melepas|melepaskan|cabut|mencabut)\b.{0,25}\b(?:elektroda|sadapan|lead|kabel\s+ekg)\b/,
        /\b(?:bersihkan|membersihkan|lap|mengelap|usap|mengusap|seka|menyeka|hapus|menghapus)\b.{0,25}\b(?:sisa\s+)?(?:gel|jeli)\b/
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
      suppressInClause: ["pasang_v1_v2_sternal"],
      patterns: [
        /\bv1\b.{0,30}\b(?:sela\s+iga\s*(?:2|ii)|ics\s*(?:2|ii)|bawah\s+klavikula)\b/,
        /\btanpa\s+(?:menghitung|hitung|meraba)\s+angulus\s+sterni\b/
      ]
    },
    {
      actionId: "pasang_v1_v2_sternal",
      priority: 22,
      patterns: [
        /\b(?:pasang|memasang|tempel)\b.{0,25}\b(?:sadapan\s+|elektroda\s+)?(?:v1|v2)\b/,
        /\b(?:v1\s*(?:dan|&|-)\s*v2|ics\s*(?:4|iv)\s*(?:garis\s+)?sternal)\b/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "pasang_v3_v4_midklavikula",
      priority: 22,
      patterns: [
        /\b(?:pasang|memasang|tempel)\b.{0,25}\b(?:sadapan\s+|elektroda\s+)?(?:v3|v4)\b/,
        /\b(?:v3\s*(?:dan|&|-)\s*v4|v4\s+ics\s*(?:5|v))\b/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "pasang_v5_v6_aksila",
      priority: 22,
      patterns: [
        /\b(?:pasang|memasang|tempel)\b.{0,25}\b(?:sadapan\s+|elektroda\s+)?(?:v5|v6)\b/,
        /\b(?:v5\s*(?:dan|&|-)\s*v6|aksila\s+anterior\s+setinggi\s+v4)\b/,
        /\b(?:v1\s*(?:sampai|s\/d|hingga|-)\s*v6|6\s*sadapan\s*prekordial|sadapan\s*prekordial\s*lengkap|pasang\s+12\s*(?:sadapan|lead))\b/
      ]
    },
    {
      actionId: "kalibrasi_50mms_trap",
      priority: 36,
      suppressInClause: ["kalibrasi_rekam_25mms"],
      patterns: [
        /\b50\s*(?:mms|mm\s+per\s+detik|mm\s+detik)\b/,
        /\btanpa\s+(?:cek|mengecek|verifikasi)\s+kalibrasi\b/
      ]
    },
    {
      actionId: "kalibrasi_rekam_25mms",
      priority: 22,
      patterns: [
        /\b(?:25\s*mms|10\s*mmmv|kalibrasi\s+(?:standar|25|ekg))\b/,
        /\b(?:rekam|merekam|cetak|mencetak|print)\s+(?:ekg|12\s*sadapan|rekaman|kertas\s+ekg)\b/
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
        /\b(?:tekuk|menekuk|ditekuk|fleksi|difleksikan|lipat)\b.{0,22}\blutut\b/,
        /\blutut\b.{0,22}\b(?:tekuk|ditekuk|fleksi|difleksikan|lipat)\b/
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
      actionId: "inspeksi_abdomen",
      priority: 20,
      patterns: [
        /\b(?:inspeksi|amati|lihat)\b.{0,28}\b(?:abdomen|perut|kontur|venektasi|umbilikus|dinding\s+perut)\b/
      ]
    },
    {
      actionId: "auskultasi_abdomen",
      priority: 22,
      patterns: [
        /\b(?:auskultasi|dengar|mendengarkan)\b.{0,30}\b(?:abdomen|perut|bising\s+usus|peristaltik|periumbilikal|bruit)\b/,
        /\bbising\s+usus\b/
      ]
    },
    {
      actionId: "perkusi_batas_hepar",
      priority: 23,
      patterns: [
        /\bperkusi\b.{0,28}\b(?:batas\s+hepar|paru[- ]?hepar|hepar|hati|liver\s+span|pekak\s+hati)\b/,
        /\bliver\s+span\b/
      ]
    },
    {
      actionId: "perkusi_kuadran_asites",
      priority: 21,
      patterns: [
        /\b(?:shifting\s+dullness|pekak\s+beralih|cairan\s+bebas|cek\s+asites)\b/,
        /\bperkusi\b.{0,25}\b(?:4\s*kuadran|empat\s*kuadran|kuadran|seluruh\s+perut|abdomen|perut)\b/
      ]
    },
    {
      actionId: "palpasi_mcburney",
      priority: 28,
      suppressInClause: ["palpasi_kuadran_abdomen"],
      patterns: [
        /\b(?:mc\s*burney|mcburney|blumberg|nyeri\s+lepas|defans\s+muskular)\b/,
        /\b(?:palpasi|raba|tekan)\b.{0,28}\b(?:perut\s+kanan\s+bawah|kuadran\s+kanan\s+bawah|rlq|iliaka\s+kanan)\b/
      ]
    },
    {
      actionId: "palpasi_hepar",
      priority: 27,
      suppressInClause: ["palpasi_kuadran_abdomen"],
      patterns: [
        /\b(?:palpasi|raba|meraba)\b.{0,25}\b(?:hepar|hati|bawah\s+arkus\s+kosta\s+kanan)\b/
      ]
    },
    {
      actionId: "palpasi_limpa",
      priority: 27,
      suppressInClause: ["palpasi_kuadran_abdomen"],
      patterns: [
        /\b(?:palpasi|raba|meraba)\b.{0,25}\b(?:limpa|lien|schuffner)\b/,
        /\bgaris\s+schuffner\b/
      ]
    },
    {
      actionId: "palpasi_ballottement",
      priority: 25,
      patterns: [
        /\b(?:balotemen|ballotement|ballottement|bimanual\s+ginjal)\b/,
        /\b(?:palpasi|raba|meraba|periksa)\b.{0,25}\bginjal\b/
      ]
    },
    {
      actionId: "palpasi_kuadran_abdomen",
      priority: 20,
      patterns: [
        /\bpalpasi\s+(?:superfisial|dalam|9\s*regio|sembilan\s*regio|4\s*kuadran|umum|seluruh)\b/,
        /\b(?:palpasi|raba|meraba)\s+(?:abdomen|perut|dinding\s+perut)\b/
      ]
    }
  ],

  "pf-uronefro": [
    {
      actionId: "informed_consent",
      priority: 20,
      patterns: [
        /\b(?:tanya|konfirmasi)\b.{0,25}\b(?:riwayat\s+berkemih|kapan\s+terakhir\s+(?:bak|kencing|berkemih))\b/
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
      actionId: "palpasi_ballottement",
      priority: 24,
      patterns: [
        /\b(?:balotemen|ballottement|bimanual\s+ginjal)\b/,
        /\b(?:palpasi|raba|meraba)\b.{0,25}\bginjal\b/
      ]
    },
    {
      actionId: "periksa_buli_suprapubik",
      priority: 24,
      patterns: [
        /\b(?:palpasi|perkusi|periksa|raba|cek)\b.{0,28}\b(?:buli|buli-buli|kandung\s+kemih|vesika|suprapubik|suprasimfisis)\b/,
        /\b(?:distensi\s+buli|kandung\s+kemih\s+suprapubik)\b/
      ]
    },
    {
      actionId: "ketok_cva",
      priority: 25,
      patterns: [
        /\b(?:ketok|ketuk|perkusi|nyeri\s+ketok)\b.{0,28}\b(?:cva|kostovertebra|costovertebral|pinggang\s+belakang|punggung\s+bawah|sudut\s+iga)\b/,
        /\bnyeri\s+ketok\s+cva\b/
      ]
    },
    {
      actionId: "periksa_edema_pretibial",
      priority: 24,
      patterns: [
        /\b(?:pitting\s+edema|edema\s+(?:tungkai|pretibial|kaki|maleolus|dorsum\s+pedis))\b/,
        /\b(?:cek|periksa|palpasi|inspeksi|tekan)\b.{0,25}\b(?:edema|udem|pretibial|tungkai|tulang\s+kering|maleolus)\b/
      ]
    }
  ],

  "colok-dubur": [
    {
      actionId: "izin_buka_pakaian",
      priority: 24,
      patterns: [
        /\b(?:(?:minta|meminta)\s+(?:pasien|bapak|ibu)\s+berkemih|kosongkan\s+kandung\s+kemih|buang\s+air\s+kecil\s+(?:dahulu|dulu))\b/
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
      actionId: "cek_handscoen_bersihkan_anus",
      priority: 30,
      suppressInClause: ["inspeksi_perianal", "oles_jeli_pelumas"],
      patterns: [
        /\b(?:tarik|menarik|keluarkan|mengeluarkan|cabut|mencabut)\b.{0,20}\b(?:jari|telunjuk)\b/,
        /\b(?:cek|mengecek|periksa|memeriksa|lihat|melihat|amati|mengamati|inspeksi)\b.{0,25}\b(?:handscoen|handschoen|hanskun|sarung\s+tangan)\b/,
        /\b(?:feses|tinja|darah|lendir)\s+(?:di|pada)\s+(?:handscoen|sarung\s+tangan|jari)\b/,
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
        /\b(?:inspeksi|menginspeksi|lihat|melihat|amati|mengamati|buka\s+kedua\s+bokong|membuka\s+kedua\s+bokong|regangkan\s+bokong|merenggangkan\s+bokong)\b.{0,32}\b(?:perianal|sekitar\s+anus|bagian\s+luar\s+anus|anus|dubur|bokong|hemoroid|fisura|fistula)\b/
      ]
    },
    {
      actionId: "oles_jeli_pelumas",
      priority: 23,
      patterns: [
        /\b(?:oles|oleskan|mengoles|mengoleskan|beri|memberi|memberikan|lumasi|melumasi|licinkan|melicinkan|kasih|aplikasikan)\b.{0,32}\b(?:jeli|gel|pelumas|lubrikan)\b/
      ]
    },
    {
      actionId: "insersi_evaluasi_rektum",
      priority: 24,
      patterns: [
        /\b(?:insersi|masukkan|memasukkan)\b.{0,28}\b(?:satu\s+)?(?:jari|telunjuk)\b/,
        /\b(?:putar|memutar)\b.{0,28}\b(?:searah\s+)?(?:jarum\s+jam|360\s*derajat|melingkar|jari)\b/,
        /\b(?:nilai|menilai|evaluasi|mengevaluasi|raba|meraba|periksa|memeriksa)\b.{0,32}\b(?:tonus|sfingter|mukosa|ampula|dinding\s+rektum|lumen\s+rektum|semua\s+bagian\s+anal|bagian\s+anal|rektum)\b/
      ]
    },
    {
      actionId: "evaluasi_prostat",
      priority: 25,
      patterns: [
        /\b(?:prostat|arah\s+jam\s*12|jam\s*12|sulkus\s+medianus|pole\s+atas)\b/
      ]
    }
  ],

  ngt: [
    {
      actionId: "posisi_semi_fowler",
      priority: 28,
      suppressInClause: ["posisi_telentang_datar_ngt"],
      patterns: [
        /\b(?:semi\s*fowler|semi-fowler|setengah\s+duduk|(?:duduk|sandaran|elevasi|kepala)\s*45\s*derajat|posisi\s+duduk|duduk\s+tegak|handuk\s+di\s+dada)\b/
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
      actionId: "cek_patensi_hidung",
      priority: 23,
      patterns: [
        /\b(?:patensi|kelapangan)\s+(?:lubang\s+)?(?:hidung|nostril)\b/,
        /\b(?:cek|mengecek|periksa|memeriksa|lihat|melihat)\b.{0,22}\b(?:lubang\s+hidung|hidung|nostril)\b/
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
        /\b(?:lubrikasi|melubrikasi|lumasi|melumasi|licinkan|melicinkan|oles|oleskan|mengoles|mengoleskan|beri|memberi|memberikan)\b.{0,30}\b(?:jeli|gel|pelumas|lubrikan|larut\s+air|ujung\s+(?:pipa|selang|ngt))\b/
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
      actionId: "verifikasi_epigastrium",
      priority: 25,
      patterns: [
        /\b(?:verifikasi|memverifikasi|konfirmasi|mengkonfirmasi|cek\s+posisi)\b.{0,28}\b(?:lambung|epigastrium|ngt)\b/,
        /\b(?:insuflasi|semprot|menyemprotkan|masukkan|memasukkan)\b.{0,25}\budara\b.{0,25}\b(?:spuit|epigastrium|stetoskop)?\b/,
        /\b(?:auskultasi\s+epigastrium|aspirasi\s+(?:cairan\s+)?lambung)\b/
      ]
    },
    {
      actionId: "fiksasi_plester_ngt",
      priority: 24,
      patterns: [
        /\b(?:fiksasi|memfiksasi|plester|memplester)\b.{0,28}\b(?:kupu-kupu|butterfly|hidung|pipi|ngt|selang|pipa)\b/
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
        /\b(?:siapkan|menyiapkan|buka|membuka)\b.{0,28}\b(?:set\s+kateter|alat\s+kateter|nierbeken|urine\s+bag\s+dan\s+spuit)\b/
      ]
    },
    {
      actionId: "asepsis_meatus_duk",
      priority: 24,
      guard: (clause) => !/\b(?:lepas|melepas|melepaskan)\s+duk\b/.test(clause),
      patterns: [
        /\b(?:asepsis|antisepsis|desinfeksi|bersihkan|membersihkan|usap|mengusap)\b.{0,30}\b(?:meatus|glans|vulva|labia|povidon|betadine|kemaluan|genital)\b/,
        /\b(?:pasang|memasang)\s+duk\s+(?:bolong\s+)?steril\b/
      ]
    },
    {
      actionId: "instilasi_jeli_uretra",
      priority: 24,
      patterns: [
        /\b(?:instilasi|semprot|semprotkan|menyemprotkan|masukkan|memasukkan|oles|oleskan|mengoles|mengoleskan|beri|memberi|memberikan)\b.{0,28}\b(?:jeli|gel|lubrikan|pelumas|lidokain\s+jeli)\b/,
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
        /\b(?:aquabidest|aquadest|air\s+steril|\bwfi\b)\b/,
        /\bsambung(?:kan)?\s+(?:ke\s+)?urine\s+bag\b/
      ]
    },
    {
      actionId: "fiksasi_kateter_paha",
      priority: 25,
      suppressInClause: ["asepsis_meatus_duk"],
      patterns: [
        /\b(?:lepas\s+duk|fiksasi)\b.{0,28}\b(?:kateter|plester|paha|inguinal|bolong)?\b/,
        /\bgantung\s+urine\s+bag\b/
      ]
    }
  ],

  intubasi: [
    {
      actionId: "salam_identitas",
      priority: 18,
      patterns: [
        /\b(?:cek\s+kesadaran|nilai\s+gcs|nilai\s+indikasi\s+(?:intubasi|jalan\s+napas))\b/
      ]
    },
    {
      actionId: "cek_alat_statics",
      priority: 30,
      suppressInClause: ["laringoskopi_kiri_valekula", "insersi_ett_cuff"],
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
        /\b(?:sniffing|head[- ]?tilt|chin[- ]?lift|ganjal\s+oksipital|ekstensi\s+kepala|tengadahkan\s+kepala|buka\s+jalan\s+napas)\b/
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
        /\b(?:xylocaine|xilokain|lidokain\s+spray|analgesia\s+topikal|anestesi\s+(?:topikal|spray|semprot|orofaring)|semprot\s+(?:xylocaine|xilokain|anestesi|orofaring)|sellick)\b/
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
      actionId: "insersi_ett_cuff",
      priority: 25,
      patterns: [
        /\b(?:insersi|masukkan|memasukkan|pasang)\b.{0,25}\b(?:ett|pipa\s+endotrakeal|tube)\b/,
        /\b(?:cabut\s+stylet|kembangkan\s+(?:balon\s+)?cuff)\b/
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
        /\b(?:cek\s+embun\s+ett|auskultasi\s+5\s*titik|konfirmasi\s+5\s*titik)\b/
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
        /\b(?:siapkan|bilas)\b.{0,28}\b(?:spuit|heparin)\b/,
        /\bheparin\s*0\.1\s*ml\b/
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
        /\b(?:ganjal|pengalas|dorsofleksi|hiperekstensi)\b.{0,25}\b(?:pergelangan\s+tangan|tangan)\b/,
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
        /\b(?:tekan\s+kuat|kompresi|tekan\s+bekas\s+tusukan)\b.{0,30}\b(?:kasa|5\s*menit|10\s*menit|5[- ]10\s*menit|lokasi\s+pungsi)\b/,
        /\bcabut\s+jarum\b.{0,25}\btekan\b/
      ]
    },
    {
      actionId: "sampel_berudara_tanpa_es_trap",
      priority: 36,
      suppressInClause: ["kelola_sampel_wadah_es"],
      patterns: [
        /\bbiarkan\s+gelembung\s+udara\b/,
        /\bkocok\s+(?:spuit\s+)?kuat\b/,
        /\b(?:suhu\s+ruang|tanpa\s+(?:wadah\s+)?es|terbuka\s+di\s+meja)\b/
      ]
    },
    {
      actionId: "kelola_sampel_wadah_es",
      priority: 24,
      patterns: [
        /\b(?:buang|keluarkan)\s+gelembung\s+udara\b/,
        /\b(?:tutup\s+(?:karet\s+)?kedap\s+udara|wadah\s+es|ice\s+box|cool\s*box|gulung\s+(?:lembut|pelan))\b/
      ]
    },
    {
      actionId: "cek_perfusi_dan_safety_box",
      priority: 24,
      patterns: [
        /\bsafety\s+box\b/,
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
      actionId: "tutup_kasa_buang_jarum",
      priority: 28,
      suppressInClause: ["pasang_duk_steril_bss"],
      patterns: [
        /\b(?:tutup\s+(?:luka\s+dengan\s+)?kasa|wound\s+dressing|balut\s+luka|dressing\s+kasa|buang\s+jarum\s+ke\s+safety\s+box|safety\s+box)\b/,
        /\blepas\s+duk\b/
      ]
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
        /\b(?:infiltrasi|anestesi\s+lokal|bius\s+lokal|suntik(?:kan)?\s+lidokain|lidokain|uji\s+jepit\s+pinset)\b/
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
      actionId: "edukasi_penutup",
      priority: 18,
      patterns: [
        /\b(?:jadwal\s+(?:kontrol|angkat\s+jahitan|cabut\s+benang)|jaga\s+luka\s+tetap\s+kering|ganti\s+kasa\s+bila\s+basah)\b/
      ]
    }
  ],

  resep: [
    {
      actionId: "resep_tanpa_skrining_alergi_trap",
      priority: 36,
      suppressInClause: ["skrining_alergi_bb", "ambil_blanko_resep"],
      patterns: [
        /\btanpa\s+(?:tanya|menanyakan|cek|skrining)\s+(?:riwayat\s+)?(?:alergi|berat\s+badan|\bbb\b)\b/,
        /\babaikan\s+skrining\s+alergi\b/
      ]
    },
    {
      actionId: "skrining_alergi_bb",
      priority: 24,
      patterns: [
        /\b(?:alergi\s+obat|riwayat\s+alergi|tanya\s+alergi|skrining\s+alergi)\b/,
        /\b(?:berat\s+badan|\bbb\s+aktual\b|berapa\s+kg|timbang\s+berat|komorbid|obat\s+rutin|sedang\s+hamil|menyusui)\b/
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
        // Generic drug counseling if effect/missed dose isn't the sole topic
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

export function translateFreeTextLocally(
  params: LocalTranslateParams
): LocalTranslateResult {
  const { station, userText, currentRoomState, performedActionIds = [] } = params;
  const cleanedInput = normalizeIndonesianClinicalStt(userText || "");

  if (!cleanedInput) {
    return {
      actionIds: [],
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
      narrative:
        "Belum terdeteksi instruksi komunikasi atau tindakan fisik 3D dari kalimat yang diketik.",
      unrecognizedHint: hint
    };
  }

  return {
    actionIds,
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
    // Check if greeting/identity was also spoken in the same consent utterance
    if (
      availableMap.has("salam_identitas") &&
      !seen.has("salam_identitas") &&
      /\b(?:selamat\s+(?:pagi|siang|sore|malam)|assalamualaikum|perkenalkan|memperkenalkan|nama\s+(?:lengkap|dan\s+tanggal\s+lahir)|tanggal\s+lahir)\b/i.test(
        normalizedText
      )
    ) {
      commIds.unshift("salam_identitas");
      seen.add("salam_identitas");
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

export function formatAvailableActionsForPrompt(station: StationDefinition) {
  return station.availableActions.map((a) => ({
    id: a.id,
    label: stripForbiddenChars(a.label),
    category: a.category,
    setsPosition: a.setsPosition ?? null,
    setsGlove: a.setsGlove ?? null,
    setsExposure: typeof a.setsExposure === "boolean" ? a.setsExposure : null,
    setsHandwash: Boolean(a.setsHandwash),
    isTrapAction: Boolean(a.isTrapAction)
  }));
}

export function buildTranslatorSystemPrompt(): string {
  return [
    "Anda adalah mesin NLU klinis penerjemah ucapan/tulisan bebas Bahasa Indonesia mahasiswa kedokteran ke animasi ruang OSCE 3D FKUI.",
    "ATURAN KRITIS:",
    "1. ATURAN INFORMED CONSENT vs EKSEKUSI FISIK (SANGAT PENTING!):",
    "   - Jika kalimat mahasiswa sedang MENJELASKAN prosedur yang AKAN dilakukan dan/atau MEMINTA PERSETUJUAN pasien (misal: 'saya akan melakukan pemeriksaan colok dubur, nanti saya akan memasukkan satu jari ke dalam anus bapak... apakah bapak bersedia?', 'apakah bapak/ibu setuju/boleh?', 'mohon persetujuan', 'saya jelaskan prosedurnya dulu...'), kembalikan HANYA `[\"informed_consent\"]` (ditambah `\"salam_identitas\"` di awal BILA dalam kalimat yang sama mahasiswa juga menyapa/memperkenalkan diri/menanyakan nama & tanggal lahir).",
    "   - DILARANG KERAS mengeluarkan aksi pemeriksaan fisik, alat, posisi, buka pakaian, atau sarung tangan (`insersi_*`, `evaluasi_*`, `palpasi_*`, `pasang_*`, `oles_*`, dll.) yang baru disebut sebagai penjelasan masa depan di dalam kalimat permohonan informed consent! Kecuali dalam paragraf narasi multi-langkah mahasiswa menuliskan langkah eksekusi nyata SETELAH meminta informed consent (misal '...minta informed consent, lalu saya mencuci tangan dan memakai sarung tangan').",
    "2. TINDAKAN GABUNGAN (BUNDLED MULTI-ACTIONS) DALAM SATU KALIMAT:",
    "   - Mahasiswa sering menggabungkan beberapa tindakan dalam 1 kalimat percakapan alami. Petakan SEMUA tindakan yang benar-benar sedang dilakukan/diinstruksikan secara berurutan kronologis!",
    "   - Contoh kalimat gabungan:",
    "     * 'izin mencuci tangan terlebih dahulu Bapak boleh sambil melepaskan celana dan berbaring di tempat tidur' -> petakan ketiganya: cuci tangan awal + buka pakaian/celana (`setsExposure: true`) + posisi berbaring di tempat tidur yang sesuai stasiun (pada `colok-dubur`, berbaring di tempat tidur tanpa kata 'telentang lurus' dipetakan ke `posisi_miring_kiri`; hanya pilih `posisi_telentang_datar_salah` jika mahasiswa eksplisit menyebut 'telentang').",
    "     * 'memakai sarung tangan dan mengoleskan jelly pelumas di jari tangan kanan' -> petakan KEDUANYA: `pakai_handscoen_bersih` LALU aksi jeli pelumas (`oles_jeli_pelumas`).",
    "     * 'masukkan jari saya bapak boleh sambil tarik nafas dan mengejan' -> petakan aksi insersi & evaluasi rektum (`insersi_evaluasi_rektum`) tanpa mengada-ada langkah lain yang tidak disebut.",
    "     * 'memutar jarum jam memeriksa prostat setelah memeriksa semua bagian anal kemudian mengeluarkan jari' -> petakan KETIGANYA: evaluasi lumen/rektum (`insersi_evaluasi_rektum`) + evaluasi prostat (`evaluasi_prostat`) + mengeluarkan jari (`cek_handscoen_bersihkan_anus`).",
    "     * 'membersihkan bagian sekitar anus pasien dengan kasa yang bersih' -> petakan ke `cek_handscoen_bersihkan_anus`.",
    "   - Jika mahasiswa sedang menyampaikan LAPORAN LISAN HASIL PEMERIKSAAN di akhir stasiun (misal 'izin melaporkan hasil pemeriksaan didapatkan tonus sfingter baik, mukosa licin, ampula tidak kolaps, pole atas prostat teraba...'), petakan ke `edukasi_penutup` (JANGAN mengulang aksi fisik insersi jari).",
    "3. TOLERANSI TYPO SPEECH-TO-TEXT (STT) BAHASA INDONESIA:",
    "   - Pahami salah dengar mikrofon `id-ID` dalam konteks klinis: 'colok dulu' = colok dubur, 'jahe' = jari, 'Sprinkle' = sfingter, 'lampu' (konteks rektum/kolaps) = ampula, 'postat'/'poster' = prostat, 'pola atas poster Telaga' = pole atas prostat teraba, 'usaha' = saya, 'memaksakan'/'pemaksaan' = memeriksa/pemeriksaan, 'lama dan tanggal lahir' = nama dan tanggal lahir.",
    "4. DILARANG menambahkan langkah prasyarat yang sama sekali tidak diucapkan mahasiswa. Perhatikan pembedaan ketat:",
    "   - Sarung tangan: jika stasiun punya `pakai_handscoen_steril` dan `pakai_handscoen_bersih`, pilih `pakai_handscoen_steril` HANYA bila mahasiswa menyebut 'steril'/'aseptik'/'bedah'; jika hanya 'pakai sarung tangan/handscoen', pilih `pakai_handscoen_bersih`.",
    "   - Jebakan (`isTrapAction: true`): pilih HANYA bila mahasiswa benar-benar melakukan kesalahan tersebut (jangan pilih bila kalimatnya negasi benar seperti 'tanpa mengungkit gigi').",
    "   - Cuci tangan: `cuci_tangan_awal` bila `handWashed` masih false di awal; `cuci_tangan_akhir` di akhir pemeriksaan, sesudah lepas handscoen, atau bila `handWashed` sudah true.",
    "5. `narrative` berupa 1 kalimat netral deskriptif aksi 3D tanpa kata 'trap'/'jebakan'/'salah'/'seharusnya', tanpa em-dash, dan tanpa emoji. `unrecognizedNote` kosong `\"\"` bila `actionIds` tidak kosong.",
    'Kembalikan HANYA JSON valid: {"actionIds":["..."],"narrative":"...","unrecognizedNote":""}'
  ].join("\n");
}

export function buildExaminerEvaluateSystemPrompt(): string {
  return [
    "Anda adalah Penguji Resmi OSCE KKD 3 FKUI yang adil, realistis, dan menilai secara holistik layaknya dokter penguji manusia.",
    "PRINSIP PENILAIAN HOLISTIK & TOLERAN:",
    "1. Nilai SETIAP baris `tilikItems` (skor 0, 1, atau 2) menggunakan KEDUA sumber bukti secara terpadu: log aksi 3D (`performedActions`) DAN teks `essayText` (yang juga memuat Transkrip Interaksi Konsol Tindakan verbatim ucapan/ketikan mahasiswa).",
    "   - Bila suatu poin tilik jelas sudah dilakukan di `performedActions` ATAU jelas diucapkan/dilaporkan mahasiswa di `essayText`, BERIKAN SKOR PENUH `2` (atau `1` bila memang hanya sebagian/kurang lengkap).",
    "2. Pahami alur klinis alami & penggabungan kalimat:",
    "   - Mahasiswa sering menggabungkan beberapa tindakan dalam satu kalimat (misal mencuci tangan sambil meminta pasien melepas celana dan berbaring; memeriksa mukosa rektum dan prostat sekaligus; melepas handscoen, mencuci tangan akhir, dan mempersilakan pasien berpakaian) atau melakukan variasi urutan wajar yang TIDAK membahayakan keselamatan pasien.",
    "   - JANGAN menghukum variasi urutan minor yang aman secara klinis! Hanya kurangi nilai urutan apabila melanggar validitas klinis/keselamatan nyata (misal palpasi/perkusi abdomen sebelum auskultasi; mengembangkan balon kateter sebelum insersi; menjahit luka sebelum anestesi lokal; pungsi arteri sebelum Allen test; tindakan invasif benar-benar tanpa informed consent/sarung tangan/cuci tangan; atau melakukan trap prosedur seperti balon NaCl, laringoskop tangan kanan, mengungkit gigi, vaselin NGT, lidokain tanpa aspirasi, memegang jarum jahit dengan jari, film rontgen terbalik, EKG 50 mm/detik).",
    "3. Toleransi penuh terhadap typo fonetik Speech-to-Text (STT) Bahasa Indonesia di `essayText`: pahami bahwa 'colok dulu' = colok dubur, 'jahe' = jari, 'Sprinkle' = sfingter, 'lampu tidak kolaps' = ampula tidak kolaps, 'postat'/'poster' = prostat, 'pola atas poster Telaga' = pole atas prostat teraba, 'usaha' = saya, 'memaksakan'/'pemaksaan' = memeriksa/pemeriksaan, 'lama dan tanggal lahir' = nama dan tanggal lahir. JANGAN mengurangi skor karena typo transkripsi suara!",
    "4. Untuk stasiun Radiologi & Resep: nilai poin esai/resep dari `essayText` secara proporsional sesuai `tilikItems` tanpa menuntut detail di luar daftar tilik.",
    "5. REKONSILIASI DISCREPANCY (`dismissedDiscrepancyIds`):",
    "   - Periksa daftar `discrepancies` (masing-masing memiliki `id`). Masukkan ke array `\"dismissedDiscrepancyIds\"` setiap `discrepancies[].id` yang merupakan alarm palsu (false alarm), variasi urutan minor yang tidak membahayakan keselamatan pasien, atau `langkah_terlewat` yang sebenarnya SUDAH dilakukan/disebutkan mahasiswa di dalam transkrip `essayText`!",
    "   - Jangan memasukkan pelanggaran keselamatan pasien yang nyata atau langkah inti yang benar-benar sama sekali tidak dilakukan baik di `performedActions` maupun `essayText`.",
    "6. Catatan `note` per baris maksimal 1 kalimat pendek. DILARANG memakai karakter em-dash atau emoji apa pun. Jawab ringkas dan langsung ke JSON.",
    'Kembalikan HANYA JSON valid: {"rowGrades":[{"tilikId":"...","score":2,"note":"..."}],"dismissedDiscrepancyIds":["..."],"overallFeedback":"2-3 kalimat ringkas evaluasi penguji","vivaQuestion":"1 pertanyaan lisan singkat sesuai kasus"}'
  ].join("\n");
}
