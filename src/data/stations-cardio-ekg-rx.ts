import type { StationDefinition } from "@/types/osce";

export const PF_PREKORDIAL_STATION: StationDefinition = {
  id: "pf-prekordial",
  number: 2,
  title: "Pemeriksaan Fisik Kardiovaskular (Prekordial & Bunyi Jantung)",
  shortTitle: "PF Prekordial",
  track: "Track A",
  category: "Pemeriksaan Fisik",
  durationSec: 420,
  summary:
    "Pemeriksaan fisik jantung sistematis dari sisi kanan pasien sesuai daftar tilik FKUI: posisi supine dan paparan toraks, inspeksi habitus dan iktus kordis, palpasi iktus kordis (beserta manuver dekubitus lateral kiri bila perlu), perkusi batas jantung, serta auskultasi 4 katup jantung sambil membandingkan pulsasi karotis.",
  anatomyRigKind: "thorax_precordial",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Pelaporan Pemeriksaan Prekordial (Opsional)",
  essayPlaceholder:
    "Opsional: tuliskan ringkasan hasil inspeksi, palpasi iktus kordis, perkusi batas jantung, serta auskultasi S1-S2, murmur, dan gallop...",
  tilikItems: [
    {
      id: "prek_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi pasien & informed consent",
      criteria:
        "Memperkenalkan diri, menanyakan nama dan tanggal lahir pasien, menjelaskan prosedur pemeriksaan prekordial, serta meminta persetujuan tindakan.",
      satisfiedByActions: ["salam_identitas", "informed_consent"]
    },
    {
      id: "prek_02_posisi_paparan",
      stepNumber: 2,
      label: "Instruksi berbaring supine & izin memaparkan toraks",
      criteria:
        "Meminta pasien berbaring posisi telentang (supine) dan mengangkat/membuka pakaian sehingga bagian toraks terpapar, pemeriksa berdiri di sisi kanan pasien.",
      satisfiedByActions: ["instruksi_posisi_supine", "izin_buka_pakaian"],
      requiresConsentBefore: true,
      mustComeAfterTilikIds: ["prek_01_salam_consent"]
    },
    {
      id: "prek_03_cuci_tangan",
      stepNumber: 3,
      label: "Mencuci tangan sesuai panduan WHO & menghangatkan tangan",
      criteria:
        "Mencuci tangan 6 langkah WHO dan menghangatkan telapak tangan serta diafragma/bel stetoskop sebelum menyentuh dinding dada pasien.",
      satisfiedByActions: ["cuci_tangan_awal"],
      requiresConsentBefore: true
    },
    {
      id: "prek_04_inspeksi",
      stepNumber: 4,
      label: "Inspeksi habitus, bentuk dada & letak iktus kordis",
      criteria:
        "Menilai dan menyebutkan habitus (atletikus/piknikus/astenikus), simetrisitas dada, ada tidaknya deformitas/tanda radang, serta visibilitas iktus kordis.",
      satisfiedByActions: ["inspeksi_prekordial"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_02_posisi_paparan", "prek_03_cuci_tangan"]
    },
    {
      id: "prek_05_palpasi_iktus",
      stepNumber: 5,
      label: "Palpasi iktus kordis (gentle) & evaluasi thrill/heaving/lifting/tapping",
      criteria:
        "Melekatkan seluruh telapak tangan dengan lembut pada lokasi iktus kordis (meminta posisi lateral dekubitus kiri bila belum teraba saat supine) serta mengidentifikasi thrill, heaving, lifting, atau tapping.",
      satisfiedByActions: ["palpasi_iktus_kordis"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30", "miring_kiri_lld"],
      mustComeAfterTilikIds: ["prek_04_inspeksi"]
    },
    {
      id: "prek_06_perkusi_kiri_pinggang",
      stepNumber: 6,
      label: "Perkusi batas kiri jantung & pinggang jantung",
      criteria:
        "Pada posisi supine: perkusi linea aksilaris anterior kiri (batas sonor paru ke timpani lambung, naik 2 jari lalu ke medial) untuk batas kiri jantung, dilanjutkan linea parasternalis kiri ke bawah untuk pinggang jantung.",
      satisfiedByActions: ["perkusi_batas_kiri_pinggang"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_05_palpasi_iktus"]
    },
    {
      id: "prek_07_perkusi_kanan",
      stepNumber: 7,
      label: "Perkusi batas kanan jantung",
      criteria:
        "Pada posisi supine: perkusi linea midklavikula kanan mencari perubahan sonor paru ke redup hepar, lalu naik 2 jari dan perkusi ke arah medial menentukan batas kanan jantung.",
      satisfiedByActions: ["perkusi_batas_kanan"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_05_palpasi_iktus"]
    },
    {
      id: "prek_08_auskultasi_basis_karotis",
      stepNumber: 8,
      label: "Auskultasi katup aorta (ICS II kanan) & pulmonal (ICS II kiri) + raba karotis",
      criteria:
        "Melakukan auskultasi katup aorta di ICS II parasternal kanan dan katup pulmonal di ICS II parasternal kiri sambil meraba pulsasi arteri karotis untuk sinkronisasi S1 dan S2.",
      satisfiedByActions: ["auskultasi_aorta_ics2r", "auskultasi_pulmonal_ics2l"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_06_perkusi_kiri_pinggang", "prek_07_perkusi_kanan"]
    },
    {
      id: "prek_09_auskultasi_trikuspid",
      stepNumber: 9,
      label: "Auskultasi katup trikuspid (ICS IV-V LPS kiri, inspirasi vs ekspirasi)",
      criteria:
        "Melakukan auskultasi pada sela iga IV-V linea parasternalis kiri untuk menilai bunyi katup trikuspid dengan membandingkan saat inspirasi dan ekspirasi.",
      satisfiedByActions: ["auskultasi_trikuspid_ics4l"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_08_auskultasi_basis_karotis"]
    },
    {
      id: "prek_10_auskultasi_mitral",
      stepNumber: 10,
      label: "Auskultasi katup mitral di apeks (ICS IV-V LMCS)",
      criteria:
        "Melakukan auskultasi pada sela iga IV-V linea midklavikula kiri untuk menilai bunyi katup mitral (S1, S2, bising/murmur, serta S3 atau S4 gallop).",
      satisfiedByActions: ["auskultasi_mitral_ics5"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30", "miring_kiri_lld"],
      mustComeAfterTilikIds: ["prek_09_auskultasi_trikuspid"]
    },
    {
      id: "prek_11_penutup",
      stepNumber: 11,
      label: "Merapikan pakaian pasien, melaporkan hasil lengkap & cuci tangan akhir",
      criteria:
        "Meminta pasien mengenakan pakaian kembali, melaporkan seluruh hasil pemeriksaan prekordial (inspeksi, palpasi, perkusi, auskultasi) secara sistematis, dan mencuci tangan penutup.",
      satisfiedByActions: ["edukasi_penutup", "cuci_tangan_akhir"],
      mustComeAfterTilikIds: ["prek_10_auskultasi_mitral"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Salam, Perkenalan Diri & Identifikasi Nama + Tanggal Lahir Pasien",
      shortLabel: "Salam & Identifikasi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menyapa balik dan mengonfirmasi nama lengkap serta tanggal lahir sesuai berkas rekam medis."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Prosedur Pemeriksaan Jantung & Minta Informed Consent",
      shortLabel: "Informed Consent",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami tujuan pemeriksaan fisik jantung (melihat, meraba, mengetuk, dan mendengarkan dinding dada) serta menyetujui tindakan."
    },
    {
      id: "instruksi_posisi_supine",
      label: "Instruksikan Pasien Berbaring Telentang Datar (Supine) & Berdiri di Kanan Pasien",
      shortLabel: "Posisi Supine",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring nyaman dalam posisi telentang datar (supine); pemeriksa menempatkan diri di sisi kanan tempat tidur pasien."
    },
    {
      id: "instruksi_posisi_lld",
      label: "Instruksikan Pasien Miring Kiri (Left Lateral Decubitus) dengan Lengan Kiri Diangkat",
      shortLabel: "Manuver Miring Kiri (LLD)",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "miring_kiri_lld",
      clinicalReadout:
        "Pasien miring ke sisi kiri dengan lengan kiri diangkat sehingga apeks jantung mendekat ke dinding toraks anterior (ingat kembalikan ke posisi supine sebelum perkusi batas jantung)."
    },
    {
      id: "instruksi_posisi_duduk_salah",
      label: "Instruksikan Pasien Duduk Tegak Membelakangi Pemeriksa",
      shortLabel: "Posisi Duduk Pemeriksaan",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "duduk_pemeriksaan",
      clinicalReadout:
        "Pasien duduk tegak di tepi ranjang periksa."
    },
    {
      id: "instruksi_posisi_lutut_fleksi_salah",
      label: "Instruksikan Pasien Telentang dengan Kedua Lutut Ditekuk (Fleksi)",
      shortLabel: "Posisi Lutut Fleksi",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "telentang_lutut_fleksi",
      clinicalReadout:
        "Pasien berbaring telentang dengan kedua lutut ditekuk (posisi relaksasi otot dinding abdomen)."
    },
    {
      id: "izin_buka_pakaian",
      label: "Minta Izin Pasien Membuka / Mengangkat Pakaian hingga Toraks Terpapar",
      shortLabel: "Izin Buka Pakaian Toraks",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      setsExposure: true,
      clinicalReadout:
        "Pasien membuka pakaian bagian atas dengan tetap menjaga privasi sehingga dinding toraks anterior terpapar jelas."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah Sesuai Panduan WHO",
      shortLabel: "Cuci Tangan WHO",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan 6 langkah WHO selesai dilakukan dan tangan dikeringkan."
    },
    {
      id: "hangatkan_tangan",
      label: "Hangatkan Telapak Tangan & Membran Stetoskop Sebelum Kontak Kulit",
      shortLabel: "Hangatkan Tangan & Stetoskop",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "stethoscope",
      setsHandsWarmed: true,
      clinicalReadout:
        "Telapak tangan digosok hangat dan membran serta sungkup stetoskop dihangatkan agar pasien nyaman saat pemeriksaan."
    },
    {
      id: "inspeksi_prekordial",
      label: "Inspeksi Habitus, Bentuk Dada & Visibilitas Iktus Kordis",
      shortLabel: "Inspeksi Prekordial",
      category: "pemeriksaan",
      sceneTarget: "chest_inspect",
      toolUsed: "none",
      clinicalReadout:
        "Habitus atletikus, dinding dada simetris statis dan dinamis, tidak tampak deformitas, venektasi, tanda radang, maupun benjolan; iktus kordis tidak terlihat."
    },
    {
      id: "palpasi_iktus_kordis",
      label: "Palpasi Iktus Kordis (Seluruh Telapak Tangan Gentle) & Cek Thrill / Heaving / Lifting / Tapping",
      shortLabel: "Palpasi Iktus Kordis",
      category: "pemeriksaan",
      sceneTarget: "ictus_cordis_ics5",
      toolUsed: "none",
      clinicalReadout:
        "Iktus kordis teraba pada sela iga V linea midklavikula sinistra, kuat angkat normal, tidak teraba thrill, heaving, lifting, maupun tapping."
    },
    {
      id: "perkusi_batas_kiri_pinggang",
      label: "Perkusi Batas Kiri Jantung (LAAS -> Medial) & Pinggang Jantung (LPS Kiri ke Bawah)",
      shortLabel: "Perkusi Batas Kiri & Pinggang",
      category: "pemeriksaan",
      sceneTarget: "heart_percussion",
      toolUsed: "none",
      clinicalReadout:
        "Perubahan sonor paru ke timpani lambung di LAAS kiri -> naik 2 jari perkusi ke medial: batas kiri jantung redup di ICS V linea midklavikula sinistra; pinggang jantung redup di ICS III linea parasternalis sinistra."
    },
    {
      id: "perkusi_batas_kanan",
      label: "Perkusi Batas Kanan Jantung (LMCD Sonor-Redup Hepar -> Naik 2 Jari ke Medial)",
      shortLabel: "Perkusi Batas Kanan",
      category: "pemeriksaan",
      sceneTarget: "heart_percussion",
      toolUsed: "none",
      clinicalReadout:
        "Batas paru-hepar ditemukan di ICS VI LMCD -> naik 2 jari perkusi ke medial: batas kanan jantung redup pada ICS IV linea parasternalis dekstra."
    },
    {
      id: "palpasi_karotis_banding",
      label: "Raba Pulsasi Arteri Karotis untuk Sinkronisasi Fase Sistolik (S1) & Diastolik (S2)",
      shortLabel: "Bandingkan Pulsasi Karotis",
      category: "pemeriksaan",
      sceneTarget: "neck_trachea",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Pulsasi arteri karotis teraba reguler, isi cukup, sinkron tepat sesaat setelah bunyi jantung S1."
    },
    {
      id: "auskultasi_aorta_ics2r",
      label: "Auskultasi Katup Aorta (ICS II Linea Parasternalis Dekstra) Sambil Raba Karotis",
      shortLabel: "Auskultasi Katup Aorta",
      category: "pemeriksaan",
      sceneTarget: "valve_aorta_ics2r",
      toolUsed: "stethoscope",
      clinicalReadout:
        "ICS II parasternal kanan (area aorta): S1 dan S2 reguler normal (S2 > S1), tidak terdengar bising ejeksi maupun bising diastolik."
    },
    {
      id: "auskultasi_pulmonal_ics2l",
      label: "Auskultasi Katup Pulmonal (ICS II Linea Parasternalis Sinistra)",
      shortLabel: "Auskultasi Katup Pulmonal",
      category: "pemeriksaan",
      sceneTarget: "valve_pulmonal_ics2l",
      toolUsed: "stethoscope",
      clinicalReadout:
        "ICS II parasternal kiri (area pulmonal): S1 dan S2 reguler dengan splitting fisiologis saat inspirasi, tidak ada murmur."
    },
    {
      id: "auskultasi_trikuspid_ics4l",
      label: "Auskultasi Katup Trikuspid (ICS IV-V Linea Parasternalis Sinistra, Inspirasi vs Ekspirasi)",
      shortLabel: "Auskultasi Katup Trikuspid",
      category: "pemeriksaan",
      sceneTarget: "valve_tricuspid_ics4l",
      toolUsed: "stethoscope",
      clinicalReadout:
        "ICS IV-V parasternal kiri (area trikuspid) dibandingkan saat inspirasi dan ekspirasi: S1-S2 reguler normal, tidak ada bising holosistolik maupun gallop."
    },
    {
      id: "auskultasi_mitral_ics5",
      label: "Auskultasi Katup Mitral di Apeks (ICS IV-V Linea Midklavikula Sinistra)",
      shortLabel: "Auskultasi Katup Mitral",
      category: "pemeriksaan",
      sceneTarget: "valve_mitral_apex",
      toolUsed: "stethoscope",
      clinicalReadout:
        "ICS V midklavikula kiri (area mitral/apeks): S1 dan S2 reguler (S1 > S2), tidak terdengar murmur maupun bunyi tambahan S3/S4 gallop."
    },
    {
      id: "edukasi_penutup",
      label: "Minta Pasien Mengenakan Pakaian Kembali & Laporkan Hasil Pemeriksaan Prekordial",
      shortLabel: "Rapikan Pakaian & Laporan",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      setsExposure: false,
      clinicalReadout:
        "Pasien merapikan pakaian kembali; seluruh temuan inspeksi, palpasi, perkusi batas jantung, dan auskultasi 4 katup jantung dilaporkan secara sistematis kepada penguji."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Cuci Tangan 6 Langkah WHO Sesudah Pemeriksaan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan 6 langkah WHO penutup selesai dilakukan."
    }
  ],
  cases: [
    {
      id: "pf-prek-01",
      stationId: "pf-prekordial",
      title: "Pemeriksaan Prekordial Normal (Habitus Atletikus, S1-S2 Normal)",
      blindTitle: "Kasus #01: Evaluasi Kardiovaskular Medical Check-Up Dewasa Muda",
      patientName: "Tn. Raka Pradana",
      age: 23,
      sex: "Laki-laki",
      dob: "18-03-2002",
      mrn: "RM-2025-21014",
      chiefComplaint:
        "Pemeriksaan kesehatan jantung rutin sebelum mengikuti pelatihan kerja lapangan; tidak ada sesak napas maupun nyeri dada.",
      vitals: {
        bp: "118/76 mmHg",
        hr: "72 x/menit reguler",
        rr: "16 x/menit",
        temp: "36,6 C",
        spo2: "99% udara ruang"
      },
      historyBrief:
        "Pasien rutin berolahraga lari 3 kali seminggu, tidak merokok, tidak memiliki riwayat demam reumatik masa kecil maupun hipertensi keluarga.",
      doorInstruction:
        "Lakukan pemeriksaan fisik prekordial secara sistematis (persiapan, inspeksi, palpasi, perkusi batas jantung, dan auskultasi 4 katup jantung) pada pasien ini serta laporkan hasilnya kepada penguji!",
      findingsByAction: {
        inspeksi_prekordial:
          "Habitus atletikus, bentuk dada simetris tanpa pectus excavatum/carinatum, tidak tampak benjolan atau tanda radang, iktus kordis tidak terlihat.",
        palpasi_iktus_kordis:
          "Iktus kordis teraba lembut pada sela iga V linea midklavikula sinistra (diameter sekitar 1,5 cm); tidak teraba thrill, heaving, lifting, maupun tapping.",
        perkusi_batas_kiri_pinggang:
          "Batas kiri jantung redup pada ICS V linea midklavikula sinistra; pinggang jantung redup pada ICS III linea parasternalis sinistra (tidak melebar).",
        perkusi_batas_kanan:
          "Batas kanan jantung redup pada ICS IV linea parasternalis dekstra (tidak melebar).",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal dekstra) sinkron pulsasi karotis: bunyi jantung S1 dan S2 normal reguler, bising (-), gallop (-).",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal sinistra): bunyi jantung S1 dan S2 normal reguler dengan splitting fisiologis ringan saat inspirasi, murmur (-).",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal sinistra) saat inspirasi dan ekspirasi: S1-S2 normal reguler, murmur (-), gallop (-).",
        auskultasi_mitral_ics5:
          "Katup mitral (ICS V midklavikula sinistra): S1 dan S2 tunggal reguler, tidak ada murmur sistolik/diastolik, tidak ada S3 maupun S4 gallop."
      },
      expectedSummary:
        "Inspeksi: habitus atletikus, dada simetris, iktus kordis tidak terlihat. Palpasi: iktus kordis teraba di ICS V linea midklavikula sinistra tanpa thrill, heaving, lifting, atau tapping. Perkusi: batas kiri jantung di ICS V LMCS, pinggang jantung di ICS III LPS sinistra, batas kanan jantung di ICS IV LPS dekstra (kesan jantung tidak membesar). Auskultasi keempat katup: S1-S2 normal reguler, murmur (-), gallop S3/S4 (-).",
      vivaQuestion:
        "Mengapa saat melakukan auskultasi jantung Anda wajib sekaligus meraba pulsasi arteri karotis pasien?",
      vivaAnswerKey:
        "Untuk membedakan secara akurat bunyi jantung S1 dan S2 (terutama pada takikardia atau adanya bising/gallop): upstroke pulsasi arteri karotis terjadi tepat bersamaan/sesaat setelah S1 (awal sistol ventrikel) dan sebelum S2, sehingga waktu bising sistolik vs diastolik dapat ditentukan dengan pasti."
    },
    {
      id: "pf-prek-02",
      stationId: "pf-prekordial",
      title: "Regurgitasi Mitral Kronis & Kardiomegali LVH (Murmur Holosistolik Apeks + S3 Gallop)",
      blindTitle: "Kasus #02: Evaluasi Mudah Lelah dan Sesak Saat Aktivitas",
      patientName: "Tn. Bambang Sutrisno",
      age: 52,
      sex: "Laki-laki",
      dob: "04-09-1973",
      mrn: "RM-2025-21058",
      chiefComplaint:
        "Mudah lelah saat naik tangga satu lantai dan sesak bila tidur telentang datar menggunakan satu bantal sejak 3 bulan terakhir.",
      vitals: {
        bp: "126/78 mmHg",
        hr: "92 x/menit reguler",
        rr: "20 x/menit",
        temp: "36,7 C",
        spo2: "96% udara ruang"
      },
      historyBrief:
        "Memiliki riwayat nyeri sendi berpindah-pindah dan demam tinggi saat usia sekolah dasar yang tidak diobati tuntas. Tidur malam menggunakan 2-3 bantal.",
      doorInstruction:
        "Lakukan pemeriksaan fisik prekordial lengkap dan sistematis pada pasien ini, identifikasi kelainan batas jantung serta bunyi jantung patologis, lalu laporkan kepada penguji!",
      findingsByAction: {
        inspeksi_prekordial:
          "Habitus normoweight/atletikus, dada simetris, tampak pulsasi iktus kordis samar bergeser ke arah kaudolateral di sela iga VI kiri.",
        palpasi_iktus_kordis:
          "Iktus kordis teraba bergeser ke lateral bawah pada ICS VI linea aksilaris anterior sinistra, melebar (> 2 cm) dengan angkatan kuat menetap (heaving) disertai getaran bising sistolik (thrill sistolik halus) di apeks.",
        perkusi_batas_kiri_pinggang:
          "Batas kiri jantung melebar ke kaudolateral hingga ICS VI linea aksilaris anterior sinistra; pinggang jantung teraba redup mulai ICS II-III linea parasternalis sinistra (mendatar/menonjol karena pembesaran atrium kiri).",
        perkusi_batas_kanan:
          "Batas kanan jantung redup pada ICS IV linea parasternalis dekstra.",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal dekstra): S1-S2 reguler, tidak terdengar bising ejeksi di basis kanan.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal sinistra): komponen P2 pada S2 terdengar agak mengeras, murmur lokal (-).",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal sinistra): terdengar penjalaran lemah bising dari apeks yang tidak mengeras saat inspirasi (Carvallo negatif).",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks: S1 melemah tertutup bising holosistolik (pansistolik) nada tinggi tiupan (blowing) derajat 3/6 sepanjang fase sistol (bersamaan pulsasi karotis) yang menjalar ke aksila kiri, diikuti bunyi tambahan diastolik awal S3 ventricular gallop."
      },
      expectedSummary:
        "Inspeksi: habitus atletikus, tampak pulsasi apeks di ICS VI kiri. Palpasi: iktus kordis bergeser ke ICS VI linea aksilaris anterior sinistra dengan karakter heaving dan thrill sistolik apeks (+). Perkusi: kardiomegali dengan pelebaran batas kiri ke ICS VI LAAS dan pendataran pinggang jantung di ICS II-III LPS sinistra. Auskultasi: di apeks mitral terdengar murmur holosistolik blowing derajat 3/6 menjalar ke aksila kiri disertai S3 gallop, mengarah ke Regurgitasi Mitral kronis dengan pembesaran ventrikel dan atrium kiri.",
      vivaQuestion:
        "Apa perbedaan karakter palpasi iktus kordis antara heaving, lifting, dan tapping?",
      vivaAnswerKey:
        "Heaving adalah angkatan apeks yang kuat, lebar, dan menetap akibat beban/hipertrofi ventrikel kiri (LVH/volume overload); lifting adalah angkatan di area parasternal kiri bawah akibat beban ventrikel kanan (RVH); sedangkan tapping adalah ketukan tajam singkat di apeks yang merupakan perabaan bunyi S1 keras khas Stenosis Mitral."
    },
    {
      id: "pf-prek-03",
      stationId: "pf-prekordial",
      title: "Stenosis Aorta Kalsifikasi pada Pasien Habitus Piknikus (Murmur Mid-Sistolik ICS II Kanan + S4 Gallop)",
      blindTitle: "Kasus #03: Evaluasi Pusing Saat Beraktivitas pada Pasien Lansia",
      patientName: "Tn. Herman Darmawan",
      age: 66,
      sex: "Laki-laki",
      dob: "21-11-1959",
      mrn: "RM-2025-21092",
      chiefComplaint:
        "Sering merasa pusing hampir gelap pandangan (presinkop) dan dada terasa berat saat berjalan cepat menanjak sejak 2 bulan terakhir.",
      vitals: {
        bp: "114/84 mmHg",
        hr: "76 x/menit reguler",
        rr: "18 x/menit",
        temp: "36,5 C",
        spo2: "98% udara ruang"
      },
      historyBrief:
        "Pasien perawakan gemuk (IMT 30,5 kg/m2), riwayat dislipidemia lama. Keluhan membaik bila langsung berhenti istirahat duduk.",
      doorInstruction:
        "Lakukan pemeriksaan fisik prekordial sistematis pada pasien lansia ini (perhatikan manuver posisi bila iktus kordis sulit diraba pada dinding dada tebal), lalu sampaikan laporan lengkapnya!",
      findingsByAction: {
        inspeksi_prekordial:
          "Habitus piknikus (dinding dada tebal simetris), tidak tampak deformitas maupun tanda radang; iktus kordis tidak terlihat pada posisi supine.",
        instruksi_posisi_lld:
          "Pasien diposisikan miring ke kiri (left lateral decubitus) dengan lengan kiri diangkat sehingga apeks jantung terdorong mendekati dinding toraks.",
        palpasi_iktus_kordis:
          "Pada posisi supine iktus kordis samar karena dinding dada tebal (piknikus); dengan posisi miring kiri (LLD) iktus kordis teraba jelas di ICS V sedikit lateral LMCS dengan karakter heaving (beban tekanan LV). Teraba thrill sistolik kasar di ICS II parasternal kanan.",
        perkusi_batas_kiri_pinggang:
          "Batas kiri jantung redup di ICS V sedikit lateral (1 cm) dari linea midklavikula sinistra; pinggang jantung normal di ICS III linea parasternalis sinistra.",
        perkusi_batas_kanan:
          "Batas kanan jantung dalam batas normal pada ICS IV linea parasternalis dekstra.",
        palpasi_karotis_banding:
          "Pulsasi arteri karotis teraba naik lambat dan amplitudo kecil (pulsus parvus et tardus) disertai getaran bising yang menjalar ke leher (carotid shudder).",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal dekstra): terdengar murmur ejeksi mid-sistolik kasar berbentuk crescendo-decrescendo (diamond-shaped) derajat 4/6 yang menjalar kuat ke kedua arteri karotis, dengan komponen A2 melemah.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal sinistra): terdengar penjalaran bising sistolik dari area aorta dengan intensitas lebih lemah.",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal sinistra): S1-S2 reguler, tidak ada perubahan bermakna dengan manuver respirasi.",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks (ICS V LMCS): S1 normal, terdengar bunyi tambahan presistolik S4 atrial gallop akibat ventrikel kiri yang kaku/hipertrofi konsentrik."
      },
      expectedSummary:
        "Inspeksi: habitus piknikus, dada simetris, iktus kordis tidak terlihat. Palpasi: dengan manuver miring kiri dekubitus iktus kordis teraba di ICS V sedikit lateral LMCS dengan heaving (+), disertai thrill sistolik di ICS II parasternal kanan dan pulsus parvus et tardus pada a. karotis. Perkusi: batas kiri sedikit bergeser 1 cm lateral ICS V LMCS, pinggang dan batas kanan normal. Auskultasi: murmur ejeksi mid-sistolik crescendo-decrescendo derajat 4/6 di area aorta (ICS II LPS kanan) menjalar ke karotis disertai S4 gallop di apeks, sesuai Stenosis Aorta.",
      vivaQuestion:
        "Sesuai daftar tilik FKUI, langkah apa yang harus Anda lakukan bila iktus kordis belum teraba pada posisi telentang (misalnya pada pasien habitus piknikus), dan apa yang harus diingat sebelum lanjut ke perkusi?",
      vivaAnswerKey:
        "Pasien diminta mengangkat lengan kiri dan miring ke posisi lateral dekubitus kiri (LLD) lalu dilakukan palpasi ulang menggunakan seluruh telapak tangan secara lembut; setelah palpasi selesai, pasien wajib dikembalikan ke posisi telentang (supine) sebelum melakukan perkusi batas jantung agar posisi organ tidak bergeser oleh gravitasi."
    },
    {
      id: "pf-prek-04",
      stationId: "pf-prekordial",
      title: "Stenosis Mitral Reumatik (S1 Keras Tapping Apex + Opening Snap + Mid-Diastolic Rumble)",
      blindTitle: "Kasus #04: Evaluasi Cepat Lelah dan Berdebar pada Wanita Dewasa Muda",
      patientName: "Ny. Siti Rahmawati",
      age: 34,
      sex: "Perempuan",
      dob: "12-06-1991",
      mrn: "RM-2025-21118",
      chiefComplaint:
        "Sesak napas saat menyapu halaman dan sering terbangun malam hari karena batuk kering sejak 2 bulan yang lalu.",
      vitals: {
        bp: "110/74 mmHg",
        hr: "84 x/menit reguler",
        rr: "20 x/menit",
        temp: "36,6 C",
        spo2: "97% udara ruang"
      },
      historyBrief:
        "Pasien pernah mengalami nyeri tenggorok berulang disertai nyeri lutut dan siku saat usia 11 tahun di kampung halaman.",
      doorInstruction:
        "Lakukan pemeriksaan fisik prekordial sistematis pada pasien ini, perhatikan karakter iktus kordis, pinggang jantung, serta bunyi diastolik di apeks, lalu laporkan kepada penguji!",
      findingsByAction: {
        inspeksi_prekordial:
          "Habitus astenikus, dinding dada simetris, tampak pulsasi samar di sela iga V linea midklavikula sinistra.",
        palpasi_iktus_kordis:
          "Iktus kordis teraba di ICS V linea midklavikula sinistra dengan ketukan tajam singkat (tapping apex, mencerminkan S1 keras) disertai thrill diastolik halus saat miring kiri dan angkatan parasternal kiri ringan (lifting RV).",
        perkusi_batas_kiri_pinggang:
          "Batas kiri jantung normal di ICS V LMCS; pinggang jantung mendatar/menonjol (redup mulai ICS II-III linea parasternalis sinistra akibat dilatasi atrium kiri).",
        perkusi_batas_kanan:
          "Batas kanan jantung sedikit bergeser ke ICS IV sedikit lateral linea parasternalis dekstra.",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal dekstra): S1-S2 reguler, tidak terdengar bising ejeksi maupun regurgitasi.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal sinistra): komponen P2 terdengar mengeras akibat hipertensi pulmonal sekunder.",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal sinistra): S1-S2 reguler, bising holosistolik (-).",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks (terutama posisi miring kiri dengan sungkup/bell stetoskop): S1 mengeras tajam, diikuti S2, bunyi opening snap bernada tinggi, lalu murmur mid-diastolik gemuruh (low-pitched rumbling) terlokalisir di apeks dengan aksentuasi presistolik."
      },
      expectedSummary:
        "Inspeksi: habitus astenikus, dada simetris. Palpasi: iktus kordis di ICS V LMCS teraba tapping disertai thrill diastolik halus dan lifting parasternal kiri ringan. Perkusi: batas kiri ICS V LMCS, pinggang jantung menonjol/mendatar di ICS II-III LPS sinistra (pembesaran atrium kiri). Auskultasi: S1 mengeras di apeks, P2 mengeras di pulmonal, disertai opening snap dan murmur mid-diastolik rumbling terlokalisir di apeks menggunakan bell stetoskop, sesuai Stenosis Mitral reumatik.",
      vivaQuestion:
        "Mengapa pada Stenosis Mitral bunyi S1 justru mengeras (tapping apex) dan mengapa bising gemuruhnya harus didengarkan memakai sungkup (bell) stetoskop yang ditempel ringan?",
      vivaAnswerKey:
        "Gradien tekanan atrium kiri yang tetap tinggi menahan daun katup mitral terbuka lebar hingga akhir diastol sehingga saat ventrikel berkontraksi katup terbanting menutup dari jarak lebar (S1 keras). Aliran turbulen diastolik melewati katup mitral berkecepatan/gradien rendah sehingga menghasilkan getaran frekuensi rendah yang hanya tertangkap optimal oleh sungkup (bell) tanpa ditekan keras."
    },
    {
      id: "pf-prek-05",
      stationId: "pf-prekordial",
      title: "Defek Septum Atrium / ASD Sekundum (Wide Fixed Splitting S2 + Lifting RV)",
      blindTitle: "Kasus #05: Evaluasi Bising Jantung Insidental pada Mahasiswa 21 Tahun",
      patientName: "Nn. Nadia Kusuma",
      age: 21,
      sex: "Perempuan",
      dob: "09-04-2004",
      mrn: "RM-2025-21145",
      chiefComplaint:
        "Dikonsulkan karena dokter klinik kampus mendengar bunyi jantung terbelah saat pemeriksaan kesehatan kepanitiaan; pasien hanya merasa sedikit cepat capai saat lari jauh.",
      vitals: {
        bp: "112/72 mmHg",
        hr: "74 x/menit reguler",
        rr: "16 x/menit",
        temp: "36,5 C",
        spo2: "98% udara ruang"
      },
      historyBrief:
        "Tidak pernah biru (sianosis) sejak bayi, tumbuh kembang baik, tidak ada riwayat demam reumatik.",
      doorInstruction:
        "Lakukan pemeriksaan fisik prekordial lengkap pada pasien dewasa muda ini, bandingkan bunyi jantung saat inspirasi dan ekspirasi secara teliti, lalu laporkan kepada penguji!",
      findingsByAction: {
        inspeksi_prekordial:
          "Habitus astenikus, dada simetris, tampak pulsasi halus di tepi parasternal kiri bawah.",
        palpasi_iktus_kordis:
          "Iktus kordis di ICS V LMCS tenang, namun teraba angkatan di area parasternal kiri bawah (parasternal lifting) akibat beban volume ventrikel kanan.",
        perkusi_batas_kiri_pinggang:
          "Batas kiri jantung di ICS V LMCS; pinggang jantung normal di ICS III LPS sinistra.",
        perkusi_batas_kanan:
          "Batas kanan jantung bergeser sedikit ke lateral pada ICS IV linea parasternalis dekstra (pembesaran jantung kanan).",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal dekstra): S1-S2 reguler, tidak ada bising.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal sinistra): S2 terbelah lebar dan MENETAP (wide fixed splitting A2-P2) baik saat inspirasi maupun ekspirasi, disertai murmur ejeksi mid-sistolik halus derajat 2/6 akibat derasnya aliran melewati katup pulmonal.",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal sinistra): S1-S2 reguler, tidak terdengar regurgitasi trikuspid bermakna.",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks: S1-S2 reguler, murmur (-), S3/S4 gallop (-)."
      },
      expectedSummary:
        "Inspeksi: habitus astenikus, dada simetris. Palpasi: parasternal lifting (+) akibat beban ventrikel kanan. Perkusi: batas kiri normal ICS V LMCS, batas kanan sedikit melebar. Auskultasi: di ICS II parasternal kiri terdengar wide fixed splitting S2 yang menetap saat inspirasi maupun ekspirasi disertai murmur ejeksi aliran mid-sistolik derajat 2/6, sesuai Defek Septum Atrium (ASD).",
      vivaQuestion:
        "Mengapa pada Defek Septum Atrium (ASD) muncul bising mid-sistolik di ICS II kiri padahal gradien tekanan antara atrium kiri dan kanan sangat kecil?",
      vivaAnswerKey:
        "Bising mid-sistolik pada ASD bukan berasal dari aliran menembus lubang septum atrium itu sendiri, melainkan bising fungsional ejeksi akibat kelebihan volume darah (pirau kiri ke kanan) yang melintasi katup pulmonal normal secara deras."
    },
    {
      id: "pf-prek-06",
      stationId: "pf-prekordial",
      title: "Patent Ductus Arteriosus / PDA (Continuous Machinery Murmur Infraklavikula Kiri)",
      blindTitle: "Kasus #06: Evaluasi Debar Jantung & Nadi Kuat Angkat pada Remaja 19 Tahun",
      patientName: "Nn. Clara Wijaya",
      age: 19,
      sex: "Perempuan",
      dob: "27-08-2006",
      mrn: "RM-2025-21179",
      chiefComplaint:
        "Merasa dada sering berdebar kuat dan cepat lelah bila naik tangga kampus sejak setahun terakhir.",
      vitals: {
        bp: "134/54 mmHg",
        hr: "82 x/menit reguler (bounding)",
        rr: "18 x/menit",
        temp: "36,6 C",
        spo2: "98% udara ruang"
      },
      historyBrief:
        "Lahir kurang bulan (usia kehamilan 33 minggu) dengan riwayat ibu menderita campak Jerman (rubella) pada trimester pertama kehamilan.",
      doorInstruction:
        "Lakukan pemeriksaan fisik prekordial sistematis pada pasien ini serta identifikasi karakter bising jantung khasnya!",
      findingsByAction: {
        inspeksi_prekordial:
          "Habitus astenikus, dada simetris, tampak iktus kordis hiperdinamik di sela iga V sedikit lateral LMCS.",
        palpasi_iktus_kordis:
          "Iktus kordis teraba kuat angkat (heaving hiperdinamik) di ICS V 1 cm lateral LMCS; teraba thrill kontinu halus di sela iga I-II bawah klavikula kiri.",
        palpasi_karotis_banding:
          "Pulsasi arteri karotis teraba kuat dan cepat naik-turun (bounding pulse / pulsus celer) sesuai tekanan nadi lebar 80 mmHg.",
        perkusi_batas_kiri_pinggang:
          "Batas kiri jantung sedikit melebar ke ICS V 1 cm lateral LMCS (beban volume jantung kiri).",
        perkusi_batas_kanan:
          "Batas kanan jantung normal di ICS IV linea parasternalis dekstra.",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal dekstra): terdengar penjalaran lemah bising dari sisi kiri atas.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal & infraklavikula kiri (ICS I-II parasternal sinistra): terdengar continuous machinery murmur (bising Gibson) derajat 4/6 yang mulai sesudah S1, memuncak menyelimuti bunyi S2, dan berlanjut sepanjang diastol.",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal sinistra): S1-S2 reguler, tidak mengeras saat inspirasi.",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks: S1-S2 reguler hiperdinamik, tidak ada bising lokal apeks, gallop (-)."
      },
      expectedSummary:
        "Inspeksi & Palpasi: habitus astenikus, iktus hiperdinamik di ICS V sedikit lateral LMCS, thrill di bawah klavikula kiri (+), nadi karotis bounding (pulsus celer) dengan tekanan nadi lebar. Perkusi: batas kiri sedikit melebar. Auskultasi: di ICS I-II parasternal kiri / infraklavikula kiri terdengar continuous machinery murmur yang memuncak membungkus S2 sepanjang sistol hingga diastol, sesuai Patent Ductus Arteriosus (PDA).",
      vivaQuestion:
        "Mengapa bising pada Patent Ductus Arteriosus (PDA) terdengar kontinu menembus bunyi S2?",
      vivaAnswerKey:
        "Karena duktus arteriosus menghubungkan aorta ke arteri pulmonalis secara langsung, di mana tekanan aorta selalu lebih tinggi daripada tekanan arteri pulmonalis baik saat sistol maupun diastol, sehingga pirau darah mengalir terus-menerus melewati S2 tanpa henti."
    }
  ]
};

