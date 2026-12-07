export type HeartSoundId =
  | "normal"
  | "aortic_regurgitation"
  | "pulmonic_stenosis"
  | "mitral_stenosis"
  | "holosystolic"
  | "mid_systolic_as"
  | "s3_gallop"
  | "s4_gallop"
  | "systolic_click_mvp"
  | "asd"
  | "pda"
  | "vsd"
  | "tricuspid_regurgitation"
  | "hocm";

export type AuscultationSiteId =
  | "aorta"
  | "pulmonal"
  | "infraklavikula"
  | "erb"
  | "trikuspid"
  | "mitral"
  | "karotis"
  | "aksila";

export type PatientBodyPositionId =
  | "supine"
  | "lld"
  | "sit_lean"
  | "stand_valsalva"
  | "squat_handgrip";

export type HeartSoundCategory =
  | "Normal & Bunyi Tambahan"
  | "Bising Sistolik"
  | "Bising Diastolik"
  | "Penyakit Jantung Bawaan";

export interface AuscultationSiteMeta {
  id: AuscultationSiteId;
  shortLabel: string;
  anatomicLabel: string;
  /** Coordinates (0..100) on the anatomical anterior thorax SVG map */
  x: number;
  y: number;
  clinicalRole: string;
}

export interface PatientBodyPositionMeta {
  id: PatientBodyPositionId;
  shortLabel: string;
  fullLabel: string;
  hemodynamicEffect: string;
  bestFor: string;
}

export interface HeartSoundPositionProfile {
  /** Relative pathology audibility (0.0 .. 1.15) at each chest/neck/axilla site */
  siteWeights: Record<AuscultationSiteId, number>;
  /** Multiplier for each body posture / hemodynamic maneuver */
  postureMultipliers: Record<PatientBodyPositionId, number>;
  /** Multiplier on deep inspiration vs expiration */
  inspirationMultiplier: number;
  expirationMultiplier: number;
  /** Multiplier when using Diaphragm vs lightly applied Bell */
  diaphragmMultiplier: number;
  bellMultiplier: number;
  /** Dynamic explanation shown when student changes posture/maneuver */
  postureNotes: Partial<Record<PatientBodyPositionId, string>>;
}

export interface HeartSoundEntry {
  id: HeartSoundId;
  fkuiNumber: number;
  isEnrichment?: boolean;
  name: string;
  shortName: string;
  category: HeartSoundCategory;
  /** Real recorded stethoscope MP3 file inside /audio/heart/ */
  audioFile: string;
  /** Optional alternate real recording used on inspiration at pulmonic site (e.g. physiological S2 split) */
  inspirationPulmonicAudioFile?: string;
  optimalSite: AuscultationSiteId;
  optimalPosture: PatientBodyPositionId;
  optimalBreath: "ekspirasi" | "inspirasi";
  stethoscopePiece: "Diafragma" | "Sungkup (Bell)" | "Diafragma & Bell";
  timingLabel: string;
  bestValveArea: string;
  optimalPositionAndBreath: string;
  radiation: string;
  onomatopoeia: string;
  whatYouHear: string;
  whyItHappens: string;
  keyClue: string;
  osceReportExample: string;
  acoustics: HeartSoundPositionProfile;
}

export interface HeartValveReference {
  valve: string;
  anatomicLocation: string;
  dominantSound: string;
  auscultationTip: string;
}

