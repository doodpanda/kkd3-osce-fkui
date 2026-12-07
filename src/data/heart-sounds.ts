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
  | "vsd";

export type HeartSoundCategory =
  | "Normal & Bunyi Tambahan"
  | "Bising Sistolik"
  | "Bising Diastolik"
  | "Penyakit Jantung Bawaan";

export interface HeartSoundSynthSpec {
  s1Amp: number;
  s2A2Amp: number;
  s2P2Amp: number;
  /** Delay between A2 and P2 in seconds during expiration vs inspiration */
  splitExpSec: number;
  splitInspSec: number;
  s3Amp?: number;
  s4Amp?: number;
  clickPhase?: "ejection" | "mid_systolic" | "opening_snap";
  murmur?: {
    envelope:
      | "holosystolic"
      | "crescendo_decrescendo"
      | "late_systolic"
      | "early_diastolic_decrescendo"
      | "mid_diastolic_rumble"
      | "continuous_machinery";
    centerHz: number;
    q: number;
    gainExp: number;
    gainInsp: number;
  };
}

export interface HeartSoundEntry {
  id: HeartSoundId;
  fkuiNumber: number;
  name: string;
  shortName: string;
  category: HeartSoundCategory;
  timingLabel: string;
  bestValveArea: string;
  stethoscopePiece: "Diafragma" | "Sungkup (Bell)" | "Diafragma & Bell";
  optimalPositionAndBreath: string;
  radiation: string;
  onomatopoeia: string;
  whatYouHear: string;
  whyItHappens: string;
  keyClue: string;
  osceReportExample: string;
  synth: HeartSoundSynthSpec;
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

export const VALVE_AREAS_SUMMARY: HeartValveReference[] = [
  {
    valve: "Katup Aorta",
    anatomicLocation: "ICS II Linea Parasternalis Dekstra (Kanan)",
    dominantSound: "S2 > S1",
    auscultationTip:
      "Raba arteri karotis bersamaan untuk menentukan awal sistol (S1); evaluasi penjalaran bising ke leher."
  },
  {
    valve: "Katup Pulmonal",
    anatomicLocation: "ICS II Linea Parasternalis Sinistra (Kiri)",
    dominantSound: "S2 > S1 (Splitting S2)",
    auscultationTip:
      "Perhatikan pemisahan A2 dan P2 saat pasien menarik napas dalam (splitting fisiologis vs fixed split)."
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
      "Gunakan diafragma untuk bising Regurgitasi Mitral nada tinggi, lalu tempelkan Bell secara ringan pada posisi miring kiri (LLD) untuk S3, S4, dan gemuruh Stenosis Mitral."
  }
];

export const CORE_CONCEPTS_CHEATSHEET = [
  {
    title: "Kenapa Bunyi S1 & S2 Muncul?",
    what: "S1 ('Lub', nada lebih rendah & agak panjang) menandai awal sistol ventrikel; S2 ('Dub', lebih tajam & singkat) menandai awal diastol ventrikel.",
    why: "S1 timbul akibat penutupan katup atrioventrikular (Mitral M1 mendahului Trikuspid T1) saat tekanan ventrikel melampaui atrium. S2 timbul akibat penutupan katup semilunar (Aorta A2 mendahului Pulmonal P2) saat ventrikel relaksasi. Pulsasi arteri karotis teraba tepat sesaat sesudah S1."
  },
  {
    title: "Diafragma vs Sungkup (Bell) Stetoskop",
    what: "Diafragma (ditekan mantap) menyaring frekuensi tinggi; Sungkup/Bell (ditempel ringan tanpa ditekan keras) menangkap frekuensi rendah.",
    why: "Aliran jet berkecepatan tinggi (Regurgitasi Aorta, Regurgitasi Mitral, S1-S2, Opening Snap, Klik) menghasilkan frekuensi tinggi -> pakai Diafragma. Pengisian bertekanan rendah atau getaran otot ventrikel (S3 gallop, S4 gallop, bising gemuruh Stenosis Mitral) berfrekuensi rendah -> pakai Bell ringan (bila Bell ditekan keras, kulit menegang menjadi diafragma sehingga S3/S4 hilang!)."
  },
  {
    title: "Kenapa Inspirasi Memisahkan S2 & Mengeraskan Bising Kanan?",
    what: "Saat inspirasi: S2 terbelah menjadi A2-P2 (splitting fisiologis) dan bising katup kanan (Trikuspid/Pulmonal) mengeras (Tanda Carvallo).",
    why: "Tekanan intratoraks negatif saat inspirasi menyedot lebih banyak darah vena balik ke jantung kanan -> ejeksi ventrikel kanan memanjang (P2 mundur/terlambat) sementara kapasitas vena pulmonalis meningkat sehingga aliran ke ventrikel kiri sedikit berkurang (A2 maju sedikit)."
  },
  {
    title: "Format Standar Laporan Bunyi Jantung OSCE FKUI",
    what: "Sesuai Penyamaan Persepsi KKD 3 FKUI, laporkan 3 komponen wajib secara ringkas dan berurutan.",
    why: "1) Bunyi jantung dasar S1 dan S2 (reguler/irreguler, normal/mengeras/melemah, splitting normal/melebar menetap); 2) Ada/tidaknya murmur (fase sistolik/diastolik/kontinu, pola, derajat, lokasi katup terkeras, penjalaran); 3) Ada/tidaknya bunyi tambahan S3 dan/atau S4 gallop, klik, atau opening snap."
  }
];

export const HEART_SOUNDS_DATA: HeartSoundEntry[] = [
  {
    id: "normal",
    fkuiNumber: 1,
    name: "Bunyi Jantung Normal (S1 & S2 + Splitting Fisiologis)",
    shortName: "Normal (S1-S2)",
    category: "Normal & Bunyi Tambahan",
    timingLabel: "S1 awal sistol, S2 awal diastol",
    bestValveArea: "Keempat area katup (S1 > S2 di apeks, S2 > S1 di basis)",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath: "Telentang datar (supine), bandingkan ekspirasi dan inspirasi di ICS II kiri",
    radiation: "Tidak ada bising penjalaran",
    onomatopoeia: "LUB - DUB (ekspirasi) / LUB - T-DUB (inspirasi di area pulmonal)",
    whatYouHear:
      "Dua bunyi tunggal reguler 'lub-dub' tanpa bising di sela sistol maupun diastol. Di ICS II parasternal kiri saat inspirasi dalam terdengar pemisahan halus A2-P2 yang kembali menyatu saat ekspirasi.",
    whyItHappens:
      "Penutupan fisiologis katup mitral-trikuspid pada awal kontraksi isovolumetrik (S1) diikuti penutupan katup aorta-pulmonal saat relaksasi ventrikel (S2). Saat inspirasi, peningkatan venous return ke ventrikel kanan menunda penutupan katup pulmonal (P2) sekitar 30-50 ms.",
    keyClue:
      "Celah sistol (S1 ke S2) bersih, celah diastol (S2 ke S1 berikutnya) lebih panjang dan bersih; splitting S2 menghilang saat ekspirasi.",
    osceReportExample:
      "Auskultasi keempat katup jantung: bunyi jantung S1 dan S2 normal reguler dengan splitting fisiologis di katup pulmonal saat inspirasi, murmur tidak ada, gallop S3 maupun S4 tidak ada.",
    synth: {
      s1Amp: 0.85,
      s2A2Amp: 0.8,
      s2P2Amp: 0.65,
      splitExpSec: 0.014,
      splitInspSec: 0.052
    }
  },
  {
    id: "aortic_regurgitation",
    fkuiNumber: 2,
    name: "Regurgitasi Aorta (Aortic Regurgitation / AR)",
    shortName: "Regurgitasi Aorta",
    category: "Bising Diastolik",
    timingLabel: "Diastolik awal (Early Diastolic Decrescendo)",
    bestValveArea: "ICS II Parasternal Kanan & Titik Erb (ICS III Parasternal Kiri)",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath: "Pasien duduk condong ke depan dan menahan napas pada akhir ekspirasi penuh",
    radiation: "Menjalar ke bawah sepanjang tepi sternum kiri menuju apeks",
    onomatopoeia: "LUB - DUB-shhhhhh (langsung menempel sesudah S2, makin pelan)",
    whatYouHear:
      "Bising tiupan bernada tinggi (high-pitched blowing) berpola decrescendo yang mulai tepat bersamaan/segera sesudah A2 (S2) dan meluruh sebelum S1 berikutnya.",
    whyItHappens:
      "Daun katup aorta gagal menutup rapat pada awal diastol (misalnya akibat dilatasi pangkal aorta, penyakit jantung reumatik, atau endokarditis), sehingga darah bertekanan tinggi dari aorta bocor balik ke ventrikel kiri yang sedang bertekanan rendah. Gradien tekanan paling tinggi di awal diastol lalu turun bertahap (pola decrescendo).",
    keyClue:
      "Bising mulai tepat sesudah S2 (diastol, sesudah denyut karotis lewat), nada tinggi seperti tiupan napas, paling jelas dengan diafragma saat duduk condong depan tahan ekspirasi.",
    osceReportExample:
      "Auskultasi: S1 normal, S2 melemah diikuti murmur diastolik awal berpola decrescendo nada tinggi (blowing) di ICS II parasternal kanan dan ICS III kiri yang mengeras saat duduk condong depan ekspirasi, gallop S3/S4 tidak ada.",
    synth: {
      s1Amp: 0.8,
      s2A2Amp: 0.55,
      s2P2Amp: 0.55,
      splitExpSec: 0.015,
      splitInspSec: 0.04,
      murmur: {
        envelope: "early_diastolic_decrescendo",
        centerHz: 520,
        q: 1.8,
        gainExp: 0.52,
        gainInsp: 0.36
      }
    }
  },
  {
    id: "pulmonic_stenosis",
    fkuiNumber: 3,
    name: "Stenosis Pulmonal (Pulmonic Stenosis / PS)",
    shortName: "Stenosis Pulmonal",
    category: "Bising Sistolik",
    timingLabel: "Mid-sistolik ejeksi (Crescendo-Decrescendo)",
    bestValveArea: "ICS II Linea Parasternalis Sinistra (Area Pulmonal)",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath: "Supine; bising mengeras saat INSPIRASI (Tanda Carvallo sisi kanan)",
    radiation: "Menjalar ke arah klavikula kiri atau punggung kiri atas (TIDAK ke karotis kanan)",
    onomatopoeia: "LUB-klik-shhhSHHHshhh - ..DUB",
    whatYouHear:
      "Bising ejeksi mid-sistolik kasar berbentuk wajik (crescendo-decrescendo) di sela iga II kiri, sering diawali klik ejeksi pulmonal, dengan S2 terpisah lebar (P2 terlambat dan melemah).",
    whyItHappens:
      "Penyempitan katup pulmonal memaksa ventrikel kanan memompa darah melewati orifisium sempit saat sistol sehingga menimbulkan turbulensi berbentuk crescendo-decrescendo sesuai kurva kecepatan ejeksi RV, sekaligus memperpanjang waktu ejeksi RV sehingga P2 mundur dan melemah.",
    keyClue:
      "Mirip pola wajik Stenosis Aorta, tetapi lokasi di ICS II KIRI, tidak menjalar ke karotis, S2 split melebar, dan bising mengeras saat inspirasi.",
    osceReportExample:
      "Auskultasi ICS II parasternal sinistra: S1 normal, terdengar murmur ejeksi mid-sistolik crescendo-decrescendo yang mengeras saat inspirasi dengan komponen P2 melemah dan terpisah lebar, gallop tidak ada.",
    synth: {
      s1Amp: 0.82,
      s2A2Amp: 0.78,
      s2P2Amp: 0.36,
      splitExpSec: 0.055,
      splitInspSec: 0.082,
      clickPhase: "ejection",
      murmur: {
        envelope: "crescendo_decrescendo",
        centerHz: 260,
        q: 1.5,
        gainExp: 0.42,
        gainInsp: 0.64
      }
    }
  },
  {
    id: "mitral_stenosis",
    fkuiNumber: 4,
    name: "Stenosis Mitral (Mitral Stenosis / MS)",
    shortName: "Stenosis Mitral",
    category: "Bising Diastolik",
    timingLabel: "Opening Snap + Mid-diastolik rumbling (aksentuasi presistolik)",
    bestValveArea: "ICS V Linea Midklavikula Sinistra (Apeks terlokalisir)",
    stethoscopePiece: "Sungkup (Bell)",
    optimalPositionAndBreath: "Miring ke kiri (Left Lateral Decubitus / LLD) pada akhir ekspirasi, Bell ditempel ringan",
    radiation: "Terlokalisir di apeks (tidak menjalar ke aksila maupun leher)",
    onomatopoeia: "LUB(keras!) - DUB - tek(OS) - rrrrrrRRRR-LUB!",
    whatYouHear:
      "S1 mengeras tajam (teraba sebagai tapping apex), diikuti S2 lalu bunyi 'tek' pendek bernada tinggi (Opening Snap) dan bising gemuruh nada rendah (low-pitched rumbling) di pertengahan diastol yang menguat tepat sebelum S1 (presystolic accentuation bila irama masih sinus).",
    whyItHappens:
      "Fusi komisura katup mitral (umumnya pasca demam reumatik) menahan daun katup tetap terbuka lebar hingga akhir diastol sehingga menutup terbanting keras saat ventrikel berkontraksi (S1 keras). Saat diastol mulai, kubah katup mitral kaku menyentak berhenti mendadak (Opening Snap) diikuti aliran turbulen bertekanan rendah dari atrium kiri ke ventrikel kiri (gemuruh nada rendah).",
    keyClue:
      "Trias klasik di apeks miring kiri dengan Bell: S1 keras + Opening Snap + bising gemuruh mid-diastolik terlokalisir. Semakin pendek jarak A2 ke Opening Snap, semakin berat derajat stenosis.",
    osceReportExample:
      "Auskultasi apeks (ICS V LMCS, posisi miring kiri dengan bell): S1 mengeras, S2 normal diikuti opening snap dan murmur mid-diastolik rumbling nada rendah terlokalisir di apeks, gallop tidak ada.",
    synth: {
      s1Amp: 1.15,
      s2A2Amp: 0.78,
      s2P2Amp: 0.65,
      splitExpSec: 0.016,
      splitInspSec: 0.042,
      clickPhase: "opening_snap",
      murmur: {
        envelope: "mid_diastolic_rumble",
        centerHz: 115,
        q: 2.2,
        gainExp: 0.58,
        gainInsp: 0.48
      }
    }
  },
  {
    id: "holosystolic",
    fkuiNumber: 5,
    name: "Murmur Holosistolik / Pansistolik (Regurgitasi Mitral / Trikuspid)",
    shortName: "Holosistolik (MR / TR)",
    category: "Bising Sistolik",
    timingLabel: "Sepanjang sistol (menutupi S1 hingga S2, pola plateau)",
    bestValveArea: "Apeks ICS V LMCS (Regurgitasi Mitral) atau ICS IV LPS Kiri (Regurgitasi Trikuspid)",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath: "MR: miring kiri (LLD) ekspirasi; TR: supine saat inspirasi (Carvallo positif)",
    radiation: "MR menjalar ke aksila kiri; TR tetap di parasternal bawah",
    onomatopoeia: "SHHHHHHHHHH-DUB (S1 tertutup bising rata sampai S2)",
    whatYouHear:
      "Bising tiupan bernada tinggi dengan intensitas rata (plateau) yang langsung terdengar sejak bunyi S1 tanpa jeda hingga menabrak S2 (bersamaan dengan denyut karotis).",
    whyItHappens:
      "Katup atrioventrikular (mitral atau trikuspid) gagal menutup rapat. Begitu kontraksi ventrikel dimulai (bahkan saat fase isovolumetrik), tekanan ventrikel langsung jauh melampaui tekanan atrium dan bertahan tinggi hingga S2, sehingga regurgitasi terjadi konstan sepanjang seluruh fase sistol.",
    keyClue:
      "S1 samar/tertutup bising, intensitas datar dari S1 sampai S2. Bila di apeks menjalar ke aksila kiri = MR; bila di ICS IV kiri dan mengeras saat inspirasi = TR.",
    osceReportExample:
      "Auskultasi apeks (ICS V LMCS): S1 melemah tertutup murmur holosistolik nada tinggi (blowing) derajat 3/6 sepanjang fase sistol yang menjalar ke aksila kiri, S2 normal, dapat disertai S3 gallop pada beban volume kronis.",
    synth: {
      s1Amp: 0.42,
      s2A2Amp: 0.78,
      s2P2Amp: 0.64,
      splitExpSec: 0.016,
      splitInspSec: 0.042,
      murmur: {
        envelope: "holosystolic",
        centerHz: 390,
        q: 1.4,
        gainExp: 0.56,
        gainInsp: 0.52
      }
    }
  },
  {
    id: "mid_systolic_as",
    fkuiNumber: 6,
    name: "Murmur Ejeksi Mid-Sistolik (Stenosis Aorta / AS)",
    shortName: "Mid-Sistolik (Stenosis Aorta)",
    category: "Bising Sistolik",
    timingLabel: "Mid-sistolik (Crescendo-Decrescendo / Diamond-Shaped)",
    bestValveArea: "ICS II Linea Parasternalis Dekstra (Area Aorta)",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath: "Supine atau duduk condong ke depan ekspirasi; raba karotis (pulsus parvus et tardus)",
    radiation: "Menjalar kuat ke kedua arteri karotis di leher",
    onomatopoeia: "LUB - shhhSHHHHshhh - dub(lemah)",
    whatYouHear:
      "Terdapat jeda tipis sesudah S1 (kontraksi isovolumetrik), lalu bising kasar mengeras ke puncak pertengahan sistol dan meluruh sebelum A2 (crescendo-decrescendo); komponen A2 pada S2 melemah.",
    whyItHappens:
      "Katup aorta mengalami kalsifikasi/penyempitan. Katup baru terbuka sesudah tekanan LV melampaui tekanan diastolik aorta (sehingga S1 masih terdengar terpisah), lalu turbulensi ejeksi naik-turun mengikuti kecepatan aliran ventrikel kiri yang memuncak di pertengahan sistol.",
    keyClue:
      "Bising kasar berbentuk wajik di ICS II kanan + menjalar ke karotis + denyut karotis naik lambat dan kecil (pulsus parvus et tardus) + sering disertai S4 gallop di apeks.",
    osceReportExample:
      "Auskultasi ICS II parasternal dekstra: S1 normal, terdengar murmur ejeksi mid-sistolik kasar berpola crescendo-decrescendo derajat 4/6 menjalar ke arteri karotis dengan komponen S2 (A2) melemah.",
    synth: {
      s1Amp: 0.85,
      s2A2Amp: 0.35,
      s2P2Amp: 0.52,
      splitExpSec: 0.01,
      splitInspSec: 0.025,
      murmur: {
        envelope: "crescendo_decrescendo",
        centerHz: 240,
        q: 1.3,
        gainExp: 0.64,
        gainInsp: 0.54
      }
    }
  },
  {
    id: "s3_gallop",
    fkuiNumber: 7,
    name: "S3 Gallop (Ventricular Gallop / Protodiastolic Gallop)",
    shortName: "S3 Gallop",
    category: "Normal & Bunyi Tambahan",
    timingLabel: "Diastolik awal (~120-160 ms tepat sesudah S2)",
    bestValveArea: "Apeks Jantung (ICS V Linea Midklavikula Sinistra)",
    stethoscopePiece: "Sungkup (Bell)",
    optimalPositionAndBreath: "Miring kiri (LLD) pada ekspirasi, tempelkan Bell sangat ringan",
    radiation: "Terlokalisir di apeks LV (atau parasternal kiri bawah bila S3 RV)",
    onomatopoeia: "LUB - DUB-ta ('Ken - tuck - y')",
    whatYouHear:
      "Irama derap kuda tiga ketukan dengan bunyi tambahan tumpul bernada sangat rendah tepat sesudah S2 (pola ritme 'Ken-tuck-y': S1 - S2 - S3).",
    whyItHappens:
      "Terjadi pada akhir fase pengisian cepat diastolik awal ketika darah mengucur deras dari atrium ke ventrikel yang sudah teregang/dilatasi akibat kelebihan beban volume (volume overload) atau disfungsi sistolik gagal jantung (HFrEF, Regurgitasi Mitral dekompensata). Dapat fisiologis pada anak, dewasa muda atletis < 35 tahun, atau kehamilan karena pengisian relaksasi ventrikel yang sangat cepat.",
    keyClue:
      "Nada rendah sesudah S2 ('Ken-tuck-y'), hilang bila stetoskop ditekan keras; penanda klasik gagal jantung sistolik / dilatasi ventrikel (volume overload) pada pasien usia > 40 tahun.",
    osceReportExample:
      "Auskultasi apeks dengan sungkup stetoskop pada posisi miring kiri: bunyi jantung S1 dan S2 reguler disertai bunyi tambahan diastolik awal S3 gallop bernada rendah, murmur tidak ada.",
    synth: {
      s1Amp: 0.82,
      s2A2Amp: 0.78,
      s2P2Amp: 0.65,
      splitExpSec: 0.015,
      splitInspSec: 0.04,
      s3Amp: 0.78
    }
  },
  {
    id: "s4_gallop",
    fkuiNumber: 8,
    name: "S4 Gallop (Atrial Gallop / Presystolic Gallop)",
    shortName: "S4 Gallop",
    category: "Normal & Bunyi Tambahan",
    timingLabel: "Diastolik akhir / Presistolik (tepat sebelum S1)",
    bestValveArea: "Apeks Jantung (ICS V Linea Midklavikula Sinistra)",
    stethoscopePiece: "Sungkup (Bell)",
    optimalPositionAndBreath: "Miring kiri (LLD) pada ekspirasi, tempelkan Bell sangat ringan",
    radiation: "Terlokalisir di apeks jantung",
    onomatopoeia: "ta-LUB - DUB ('Ten - nes - see')",
    whatYouHear:
      "Bunyi tambahan bernada rendah tepat mendahului S1 sehingga terdengar irama tiga ketukan 'Ten-nes-see' (S4 - S1 - S2).",
    whyItHappens:
      "Pada akhir diastol, atrium berkontraksi kuat ('atrial kick') memompa darah masuk ke ventrikel yang kaku dan tidak komplians akibat hipertrofi konsentrik atau iskemia (beban tekanan / pressure overload seperti Hipertensi Kronis, Stenosis Aorta, Kardiomiopati Hipertrofik, atau Infark Miokard Akut). Karena bergantung pada kontraksi atrium terkoordinasi, S4 TIDAK PERNAH ada pada Fibrilasi Atrium!",
    keyClue:
      "Nada rendah tepat sebelum S1 ('Ten-nes-see'), penanda ventrikel kaku/hipertrofi (pressure overload), dan mustahil terdengar bila irama pasien Fibrilasi Atrium.",
    osceReportExample:
      "Auskultasi apeks dengan sungkup stetoskop pada posisi miring kiri: bunyi jantung S1 dan S2 reguler disertai bunyi tambahan presistolik S4 atrial gallop bernada rendah, murmur tidak ada.",
    synth: {
      s1Amp: 0.85,
      s2A2Amp: 0.8,
      s2P2Amp: 0.65,
      splitExpSec: 0.015,
      splitInspSec: 0.04,
      s4Amp: 0.76
    }
  },
  {
    id: "systolic_click_mvp",
    fkuiNumber: 9,
    name: "Mid-Systolic Click & Late Systolic Murmur (Prolaps Katup Mitral / MVP)",
    shortName: "Systolic Click (MVP)",
    category: "Bising Sistolik",
    timingLabel: "Klik non-ejeksi mid-sistolik diikuti bising sistolik akhir",
    bestValveArea: "Apeks Jantung (ICS V Linea Midklavikula Sinistra)",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath:
      "Uji manuver dinamis: berdiri / Valsalva memajukan klik mendekati S1; jongkok (squatting) memundurkan klik menjauhi S1",
    radiation: "Apeks atau batas sternum kiri bawah",
    onomatopoeia: "LUB - ..KLIK-shhhh-DUB",
    whatYouHear:
      "S1 normal diikuti bunyi 'klik' tajam bernada tinggi di pertengahan sistol, sering disambung bising sistolik akhir (late systolic murmur) yang melaju hingga S2.",
    whyItHappens:
      "Degenerasi miksomatosa membuat daun katup mitral berlebih dan menggembung (billowing/prolaps) ke atrium kiri saat volume ventrikel kiri mengecil selama sistol. Penegangan mendadak korda tendinea menghasilkan bunyi 'klik', lalu celah koaptasi yang terbuka menimbulkan regurgitasi sistolik akhir. Saat berdiri/Valsalva, volume LV lebih kecil sehingga prolaps dan klik terjadi LEBIH AWAL.",
    keyClue:
      "Klik tajam bernada tinggi di tengah sistol (bukan di awal seperti ejection click, bukan sesudah S2 seperti opening snap) yang bergeser waktunya dengan manuver berdiri vs jongkok.",
    osceReportExample:
      "Auskultasi apeks dengan diafragma: S1 dan S2 reguler, terdengar mid-systolic click tajam diikuti murmur sistolik akhir menuju S2 sesuai gambaran Prolaps Katup Mitral, gallop tidak ada.",
    synth: {
      s1Amp: 0.84,
      s2A2Amp: 0.8,
      s2P2Amp: 0.65,
      splitExpSec: 0.016,
      splitInspSec: 0.042,
      clickPhase: "mid_systolic",
      murmur: {
        envelope: "late_systolic",
        centerHz: 420,
        q: 1.7,
        gainExp: 0.46,
        gainInsp: 0.42
      }
    }
  },
  {
    id: "asd",
    fkuiNumber: 10,
    name: "Defek Septum Atrium (Atrial Septal Defect / ASD)",
    shortName: "ASD (Fixed Split S2)",
    category: "Penyakit Jantung Bawaan",
    timingLabel: "Wide Fixed Splitting S2 + bising aliran mid-sistolik pulmonal",
    bestValveArea: "ICS II Linea Parasternalis Sinistra (Area Pulmonal)",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath:
      "Supine; bandingkan inspirasi dan ekspirasi -> jarak A2-P2 TETAP LEBAR dan TIDAK menyatu saat ekspirasi",
    radiation: "Terlokalisir di area pulmonal (ICS II kiri)",
    onomatopoeia: "LUB - shhh - A2..P2 (sama lebar saat tarik maupun buang napas!)",
    whatYouHear:
      "Komponen A2 dan P2 pada S2 terdengar terpisah lebar secara menetap baik saat inspirasi maupun ekspirasi (wide fixed splitting), disertai bising ejeksi mid-sistolik halus-sedang di ICS II kiri.",
    whyItHappens:
      "Lubang pada septum atrium mengalirkan pirau kiri-ke-kanan secara terus-menerus sehingga ventrikel kanan terus mengalami kelebihan volume (P2 selalu terlambat). Saat inspirasi vena balik sistemik ke RA naik tetapi pirau LA->RA turun; saat ekspirasi vena balik turun tetapi pirau LA->RA naik -> total pengisian RV konstan sepanjang siklus napas sehingga split S2 menetap! Bising sistolik bukan berasal dari lubang ASD itu sendiri (gradien tekanan antar-atrium rendah), melainkan dari derasnya aliran melewati katup pulmonal normal.",
    keyClue:
      "Kata kunci mutlak: Wide Fixed Splitting S2 di ICS II kiri yang tidak menghilang pada ekspirasi.",
    osceReportExample:
      "Auskultasi ICS II parasternal sinistra: S1 normal, S2 mengalami wide fixed splitting yang menetap saat inspirasi maupun ekspirasi disertai murmur ejeksi aliran mid-sistolik derajat 2/6 di area pulmonal, gallop tidak ada.",
    synth: {
      s1Amp: 0.82,
      s2A2Amp: 0.82,
      s2P2Amp: 0.78,
      splitExpSec: 0.068,
      splitInspSec: 0.07,
      murmur: {
        envelope: "crescendo_decrescendo",
        centerHz: 280,
        q: 1.6,
        gainExp: 0.32,
        gainInsp: 0.34
      }
    }
  },
  {
    id: "pda",
    fkuiNumber: 11,
    name: "Patent Ductus Arteriosus (PDA - Continuous Machinery Murmur)",
    shortName: "PDA (Continuous Murmur)",
    category: "Penyakit Jantung Bawaan",
    timingLabel: "Kontinu (Sistolik-Diastolik menyelimuti S2 / Gibson Murmur)",
    bestValveArea: "Infraklavikula Kiri & ICS I-II Linea Parasternalis Sinistra",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath: "Supine; dengarkan di tepat bawah klavikula kiri beserta raba nadi bounding (pulsus celer)",
    radiation: "Infraklavikula kiri dan punggung interskapula",
    onomatopoeia: "LUB-shhhSHHHH(S2)SHHHshhh-LUB (seperti deru mesin tanpa henti melewati S2)",
    whatYouHear:
      "Bising kasar menyerupai suara mesin ('machinery murmur') yang mulai sesudah S1, memuncak tepat membungkus bunyi S2, lalu berlanjut meluruh sepanjang diastol.",
    whyItHappens:
      "Duktus arteriosus yang gagal menutup menghubungkan aorta desendens langsung ke arteri pulmonalis. Karena tekanan aorta selalu lebih tinggi daripada tekanan arteri pulmonalis baik saat SISTOL maupun saat DIASTOL (sebelum terjadi sindrom Eisenmenger), aliran pirau turbulen mengalir tanpa henti menembus batas S2!",
    keyClue:
      "Satu-satunya bising klasik di infraklavikula kiri yang kontinu melewati/membungkus S2 disertai tekanan nadi lebar (bounding pulse).",
    osceReportExample:
      "Auskultasi infraklavikula kiri dan ICS II parasternal sinistra: terdengar continuous machinery murmur yang memuncak menyelimuti S2 sepanjang sistol hingga diastol, gallop tidak ada.",
    synth: {
      s1Amp: 0.78,
      s2A2Amp: 0.55,
      s2P2Amp: 0.5,
      splitExpSec: 0.018,
      splitInspSec: 0.038,
      murmur: {
        envelope: "continuous_machinery",
        centerHz: 310,
        q: 1.2,
        gainExp: 0.62,
        gainInsp: 0.6
      }
    }
  },
  {
    id: "vsd",
    fkuiNumber: 12,
    name: "Defek Septum Ventrikel (Ventricular Septal Defect / VSD)",
    shortName: "VSD (Harsh LLSB)",
    category: "Penyakit Jantung Bawaan",
    timingLabel: "Holosystolic kasar di tepi sternum kiri bawah",
    bestValveArea: "ICS III-IV Linea Parasternalis Sinistra (Lower Left Sternal Border)",
    stethoscopePiece: "Diafragma",
    optimalPositionAndBreath: "Supine; raba getaran thrill sistolik kuat di ICS III-IV parasternal kiri",
    radiation: "Menjalar melintang ke kanan sternum (band-like), tidak ke karotis maupun aksila jauh",
    onomatopoeia: "GRRRRRRRRR-DUB (bising holosistolik kasar keras di tepi sternum kiri)",
    whatYouHear:
      "Bising holosistolik sangat keras dan kasar (harsh) derajat 4/6 di sela iga III-IV parasternal kiri sejak S1 hingga S2 yang disertai thrill sistolik saat palpasi, namun TIDAK mengeras dengan inspirasi.",
    whyItHappens:
      "Defek pada septum interventrikular membuat darah memancar deras dari ventrikel kiri (tekanan tinggi) ke ventrikel kanan (tekanan rendah) sepanjang kontraksi sistol. Semakin kecil lubang restriktif (Maladie de Roger), semakin tinggi turbulensi jet sehingga bising justru semakin keras dan kasar.",
    keyClue:
      "Bising holosistolik kasar + thrill di ICS III-IV parasternal kiri, tidak menjalar ke aksila kiri (bukan MR) dan tidak mengeras saat inspirasi (bukan TR).",
    osceReportExample:
      "Auskultasi ICS III-IV parasternal sinistra: terdengar murmur holosistolik kasar derajat 4/6 sepanjang sistol disertai thrill sistolik parasternal kiri, S2 normal, gallop tidak ada.",
    synth: {
      s1Amp: 0.5,
      s2A2Amp: 0.8,
      s2P2Amp: 0.68,
      splitExpSec: 0.018,
      splitInspSec: 0.042,
      murmur: {
        envelope: "holosystolic",
        centerHz: 295,
        q: 1.15,
        gainExp: 0.68,
        gainInsp: 0.66
      }
    }
  }
];

export const HEART_QUIZ_QUESTIONS: HeartQuizQuestion[] = [
  {
    id: "hq-01",
    kind: "mechanism",
    soundId: "asd",
    prompt:
      "Mengapa pada Defek Septum Atrium (ASD) pemisahan S2 (A2-P2) bersifat melebar dan MENETAP (wide fixed splitting) baik saat inspirasi maupun ekspirasi?",
    options: [
      "Pengisian ventrikel kanan konstan sepanjang siklus napas karena naik-turunnya aliran balik vena kava dikompensasi timbal balik oleh besarnya pirau atrium kiri ke kanan",
      "Katup aorta mengalami kalsifikasi berat sehingga komponen A2 selalu muncul mendahului S1",
      "Tekanan arteri pulmonalis selalu lebih tinggi daripada aorta sepanjang sistol dan diastol",
      "Kontraksi atrium melawan ventrikel kiri yang hipertrofi konsentrik pada akhir diastol"
    ],
    correctIndex: 0,
    explanation:
      "Pada ASD, saat inspirasi aliran balik vena sistemik ke RA meningkat tetapi pirau LA->RA menurun; saat ekspirasi aliran balik vena turun tetapi pirau LA->RA meningkat. Akibatnya volume sekuncup RV selalu berlebih secara konstan dan P2 terlambat menetap."
  },
  {
    id: "hq-02",
    kind: "maneuver",
    soundId: "mitral_stenosis",
    prompt:
      "Posisi pasien dan sisi stetoskop manakah yang paling tepat untuk mendengarkan bising gemuruh (rumbling) Stenosis Mitral serta bunyi S3/S4 gallop?",
    options: [
      "Miring ke kiri (Left Lateral Decubitus) pada akhir ekspirasi menggunakan Sungkup (Bell) yang ditempel ringan di apeks",
      "Duduk condong ke depan menahan ekspirasi menggunakan Diafragma ditekan kuat di ICS II kanan",
      "Berdiri tegak sambil manuver Valsalva menggunakan Diafragma di infraklavikula kiri",
      "Telentang datar saat inspirasi maksimal menggunakan Diafragma di ICS II parasternal kiri"
    ],
    correctIndex: 0,
    explanation:
      "Posisi miring kiri mendekatkan apeks LV ke dinding dada, sementara Sungkup (Bell) yang ditempel ringan tanpa tekanan berlebih menangkap getaran frekuensi rendah dari gemuruh mid-diastolik MS serta S3 dan S4 gallop."
  },
  {
    id: "hq-03",
    kind: "vignette",
    soundId: "aortic_regurgitation",
    prompt:
      "Pasien laki-laki 48 tahun memiliki tekanan darah 150/52 mmHg (tekanan nadi lebar). Saat diminta duduk condong ke depan dan menahan ekspirasi, terdengar bising tiupan nada tinggi decrescendo tepat sesudah S2 di ICS III parasternal kiri. Apa mekanisme bunyi tersebut?",
    options: [
      "Aliran balik darah dari aorta ke ventrikel kiri akibat gagal menutupnya katup aorta pada awal diastol (Regurgitasi Aorta)",
      "Aliran ejeksi turbulen melewati katup pulmonal sempit saat sistol (Stenosis Pulmonal)",
      "Penutupan mendadak korda tendinea katup mitral miksomatosa di pertengahan sistol (MVP)",
      "Pirau ventrikel kiri ke kanan melalui defek septum interventrikular (VSD)"
    ],
    correctIndex: 0,
    explanation:
      "Bising diastolik awal berpola decrescendo bernada tinggi (blowing) yang tajam dengan diafragma saat duduk condong depan ekspirasi ditambah tekanan nadi lebar merupakan ciri klasik Regurgitasi Aorta."
  },
  {
    id: "hq-04",
    kind: "mechanism",
    soundId: "s4_gallop",
    prompt:
      "Seorang pasien lansia dengan Stenosis Aorta dan Hipertensi lama terdengar memiliki bunyi tambahan tepat sebelum S1 ('Ten-nes-see'). Kondisi aritmia manakah yang membuat bunyi tambahan ini PASTI menghilang?",
    options: [
      "Fibrilasi Atrium, karena S4 gallop membutuhkan kontraksi atrium terkoordinasi melawan ventrikel yang kaku",
      "Sinus Bradikardia 55 x/menit pada atlet lari jarak jauh",
      "Blok cabang berkas kanan komplit (RBBB) pada irama sinus",
      "Ekstrasistol ventrikel sesekali dengan irama dasar sinus reguler"
    ],
    correctIndex: 0,
    explanation:
      "S4 (atrial gallop) ditimbulkan oleh kontraksi aktif atrium ('atrial kick') pada akhir diastol yang mendorong darah ke ventrikel yang kaku/hipertrofi. Pada Fibrilasi Atrium tidak ada kontraksi atrium terkoordinasi sehingga S4 tidak mungkin terbentuk."
  },
  {
    id: "hq-05",
    kind: "vignette",
    soundId: "mid_systolic_as",
    prompt:
      "Pasien 67 tahun mengeluh sinkop saat naik tangga. Di ICS II parasternal kanan terdengar bising kasar crescendo-decrescendo derajat 4/6 menjalar ke leher, A2 melemah, dan denyut karotis teraba naik lambat serta kecil. Apa temuan nadi dan kelainan katupnya?",
    options: [
      "Pulsus parvus et tardus pada Stenosis Aorta kalsifikasi",
      "Pulsus celer / water-hammer pulse pada Patent Ductus Arteriosus",
      "Pulsus paradoksus pada Defek Septum Atrium",
      "Pulsus bisferiens pada Stenosis Trikuspid"
    ],
    correctIndex: 0,
    explanation:
      "Obstruksi katup aorta menahan laju ejeksi ventrikel kiri sehingga menghasilkan murmur mid-sistolik crescendo-decrescendo menjalar ke karotis, pelemahan A2, dan nadi karotis parvus (kecil) et tardus (lambat)."
  },
  {
    id: "hq-06",
    kind: "maneuver",
    soundId: "systolic_click_mvp",
    prompt:
      "Pada pasien wanita muda dengan klik mid-sistolik di apeks (Prolaps Katup Mitral), apa yang terjadi bila pasien diminta berdiri tiba-tiba dari posisi jongkok, dan mengapa?",
    options: [
      "Klik maju mendekati S1 dan durasi murmur memanjang karena preload/volume ventrikel kiri berkurang sehingga daun katup menggembung lebih awal",
      "Klik mundur mendekati S2 dan murmur menghilang karena afterload meningkat tajam",
      "Klik berubah menjadi Opening Snap diastolik karena tekanan atrium kiri turun",
      "Klik hanya terdengar saat ekspirasi menggunakan Bell stetoskop di ICS II kanan"
    ],
    correctIndex: 0,
    explanation:
      "Saat berdiri atau fase tegang Valsalva, aliran balik vena menurun -> volume ventrikel kiri lebih kecil -> korda tendinea mencapai ambang regangan kritis lebih cepat saat sistol -> klik maju mendekati S1 dan murmur makin panjang."
  },
  {
    id: "hq-07",
    kind: "mechanism",
    soundId: "pda",
    prompt:
      "Mengapa bising pada Patent Ductus Arteriosus (PDA) tanpa hipertensi pulmonal berat terdengar KONTINU melewati bunyi S2 (continuous machinery murmur)?",
    options: [
      "Tekanan di aorta tetap lebih tinggi daripada tekanan di arteri pulmonalis baik selama fase sistol maupun fase diastol",
      "Darah mengalir dari aorta ke pulmonal saat sistol lalu berbalik dari pulmonal ke aorta saat diastol",
      "Katup mitral dan katup aorta bocor secara bersamaan pada pasien yang sama",
      "Gesekan lembaran perikardium yang meradang terhadap dinding dada anterior"
    ],
    correctIndex: 0,
    explanation:
      "Tidak seperti kombinasi stenosis-regurgitasi (to-and-fro murmur) yang sempat jeda sebelum S2, pada PDA gradien tekanan Aorta > Arteri Pulmonalis berlangsung searah tanpa jeda menembus S2 sepanjang sistol dan diastol."
  },
  {
    id: "hq-08",
    kind: "maneuver",
    soundId: "holosystolic",
    prompt:
      "Anda mendengar bising holosistolik di tepi bawah sternum kiri. Bagaimana cara membedakan secara klinis di ruang OSCE antara Regurgitasi Trikuspid, Regurgitasi Mitral, dan VSD?",
    options: [
      "Regurgitasi Trikuspid mengeras nyata saat inspirasi (Carvallo +); Regurgitasi Mitral paling keras di apeks dan menjalar ke aksila kiri; VSD sangat kasar disertai thrill parasternal kiri bawah tanpa mengeras saat inspirasi",
      "Regurgitasi Trikuspid menjalar kuat ke kedua karotis sedangkan VSD hanya terdengar dengan Bell saat miring kiri",
      "VSD adalah bising diastolik awal sedangkan Regurgitasi Mitral adalah bising kontinu",
      "Ketiganya hanya bisa dibedakan dengan perkusi batas hepar dan tidak dipengaruhi pernapasan"
    ],
    correctIndex: 0,
    explanation:
      "Ketiganya sama-sama bising holosistolik: gunakan lokasi terkeras, penjalaran ke aksila kiri (khas MR), manuver inspirasi dalam Carvallo (khas TR), serta karakter kasar + thrill di ICS III-IV parasternal kiri (khas VSD)."
  },
  {
    id: "hq-09",
    kind: "mechanism",
    soundId: "s3_gallop",
    prompt:
      "Seorang pasien 58 tahun dengan kardiomiopati dilatasi dan sesak saat berbaring datar terdengar memiliki irama 'Ken-tuck-y' (S3 gallop) di apeks. Kapan tepatnya S3 muncul dan apa penyebabnya?",
    options: [
      "Diastolik awal sesaat sesudah S2 akibat deselerasi mendadak aliran pengisian cepat ke ventrikel kiri yang sudah dilatasi / kelebihan volume",
      "Presistolik tepat sebelum S1 akibat kontraksi atrium yang sangat lemah",
      "Pertengahan sistol bersamaan puncak denyut arteri karotis akibat prolaps katup semilunar",
      "Akhir sistol akibat penutupan katup pulmonal yang mendahului katup aorta"
    ],
    correctIndex: 0,
    explanation:
      "S3 muncul ~120-160 ms sesudah S2 pada akhir fase pengisian cepat diastolik awal ketika dinding ventrikel yang sudah teregang (volume overload / gagal jantung sistolik) menahan ekspansi lebih lanjut."
  },
  {
    id: "hq-10",
    kind: "maneuver",
    soundId: "normal",
    prompt:
      "Sesuai daftar tilik KKD 3 FKUI, mengapa saat melakukan auskultasi jantung pemeriksa wajib sekaligus meraba pulsasi arteri karotis pasien?",
    options: [
      "Untuk menyinkronkan fase siklus jantung: upstroke nadi karotis terjadi tepat sesaat sesudah S1 dan sebelum S2 sehingga bising sistolik vs diastolik tidak tertukar",
      "Untuk menekan sinus karotikus agar semua bising fungsional menghilang total",
      "Untuk menggantikan pemeriksaan perkusi batas kanan dan batas kiri jantung",
      "Untuk menilai saturasi oksigen perifer tanpa menggunakan pulse oximeter"
    ],
    correctIndex: 0,
    explanation:
      "Terutama bila frekuensi jantung cepat (takikardia) sehingga durasi diastol memendek menyerupai sistol, perabaan arteri karotis menjadi patokan objektif bahwa bunyi tepat sebelum denyut adalah S1 dan fase bersamaan denyut adalah sistol."
  }
];

export function getHeartSoundById(id: HeartSoundId): HeartSoundEntry {
  return HEART_SOUNDS_DATA.find((h) => h.id === id) || HEART_SOUNDS_DATA[0];
}