export const EKG_STATION: StationDefinition = {
  id: "ekg",
  number: 3,
  title: "Pemasangan & Perekaman Sadapan Elektrokardiografi (EKG 12 Sadapan)",
  shortTitle: "Pemasangan EKG",
  track: "Track B",
  category: "Prosedur & Bedah",
  durationSec: 420,
  summary:
    "Persiapan pasien bebas logam dalam posisi telentang dada terbuka, asepsis alkohol dan pemberian gel elektrolit, pemasangan 4 sadapan ekstremitas sesuai kode warna IEC serta V1-V6 prekordial presisi, kalibrasi 25 mm/detik 10 mm/mV, perekaman, dan pembersihan sisa gel.",
  anatomyRigKind: "ecg_12lead",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Interpretasi Singkat Rekaman EKG (Opsional)",
  essayPlaceholder:
    "Opsional: catat kelayakan kalibrasi (25 mm/s, 10 mm/mV), irama, frekuensi jantung, dan temuan utama gelombang EKG...",
  tilikItems: [
    {
      id: "ekg_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi, penjelasan prosedur & informed consent",
      criteria:
        "Menyapa pasien, memverifikasi identitas, menjelaskan tujuan dan keamanan perekaman EKG (tidak menyetrum), meminta melepas benda logam, serta meminta persetujuan.",
      satisfiedByActions: ["salam_identitas", "informed_consent"]
    },
    {
      id: "ekg_02_posisi_paparan",
      stepNumber: 2,
      label: "Instruksi berbaring telentang datar & membuka pakaian dada",
      criteria:
        "Menginstruksikan pasien berbaring telentang datar di tempat tidur tanpa menyentuh besi ranjang serta membuka pakaian atas hingga dada dan pergelangan tangan/kaki terpapar.",
      satisfiedByActions: ["instruksi_posisi_supine", "izin_buka_pakaian"],
      requiresConsentBefore: true,
      mustComeAfterTilikIds: ["ekg_01_salam_consent"]
    },
    {
      id: "ekg_03_cuci_tangan",
      stepNumber: 3,
      label: "Cuci tangan sesuai panduan WHO",
      criteria:
        "Melakukan cuci tangan 6 langkah sesuai panduan WHO sebelum menyiapkan kulit dan memasang sadapan.",
      satisfiedByActions: ["cuci_tangan_awal"],
      requiresConsentBefore: true
    },
    {
      id: "ekg_04_asepsis_alkohol",
      stepNumber: 4,
      label: "Membersihkan kulit ekstremitas & dada dengan kapas alkohol",
      criteria:
        "Membersihkan kulit bagian datar kedua pergelangan tangan, kedua pergelangan kaki, serta lokasi prekordial dada dengan kapas alkohol 70% untuk menurunkan impedansi lemak kulit.",
      satisfiedByActions: ["asepsis_alkohol_kulit"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["ekg_02_posisi_paparan", "ekg_03_cuci_tangan"]
    },
    {
      id: "ekg_05_gel_elektrolit",
      stepNumber: 5,
      label: "Membubuhkan gel elektrolit pada 4 elektroda lempeng & 6 elektroda isap",
      criteria:
        "Membubuhkan gel elektrolit secukupnya (tidak menyambung antarsadapan prekordial) pada keempat elektroda ekstremitas dan keenam lokasi/elektroda prekordial.",
      satisfiedByActions: ["oles_gel_elektrolit"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["ekg_04_asepsis_alkohol"]
    },
    {
      id: "ekg_06_sadapan_ekstremitas",
      stepNumber: 6,
      label: "Pasang elektroda & kabel ekstremitas sesuai warna (Merah-RA, Kuning-LA, Hijau-LL, Hitam-RL)",
      criteria:
        "Memasang elektroda lempeng pada bagian datar pergelangan tangan dan kaki lalu menghubungkan kabel sesuai kode warna: Merah lengan kanan, Kuning lengan kiri, Hijau tungkai kiri, Hitam tungkai kanan.",
      satisfiedByActions: ["pasang_ekstremitas_4lead"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["ekg_05_gel_elektrolit"]
    },
    {
      id: "ekg_07_prekordial_v1_v6",
      stepNumber: 7,
      label: "Tentukan sela iga & pasang sadapan prekordial V1 sampai V6 beserta kabelnya",
      criteria:
        "Memasang elektroda isap dan kabel prekordial secara presisi: V1 ICS IV sternal kanan, V2 ICS IV sternal kiri, V4 ICS V midklavikula kiri, V3 di antara V2-V4, V5 aksila anterior setinggi V4, dan V6 aksila media setinggi V4.",
      satisfiedByActions: [
        "pasang_v1_v2_sternal",
        "pasang_v3_v4_midklavikula",
        "pasang_v5_v6_aksila"
      ],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["ekg_05_gel_elektrolit"]
    },
    {
      id: "ekg_08_kalibrasi_rekam",
      stepNumber: 8,
      label: "Verifikasi kalibrasi 25 mm/detik & 10 mm/mV lalu rekam EKG 12 sadapan",
      criteria:
        "Memastikan kecepatan kertas 25 mm/detik dan voltase 10 mm/mV, menginstruksikan pasien bernapas tenang tanpa berbicara/bergerak, lalu mencetak rekaman 12 sadapan.",
      satisfiedByActions: ["kalibrasi_rekam_25mms"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["ekg_06_sadapan_ekstremitas", "ekg_07_prekordial_v1_v6"]
    },
    {
      id: "ekg_09_bersihkan_gel",
      stepNumber: 9,
      label: "Melepas sadapan & membersihkan sisa gel elektrolit pada dada dan ekstremitas",
      criteria:
        "Melepas seluruh elektroda dengan lembut dan membersihkan kembali sisa gel pada dinding dada, pergelangan tangan, dan kaki pasien hingga rapi dan kering.",
      satisfiedByActions: ["bersihkan_gel_dada"],
      mustComeAfterTilikIds: ["ekg_08_kalibrasi_rekam"]
    },
    {
      id: "ekg_10_penutup",
      stepNumber: 10,
      label: "Minta pasien berpakaian kembali, edukasi penutup & cuci tangan WHO",
      criteria:
        "Mempersilakan pasien mengenakan pakaian dan barang pribadinya kembali, menuliskan identitas/waktu pada kertas EKG, menyampaikan penutup, dan mencuci tangan.",
      satisfiedByActions: ["edukasi_penutup", "cuci_tangan_akhir"],
      mustComeAfterTilikIds: ["ekg_09_bersihkan_gel"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Salam, Perkenalan Diri & Konfirmasi Nama + Tanggal Lahir Pasien",
      shortLabel: "Salam & Identifikasi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menyapa balik dan mengonfirmasi nama lengkap serta tanggal lahir sesuai rekam medis."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Prosedur EKG, Minta Lepas Benda Logam & Informed Consent",
      shortLabel: "Consent & Lepas Logam",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menyetujui pemeriksaan EKG serta melepaskan jam tangan logam, ikat pinggang, koin, dan telepon genggam agar bebas artefak arus bolak-balik."
    },
    {
      id: "instruksi_posisi_supine",
      label: "Instruksikan Pasien Berbaring Telentang Datar Rileks Tanpa Menyentuh Besi Ranjang",
      shortLabel: "Posisi Telentang Datar",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang datar (supine) dengan kedua lengan rileks di samping tubuh dan tungkai lurus tidak bersilangan."
    },
    {
      id: "instruksi_posisi_semi_fowler_salah",
      label: "Instruksikan Pasien Setengah Duduk 45 Derajat (Semi-Fowler)",
      shortLabel: "Posisi Semi-Fowler",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "semi_fowler",
      clinicalReadout:
        "Sandaran tempat tidur dinaikkan 45 derajat (posisi semi-Fowler)."
    },
    {
      id: "instruksi_posisi_duduk_salah",
      label: "Instruksikan Pasien Duduk Tegak di Tepi Tempat Tidur",
      shortLabel: "Posisi Duduk Tegak",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "duduk_pemeriksaan",
      clinicalReadout:
        "Pasien duduk tegak di tepi tempat tidur."
    },
    {
      id: "izin_buka_pakaian",
      label: "Minta Izin Pasien Membuka Pakaian Dada serta Memaparkan Pergelangan Tangan & Kaki",
      shortLabel: "Izin Buka Pakaian Dada",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      setsExposure: true,
      clinicalReadout:
        "Kemeja pasien dibuka sehingga dinding dada prekordial serta bagian datar kedua pergelangan tangan dan pergelangan kaki terpapar."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah Sesuai Panduan WHO",
      shortLabel: "Cuci Tangan WHO",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan 6 langkah WHO dengan cairan antiseptik selesai dilakukan."
    },
    {
      id: "asepsis_alkohol_kulit",
      label: "Bersihkan Bagian Datar Kedua Pergelangan Tangan, Kaki & Dada Prekordial dengan Kapas Alkohol",
      shortLabel: "Swab Alkohol Kulit",
      category: "alat",
      sceneTarget: "chest_v1_v6",
      toolUsed: "alcohol_swab",
      clinicalReadout:
        "Kulit bagian datar (kurang berambut) pada kedua pergelangan tangan, pergelangan kaki medial, serta dinding dada V1-V6 dibersihkan dengan kapas alkohol 70%."
    },
    {
      id: "oles_gel_elektrolit",
      label: "Bubuhkan Gel Elektrolit pada 4 Elektroda Lempeng & 6 Elektroda Isap Prekordial",
      shortLabel: "Bubuhkan Gel Elektrolit",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "lubricant_gel",
      clinicalReadout:
        "Gel elektrolit dibubuhkan tipis merata pada 4 lempeng ekstremitas dan 6 titik prekordial tanpa saling menyambung antarsadapan."
    },
    {
      id: "pasang_ekstremitas_4lead",
      label: "Pasang 4 Sadapan Ekstremitas: Merah (RA), Kuning (LA), Hijau (LL), Hitam (RL/Grounding)",
      shortLabel: "Pasang 4 Sadapan Ekstremitas",
      category: "pemeriksaan",
      sceneTarget: "limbs_ecg",
      toolUsed: "ecg_leads",
      addsVisualFlag: "ecg_limbs_attached",
      clinicalReadout:
        "Keempat elektroda lempeng dan kabel ekstremitas terpasang tepat: Merah di lengan kanan (RA), Kuning di lengan kiri (LA), Hijau di tungkai kiri (LL), dan Hitam di tungkai kanan (RL)."
    },
    {
      id: "pasang_ekstremitas_terbalik_trap",
      label: "Pasang Sadapan Ekstremitas Merah di Lengan Kiri & Kuning di Lengan Kanan (Tertukar)",
      shortLabel: "Pasang Ekstremitas Tertukar",
      category: "pemeriksaan",
      sceneTarget: "limbs_ecg",
      toolUsed: "ecg_leads",
      isTrapAction: true,
      trapWarningNote:
        "Kabel ekstremitas tertukar (Merah di LA, Kuning di RA) menyebabkan inversi kompleks P-QRS-T pada sadapan I dan gelombang positif palsu di aVR menyerupai dekstrokardia teknis.",
      clinicalReadout:
        "Keempat elektroda lempeng terpasang pada kedua pergelangan tangan dan pergelangan kaki."
    },
    {
      id: "pasang_v1_v2_sternal",
      label: "Pasang Sadapan V1 (ICS IV Garis Sternal Kanan) & V2 (ICS IV Garis Sternal Kiri)",
      shortLabel: "Pasang Sadapan V1 & V2",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      clinicalReadout:
        "Sela iga dihitung dari angulus sterni Ludovici (ICS II): elektroda V1 terpasang di ICS IV garis sternal kanan dan V2 di ICS IV garis sternal kiri."
    },
    {
      id: "pasang_v3_v4_midklavikula",
      label: "Pasang Sadapan V4 (ICS V Midklavikula Kiri) Lalu V3 (Pertengahan Antara V2 dan V4)",
      shortLabel: "Pasang Sadapan V3 & V4",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      clinicalReadout:
        "Elektroda V4 terpasang di ICS V garis midklavikula kiri, kemudian V3 dipasang tepat pada pertengahan garis lurus penghubung V2 dan V4."
    },
    {
      id: "pasang_v5_v6_aksila",
      label: "Pasang Sadapan V5 (Aksila Anterior Setinggi V4) & V6 (Aksila Media Setinggi V4) + Kabel Prekordial",
      shortLabel: "Pasang Sadapan V5 & V6",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      addsVisualFlag: "ecg_attached",
      clinicalReadout:
        "Elektroda V5 terpasang di perpotongan garis horizontal V4 dengan linea aksilaris anterior kiri, V6 di linea aksilaris media kiri setinggi V4, dan seluruh 6 kabel prekordial terhubung sesuai label."
    },
    {
      id: "pasang_prekordial_ics2_trap",
      label: "Pasang V1 & V2 Langsung di Bawah Klavikula (Sela Iga II) Tanpa Menghitung Angulus Sterni",
      shortLabel: "Pasang V1-V2 di ICS II",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      isTrapAction: true,
      trapWarningNote:
        "Pemasangan V1-V2 terlalu tinggi di sela iga II menghasilkan artefak gelombang P negatif di V1-V2 dan gambaran rSr' mirip pola Brugada atau infark septal palsu.",
      clinicalReadout:
        "Elektroda isap V1 dan V2 ditempelkan pada dinding dada bagian atas."
    },
    {
      id: "kalibrasi_rekam_25mms",
      label: "Setel Kalibrasi Standar (25 mm/detik, 10 mm/mV), Minta Pasien Tenang & Cetak 12 Sadapan",
      shortLabel: "Kalibrasi 25 mm/s & Rekam",
      category: "pemeriksaan",
      sceneTarget: "ecg_monitor",
      toolUsed: "none",
      addsVisualFlag: "ecg_recorded",
      clinicalReadout:
        "Kalibrasi standar 25 mm/detik dan 10 mm/mV terkonfirmasi, garis isoelektrik bebas tremor otot, dan 12 sadapan rutin beserta strip irama sadapan II tercetak tajam."
    },
    {
      id: "kalibrasi_50mms_trap",
      label: "Langsung Cetak Rekaman pada Kecepatan 50 mm/detik Tanpa Mengecek Kalibrasi",
      shortLabel: "Rekam Tanpa Cek Kalibrasi (50 mm/s)",
      category: "pemeriksaan",
      sceneTarget: "ecg_monitor",
      toolUsed: "none",
      isTrapAction: true,
      trapWarningNote:
        "Perekaman pada kecepatan 50 mm/detik tanpa verifikasi kalibrasi membuat laju jantung tampak separuh aslinya (pseudobradikardia) dan kompleks QRS tampak melebar dua kali lipat.",
      clinicalReadout:
        "Kertas termal EKG keluar mencetak gelombang dengan kecepatan kertas tinggi."
    },
    {
      id: "bersihkan_gel_dada",
      label: "Lepas Seluruh Elektroda & Bersihkan Sisa Gel pada Dada serta Pergelangan Tangan/Kaki",
      shortLabel: "Lepas Sadapan & Bersihkan Gel",
      category: "penutup",
      sceneTarget: "chest_v1_v6",
      toolUsed: "none",
      clinicalReadout:
        "Seluruh elektroda isap dan lempeng dilepas perlahan; sisa gel elektrolit pada dada, pergelangan tangan, dan kaki pasien dibersihkan hingga rapi dan kering."
    },
    {
      id: "edukasi_penutup",
      label: "Minta Pasien Berpakaian Kembali, Labeli Kertas EKG (Nama, Usia, Jam) & Sampaikan Penutup",
      shortLabel: "Labeli EKG & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      setsExposure: false,
      clinicalReadout:
        "Pasien mengenakan kemejanya kembali; identitas pasien serta jam perekaman dicatat pada lembar EKG dan disampaikan kepada pasien/penguji."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Cuci Tangan 6 Langkah WHO Sesudah Tindakan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan 6 langkah WHO penutup selesai dilakukan."
    }
  ],
  cases: [
    {
      id: "ekg-01",
      stationId: "ekg",
      title: "Perekaman EKG 12 Sadapan Rutin Dewasa Normal (Irama Sinus)",
      blindTitle: "Kasus #01: Pemeriksaan EKG Pra-Tindakan Elektif Dewasa Muda",
      patientName: "Tn. Dimas Prakoso",
      age: 26,
      sex: "Laki-laki",
      dob: "10-06-1999",
      mrn: "RM-2025-31004",
      chiefComplaint:
        "Pemeriksaan rekam jantung rutin untuk persiapan operasi hernia inguinalis elektif besok pagi; tidak ada nyeri dada maupun berdebar.",
      vitals: {
        bp: "120/78 mmHg",
        hr: "72 x/menit",
        rr: "16 x/menit",
        temp: "36,6 C",
        spo2: "99% udara ruang"
      },
      historyBrief:
        "Tidak memiliki riwayat penyakit jantung, sinkop, maupun penggunaan obat rutin. Pasien mengenakan jam tangan logam di pergelangan kiri.",
      doorInstruction:
        "Siapkan pasien dan lakukan pemasangan serta perekaman 12 sadapan EKG rutin secara benar sesuai daftar tilik FKUI hingga tahap pembersihan dada dan penutup!",
      findingsByAction: {
        kalibrasi_rekam_25mms:
          "Kalibrasi 25 mm/detik, 10 mm/mV: terekam irama sinus reguler 72 x/menit, aksis normoaksis, interval PR 0,16 detik, durasi QRS 0,08 detik, progresi gelombang R di V1-V6 baik tanpa deviasi segmen ST."
      },
      expectedSummary:
        "Pemasangan 4 sadapan ekstremitas (Merah RA, Kuning LA, Hijau LL, Hitam RL) dan 6 sadapan prekordial (V1-V6) sesuai anatomi dengan kalibrasi 25 mm/detik dan 10 mm/mV menghasilkan rekaman 12 sadapan bebas artefak berupa irama sinus normal 72 x/menit; sisa gel telah dibersihkan.",
      vivaQuestion:
        "Sebutkan secara berurutan kode warna kabel sadapan ekstremitas EKG beserta lokasi anatomis pemasangannya sesuai daftar tilik FKUI!",
      vivaAnswerKey:
        "Merah pada pergelangan tangan kanan (RA), Kuning pada pergelangan tangan kiri (LA), Hijau pada pergelangan tungkai kiri (LL), dan Hitam pada pergelangan tungkai kanan (RL sebagai grounding); dipasang pada permukaan kulit datar yang telah dibersihkan alkohol dan diberi gel."
    },
    {
      id: "ekg-02",
      stationId: "ekg",
      title: "Nyeri Dada Tipikal Akut - Elevasi Segmen ST Prekordial Anterior (STEMI Anterior V1-V4)",
      blindTitle: "Kasus #02: Perekaman EKG Segera pada Pasien Nyeri Dada Kiri Menjalar",
      patientName: "Tn. Agus Salim",
      age: 55,
      sex: "Laki-laki",
      dob: "15-02-1970",
      mrn: "RM-2025-31049",
      chiefComplaint:
        "Nyeri dada tengah seperti tertindih beban berat menjalar ke lengan kiri dan rahang bawah disertai keringat dingin sejak 2 jam lalu.",
      vitals: {
        bp: "142/90 mmHg",
        hr: "94 x/menit",
        rr: "22 x/menit",
        temp: "36,7 C",
        spo2: "95% udara ruang"
      },
      historyBrief:
        "Perokok aktif 1 bungkus/hari selama 25 tahun dengan riwayat hipertensi tidak terkontrol. Nyeri tidak membaik dengan istirahat.",
      doorInstruction:
        "Lakukan pemasangan dan perekaman EKG 12 sadapan secara cepat, tepat, dan sistematis pada pasien nyeri dada akut ini sesuai daftar tilik FKUI!",
      findingsByAction: {
        kalibrasi_rekam_25mms:
          "Kalibrasi 25 mm/detik, 10 mm/mV: irama sinus 94 x/menit, tampak elevasi segmen ST konveks > 3 mm pada sadapan V1, V2, V3, dan V4 (tombstoning) disertai depresi ST resiprokal di sadapan II, III, dan aVF sesuai STEMI Anterior Akut."
      },
      expectedSummary:
        "Pemasangan 12 sadapan EKG dengan ketepatan letak sela iga V1-V6 dan kalibrasi 25 mm/detik 10 mm/mV menunjukkan irama sinus 94 x/menit disertai elevasi segmen ST signifikan pada sadapan V1-V4 sesuai Infark Miokard Akut Elevasi Segmen ST (STEMI) Anterior yang memerlukan aktivasi tata laksana reperfusi segera.",
      vivaQuestion:
        "Bagaimana cara anatomis yang paling akurat untuk menemukan sela iga ke-4 saat hendak memasang elektroda V1 dan V2, serta mengapa V5 dan V6 tidak mengikuti lekukan sela iga ke atas?",
      vivaAnswerKey:
        "Raba takik suprasternal lalu turun ke tonjolan tulang melintang Angulus Sterni (sudut Ludovici) yang sejajar tulang iga ke-2; tepat di bawahnya adalah sela iga ke-2, lalu telusuri turun ke sela iga ke-3 dan ke-4 untuk V1 (kanan sternum) dan V2 (kiri sternum). V5 dan V6 dipasang mengikuti garis horizontal sejajar V4 (bukan mengikuti lengkung sela iga ke kranial) di linea aksilaris anterior dan aksilaris media agar bidang sadapan horizontal ventrikel kiri tetap presisi."
    },
    {
      id: "ekg-03",
      stationId: "ekg",
      title: "Palpitasi Ireguler - Fibrilasi Atrium Respon Ventrikel Cepat (AF RVR)",
      blindTitle: "Kasus #03: Perekaman EKG pada Pasien Berdebar Tidak Teratur",
      patientName: "Ny. Ratna Kusuma",
      age: 64,
      sex: "Perempuan",
      dob: "29-08-1961",
      mrn: "RM-2025-31087",
      chiefComplaint:
        "Dada terasa berdebar cepat dan tidak beraturan sejak pagi hari disertai rasa lemas ringan tanpa pingsan.",
      vitals: {
        bp: "128/82 mmHg",
        hr: "126 x/menit ireguler",
        rr: "20 x/menit",
        temp: "36,6 C",
        spo2: "97% udara ruang"
      },
      historyBrief:
        "Riwayat hipertensi 10 tahun dan pembesaran atrium kiri pada ekokardiografi tahun lalu; pemeriksaan fisik tetap memperhatikan privasi pasien perempuan saat pemasangan V3-V6 di bawah lipatan payudara kiri.",
      doorInstruction:
        "Lakukan persiapan pasien dengan menjaga privasi, pasang 12 sadapan EKG secara presisi, rekam dengan kalibrasi standar, dan selesaikan prosedur sesuai daftar tilik FKUI!",
      findingsByAction: {
        kalibrasi_rekam_25mms:
          "Kalibrasi 25 mm/detik, 10 mm/mV: irama ireguler absolut (interval R-R tidak teratur, rata-rata 126 x/menit), gelombang P sinus tidak tampak digantikan getaran fibrilasi halus pada garis dasar, kompleks QRS sempit; sesuai Fibrilasi Atrium respon ventrikel cepat (AF RVR)."
      },
      expectedSummary:
        "Prosedur pemasangan EKG 12 sadapan dilakukan dengan menjaga privasi pasien (elektroda V4-V5 diletakkan di bawah lipatan payudara pada ICS V, bukan di atas jaringan payudara) dan kalibrasi 25 mm/detik 10 mm/mV, memperlihatkan Fibrilasi Atrium dengan respon ventrikel cepat; dada pasien telah dibersihkan kembali.",
      vivaQuestion:
        "Pada pasien perempuan dengan jaringan payudara yang menutupi sela iga ke-5, di mana elektroda V4 dan V5 harus ditempatkan dan langkah penutup apa pada daftar tilik EKG FKUI yang sering terlupa mahasiswa?",
      vivaAnswerKey:
        "Jaringan payudara kiri diangkat perlahan dengan punggung tangan setelah meminta izin sehingga elektroda V4 dan V5 terpasang langsung di dinding dada tepat pada sela iga ke-5 di bawah lipatan inframamaria (bukan di atas jaringan payudara yang meredam voltase). Langkah penutup wajib di daftar tilik FKUI yang sering terlupa adalah membersihkan kembali sisa gel elektrolit dari dada serta pergelangan tangan/kaki pasien sebelum pasien berpakaian."
    }
  ]
};

export const RESEP_STATION: StationDefinition = {
  id: "resep",
  number: 12,
  title: "Penulisan Resep Rasional & Edukasi Terapi Farmakologis",
  shortTitle: "Penulisan Resep",
  track: "Interpretasi & Tertulis",
  category: "Interpretasi & Resep",
  durationSec: 420,
  summary:
    "Skrining alergi obat, berat badan, dan komorbiditas pasien, penyusunan resep dokter lengkap dan terbaca sesuai kaidah Farmasi Kedokteran FKUI Kurikulum 2024 (Inscriptio, Invocatio, Praescriptio, Signatura, Subscriptio, Pro), serta komunikasi edukasi obat.",
  anatomyRigKind: "prescription_desk",
  requiresEssayReport: true,
  essayPromptLabel: "Blanko Penulisan Resep Dokter Lengkap (Kurikulum FKUI)",
  essayPlaceholder:
    "Tuliskan resep lengkap mencakup:\n1. Inscriptio (Nama Dokter, SIP, Alamat Praktik, Kota & Tanggal)\n2. Invocatio (R/), Praescriptio (Nama generik obat, bentuk sediaan, kekuatan, jumlah Numero Romawi)\n3. Signatura (S ... aturan pakai, rute, waktu pemberian) & Paraf\n4. Pro (Nama Pasien, Usia, Berat Badan, Alamat)",
  tilikItems: [
    {
      id: "rx_01_salam_skrining",
      stepNumber: 1,
      label: "Salam, identifikasi pasien & skrining alergi / berat badan / komorbid",
      criteria:
        "Menyapa pasien, memverifikasi nama dan usia, serta menanyakan berat badan aktual (wajib pada anak), riwayat alergi obat, kehamilan, dan komorbiditas.",
      satisfiedByActions: ["salam_identitas", "skrining_alergi_bb"]
    },
    {
      id: "rx_02_inscriptio_pro",
      stepNumber: 2,
      label: "Kelengkapan Inscriptio dokter & identitas Pro pasien [Resep]",
      criteria:
        "Menuliskan nama dokter, nomor SIP, nama/alamat tempat praktik, tanggal resep, serta Pro lengkap (nama pasien, umur, berat badan/keterangan khusus, alamat).",
      evaluatedFromEssay: true,
      essayKeywords: ["dr.", "sip", "praktik", "klinik", "jakarta", "pro", "tahun", "kg"]
    },
    {
      id: "rx_03_pemilihan_obat",
      stepNumber: 3,
      label: "Pemilihan obat tepat sesuai indikasi & bebas kontraindikasi [Resep]",
      criteria:
        "Memilih obat lini pertama yang rasional sesuai indikasi kasus serta menghindari obat yang memicu alergi atau memperberat komorbiditas pasien.",
      evaluatedFromEssay: true,
      essayKeywords: [
        "r/",
        "ofloxacin",
        "ofloksasin",
        "chloramphenicol",
        "kloramfenikol",
        "polymyxin",
        "paracetamol",
        "parasetamol",
        "amlodipine",
        "amlodipin",
        "ambroxol",
        "acetylcysteine",
        "asetilsistein",
        "amoxicillin",
        "amoksisilin"
      ]
    },
    {
      id: "rx_04_bentuk_sediaan",
      stepNumber: 4,
      label: "Pemilihan bentuk sediaan obat (BSO) & kekuatan sediaan tepat [Resep]",
      criteria:
        "Menentukan bentuk sediaan obat yang sesuai kondisi usia/organ target (guttae auriculares, tablet, sirup kering) beserta konsentrasi atau kekuatan dosis.",
      evaluatedFromEssay: true,
      essayKeywords: [
        "gtt",
        "guttae",
        "auric",
        "tetes",
        "tab",
        "caps",
        "syr",
        "sirup",
        "fls",
        "fl",
        "mg",
        "ml",
        "%"
      ]
    },
    {
      id: "rx_05_dosis_jumlah",
      stepNumber: 5,
      label: "Perhitungan dosis obat & jumlah total sesuai lama terapi (Numero Romawi) [Resep]",
      criteria:
        "Menghitung dosis per kali/hari dengan benar (termasuk mg/kgBB pada pediatrik) dan menentukan jumlah kemasan/tablet dalam angka Romawi sesuai durasi terapi.",
      evaluatedFromEssay: true,
      essayKeywords: ["no.", "no ", "i", "ii", "iii", "x", "xv", "xx", "xxx", "250", "500", "5 mg", "30 mg", "0,3%", "0.3%"]
    },
    {
      id: "rx_06_signatura_waktu",
      stepNumber: 6,
      label: "Penulisan Signatura: cara pemberian, frekuensi & waktu pakai [Resep]",
      criteria:
        "Menuliskan Signatura baku (S ... dd ...), cara/lokasi pemberian spesifik (auric. sin. / p.o. / cth), waktu pemberian (p.c. / a.c. / mane / p.r.n.), garis penutup, dan paraf.",
      evaluatedFromEssay: true,
      essayKeywords: ["s ", "s.", "dd", "auric", "sin", "pc", "p.c", "ac", "a.c", "prn", "p.r.n", "mane", "cth", "ml", "paraf"]
    },
    {
      id: "rx_07_edukasi_cara_durasi",
      stepNumber: 7,
      label: "Edukasi obat: nama, dosis, cara penggunaan & durasi terapi",
      criteria:
        "Menjelaskan kepada pasien/orang tua mengenai nama obat, dosis, cara pemakaian spesifik (cara tetes telinga atau kocok sirup kering), waktu minum, dan kewajiban menuntaskan durasi terapi.",
      satisfiedByActions: ["edukasi_cara_pakai_durasi"],
      mustComeAfterTilikIds: ["rx_01_salam_skrining"]
    },
    {
      id: "rx_08_edukasi_efek_samping",
      stepNumber: 8,
      label: "Edukasi efek samping umum & antisipasi bila dosis terlewat",
      criteria:
        "Menjelaskan efek samping umum yang mungkin timbul, tanda bahaya untuk kontrol ulang, serta langkah antisipasi bila jadwal pemberian obat terlewat.",
      satisfiedByActions: ["edukasi_efek_samping_penutup"],
      mustComeAfterTilikIds: ["rx_07_edukasi_cara_durasi"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Salam, Perkenalan Diri & Konfirmasi Identitas Nama + Usia Pasien",
      shortLabel: "Salam & Identifikasi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien/keluarga menyapa balik serta mengonfirmasi nama lengkap, usia, dan alamat tempat tinggal untuk kelengkapan administrasi resep."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Diagnosis Kerja & Rencana Pemberian Terapi Farmakologis",
      shortLabel: "Jelaskan Rencana Terapi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami diagnosis kerja serta tujuan pemberian resep obat kausal maupun simtomatik."
    },
    {
      id: "skrining_alergi_bb",
      label: "Skrining Riwayat Alergi Obat, Berat Badan Aktual & Obat Rutin/Komorbiditas",
      shortLabel: "Cek Alergi & Berat Badan",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Data keselamatan peresepan (berat badan aktual, riwayat alergi obat, status kehamilan/menyusui, serta komorbiditas) berhasil dikonfirmasi."
    },
    {
      id: "ambil_blanko_resep",
      label: "Siapkan Blanko Resep Resmi & Pena di Meja Konsultasi",
      shortLabel: "Siapkan Blanko Resep",
      category: "alat",
      sceneTarget: "rx_desk",
      toolUsed: "rx_pen",
      addsVisualFlag: "rx_writing",
      clinicalReadout:
        "Blanko resep dokter siap diisi lengkap mencakup Inscriptio, Invocatio (R/), Praescriptio, Signatura, Paraf, dan Pro pasien."
    },
    {
      id: "resep_tanpa_skrining_alergi_trap",
      label: "Langsung Menyerahkan Resep Antibiotik/NSAID Tanpa Menanyakan Riwayat Alergi & Berat Badan",
      shortLabel: "Abaikan Skrining Alergi/BB",
      category: "alat",
      sceneTarget: "rx_desk",
      toolUsed: "rx_pen",
      isTrapAction: true,
      trapWarningNote:
        "Pelanggaran keselamatan pasien (patient safety): meresepkan obat sistemik tanpa skrining riwayat alergi obat, kontraindikasi, dan berat badan aktual berisiko memicu reaksi hipersensitivitas atau salah dosis.",
      clinicalReadout:
        "Blanko resep langsung ditulis tanpa konfirmasi riwayat alergi maupun berat badan pasien."
    },
    {
      id: "edukasi_cara_pakai_durasi",
      label: "Edukasi Pasien: Nama Obat, Dosis, Teknik Penggunaan Spesifik, Waktu & Durasi Terapi",
      shortLabel: "Edukasi Cara Pakai & Durasi",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami nama setiap obat, takaran dosis, cara penggunaan yang benar, waktu pemberian terhadap makan, serta durasi terapi yang harus dijalani."
    },
    {
      id: "edukasi_efek_samping_penutup",
      label: "Edukasi Efek Samping Umum, Langkah Bila Obat Terlewat & Konfirmasi Pemahaman",
      shortLabel: "Edukasi Efek Samping & Terlewat",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami efek samping ringan yang mungkin muncul, cara mengantisipasi dosis yang terlewat tanpa menggandakan takaran, dan mengulang kembali aturan pakai dengan benar."
    }
  ],
  cases: [
    {
      id: "rx-01",
      stationId: "resep",
      title: "Otitis Eksterna Akut Aurikula Sinistra (Tetes Telinga Antibiotik Topikal & Analgesik)",
      blindTitle: "Kasus #01: Nyeri Liang Telinga Kiri Pasca Berenang (Dewasa)",
      patientName: "Ny. Geely Maharani",
      age: 30,
      sex: "Perempuan",
      dob: "12-04-1996",
      mrn: "RM-2026-41001",
      chiefComplaint:
        "Nyeri pada telinga kiri terutama bila daun telinga disentuh atau saat mengunyah sejak 3 hari setelah berenang.",
      vitals: {
        bp: "116/74 mmHg",
        hr: "78 x/menit",
        rr: "16 x/menit",
        temp: "36,9 C"
      },
      historyBrief:
        "Otoskopi aurikula sinistra: nyeri tarik tragus (+), nyeri tekan tragus (+), kanalis akustikus eksternus sinistra hiperemis dan edematosa difus dengan sedikit sekret seromukopurulen, membran timpani masih tampak intak. Aurikula dekstra normal. Alamat: Jl. Kimia No. 14, Jakarta Pusat.",
      doorInstruction:
        "Lakukan skrining keselamatan peresepan, tuliskan resep lengkap dan rasional untuk Ny. Geely (30 tahun) dengan Otitis Eksterna telinga kiri sesuai kaidah FKUI, lalu berikan edukasi penggunaan obat!",
      findingsByAction: {
        skrining_alergi_bb:
          "Berat badan 56 kg, tidak sedang hamil atau menyusui, tidak ada riwayat alergi obat antibiotik maupun analgesik, fungsi ginjal dan hati baik.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan cara pakai tetes telinga Ofloxacin 0,3%: cuci tangan, hangatkan botol di genggaman, miringkan kepala ke kanan (telinga kiri menghadap atas), tarik daun telinga ke posterosuperior, teteskan sesuai dosis tanpa ujung penetes menyentuh kulit liang telinga, pertahankan posisi miring 3-5 menit, gunakan teratur 7 hari; jaga telinga tetap kering (jangan dikorek cotton bud/kemasukan air). Paracetamol diminum bila nyeri.",
        edukasi_efek_samping_penutup:
          "Dijelaskan kemungkinan rasa gatal ringan/sensasi penuh sesaat setelah diteteskan, segera kontrol bila bengkak meluas ke belakang telinga atau demam tinggi; bila jadwal tetes terlewat segera teteskan begitu ingat kecuali sudah dekat jadwal berikutnya."
      },
      prescription: {
        weightKg: "56 kg",
        allergyHistory: "Tidak ada riwayat alergi obat; tidak sedang hamil.",
        diagnosis: "Otitis Eksterna Difusa Akut Aurikula Sinistra",
        expectedDrugsSummary:
          "1. Antibiotik topikal tetes telinga (Ofloxacin 0,3% guttae auriculares fl. No. I -> S 2 dd gtt V auric. sin. selama 7 hari; alternatif Polimiksin B/Neomisin/Fludrokortison tetes telinga karena MT intak).\n2. Analgesik oral simtomatik (Paracetamol tab 500 mg No. X -> S 3 dd tab I p.c. p.r.n. bila nyeri).",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat (Telp. 021-3190012)",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Ofloxacin 0,3% guttae auriculares fl. No. I",
          "   S 2 dd gtt V auric. sin.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Paracetamol tab 500 mg No. X",
          "   S 3 dd tab I p.c. p.r.n. (bila nyeri)",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : Ny. Geely Maharani",
          "Umur  : 30 tahun (BB: 56 kg)",
          "Alamat: Jl. Kimia No. 14, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional Otitis Eksterna Sinistra mencakup tetes telinga antibiotik lokal Ofloxacin 0,3% guttae auriculares fl. No. I (S 2 dd gtt V auric. sin.) dan analgesik Paracetamol tab 500 mg No. X (S 3 dd tab I p.c. p.r.n.), disertai edukasi teknik penetesan telinga kiri dan larangan mengorek/membasahi liang telinga.",
      vivaQuestion:
        "Mengapa pada penulisan Signatura obat tetes telinga atau tetes mata Anda wajib menuliskan sisi anatomis secara spesifik (auric. sin. / auric. dext. / auric. utraque) dan tidak sekadar menulis 'S 2 dd gtt V u.e.'?",
      vivaAnswerKey:
        "Singkatan u.e. (usus externus / pemakaian luar) saja tidak menjelaskan organ maupun sisi telinga mana yang sakit, sehingga berisiko salah rute (misalnya diteteskan ke mata atau ke telinga yang sehat). Menuliskan 'auric. sin.' (auricula sinistra / telinga kiri) secara spesifik menjamin ketepatan cara dan lokasi pemberian obat pada etiket apotek."
    },
    {
      id: "rx-02",
      stationId: "resep",
      title: "Hipertensi Esensial Derajat I disertai ISPA Akut pada Lansia (Alergi NSAID)",
      blindTitle: "Kasus #02: Batuk Berdahak, Pilek Ringan & Tekanan Darah Tinggi pada Pasien Lansia",
      patientName: "Tn. Hendra Wijaya",
      age: 67,
      sex: "Laki-laki",
      dob: "03-05-1959",
      mrn: "RM-2026-41019",
      chiefComplaint:
        "Batuk berdahak putih kental disertai hidung tersumbat ringan dan rasa pegal tengkuk sejak 3 hari lalu.",
      vitals: {
        bp: "154/92 mmHg",
        hr: "78 x/menit",
        rr: "18 x/menit",
        temp: "37,2 C",
        spo2: "98% udara ruang"
      },
      historyBrief:
        "Tekanan darah pada 2 kunjungan klinik sebelumnya juga 150/90 mmHg namun pasien belum minum obat rutin. Pemeriksaan faring hiperemis ringan tanpa eksudat tonsil, paru vesikuler bersih tanpa ronki maupun mengi (ISPA viral akut tanpa pneumonia). Alamat: Jl. Cikini IV No. 9, Jakarta Pusat.",
      doorInstruction:
        "Lakukan skrining alergi dan komorbiditas secara cermat, lalu susun resep lengkap yang aman dan rasional untuk pasien lansia dengan Hipertensi Derajat I dan ISPA akut ini beserta edukasinya!",
      findingsByAction: {
        skrining_alergi_bb:
          "Berat badan 68 kg. PENTING: Pasien memiliki riwayat alergi obat golongan NSAID (kelopak mata bengkak pasca minum Ibuprofen/Natrium Diklofenak)! Fungsi ginjal baik, tidak ada asma.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan Amlodipine 5 mg diminum rutin 1 kali sehari setiap pagi sesudah makan selama 30 hari tanpa putus walau tengkuk sudah tidak pegal; Ambroxol 30 mg diminum 3 kali sehari sesudah makan disertai banyak minum air hangat untuk mengencerkan dahak; Paracetamol 500 mg diminum bila demam/pegal. Dijelaskan tidak perlu antibiotik karena ISPA virus dan dihindari obat flu dekongestan bebas karena dapat melonjakkan tekanan darah.",
        edukasi_efek_samping_penutup:
          "Dijelaskan kemungkinan efek samping Amlodipine berupa pusing ringan awal atau bengkak pergelangan kaki, serta Ambroxol berupa mual ringan. Bila lupa minum obat hipertensi pada hari yang sama segera minum saat ingat, namun bila baru ingat keesokan harinya lewati dosis yang terlupa dan JANGAN menggandakan dosis menjadi 2 tablet."
      },
      prescription: {
        weightKg: "68 kg",
        allergyHistory: "Alergi golongan NSAID (angioedema palpebra terhadap Ibuprofen). Hindari juga dekongestan simpatomimetik oral (pseudoefedrin/fenilpropanolamin) karena menaikkan tekanan darah!",
        diagnosis: "Hipertensi Esensial Derajat I + Rinofaringitis / ISPA Viral Akut pada Lansia",
        expectedDrugsSummary:
          "1. Antihipertensi lini pertama lansia CCB dihidropiridin (Amlodipine tab 5 mg No. XXX -> S 1 dd tab I mane p.c.; tidak memicu batuk kering seperti ACEi saat pasien sedang evaluasi batuk).\n2. Mukolitik (Ambroxol tab 30 mg No. XV atau N-Acetylcysteine caps 200 mg No. XV -> S 3 dd tab I p.c. selama 5 hari).\n3. Analgesik/antipiretik aman non-NSAID (Paracetamol tab 500 mg No. X -> S 3 dd tab I p.c. p.r.n.). TANPA antibiotik, TANPA NSAID, dan TANPA dekongestan simpatomimetik oral.",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat (Telp. 021-3190012)",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Amlodipine tab 5 mg No. XXX",
          "   S 1 dd tab I mane p.c.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Ambroxol tab 30 mg No. XV",
          "   S 3 dd tab I p.c.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Paracetamol tab 500 mg No. X",
          "   S 3 dd tab I p.c. p.r.n. (bila demam / nyeri kepala)",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : Tn. Hendra Wijaya",
          "Umur  : 67 tahun (BB: 68 kg | Alergi: Ibuprofen/NSAID)",
          "Alamat: Jl. Cikini IV No. 9, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional lansia dengan Hipertensi Derajat I, ISPA viral akut, dan alergi NSAID: Amlodipine tab 5 mg No. XXX (S 1 dd tab I mane p.c.), Ambroxol tab 30 mg No. XV (S 3 dd tab I p.c.), dan Paracetamol tab 500 mg No. X (S 3 dd tab I p.c. p.r.n.), sambil menghindari NSAID, dekongestan simpatomimetik oral, dan antibiotik yang tidak terindikasi.",
      vivaQuestion:
        "Mengapa pada pasien lansia hipertensi yang datang dengan ISPA ini Anda menghindari pemberian kombinasi obat flu bebas yang mengandung Pseudoefedrin/Fenilpropanolamin serta memilih CCB (Amlodipine) dibandingkan memulai ACE-inhibitor (Captopril)?",
      vivaAnswerKey:
        "Dekongestan simpatomimetik oral (pseudoefedrin/fenilpropanolamin) bekerja sebagai agonis alfa-adrenergik vasokonstriktor sistemik yang dapat meningkatkan tekanan darah secara berbahaya pada lansia hipertensi. CCB dihidropiridin (Amlodipine 5 mg 1x/hari) dipilih karena merupakan lini pertama efektif pada lansia, meningkatkan kepatuhan dosis tunggal harian, dan tidak menimbulkan efek samping batuk kering kinin yang dapat mengacaukan pemantauan batuk ISPA pasien."
    },
    {
      id: "rx-03",
      stationId: "resep",
      title: "Faringotonsilitis Bakterial Akut Pediatrik (Perhitungan Dosis mg/kgBB Sirup Kering)",
      blindTitle: "Kasus #03: Demam Tinggi & Nyeri Menelan 4 Hari pada Anak Usia 5 Tahun",
      patientName: "An. Bima Pratama",
      age: 5,
      sex: "Laki-laki",
      dob: "19-08-2021",
      mrn: "RM-2026-41033",
      chiefComplaint:
        "Diantar ibunya karena demam tinggi dan nyeri menelan hingga sulit makan sejak 4 hari lalu, tanpa disertai batuk maupun suara serak.",
      vitals: {
        bp: "96/60 mmHg",
        hr: "110 x/menit",
        rr: "22 x/menit",
        temp: "38,8 C"
      },
      historyBrief:
        "Pemeriksaan orofaring: tonsil T2-T2 hiperemis terang disertai eksudat detritus putih kekuningan di kripta tonsil, petekie palatum (+), limfadenopati servikal anterior bilateral nyeri tekan (+), batuk (-), paru vesikuler bersih (Skor Centor/McIsaac = 4, mengarah kuat Faringotonsilitis Bakterial Grup A Streptococcus). Anak belum bisa menelan tablet. Alamat: Jl. Kramat Sentiong No. 22, Jakarta Pusat.",
      doorInstruction:
        "Tanyakan berat badan aktual dan riwayat alergi anak kepada ibunya, hitung dosis obat berbasis berat badan (mg/kgBB) beserta jumlah botol yang tepat, tuliskan resep lengkap, dan edukasi ibu pasien!",
      findingsByAction: {
        skrining_alergi_bb:
          "Berat badan aktual An. Bima ditimbang hari ini = 20 kg! Tidak ada riwayat alergi antibiotik golongan Penisilin maupun Paracetamol; anak belum dapat menelan sediaan padat (butuh sediaan cair/sirup).",
        edukasi_cara_pakai_durasi:
          "Dijelaskan kepada Ibu pasien bahwa sirup kering Amoxicillin 250 mg/5 mL yang sudah direkonstitusi apotek wajib DIKOCOK DAHULU setiap sebelum diminum, diberikan 1 sendok takar obat (5 mL) tiap 8 jam (3 kali sehari) sesudah makan dan WAJIB DIHABISKAN selama 10 hari penuh (3 botol) meskipun demam sudah turun guna mencegah komplikasi demam reumatik jantung. Sirup Paracetamol 250 mg/5 mL diberikan 1 sendok takar (5 mL) tiap 6-8 jam bila demam >= 38 C atau nyeri menelan.",
        edukasi_efek_samping_penutup:
          "Dijelaskan efek samping ringan Amoxicillin seperti tinja agak lembek/mual ringan, serta tanda bahaya alergi (ruam gatal seluruh tubuh atau bengkak bibir -> hentikan obat dan segera ke IGD); simpan suspensi Amoxicillin rekonstitusi di tempat sejuk/lemari pendingin (bukan freezer, batas simpan suspensi 7-14 hari per botol); bila dosis terlewat segera berikan saat ingat tanpa menggandakan takaran."
      },
      prescription: {
        weightKg: "20 kg",
        allergyHistory: "Tidak ada riwayat alergi obat golongan Penisilin/Beta-laktam maupun Paracetamol.",
        diagnosis: "Faringotonsilitis Bakterial Akut (Suspek Streptococcus beta-hemolyticus Grup A) pada Anak BB 20 kg",
        expectedDrugsSummary:
          "1. Antibiotik kausal lini pertama: Amoxicillin sirup kering 250 mg/5 mL (botol 60 mL). Dosis anak BB 20 kg (rentang 25-50 mg/kgBB/hari): 3 x 250 mg/hari (750 mg/hari = 37,5 mg/kgBB/hari) = 3 x 5 mL (1 cth) per hari. Durasi eradikasi GAS 10 hari = 15 mL/hari x 10 hari = 150 mL -> fls. 60 mL No. III (atau 7-10 hari fls. No. II-III).\n2. Antipiretik/analgesik: Paracetamol sirup 250 mg/5 mL (atau 120 mg/5 mL 2 cth). Dosis 10-15 mg/kgBB/kali -> 250 mg/kali (12,5 mg/kgBB/kali) = 5 mL (1 cth) tiap 8 jam bila demam/nyeri -> fls. 60 mL No. I.",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat (Telp. 021-3190012)",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Amoxicillin dry syr 250 mg/5 mL fls. 60 mL No. III",
          "   S 3 dd cth I (5 mL) p.c. (habiskan 10 hari, kocok dahulu)",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Paracetamol syr 250 mg/5 mL fls. 60 mL No. I",
          "   S 3 dd cth I (5 mL) p.c. p.r.n. (bila demam / nyeri)",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : An. Bima Pratama",
          "Umur  : 5 tahun (BB: 20 kg)",
          "Alamat: Jl. Kramat Sentiong No. 22, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional pediatrik (BB 20 kg): Amoxicillin dry syr 250 mg/5 mL fls. 60 mL No. III dengan S 3 dd cth I (5 mL) p.c. dihabiskan 10 hari (37,5 mg/kgBB/hari; volume total 150 mL -> 3 botol @ 60 mL) serta Paracetamol syr 250 mg/5 mL fls. 60 mL No. I dengan S 3 dd cth I (5 mL) p.c. p.r.n. (12,5 mg/kgBB/kali), dilengkapi pencantuman BB pada Pro serta edukasi kocok dahulu dan kepatuhan 10 hari.",
      vivaQuestion:
        "Tunjukkan perhitungan dosis dan jumlah botol Amoxicillin sirup kering pada pasien anak dengan berat badan 20 kg ini mengapa membutuhkan 3 botol (fls. No. III)!",
      vivaAnswerKey:
        "Dosis Amoxicillin faringitis bakterial anak adalah 25-50 mg/kgBB/hari dibagi 3 dosis; untuk BB 20 kg diberikan 3 x 250 mg = 750 mg/hari (37,5 mg/kgBB/hari). Dengan sediaan sirup kering 250 mg/5 mL, anak minum 3 x 5 mL = 15 mL per hari. Untuk eradikasi Streptococcus Grup A selama 10 hari dibutuhkan total 15 mL x 10 hari = 150 mL suspensi; karena 1 botol berisi 60 mL, maka 150 mL / 60 mL = 2,5 botol, dibulatkan ke atas menjadi 3 botol (fls. No. III)."
    }
  ]
};