export interface HeartQuizQuestion {
  id: string;
  kind: "mechanism" | "maneuver" | "vignette";
  soundId: HeartSoundId;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const AUSCULTATION_SITES: AuscultationSiteMeta[] = [
  {
    id: "karotis",
    shortLabel: "A. Karotis (Leher)",
    anatomicLabel: "Arteri Karotis Komunis Leher Kanan",
    x: 43,
    y: 13,
    clinicalRole: "Uji penjalaran bising ejeksi Stenosis Aorta & sinkronisasi S1-S2."
  },
  {
    id: "infraklavikula",
    shortLabel: "Infraklavikula Kiri",
    anatomicLabel: "ICS I-II Bawah Klavikula Sinistra",
    x: 61,
    y: 26,
    clinicalRole: "Lokasi klasik continuous machinery murmur pada Patent Ductus Arteriosus (PDA)."
  },
  {
    id: "aorta",
    shortLabel: "Katup Aorta (ICS II Kanan)",
    anatomicLabel: "ICS II Linea Parasternalis Dekstra",
    x: 41,
    y: 35,
    clinicalRole: "Area utama Stenosis Aorta (S2 > S1)."
  },
  {
    id: "pulmonal",
    shortLabel: "Katup Pulmonal (ICS II Kiri)",
    anatomicLabel: "ICS II Linea Parasternalis Sinistra",
    x: 57,
    y: 35,
    clinicalRole: "Evaluasi splitting S2 fisiologis saat inspirasi, ASD fixed split, & Stenosis Pulmonal."
  },
  {
    id: "erb",
    shortLabel: "Titik Erb (ICS III Kiri)",
    anatomicLabel: "ICS III Linea Parasternalis Sinistra",
    x: 57,
    y: 46,
    clinicalRole: "Lokasi paling jelas menangkap tiupan diastolik awal Regurgitasi Aorta."
  },
  {
    id: "trikuspid",
    shortLabel: "Trikuspid / LLSB (ICS IV Kiri)",
    anatomicLabel: "ICS IV-V Linea Parasternalis Sinistra",
    x: 56,
    y: 58,
    clinicalRole: "Area Regurgitasi Trikuspid (Carvallo + saat inspirasi), VSD kasar, & HOCM."
  },
  {
    id: "mitral",
    shortLabel: "Apeks Mitral (ICS V LMCS)",
    anatomicLabel: "ICS V Linea Midklavikula Sinistra",
    x: 67,
    y: 63,
    clinicalRole: "Area utama S1, Stenosis Mitral, Regurgitasi Mitral, S3/S4 gallop, & Klik MVP."
  },
  {
    id: "aksila",
    shortLabel: "Aksila Kiri",
    anatomicLabel: "Linea Aksilaris Anterior-Media Sinistra",
    x: 80,
    y: 58,
    clinicalRole: "Uji penjalaran lateral khas bising holosistolik Regurgitasi Mitral."
  }
];

export const PATIENT_BODY_POSITIONS: PatientBodyPositionMeta[] = [
  {
    id: "supine",
    shortLabel: "Telentang (Supine)",
    fullLabel: "Berbaring Telentang Datar (Supine)",
    hemodynamicEffect: "Posisi referensi dasar; aliran balik vena dan posisi anatomis jantung netral.",
    bestFor: "Pemeriksaan rutin 4 katup, perkusi batas jantung, ASD, PDA, VSD, & Stenosis Pulmonal."
  },
  {
    id: "lld",
    shortLabel: "Miring Kiri (LLD)",
    fullLabel: "Left Lateral Decubitus (Miring Kiri, Lengan Kiri Diangkat)",
    hemodynamicEffect:
      "Gravitasi mengayunkan apeks ventrikel kiri menempel langsung ke dinding toraks anterior.",
    bestFor: "Memperkuat drastis S3 gallop, S4 gallop, gemuruh Stenosis Mitral (Bell), & Regurgitasi Mitral."
  },
  {
    id: "sit_lean",
    shortLabel: "Duduk Condong Depan",
    fullLabel: "Duduk Tegak Condong ke Depan + Ekspirasi",
    hemodynamicEffect:
      "Pangkal aorta & katup semilunar maju mendekati dinding dada anterior tanpa terhalang paru.",
    bestFor: "Memperjelas bising diastolik nada tinggi Regurgitasi Aorta di ICS II kanan & Titik Erb."
  },
  {
    id: "stand_valsalva",
    shortLabel: "Berdiri / Valsalva",
    fullLabel: "Berdiri Tiba-tiba atau Fase Tegang Manuver Valsalva",
    hemodynamicEffect:
      "Menurunkan aliran balik vena (preload turun) -> volume rongga ventrikel kiri mengecil.",
    bestFor: "Mengeraskan HOCM & memajukan klik MVP ke arah S1; melemahkan AS, MR, AR, & VSD."
  },
  {
    id: "squat_handgrip",
    shortLabel: "Jongkok / Handgrip",
    fullLabel: "Jongkok Cepat (Squatting) atau Genggam Isometric Handgrip",
    hemodynamicEffect:
      "Meningkatkan preload & resistensi vaskular sistemik (afterload naik) -> volume LV membesar.",
    bestFor: "Mengeraskan Regurgitasi Aorta, Regurgitasi Mitral, & VSD; melemahkan HOCM & memundurkan klik MVP."
  }
];

export const VALVE_AREAS_SUMMARY: HeartValveReference[] = [
  {
    valve: "Katup Aorta",
    anatomicLocation: "ICS II Linea Parasternalis Dekstra (Kanan)",
    dominantSound: "S2 > S1",
    auscultationTip:
      "Raba arteri karotis bersamaan untuk menentukan awal sistol (S1); cek penjalaran bising kasar ke karotis."
  },
  {
    valve: "Katup Pulmonal",
    anatomicLocation: "ICS II Linea Parasternalis Sinistra (Kiri)",
    dominantSound: "S2 > S1 (Splitting S2)",
    auscultationTip:
      "Bandingkan ekspirasi vs inspirasi dalam: perhatikan splitting fisiologis A2-P2 vs wide fixed split ASD."
  },
  {
    valve: "Katup Trikuspid",
    anatomicLocation: "ICS IV-V Linea Parasternalis Sinistra",
    dominantSound: "S1 > S2",
    auscultationTip:
      "Bandingkan inspirasi vs ekspirasi: bising jantung kanan mengeras saat inspirasi (Tanda Carvallo positif)."
  },
  {
    valve: "Katup Mitral (Apeks)",
    anatomicLocation: "ICS IV-V Linea Midklavikula Sinistra",
    dominantSound: "S1 > S2",
    auscultationTip:
      "Pakai Diafragma untuk Regurgitasi Mitral (cek ke aksila kiri), lalu miringkan pasien ke kiri (LLD) dengan Bell ringan untuk S3, S4, dan Stenosis Mitral."
  }
];

export const CORE_CONCEPTS_CHEATSHEET = [
  {
    title: "Kenapa Bunyi S1 & S2 Muncul?",
    what: "S1 ('Lub') menandai awal sistol ventrikel; S2 ('Dub') menandai awal diastol ventrikel.",
    why: "S1 timbul akibat penutupan katup atrioventrikular (Mitral-Trikuspid) saat tekanan ventrikel melampaui atrium. S2 timbul akibat penutupan katup semilunar (Aorta-Pulmonal) saat ventrikel relaksasi. Pulsasi karotis naik tepat sesaat sesudah S1."
  },
  {
    title: "Diafragma vs Sungkup (Bell) Stetoskop",
    what: "Diafragma (ditekan mantap) menyaring frekuensi tinggi; Sungkup/Bell (ditempel ringan) menangkap getaran nada rendah.",
    why: "Jet kecepatan tinggi (AR, MR, AS, VSD, Klik, Opening Snap) bernada tinggi -> pakai Diafragma. Pengisian bergradien rendah atau getaran dinding ventrikel (S3, S4, gemuruh Stenosis Mitral) bernada rendah (30-140 Hz) -> pakai Bell ringan pada posisi miring kiri."
  },
  {
    title: "Pengaruh Posisi Tubuh & Manuver Dinamis",
    what: "Miring kiri memperkuat apeks; duduk condong depan memperkuat aorta; berdiri/Valsalva mengecilkan LV; jongkok membesarkan LV & afterload.",
    why: "Sebagian besar bising mengeras bila aliran meningkat (jongkok) dan melemah saat preload turun (berdiri/Valsalva), KECUALI dua kondisi klasik: pada HOCM bising justru MENGERAS saat berdiri/Valsalva, dan pada MVP klik maju lebih awal mendekati S1."
  },
  {
    title: "Format Standar Laporan Bunyi Jantung OSCE FKUI",
    what: "Sesuai Penyamaan Persepsi KKD 3 FKUI, sebutkan 3 komponen wajib secara ringkas.",
    why: "1) Bunyi jantung S1 dan S2 (reguler/irreguler, normal/mengeras/melemah, splitting); 2) Ada/tidaknya murmur (fase, pola, derajat, lokasi katup, penjalaran, respons manuver); 3) Ada/tidaknya S3 dan/atau S4 gallop."
  }
];

export const HEART_SOUNDS_DATA: HeartSoundEntry[] = [
  {
    id: "normal",
    fkuiNumber: 1,
    name: "Bunyi Jantung Normal (S1 & S2 + Splitting Fisiologis Inspirasi)",
    shortName: "Normal (S1-S2)",
    category: "Normal & Bunyi Tambahan",
    audioFile: "normal.mp3",
    inspirationPulmonicAudioFile: "split_s2.mp3",
    optimalSite: "pulmonal",
    optimalPosture: "supine",
    optimalBreath: "inspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "S1 awal sistol, S2 awal diastol",
    bestValveArea: "Keempat area katup (Splitting S2 khusus di ICS II kiri saat inspirasi)",
    optimalPositionAndBreath: "Supine; bandingkan ekspirasi (S2 tunggal) vs inspirasi dalam di ICS II kiri (A2-P2 terpisah)",
    radiation: "Tidak ada bising penjalaran",
    onomatopoeia: "LUB - DUB (ekspirasi) / LUB - T-DUB (inspirasi di katup pulmonal)",
    whatYouHear:
      "Rekaman stetoskop manusia sehat: bunyi S1 dan S2 tunggal reguler bersih. Saat stetoskop diletakkan di Katup Pulmonal (ICS II kiri) dan pasien menarik napas (Inspirasi), terdengar pemisahan fisiologis A2-P2 yang menyatu kembali saat ekspirasi.",
    whyItHappens:
      "Saat inspirasi, tekanan intratoraks negatif menyedot lebih banyak darah vena balik ke jantung kanan -> waktu ejeksi ventrikel kanan memanjang sehingga penutupan katup pulmonal (P2) mundur sedikit, sementara kapasitas vena paru meningkat sehingga A2 maju sedikit.",
    keyClue:
      "Celah sistol dan diastol bersih tanpa desiran; pemisahan A2-P2 hanya muncul di ICS II kiri saat inspirasi.",
    osceReportExample:
      "Auskultasi keempat katup jantung: bunyi jantung S1 dan S2 normal reguler dengan splitting fisiologis di katup pulmonal saat inspirasi, murmur (-), gallop S3 maupun S4 (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.9,
        pulmonal: 1.0,
        infraklavikula: 0.65,
        erb: 0.92,
        trikuspid: 0.95,
        mitral: 1.0,
        karotis: 0.25,
        aksila: 0.45
      },
      postureMultipliers: {
        supine: 1.0,
        lld: 1.05,
        sit_lean: 1.0,
        stand_valsalva: 0.9,
        squat_handgrip: 1.05
      },
      inspirationMultiplier: 1.0,
      expirationMultiplier: 1.0,
      diaphragmMultiplier: 1.0,
      bellMultiplier: 0.9,
      postureNotes: {
        supine: "Pada posisi supine di ICS II kiri, ubah napas ke Inspirasi untuk mendengar splitting fisiologis A2-P2.",
        lld: "Pada posisi miring kiri, bunyi S1 di apeks mitral terdengar paling dekat dan mantap."
      }
    }
  },
  {
    id: "aortic_regurgitation",
    fkuiNumber: 2,
    name: "Regurgitasi Aorta (Aortic Regurgitation / AR)",
    shortName: "Regurgitasi Aorta",
    category: "Bising Diastolik",
    audioFile: "aortic_regurgitation.mp3",
    optimalSite: "erb",
    optimalPosture: "sit_lean",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Diastolik awal (Early Diastolic Decrescendo)",
    bestValveArea: "Titik Erb (ICS III Kiri) & Area Aorta (ICS II Kanan)",
    optimalPositionAndBreath: "Duduk condong ke depan + tahan akhir ekspirasi dengan Diafragma ditekan mantap",
    radiation: "Menjalar turun sepanjang tepi sternum kiri (Titik Erb)",
    onomatopoeia: "LUB - DUB-shhhhhh (tiupan halus nada tinggi segera sesudah S2)",
    whatYouHear:
      "Bising tiupan bernada tinggi (high-pitched blowing) berpola decrescendo yang mulai tepat sesudah bunyi S2 dan meluruh selama diastol. Jauh lebih jelas saat pasien duduk condong ke depan pada ekspirasi.",
    whyItHappens:
      "Katup aorta tidak menutup rapat pada awal diastol sehingga darah bertekanan tinggi di aorta bocor balik ke ventrikel kiri yang sedang berelaksasi. Jongkok/handgrip menaikkan resistensi sistemik (afterload) sehingga kebocoran balik makin keras!",
    keyClue:
      "Bising diastolik awal nada tinggi di ICS III kiri (Erb) / ICS II kanan; paling tajam saat duduk condong depan ekspirasi + mengeras saat jongkok/handgrip.",
    osceReportExample:
      "Auskultasi: S1 normal, S2 diikuti murmur diastolik awal decrescendo nada tinggi (blowing) terjelas di ICS III parasternal kiri dan ICS II kanan saat pasien duduk condong ke depan menahan ekspirasi, gallop (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.85,
        pulmonal: 0.45,
        infraklavikula: 0.25,
        erb: 1.0,
        trikuspid: 0.65,
        mitral: 0.35,
        karotis: 0.18,
        aksila: 0.12
      },
      postureMultipliers: {
        supine: 0.68,
        lld: 0.55,
        sit_lean: 1.18,
        stand_valsalva: 0.5,
        squat_handgrip: 1.15
      },
      inspirationMultiplier: 0.72,
      expirationMultiplier: 1.08,
      diaphragmMultiplier: 1.1,
      bellMultiplier: 0.48,
      postureNotes: {
        sit_lean: "Optimal! Duduk condong ke depan mendekatkan pangkal aorta ke dinding dada sehingga bising tiupan diastolik AR terdengar paling tajam.",
        squat_handgrip: "Jongkok / handgrip menaikkan afterload aorta -> darah yang terdorong bocor balik ke LV makin banyak -> bising AR mengeras!",
        stand_valsalva: "Berdiri / Valsalva menurunkan preload & tekanan pengisian sehingga bising AR melemah."
      }
    }
  },
  {
    id: "pulmonic_stenosis",
    fkuiNumber: 3,
    name: "Stenosis Pulmonal (Pulmonic Stenosis / PS)",
    shortName: "Stenosis Pulmonal",
    category: "Bising Sistolik",
    audioFile: "pulmonic_stenosis.mp3",
    optimalSite: "pulmonal",
    optimalPosture: "supine",
    optimalBreath: "inspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Mid-sistolik ejeksi (Crescendo-Decrescendo)",
    bestValveArea: "ICS II Linea Parasternalis Sinistra (Katup Pulmonal)",
    optimalPositionAndBreath: "Supine saat INSPIRASI dalam (bising sisi kanan mengeras dengan inspirasi)",
    radiation: "Menjalar ke infraklavikula kiri / bahu kiri (TIDAK ke karotis kanan)",
    onomatopoeia: "LUB - shhhSHHHshhh - ..dub",
    whatYouHear:
      "Bising ejeksi mid-sistolik kasar berbentuk wajik di sela iga II kiri disertai pemisahan S2 melebar dan pelemahan P2; intensitas menguat saat pasien menarik napas dalam.",
    whyItHappens:
      "Penyempitan katup pulmonal menahan ejeksi ventrikel kanan saat sistol sehingga terjadi turbulensi ejeksi dan penundaan penutupan katup pulmonal (P2). Inspirasi menambah aliran balik vena ke RV sehingga aliran menembus katup pulmonal makin deras.",
    keyClue:
      "Lokasi terkeras di ICS II kiri (bukan kanan), mengeras saat inspirasi, dan tidak menjalar ke karotis kanan.",
    osceReportExample:
      "Auskultasi ICS II parasternal sinistra: S1 normal, terdengar murmur ejeksi mid-sistolik crescendo-decrescendo yang mengeras saat inspirasi dengan splitting S2 melebar, gallop (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.3,
        pulmonal: 1.0,
        infraklavikula: 0.72,
        erb: 0.62,
        trikuspid: 0.35,
        mitral: 0.15,
        karotis: 0.12,
        aksila: 0.1
      },
      postureMultipliers: {
        supine: 1.0,
        lld: 0.85,
        sit_lean: 0.95,
        stand_valsalva: 0.65,
        squat_handgrip: 1.1
      },
      inspirationMultiplier: 1.22,
      expirationMultiplier: 0.82,
      diaphragmMultiplier: 1.05,
      bellMultiplier: 0.72,
      postureNotes: {
        supine: "Aktifkan tombol Inspirasi di ICS II kiri: peningkatan aliran balik vena ke jantung kanan membuat bising Stenosis Pulmonal mengeras."
      }
    }
  },
  {
    id: "mitral_stenosis",
    fkuiNumber: 4,
    name: "Stenosis Mitral (Mitral Stenosis / MS)",
    shortName: "Stenosis Mitral",
    category: "Bising Diastolik",
    audioFile: "mitral_stenosis.mp3",
    optimalSite: "mitral",
    optimalPosture: "lld",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Sungkup (Bell)",
    timingLabel: "S1 keras + Opening Snap + Mid-diastolik rumbling",
    bestValveArea: "Apeks Jantung (ICS V Linea Midklavikula Sinistra, sangat terlokalisir)",
    optimalPositionAndBreath: "Miring Kiri (Left Lateral Decubitus) pada ekspirasi menggunakan Sungkup (Bell) ringan",
    radiation: "Terlokalisir di apeks (tidak menjalar ke aksila maupun karotis!)",
    onomatopoeia: "LUB! - DUB - tek(OS) - rrrrrrRRRR-LUB!",
    whatYouHear:
      "Bunyi S1 mengeras tajam, diikuti S2, bunyi 'tek' Opening Snap awal diastol, lalu gemuruh nada rendah (low-pitched rumbling) di pertengahan hingga akhir diastol. Bila stetoskop digeser jauh dari apeks atau memakai diafragma saat telentang, gemuruhnya nyaris tak terdengar!",
    whyItHappens:
      "Fusi komisura katup mitral pasca-demam reumatik menahan katup terbuka lebar sampai akhir diastol (menutup terbanting keras = S1 keras), menyentak saat membuka (Opening Snap), lalu menghasilkan turbulensi bergradien rendah dari LA ke LV yang berfrekuensi rendah.",
    keyClue:
      "Wajib kombinasi 3 hal: Apeks ICS V LMCS + posisi Miring Kiri (LLD) + Sungkup (Bell) ditempel ringan!",
    osceReportExample:
      "Auskultasi apeks pada posisi miring kiri dengan sungkup stetoskop: S1 mengeras, S2 diikuti opening snap dan murmur mid-diastolik rumbling nada rendah terlokalisir di apeks, gallop (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.08,
        pulmonal: 0.12,
        infraklavikula: 0.06,
        erb: 0.2,
        trikuspid: 0.28,
        mitral: 1.0,
        karotis: 0.05,
        aksila: 0.22
      },
      postureMultipliers: {
        supine: 0.58,
        lld: 1.2,
        sit_lean: 0.5,
        stand_valsalva: 0.45,
        squat_handgrip: 1.1
      },
      inspirationMultiplier: 0.8,
      expirationMultiplier: 1.08,
      diaphragmMultiplier: 0.52,
      bellMultiplier: 1.18,
      postureNotes: {
        lld: "Optimal! Miring kiri (LLD) menempelkan apeks LV ke dinding dada; pastikan memilih Sungkup (Bell) agar gemuruh frekuensi rendah terdengar utuh.",
        supine: "Pada posisi telentang datar, apeks agak jauh dari dinding dada sehingga gemuruh diastolik MS terdengar jauh lebih samar dibanding posisi LLD."
      }
    }
  },
  {
    id: "holosystolic",
    fkuiNumber: 5,
    name: "Regurgitasi Mitral - Murmur Holosistolik Apeks ke Aksila",
    shortName: "Holosistolik (Regurg. Mitral)",
    category: "Bising Sistolik",
    audioFile: "mitral_regurgitation.mp3",
    optimalSite: "mitral",
    optimalPosture: "lld",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Holosistolik / Pansistolik (sepanjang S1 hingga S2)",
    bestValveArea: "Apeks Mitral (ICS V LMCS) menjalar ke Aksila Kiri",
    optimalPositionAndBreath: "Miring kiri (LLD) atau supine saat ekspirasi dengan Diafragma; cek penjalaran ke Aksila Kiri",
    radiation: "Menjalar jelas ke Aksila Kiri (ciri pembeda utama dari TR dan VSD!)",
    onomatopoeia: "SHHHHHHHHHH-DUB (tiupan rata sejak S1 sampai S2)",
    whatYouHear:
      "Bising tiupan bernada tinggi berintensitas rata sepanjang seluruh fase sistol (menutupi S1 hingga S2), paling keras di apeks dan masih terdengar jelas saat stetoskop digeser ke Aksila Kiri.",
    whyItHappens:
      "Katup mitral gagal menutup rapat sehingga sejak awal kontraksi ventrikel hingga S2 darah memancar balik dari ventrikel kiri bertekanan tinggi ke atrium kiri. Jongkok/handgrip menaikkan afterload LV sehingga pancaran balik ke atrium kiri makin deras.",
    keyClue:
      "Holosistolik blowing di apeks + menjalar ke Aksila Kiri + mengeras pada jongkok/handgrip + TIDAK mengeras saat inspirasi.",
    osceReportExample:
      "Auskultasi apeks (ICS V LMCS): S1 tertutup murmur holosistolik nada tinggi (blowing) derajat 3/6 sepanjang fase sistol yang menjalar ke aksila kiri, S2 normal.",
    acoustics: {
      siteWeights: {
        aorta: 0.16,
        pulmonal: 0.18,
        infraklavikula: 0.14,
        erb: 0.34,
        trikuspid: 0.45,
        mitral: 1.0,
        karotis: 0.08,
        aksila: 0.78
      },
      postureMultipliers: {
        supine: 0.92,
        lld: 1.15,
        sit_lean: 0.85,
        stand_valsalva: 0.6,
        squat_handgrip: 1.18
      },
      inspirationMultiplier: 0.85,
      expirationMultiplier: 1.06,
      diaphragmMultiplier: 1.08,
      bellMultiplier: 0.7,
      postureNotes: {
        lld: "Miring kiri mendekatkan apeks ke stetoskop; coba pindahkan titik stetoskop ke Aksila Kiri untuk membuktikan penjalaran khas MR!",
        squat_handgrip: "Jongkok / handgrip meningkatkan afterload sistemik sehingga volume regurgitasi ke atrium kiri bertambah dan murmur MR mengeras."
      }
    }
  },
  {
    id: "mid_systolic_as",
    fkuiNumber: 6,
    name: "Stenosis Aorta - Murmur Ejeksi Mid-Sistolik (AS)",
    shortName: "Mid-Sistolik (Stenosis Aorta)",
    category: "Bising Sistolik",
    audioFile: "aortic_stenosis.mp3",
    optimalSite: "aorta",
    optimalPosture: "sit_lean",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Mid-sistolik ejeksi (Crescendo-Decrescendo)",
    bestValveArea: "ICS II Linea Parasternalis Dekstra & Arteri Karotis",
    optimalPositionAndBreath: "Supine atau duduk condong ke depan ekspirasi; bandingkan dengan Berdiri/Valsalva (melemah!)",
    radiation: "Menjalar kuat ke Arteri Karotis di leher (coba klik titik A. Karotis!)",
    onomatopoeia: "LUB - shhhSHHHHshhh - dub",
    whatYouHear:
      "Bising ejeksi kasar berbentuk wajik (crescendo-decrescendo) di sela iga II kanan yang tetap terdengar keras ketika stetoskop ditempelkan di Arteri Karotis leher.",
    whyItHappens:
      "Kalsifikasi/penyempitan katup aorta memaksa ventrikel kiri memompa jet turbulen berkecepatan tinggi menuju aorta asendens dan pembuluh brakiosefalika/karotis. Saat berdiri atau Valsalva, volume sekuncup turun sehingga bising AS MELEMAH (kebalikan dari HOCM!).",
    keyClue:
      "Bising kasar wajik di ICS II kanan + menjalar kuat ke A. Karotis + melemah saat berdiri/Valsalva + nadi karotis parvus et tardus.",
    osceReportExample:
      "Auskultasi ICS II parasternal dekstra: terdengar murmur ejeksi mid-sistolik kasar crescendo-decrescendo derajat 4/6 yang menjalar kuat ke arteri karotis dengan komponen A2 melemah, gallop (-).",
    acoustics: {
      siteWeights: {
        aorta: 1.0,
        pulmonal: 0.48,
        infraklavikula: 0.35,
        erb: 0.65,
        trikuspid: 0.38,
        mitral: 0.42,
        karotis: 0.88,
        aksila: 0.14
      },
      postureMultipliers: {
        supine: 1.0,
        lld: 0.85,
        sit_lean: 1.12,
        stand_valsalva: 0.55,
        squat_handgrip: 1.08
      },
      inspirationMultiplier: 0.86,
      expirationMultiplier: 1.06,
      diaphragmMultiplier: 1.08,
      bellMultiplier: 0.72,
      postureNotes: {
        stand_valsalva: "Penting untuk Viva: saat Berdiri / Valsalva preload turun -> volume ejeksi melintasi katup aorta berkurang -> bising Stenosis Aorta MELEMAH (lawan dari HOCM!).",
        sit_lean: "Duduk condong depan ekspirasi memperjelas bising aorta; klik juga titik A. Karotis di leher untuk mendengar penjalarannya."
      }
    }
  },
  {
    id: "s3_gallop",
    fkuiNumber: 7,
    name: "S3 Gallop (Ventricular Gallop / 'Ken-tuck-y')",
    shortName: "S3 Gallop",
    category: "Normal & Bunyi Tambahan",
    audioFile: "s3_gallop.mp3",
    optimalSite: "mitral",
    optimalPosture: "lld",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Sungkup (Bell)",
    timingLabel: "Diastolik awal (tepat sesudah S2)",
    bestValveArea: "Apeks Mitral (ICS V Linea Midklavikula Sinistra)",
    optimalPositionAndBreath: "Miring Kiri (LLD) dengan Sungkup (Bell) ditempel ringan di apeks",
    radiation: "Terlokalisir di apeks (sangat redup di basis jantung atau bila ditekan dgn Diafragma)",
    onomatopoeia: "LUB - DUB-ta ('Ken - tuck - y')",
    whatYouHear:
      "Irama derap tiga ketukan asli dengan bunyi ke-3 bernada rendah tumpul tepat sesudah S2. Bila Anda mengganti ke Diafragma atau memindahkan stetoskop ke ICS II kanan, bunyi S3 meredup drastis.",
    whyItHappens:
      "Deselerasi mendadak gelombang pengisian cepat diastolik awal ketika darah menghantam dinding ventrikel kiri yang sudah dilatasi / kelebihan volume (gagal jantung sistolik HFrEF, regurgitasi mitral dekompensata; fisiologis pada anak/atlet < 35 th).",
    keyClue:
      "Sesudah S2 ('Ken-tuck-y'), frekuensi sangat rendah -> wajib pakai Sungkup (Bell) ringan di apeks pada posisi Miring Kiri (LLD).",
    osceReportExample:
      "Auskultasi apeks dengan sungkup stetoskop pada posisi miring kiri: S1 dan S2 reguler disertai bunyi tambahan diastolik awal S3 ventricular gallop bernada rendah, murmur (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.08,
        pulmonal: 0.08,
        infraklavikula: 0.05,
        erb: 0.18,
        trikuspid: 0.35,
        mitral: 1.0,
        karotis: 0.05,
        aksila: 0.28
      },
      postureMultipliers: {
        supine: 0.65,
        lld: 1.22,
        sit_lean: 0.48,
        stand_valsalva: 0.42,
        squat_handgrip: 1.12
      },
      inspirationMultiplier: 0.85,
      expirationMultiplier: 1.05,
      diaphragmMultiplier: 0.42,
      bellMultiplier: 1.22,
      postureNotes: {
        lld: "Optimal! Posisi Miring Kiri (LLD) + Sungkup (Bell) membuat dentuman frekuensi rendah S3 sesudah S2 terdengar jelas.",
        stand_valsalva: "Berdiri / Valsalva mengurangi venous return sehingga pengisian cepat diastolik berkurang dan S3 melemah."
      }
    }
  },
  {
    id: "s4_gallop",
    fkuiNumber: 8,
    name: "S4 Gallop (Atrial Gallop / 'Ten-nes-see')",
    shortName: "S4 Gallop",
    category: "Normal & Bunyi Tambahan",
    audioFile: "s4_gallop.mp3",
    optimalSite: "mitral",
    optimalPosture: "lld",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Sungkup (Bell)",
    timingLabel: "Presistolik / Diastolik akhir (tepat sebelum S1)",
    bestValveArea: "Apeks Mitral (ICS V Linea Midklavikula Sinistra)",
    optimalPositionAndBreath: "Miring Kiri (LLD) dengan Sungkup (Bell) ditempel ringan di apeks",
    radiation: "Terlokalisir di apeks",
    onomatopoeia: "ta-LUB - DUB ('Ten - nes - see')",
    whatYouHear:
      "Bunyi tumpul bernada rendah tepat mendahului S1 sehingga membentuk irama 'ta-LUB - DUB' ('Ten-nes-see'). Hanya jelas dengan Sungkup (Bell) di apeks posisi miring kiri.",
    whyItHappens:
      "Kontraksi atrium ('atrial kick') pada akhir diastol memompa darah melawan ventrikel kiri yang kaku/hipertrofi konsentrik (Hipertensi kronis, Stenosis Aorta, penyakit jantung iskemik). Tidak pernah ada pada Fibrilasi Atrium!",
    keyClue:
      "Sebelum S1 ('Ten-nes-see'), terdengar dengan Bell di apeks LLD, penanda ventrikel kaku (pressure overload), hilang bila Fibrilasi Atrium.",
    osceReportExample:
      "Auskultasi apeks dengan sungkup stetoskop pada posisi miring kiri: S1 dan S2 reguler disertai bunyi tambahan presistolik S4 atrial gallop bernada rendah, murmur (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.08,
        pulmonal: 0.08,
        infraklavikula: 0.05,
        erb: 0.18,
        trikuspid: 0.3,
        mitral: 1.0,
        karotis: 0.05,
        aksila: 0.24
      },
      postureMultipliers: {
        supine: 0.65,
        lld: 1.22,
        sit_lean: 0.48,
        stand_valsalva: 0.45,
        squat_handgrip: 1.12
      },
      inspirationMultiplier: 0.85,
      expirationMultiplier: 1.05,
      diaphragmMultiplier: 0.42,
      bellMultiplier: 1.22,
      postureNotes: {
        lld: "Optimal! Miring Kiri (LLD) + Sungkup (Bell) menampilkan ketukan presistolik S4 tepat sebelum S1."
      }
    }
  },
  {
    id: "systolic_click_mvp",
    fkuiNumber: 9,
    name: "Mid-Systolic Click & Late Systolic Murmur (Prolaps Katup Mitral / MVP)",
    shortName: "Systolic Click (MVP)",
    category: "Bising Sistolik",
    audioFile: "mvp_click.mp3",
    optimalSite: "mitral",
    optimalPosture: "stand_valsalva",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Klik non-ejeksi mid-sistolik + bising sistolik akhir",
    bestValveArea: "Apeks Mitral (ICS V LMCS) & Tepi Sternum Kiri Bawah",
    optimalPositionAndBreath:
      "Diafragma di apeks; Berdiri/Valsalva memajukan klik & memperjelas murmur, Jongkok memundurkan klik",
    radiation: "Apeks dan parasternal kiri bawah",
    onomatopoeia: "LUB - KLIK-shhhh-DUB",
    whatYouHear:
      "Bunyi klik tajam bernada tinggi di pertengahan sistol yang langsung disusul bising sistolik akhir menuju S2.",
    whyItHappens:
      "Daun katup mitral miksomatosa menggembung (prolaps) ke atrium kiri saat volume LV mengecil selama sistol sehingga korda tendinea menegang mendadak ('klik') diikuti bocoran regurgitasi akhir sistol. Saat Berdiri/Valsalva volume LV lebih kecil sehingga prolaps terjadi lebih awal!",
    keyClue:
      "Klik mid-sistolik tajam + murmur sistolik akhir di apeks yang makin menonjol/maju saat Berdiri atau Valsalva.",
    osceReportExample:
      "Auskultasi apeks dengan diafragma: S1 dan S2 reguler, terdengar mid-systolic click tajam diikuti murmur sistolik akhir menuju S2 sesuai Prolaps Katup Mitral, gallop (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.14,
        pulmonal: 0.16,
        infraklavikula: 0.1,
        erb: 0.38,
        trikuspid: 0.62,
        mitral: 1.0,
        karotis: 0.06,
        aksila: 0.48
      },
      postureMultipliers: {
        supine: 0.9,
        lld: 1.08,
        sit_lean: 0.92,
        stand_valsalva: 1.22,
        squat_handgrip: 0.68
      },
      inspirationMultiplier: 0.9,
      expirationMultiplier: 1.04,
      diaphragmMultiplier: 1.1,
      bellMultiplier: 0.65,
      postureNotes: {
        stand_valsalva: "Khas MVP! Berdiri / Valsalva mengecilkan volume ventrikel kiri sehingga daun mitral prolaps lebih cepat: klik maju mendekati S1 dan durasi murmur memanjang/mengeras.",
        squat_handgrip: "Jongkok memperbesar volume ventrikel kiri sehingga prolaps tertunda: klik mundur mendekati S2 dan murmur memendek."
      }
    }
  },
  {
    id: "asd",
    fkuiNumber: 10,
    name: "Defek Septum Atrium (ASD - Wide Fixed Splitting S2)",
    shortName: "ASD (Fixed Split S2)",
    category: "Penyakit Jantung Bawaan",
    audioFile: "asd.mp3",
    optimalSite: "pulmonal",
    optimalPosture: "supine",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Wide Fixed Splitting S2 + murmur aliran pulmonal mid-sistolik",
    bestValveArea: "Katup Pulmonal (ICS II Linea Parasternalis Sinistra)",
    optimalPositionAndBreath: "Supine di ICS II kiri: bandingkan Ekspirasi vs Inspirasi -> split A2-P2 TETAP LEBAR!",
    radiation: "Terlokalisir di ICS II parasternal kiri",
    onomatopoeia: "LUB - shhh - A2..P2 (terbelah lebar menetap baik tarik maupun buang napas)",
    whatYouHear:
      "Komponen A2 dan P2 terpisah lebar secara konstan pada setiap siklus detak jantung, tidak menyatu walaupun pasien mengembuskan napas (ekspirasi), disertai desiran halus ejeksi aliran pulmonal.",
    whyItHappens:
      "Pirau kiri-ke-kanan antar-atrium berlangsung terus-menerus dan saling mengompensasi perubahan aliran balik vena kava saat napas, sehingga ventrikel kanan selalu memompa volume berlebih secara konstan dan penutupan P2 selalu terlambat.",
    keyClue:
      "Coba bolak-balik tombol Ekspirasi dan Inspirasi di Katup Pulmonal: jarak belahan S2 tetap lebar tidak berubah!",
    osceReportExample:
      "Auskultasi ICS II parasternal sinistra: S1 normal, S2 mengalami wide fixed splitting yang menetap saat inspirasi maupun ekspirasi disertai murmur ejeksi aliran mid-sistolik derajat 2/6, gallop (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.32,
        pulmonal: 1.0,
        infraklavikula: 0.55,
        erb: 0.58,
        trikuspid: 0.42,
        mitral: 0.2,
        karotis: 0.08,
        aksila: 0.1
      },
      postureMultipliers: {
        supine: 1.0,
        lld: 0.9,
        sit_lean: 0.98,
        stand_valsalva: 0.85,
        squat_handgrip: 1.05
      },
      inspirationMultiplier: 1.0,
      expirationMultiplier: 1.0,
      diaphragmMultiplier: 1.08,
      bellMultiplier: 0.72,
      postureNotes: {
        supine: "Bandingkan Ekspirasi vs Inspirasi di ICS II kiri: berbeda dari orang normal, belahan A2-P2 pada ASD tetap lebar saat ekspirasi!"
      }
    }
  },
  {
    id: "pda",
    fkuiNumber: 11,
    name: "Patent Ductus Arteriosus (PDA - Continuous Machinery Murmur)",
    shortName: "PDA (Continuous Murmur)",
    category: "Penyakit Jantung Bawaan",
    audioFile: "pda.mp3",
    optimalSite: "infraklavikula",
    optimalPosture: "supine",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Kontinu sistolik-diastolik menyelimuti S2 (Gibson Murmur)",
    bestValveArea: "Infraklavikula Kiri & ICS I-II Parasternal Kiri",
    optimalPositionAndBreath: "Supine dengan Diafragma tepat di bawah klavikula kiri",
    radiation: "Infraklavikula kiri, area pulmonal, dan punggung interskapula",
    onomatopoeia: "LUB-shhhSHHHH(S2)SHHHshhh-LUB (deru mesin tanpa jeda melewati S2)",
    whatYouHear:
      "Bising gemuruh kasar seperti suara mesin yang terus bersambung melewati S2 dari sistol masuk ke diastol, paling nyaring di titik Infraklavikula Kiri dan ICS II kiri.",
    whyItHappens:
      "Duktus arteriosus menghubungkan aorta ke arteri pulmonalis; karena tekanan aorta lebih tinggi dari tekanan arteri pulmonalis baik saat sistol maupun saat diastol, darah memancar turbulen tanpa henti menembus S2.",
    keyClue:
      "Klik titik Infraklavikula Kiri: satu-satunya bising kontinu mesin yang membungkus S2 disertai nadi bounding (tekanan nadi lebar).",
    osceReportExample:
      "Auskultasi infraklavikula kiri dan ICS II parasternal sinistra: terdengar continuous machinery murmur derajat 4/6 yang memuncak menyelimuti S2 sepanjang sistol hingga diastol, gallop (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.35,
        pulmonal: 0.92,
        infraklavikula: 1.08,
        erb: 0.55,
        trikuspid: 0.28,
        mitral: 0.18,
        karotis: 0.2,
        aksila: 0.18
      },
      postureMultipliers: {
        supine: 1.0,
        lld: 0.88,
        sit_lean: 0.95,
        stand_valsalva: 0.78,
        squat_handgrip: 1.15
      },
      inspirationMultiplier: 0.92,
      expirationMultiplier: 1.04,
      diaphragmMultiplier: 1.08,
      bellMultiplier: 0.78,
      postureNotes: {
        supine: "Pindahkan stetoskop ke titik Infraklavikula Kiri untuk mendengar puncak deru mesin kontinu PDA."
      }
    }
  },
  {
    id: "vsd",
    fkuiNumber: 12,
    name: "Defek Septum Ventrikel (VSD - Harsh Holosystolic LLSB)",
    shortName: "VSD (Harsh LLSB)",
    category: "Penyakit Jantung Bawaan",
    audioFile: "vsd.mp3",
    optimalSite: "trikuspid",
    optimalPosture: "supine",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Holosistolik kasar keras di tepi sternum kiri bawah",
    bestValveArea: "ICS III-IV Linea Parasternalis Sinistra (Lower Left Sternal Border)",
    optimalPositionAndBreath: "Supine di ICS III-IV parasternal kiri; mengeras saat Jongkok/Handgrip",
    radiation: "Tepi sternum kiri bawah melintang ke kanan sternum (TIDAK ke aksila maupun karotis)",
    onomatopoeia: "GRRRRRRRRR-DUB (kasar sepanjang sistol + thrill parasternal kiri)",
    whatYouHear:
      "Bising holosistolik sangat kasar di tepi bawah sternum kiri (area Trikuspid/LLSB) yang jauh meredup bila digeser ke Aksila Kiri atau Leher, serta tidak mengeras saat inspirasi.",
    whyItHappens:
      "Lubang pada septum interventrikular membuat darah memancar berkecepatan tinggi dari ventrikel kiri ke ventrikel kanan sepanjang kontraksi sistol. Saat Jongkok/Handgrip resistensi aorta naik sehingga pirau LV->RV makin deras!",
    keyClue:
      "Terkeras di ICS III-IV parasternal kiri + kasar + thrill (+); tidak menjalar ke aksila (bukan MR) dan Carvallo negatif (bukan TR).",
    osceReportExample:
      "Auskultasi ICS III-IV parasternal sinistra: terdengar murmur holosistolik kasar derajat 4/6 disertai thrill sistolik parasternal kiri, S2 normal, gallop (-).",
    acoustics: {
      siteWeights: {
        aorta: 0.24,
        pulmonal: 0.35,
        infraklavikula: 0.16,
        erb: 0.72,
        trikuspid: 1.0,
        mitral: 0.42,
        karotis: 0.08,
        aksila: 0.16
      },
      postureMultipliers: {
        supine: 1.0,
        lld: 0.9,
        sit_lean: 0.95,
        stand_valsalva: 0.65,
        squat_handgrip: 1.2
      },
      inspirationMultiplier: 0.94,
      expirationMultiplier: 1.02,
      diaphragmMultiplier: 1.08,
      bellMultiplier: 0.72,
      postureNotes: {
        squat_handgrip: "Jongkok / handgrip menaikkan resistensi sistemik aorta sehingga lebih banyak darah ventrikel kiri terdorong menyeberang lewat defek VSD -> murmur mengeras!"
      }
    }
  },
  {
    id: "tricuspid_regurgitation",
    fkuiNumber: 13,
    isEnrichment: true,
    name: "Regurgitasi Trikuspid (Holosistolik Tanda Carvallo Positif)",
    shortName: "Regurg. Trikuspid (Carvallo +)",
    category: "Bising Sistolik",
    audioFile: "tricuspid_regurgitation.mp3",
    optimalSite: "trikuspid",
    optimalPosture: "supine",
    optimalBreath: "inspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Holosistolik di ICS IV kiri yang MENGERAS saat Inspirasi",
    bestValveArea: "ICS IV-V Linea Parasternalis Sinistra (Katup Trikuspid)",
    optimalPositionAndBreath: "Supine di ICS IV kiri sambil meminta pasien INSPIRASI dalam (Manuver Rivero-Carvallo)",
    radiation: "Terlokalisir di parasternal bawah / xiphoideus (tidak menjalar ke aksila kiri)",
    onomatopoeia: "shhhhhh-DUB (ekspirasi) -> SHHHHHHHH-DUB! (inspirasi dalam)",
    whatYouHear:
      "Bising tiupan holosistolik di tepi bawah sternum kiri yang terdengar jelas menguat ketika tombol Inspirasi dinyalakan, dan tidak menjalar ke aksila kiri.",
    whyItHappens:
      "Gagal menutupnya katup trikuspid (misalnya akibat hipertensi pulmonal / kor pulmonale). Saat inspirasi aliran balik vena kava ke atrium & ventrikel kanan meningkat tajam sehingga volume regurgitasi trikuspid bertambah besar (Tanda Carvallo positif).",
    keyClue:
      "Pembeda langsung dari Regurgitasi Mitral di OSCE: lokasi di ICS IV parasternal kiri, tidak menjalar ke aksila, dan mengeras nyata saat inspirasi!",
    osceReportExample:
      "Auskultasi ICS IV-V parasternal sinistra: terdengar murmur holosistolik blowing yang mengeras saat inspirasi (tanda Carvallo positif), tidak menjalar ke aksila kiri.",
    acoustics: {
      siteWeights: {
        aorta: 0.14,
        pulmonal: 0.25,
        infraklavikula: 0.1,
        erb: 0.52,
        trikuspid: 1.0,
        mitral: 0.32,
        karotis: 0.06,
        aksila: 0.12
      },
      postureMultipliers: {
        supine: 1.0,
        lld: 0.88,
        sit_lean: 0.9,
        stand_valsalva: 0.62,
        squat_handgrip: 1.12
      },
      inspirationMultiplier: 1.28,
      expirationMultiplier: 0.72,
      diaphragmMultiplier: 1.08,
      bellMultiplier: 0.72,
      postureNotes: {
        supine: "Uji Tanda Carvallo di titik Trikuspid (ICS IV kiri): klik Inspirasi vs Ekspirasi untuk mendengar peningkatan nyata intensitas bising saat tarik napas!"
      }
    }
  },
  {
    id: "hocm",
    fkuiNumber: 14,
    isEnrichment: true,
    name: "Kardiomiopati Hipertrofik Obstruktif (HOCM - Manuver Dinamis)",
    shortName: "HOCM (Valsalva Mengeras!)",
    category: "Bising Sistolik",
    audioFile: "aortic_stenosis.mp3",
    optimalSite: "trikuspid",
    optimalPosture: "stand_valsalva",
    optimalBreath: "ekspirasi",
    stethoscopePiece: "Diafragma",
    timingLabel: "Mid-sistolik ejeksi dinamis LVOT (lawan dari Stenosis Aorta)",
    bestValveArea: "Tepi Sternum Kiri Bawah (ICS III-IV Kiri) & Apeks",
    optimalPositionAndBreath:
      "Uji pembeda klasik dari AS: klik Berdiri/Valsalva -> bising MENGERAS tajam; klik Jongkok -> bising MELEMAH!",
    radiation: "Tepi sternum kiri ke apeks (TIDAK menjalar kuat ke arteri karotis leher seperti AS!)",
    onomatopoeia: "LUB-shh-DUB (jongkok) -> LUB-SHHHHHHH-DUB! (berdiri / Valsalva)",
    whatYouHear:
      "Bising ejeksi sistolik kasar di tepi sternum kiri bawah yang justru mengeras drastis ketika pasien berdiri tiba-tiba atau melakukan manuver Valsalva, dan meredup saat pasien jongkok.",
    whyItHappens:
      "Hipertrofi asimetris septum interventrikular menyempitkan alur keluar ventrikel kiri (LVOT) secara dinamis. Saat Berdiri/Valsalva preload turun -> rongga LV mengecil -> septum makin berdekatan dengan daun katup mitral anterior -> obstruksi & bising makin berat! Saat Jongkok rongga LV melebar sehingga obstruksi berkurang.",
    keyClue:
      "Bising sistolik wajik yang MENGERAS saat Berdiri/Valsalva, MELEMAH saat Jongkok, dan tidak menjalar kuat ke karotis.",
    osceReportExample:
      "Auskultasi ICS III-IV parasternal sinistra: terdengar murmur ejeksi sistolik yang mengeras nyata saat manuver Valsalva / berdiri dari jongkok dan melemah saat jongkok, sesuai obstruksi dinamis LVOT (HOCM).",
    acoustics: {
      siteWeights: {
        aorta: 0.42,
        pulmonal: 0.28,
        infraklavikula: 0.15,
        erb: 0.85,
        trikuspid: 1.0,
        mitral: 0.78,
        karotis: 0.2,
        aksila: 0.22
      },
      postureMultipliers: {
        supine: 0.78,
        lld: 0.82,
        sit_lean: 0.8,
        stand_valsalva: 1.32,
        squat_handgrip: 0.42
      },
      inspirationMultiplier: 0.92,
      expirationMultiplier: 1.04,
      diaphragmMultiplier: 1.08,
      bellMultiplier: 0.7,
      postureNotes: {
        stand_valsalva: "Ciri patognomonik HOCM! Berdiri tiba-tiba / Valsalva mengecilkan rongga ventrikel kiri sehingga septum hipertrofi makin menutup alur keluar -> bising MENGERAS tajam!",
        squat_handgrip: "Jongkok mengisi penuh rongga ventrikel kiri dan mendorong daun mitral menjauhi septum -> obstruksi berkurang dan bising HOCM MELEMAH drastis!"
      }
    }
  }
];

export const HEART_QUIZ_QUESTIONS: HeartQuizQuestion[] = [
  {
    id: "hq-01",
    kind: "maneuver",
    soundId: "hocm",
    prompt:
      "Seorang atlet muda 22 tahun mengalami episode presinkop. Terdengar bising sistolik crescendo-decrescendo di ICS III-IV parasternal kiri yang MENGERAS tajam saat pasien berdiri tiba-tiba atau melakukan manuver Valsalva, dan MELEMAH saat pasien jongkok. Apa diagnosis dan mekanisme perubahannya?",
    options: [
      "Kardiomiopati Hipertrofik Obstruktif (HOCM), karena penurunan preload saat berdiri/Valsalva mengecilkan rongga LV sehingga penyempitan alur keluar (LVOT) makin berat",
      "Stenosis Aorta kalsifikasi, karena berdiri meningkatkan aliran sekuncup menembus katup aorta",
      "Regurgitasi Trikuspid, karena manuver Valsalva fase tegang meningkatkan darah balik ke atrium kanan",
      "Defek Septum Ventrikel (VSD), karena jongkok menurunkan resistensi vaskular sistemik"
    ],
    correctIndex: 0,
    explanation:
      "Berdiri atau fase tegang Valsalva menurunkan aliran balik vena (preload) sehingga rongga LV menyempit dan septum hipertrofi makin mendekati daun anterior mitral -> bising HOCM mengeras, sedangkan bising Stenosis Aorta justru melemah."
  },
  {
    id: "hq-02",
    kind: "maneuver",
    soundId: "mitral_stenosis",
    prompt:
      "Ketika Anda meletakkan Diafragma stetoskop di ICS II kanan pada posisi telentang, bunyi jantung terdengar hampir normal. Namun ketika stetoskop dipindah ke Apeks (ICS V LMCS) memakai Sungkup (Bell) ringan pada posisi Miring Kiri (LLD), terdengar S1 keras, Opening Snap, dan bising gemuruh diastolik. Mengapa demikian?",
    options: [
      "Bising Stenosis Mitral berfrekuensi rendah dan sangat terlokalisir di apeks, sehingga butuh posisi LLD untuk menempelkan apeks ke dinding dada serta Sungkup (Bell) ringan untuk menangkap frekuensi rendah",
      "Posisi miring kiri menutup pirau duktus arteriosus sehingga hanya aliran mitral yang terdengar",
      "Diafragma stetoskop hanya dapat menangkap bunyi di bawah 40 Hz sedangkan Bell menyaring bunyi di atas 1000 Hz",
      "Stenosis Mitral menjalar eksklusif ke arteri karotis kanan saat pasien duduk tegak"
    ],
    correctIndex: 0,
    explanation:
      "Turbulensi diastolik dari LA ke LV melewati katup mitral sempit memiliki gradien tekanan rendah -> menghasilkan getaran frekuensi rendah terlokalisir di apeks yang optimal ditangkap Bell ringan pada posisi Left Lateral Decubitus."
  },
  {
    id: "hq-03",
    kind: "vignette",
    soundId: "aortic_regurgitation",
    prompt:
      "Pasien laki-laki 48 tahun memiliki tekanan darah 152/50 mmHg. Posisi pasien, fase napas, titik dada, dan sisi stetoskop manakah yang membuat bising utamanya terdengar PALING JELAS?",
    options: [
      "Duduk condong ke depan, tahan akhir ekspirasi, Diafragma ditekan di ICS III parasternal kiri (Titik Erb) / ICS II kanan",
      "Telentang datar saat inspirasi maksimal dengan Sungkup (Bell) di aksila kiri",
      "Berdiri sambil Valsalva dengan Sungkup (Bell) di arteri karotis kanan",
      "Miring ke kanan dengan Diafragma di prosesus xiphoideus"
    ],
    correctIndex: 0,
    explanation:
      "Tekanan nadi lebar (152/50 mmHg) mengarah ke Regurgitasi Aorta: duduk condong ke depan pada akhir ekspirasi mendekatkan pangkal aorta ke dinding dada, dan Diafragma menangkap tiupan diastolik awal frekuensi tinggi di Titik Erb / ICS II kanan."
  },
  {
    id: "hq-04",
    kind: "mechanism",
    soundId: "asd",
    prompt:
      "Mengapa pada Defek Septum Atrium (ASD) pemisahan S2 (A2-P2) di ICS II kiri bersifat melebar dan MENETAP (wide fixed splitting) baik saat inspirasi maupun ekspirasi?",
    options: [
      "Naik-turunnya aliran balik vena sistemik saat napas dikompensasi secara timbal balik oleh besarnya pirau LA ke RA, sehingga ventrikel kanan selalu memompa volume berlebih secara konstan",
      "Katup aorta mengalami kalsifikasi sehingga A2 muncul mendahului S1",
      "Tekanan arteri pulmonalis selalu melebihi tekanan aorta sepanjang siklus jantung",
      "Kontraksi atrium melawan ventrikel kiri hipertrofi pada akhir diastol"
    ],
    correctIndex: 0,
    explanation:
      "Saat inspirasi vena balik ke RA naik tetapi pirau LA->RA turun; saat ekspirasi vena balik turun tetapi pirau LA->RA naik -> volume pengisian RV tetap besar dan P2 terlambat secara konstan pada kedua fase napas."
  },
  {
    id: "hq-05",
    kind: "maneuver",
    soundId: "tricuspid_regurgitation",
    prompt:
      "Bagaimana cara membedakan bising holosistolik Regurgitasi Trikuspid (TR), Regurgitasi Mitral (MR), dan VSD melalui perpindahan lokasi stetoskop dan manuver napas/posisi?",
    options: [
      "TR di ICS IV kiri mengeras nyata saat inspirasi (Carvallo +); MR terkeras di apeks (LLD) dan menjalar jelas ke aksila kiri; VSD sangat kasar + thrill di ICS III-IV kiri tanpa penjalaran ke aksila dan Carvallo negatif",
      "TR menjalar kuat ke arteri karotis sedangkan MR hanya terdengar di infraklavikula kanan",
      "VSD melemah saat jongkok/handgrip sedangkan MR menghilang total saat ekspirasi",
      "Ketiganya terdengar identik di seluruh 8 titik dada tanpa perbedaan penjalaran"
    ],
    correctIndex: 0,
    explanation:
      "Gunakan kombinasi peta lokasi + manuver: aksila kiri membuktikan radiasi MR, inspirasi dalam di ICS IV kiri membuktikan Tanda Carvallo positif pada TR, dan kasar + thrill parasternal kiri bawah membuktikan VSD."
  },
  {
    id: "hq-06",
    kind: "maneuver",
    soundId: "systolic_click_mvp",
    prompt:
      "Pada pasien dengan Prolaps Katup Mitral (MVP), apa perubahan auskultasi saat pasien berubah dari posisi jongkok ke posisi berdiri tiba-tiba?",
    options: [
      "Klik mid-sistolik bergeser MAJU mendekati S1 dan durasi murmur memanjang karena volume ventrikel kiri berkurang",
      "Klik bergeser MUNDUR mendekati S2 dan murmur menghilang karena preload meningkat",
      "Klik berubah menjadi bising kontinu di infraklavikula kiri",
      "Muncul wide fixed splitting S2 di ICS II kanan"
    ],
    correctIndex: 0,
    explanation:
      "Berdiri menurunkan preload -> volume ventrikel kiri mengecil -> korda tendinea dan daun katup mitral mencapai titik regang prolaps lebih cepat pada sistol -> klik maju mendekati S1."
  },
  {
    id: "hq-07",
    kind: "mechanism",
    soundId: "s4_gallop",
    prompt:
      "Pasien lansia hipertensi lama terdengar memiliki bunyi tambahan presistolik 'Ten-nes-see' (S4 gallop) dengan Sungkup (Bell) di apeks posisi miring kiri. Kondisi mana yang menyebabkan S4 tersebut PASTI hilang?",
    options: [
      "Timbulnya Fibrilasi Atrium karena S4 membutuhkan kontraksi atrium terkoordinasi melawan ventrikel kaku",
      "Pasien menahan napas akhir ekspirasi selama 3 detik",
      "Pemakaian Sungkup (Bell) stetoskop yang ditempel ringan di apeks",
      "Posisi pasien dimiringkan ke lateral dekubitus kiri"
    ],
    correctIndex: 0,
    explanation:
      "S4 berasal dari gelombang pengisian aktif kontraksi atrium ('atrial kick') terhadap ventrikel yang tidak komplians. Pada Fibrilasi Atrium kontraksi atrium hilang sehingga S4 mustahil terbentuk."
  },
  {
    id: "hq-08",
    kind: "vignette",
    soundId: "mid_systolic_as",
    prompt:
      "Anda mendengar bising kasar crescendo-decrescendo di ICS II kanan. Saat stetoskop ditempelkan di Arteri Karotis leher, bising masih terdengar sangat keras, sedangkan saat pasien berdiri/Valsalva bising melemah. Apa kelainan katupnya?",
    options: [
      "Stenosis Aorta (AS)",
      "Kardiomiopati Hipertrofik Obstruktif (HOCM)",
      "Stenosis Pulmonal (PS)",
      "Prolaps Katup Mitral (MVP)"
    ],
    correctIndex: 0,
    explanation:
      "Penjalaran kuat ke arteri karotis ditambah pelemahan intensitas saat berdiri/Valsalva memastikan bahwa bising ejeksi tersebut berasal dari Stenosis Aorta valvular, bukan HOCM maupun Stenosis Pulmonal."
  },
  {
    id: "hq-09",
    kind: "mechanism",
    soundId: "pda",
    prompt:
      "Di titik toraks mana bising Patent Ductus Arteriosus (PDA) terdengar paling keras, dan mengapa bisingnya tidak berhenti saat bunyi S2?",
    options: [
      "Di infraklavikula kiri / ICS I-II kiri; kontinu menembus S2 karena tekanan aorta selalu melebihi tekanan arteri pulmonalis baik saat sistol maupun diastol",
      "Di apeks mitral posisi LLD; karena katup mitral bocor sepanjang diastol",
      "Di prosesus xiphoideus; karena darah mengalir bolak-balik dua arah setiap detak",
      "Di aksila kanan; karena penutupan katup trikuspid terlambat"
    ],
    correctIndex: 0,
    explanation:
      "Gradien tekanan Aorta > Arteri Pulmonalis bertahan searah sepanjang siklus sistol dan diastol sehingga pirau duktus arteriosus menghasilkan continuous machinery murmur terkeras di infraklavikula kiri."
  },
  {
    id: "hq-10",
    kind: "mechanism",
    soundId: "s3_gallop",
    prompt:
      "Pasien gagal jantung sistolik (EF 28%) terdengar memiliki irama 'Ken-tuck-y' (S3 gallop) di apeks posisi LLD dengan Bell. Mengapa S3 menghilang ketika pemeriksa menekan Bell terlalu keras ke kulit dada?",
    options: [
      "Tekanan keras meregangkan kulit di bawah Bell sehingga kulit berfungsi seperti diafragma yang meredam frekuensi rendah S3",
      "Tekanan stetoskop menghentikan aliran arteri koronaria sementara",
      "Tekanan stetoskop mengubah S3 menjadi bising ejeksi Stenosis Aorta",
      "S3 hanya memiliki frekuensi di atas 1200 Hz yang terserap logam stetoskop"
    ],
    correctIndex: 0,
    explanation:
      "Kulit yang tertegang kuat oleh cincin Bell berubah menjadi membran akustik frekuensi tinggi (efek diafragma), sehingga getaran rendah S3/S4 (30-90 Hz) terfilter hilang."
  }
];

export function getHeartSoundById(id: HeartSoundId): HeartSoundEntry {
  return HEART_SOUNDS_DATA.find((h) => h.id === id) || HEART_SOUNDS_DATA[0];
}
