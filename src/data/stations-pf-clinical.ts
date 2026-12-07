import type { StationDefinition } from "@/types/osce";

export const PF_GASTRO_STATION: StationDefinition = {
  id: "pf-gastro",
  number: 4,
  title: "Pemeriksaan Fisik Gastrointestinal (Abdomen)",
  shortTitle: "PF Abdomen / Gastro",
  track: "Track A",
  category: "Pemeriksaan Fisik",
  durationSec: 420,
  summary:
    "Pemeriksaan fisik abdomen lengkap sesuai daftar tilik FKUI dari sisi kanan pasien: buka pakaian sampai bawah dada hingga inguinal, urutan wajib inspeksi -> auskultasi -> perkusi (9 regio & shifting dullness kedua sisi) -> palpasi superfisial dan dalam 9 regio sambil memperhatikan wajah -> palpasi hepar lobus kanan dan kiri -> palpasi limpa garis Schuffner (S1-S8) -> palpasi titik McBurney -> pemeriksaan balotemen ginjal bimanual kanan dan kiri -> laporan & cuci tangan.",
  anatomyRigKind: "abdomen_gastro",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkasan Pemeriksaan Abdomen (Opsional)",
  essayPlaceholder:
    "Tuliskan kesimpulan singkat temuan inspeksi, auskultasi, perkusi 9 regio & shifting dullness, palpasi 9 regio, hepar, limpa, McBurney, dan balotemen ginjal bila diperlukan...",
  tilikItems: [
    {
      id: "gastro_01_salam",
      stepNumber: 1,
      label: "Salam dan identifikasi pasien",
      criteria:
        "Memperkenalkan diri serta melakukan identifikasi pasien dengan menanyakan nama lengkap dan tanggal lahir.",
      satisfiedByActions: ["salam_identitas"]
    },
    {
      id: "gastro_02_consent",
      stepNumber: 2,
      label: "Penjelasan tindakan dan informed consent",
      criteria:
        "Memberi penjelasan kepada pasien mengenai tahapan pemeriksaan fisik abdomen yang akan dilakukan serta meminta informed consent.",
      satisfiedByActions: ["informed_consent"]
    },
    {
      id: "gastro_03_posisi_paparan",
      stepNumber: 3,
      label: "Posisi tidur telentang, berdiri di kanan pasien, dan buka baju sampai bawah dada",
      criteria:
        "Meminta pasien tidur telentang (lutut ditekuk 30-45 derajat saat palpasi dalam/organ agar otot perut rileks), pemeriksa berdiri di sisi kanan pasien, dan meminta izin membuka pakaian sampai bawah dada hingga lipat selangkangan/inguinal.",
      satisfiedByActions: [
        "posisi_telentang_fleksi",
        "posisi_telentang_datar",
        "izin_buka_pakaian"
      ],
      requiresConsentBefore: true
    },
    {
      id: "gastro_04_cuci_hangat",
      stepNumber: 4,
      label: "Mencuci tangan sesuai panduan WHO",
      criteria:
        "Mencuci tangan 6 langkah WHO (serta menghangatkan telapak tangan dan diafragma stetoskop) sebelum memeriksa pasien.",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "gastro_05_inspeksi",
      stepNumber: 5,
      label: "Inspeksi bentuk, dinding perut (kulit, vena, umbilikus, inguinal), dan gerak abdomen",
      criteria:
        "Melihat bentuk abdomen (simetris, datar atau membuncit, penonjolan organomegali/massa), dinding perut (warna kulit/skar, venektasi/caput medusae, umbilikus, lipat selangkangan/inguinal terhadap hernia), serta pergerakan napas, peristaltik, dan denyut pulsasi (aneurisma aorta abdominalis).",
      satisfiedByActions: ["inspeksi_abdomen"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi", "telentang_datar"]
    },
    {
      id: "gastro_06_auskultasi",
      stepNumber: 6,
      label: "Auskultasi bising usus dan bunyi tambahan sebelum perkusi serta palpasi",
      criteria:
        "Dilakukan segera setelah inspeksi agar palpasi/perkusi tidak mengganggu hasil: meletakkan stetoskop pada dinding abdomen (periumbilikal/kolon desendens/semua regio, ~15 detik-1 menit, normal 5-30x/menit) untuk menilai bising usus serta bunyi lain (bruit arterial, venous hump, succussion splash).",
      satisfiedByActions: ["auskultasi_abdomen"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi", "telentang_datar"],
      mustComeAfterTilikIds: ["gastro_05_inspeksi"]
    },
    {
      id: "gastro_07_perkusi",
      stepNumber: 7,
      label: "Perkusi 9 regio abdomen dan pemeriksaan asites (shifting dullness kedua sisi)",
      criteria:
        "Melakukan perkusi 9 regio abdomen (normal timpani), lalu memeriksa cairan bebas (shifting dullness): perkusi dari puncak umbilikus ke lateral mencari batas perubahan timpani ke redup, menahan ujung jari plesimeter tangan kiri tetap di batas tanpa digerakkan, meminta pasien miring kontralateral, menunggu 30-60 detik, memperkusi kembali perubahan redup ke sonor/timpani, dan melakukan pada kedua sisi.",
      satisfiedByActions: ["perkusi_kuadran_asites"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi", "telentang_datar"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_08_palpasi_umum",
      stepNumber: 8,
      label: "Palpasi superfisial dan dalam 9 regio abdomen sambil memperhatikan wajah pasien",
      criteria:
        "Menanyakan lokasi nyeri terlebih dahulu (dipalpasi paling akhir), menempelkan tangan pada dinding perut untuk palpasi superfisial (1 tangan) lalu palpasi dalam (2 tangan, menilai tumor/massa) pada 9 regio secara sistematis sambil memperhatikan ekspresi wajah pasien.",
      satisfiedByActions: ["palpasi_kuadran_abdomen"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi", "telentang_datar"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_09_hepar",
      stepNumber: 9,
      label: "Palpasi hepar lobus kanan dan lobus kiri (tungkai dilipat 30-45 derajat)",
      criteria:
        "Kedua tungkai dilipat 30-45 derajat agar otot abdomen rileks; lobus kanan dimulai dari regio iliaka kanan/SIAS dengan sisi palmar radial jari tangan kanan diagonal sejajar arkus kosta kanan, menekan dorsal saat ekspirasi maksimal lalu bergerak parabolik (U) ke kranial menuju arkus kosta kanan pada awal inspirasi dalam (+ evaluasi nyeri tekan/Murphy sign), dilanjutkan lobus kiri di garis tengah dari umbilikus ke arah epigastrium.",
      satisfiedByActions: ["palpasi_hepar"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_10_limpa",
      stepNumber: 10,
      label: "Palpasi limpa sepanjang garis Schuffner S1-S8 (tungkai dilipat 30-45 derajat)",
      criteria:
        "Kedua tungkai dilipat 30-45 derajat; menggunakan sisi palmar radial jari tangan kanan dimulai dari SIAS kanan melewati umbilikus (S4) menuju arkus kosta kiri sepanjang garis Schuffner (8 bagian, S1-S8), menekan dorsal saat ekspirasi maksimal lalu bergerak parabolik ke kranial pada awal inspirasi dalam serta mengidentifikasi incisura lienalis bila membesar.",
      satisfiedByActions: ["palpasi_limpa"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_11_mcburney",
      stepNumber: 11,
      label: "Palpasi titik McBurney (nyeri tekan, nyeri ketok, nyeri lepas, defans muskular)",
      criteria:
        "Menentukan titik McBurney di kuadran kanan bawah pada 1/3 lateral garis yang menghubungkan SIAS kanan dengan umbilikus, menilai nyeri tekan, nyeri ketok, nyeri lepas cepat (Blumberg sign), serta memperhatikan ada tidaknya defans muskular.",
      satisfiedByActions: ["palpasi_mcburney"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi", "telentang_datar"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_12_ballottement",
      stepNumber: 12,
      label: "Pemeriksaan balotemen / palpasi ginjal bimanual kanan dan kiri",
      criteria:
        "Tanpa berpindah posisi dari kanan pasien: meletakkan tangan kiri di pinggang bawah kaudal iga ke-12 dengan ujung jari pada CVA lalu mengangkat/mendorong ginjal ke anterior, tangan kanan di abdomen atas lateral m. rectus abdominis tepat di bawah arkus kosta menangkap ginjal pada puncak inspirasi dalam, lalu mengulangi pada sisi kontralateral (ginjal kiri).",
      satisfiedByActions: ["palpasi_ballottement"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi", "telentang_datar"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_13_penutup",
      stepNumber: 13,
      label: "Pelaporan hasil pemeriksaan lengkap dan cuci tangan akhir",
      criteria:
        "Mempersilakan pasien merapikan pakaian, melaporkan seluruh hasil pemeriksaan abdomen kepada penguji/pasien secara sistematis, dan mencuci tangan 6 langkah WHO.",
      satisfiedByActions: ["cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Menyapa, memperkenalkan diri, dan verifikasi nama lengkap serta tanggal lahir",
      shortLabel: "Salam & Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien menjawab salam dan mengonfirmasi nama lengkap beserta tanggal lahirnya."
    },
    {
      id: "informed_consent",
      label: "Menjelaskan prosedur pemeriksaan fisik abdomen dan meminta informed consent",
      shortLabel: "Informed Consent",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien memahami tujuan pemeriksaan fisik abdomen dan menyatakan bersedia diperiksa."
    },
    {
      id: "posisi_telentang_fleksi",
      label: "Meminta pasien tidur telentang dengan kedua tungkai dilipat 30-45 derajat (berdiri di kanan pasien)",
      shortLabel: "Telentang Lutut Fleksi 30-45",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_lutut_fleksi",
      clinicalReadout:
        "Pasien tidur telentang dengan kedua lutut ditekuk 30-45 derajat sehingga otot dinding abdomen rileks; pemeriksa berdiri di sisi kanan pasien."
    },
    {
      id: "posisi_telentang_datar",
      label: "Meminta pasien tidur telentang lurus datar (tanpa menekuk kedua tungkai)",
      shortLabel: "Tidur Telentang Datar",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien tidur telentang datar; posisi ini dapat digunakan untuk inspeksi, auskultasi, dan perkusi, namun saat palpasi hepar dan limpa kedua tungkai perlu dilipat 30-45 derajat agar otot perut rileks."
    },
    {
      id: "izin_buka_pakaian",
      label: "Meminta izin membuka pakaian sampai bawah dada hingga lipat selangkangan (inguinal)",
      shortLabel: "Buka Baju s.d. Bawah Dada",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      setsExposure: true,
      clinicalReadout:
        "Pasien mengizinkan dan membuka pakaian sampai bawah dada (prosesus xifoideus) hingga simfisis pubis/lipat inguinal dengan tetap menjaga kesopanan."
    },
    {
      id: "cuci_tangan_awal",
      label: "Mencuci tangan 6 langkah WHO sebelum pemeriksaan",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      clinicalReadout:
        "Tangan telah dicuci bersih sesuai 6 langkah WHO sebelum menyentuh pasien."
    },
    {
      id: "hangatkan_tangan",
      label: "Menggosok kedua telapak tangan dan diafragma stetoskop agar hangat",
      shortLabel: "Hangatkan Tangan",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      setsHandsWarmed: true,
      clinicalReadout:
        "Telapak tangan pemeriksa dan stetoskop hangat sehingga tidak memicu refleks kontraksi dinding perut."
    },
    {
      id: "inspeksi_abdomen",
      label: "Inspeksi bentuk abdomen, kulit, vena (venektasi/caput medusae), umbilikus, inguinal (hernia), & gerak/denyut",
      shortLabel: "Inspeksi Abdomen & Inguinal",
      category: "pemeriksaan",
      sceneTarget: "abdomen_umbilicus",
      toolUsed: "none",
      clinicalReadout:
        "Inspeksi dilakukan dari sisi kanan pasien menilai bentuk perut, kulit, vena kolateral, umbilikus, lipat selangkangan/inguinal, serta gerak napas/peristaltik/denyut."
    },
    {
      id: "auskultasi_abdomen",
      label: "Auskultasi bising usus (periumbilikal/kolon desendens/semua regio) & bunyi lain (bruit, venous hump, succussion splash)",
      shortLabel: "Auskultasi Bising Usus & Bruit",
      category: "pemeriksaan",
      sceneTarget: "abdomen_umbilicus",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Stetoskop diletakkan lembut pada dinding abdomen (~15 detik-1 menit) untuk menilai frekuensi bising usus (normal 5-30x/menit), bruit arterial, venous hump, dan succussion splash."
    },
    {
      id: "perkusi_kuadran_asites",
      label: "Perkusi 9 regio abdomen dan tes cairan bebas shifting dullness kedua sisi (tunggu 30-60 detik)",
      shortLabel: "Perkusi 9 Regio & Shifting Dullness",
      category: "pemeriksaan",
      sceneTarget: "abdomen_4quad",
      toolUsed: "none",
      clinicalReadout:
        "Perkusi sistematis 9 regio abdomen dilanjutkan perkusi dari puncak umbilikus ke lateral kanan dan kiri dengan menahan ujung jari plesimeter tangan kiri, memiringkan pasien kontralateral 30-60 detik, lalu memperkusi ulang."
    },
    {
      id: "perkusi_batas_hepar",
      label: "Perkusi batas paru-hepar dan pengukuran liver span di linea midklavikularis kanan",
      shortLabel: "Perkusi Batas Hepar",
      category: "pemeriksaan",
      sceneTarget: "liver_ruq",
      toolUsed: "none",
      clinicalReadout:
        "Perkusi linea midklavikularis kanan dilakukan dari sonor paru ke pekak hepar dan dari timpani abdomen ke batas bawah hepar."
    },
    {
      id: "palpasi_kuadran_abdomen",
      label: "Palpasi superfisial (1 tangan) dan dalam (2 tangan) pada 9 regio sambil memperhatikan wajah pasien (area nyeri terakhir)",
      shortLabel: "Palpasi Superfisial & Dalam 9 Regio",
      category: "pemeriksaan",
      sceneTarget: "abdomen_4quad",
      toolUsed: "none",
      clinicalReadout:
        "Lokasi nyeri ditanyakan lebih dulu untuk dipalpasi paling akhir; palpasi superfisial lalu dalam dilakukan sistematis pada 9 regio sambil memperhatikan ekspresi wajah pasien."
    },
    {
      id: "palpasi_hepar",
      label: "Palpasi hepar lobus kanan (dari regio iliaka kanan/SIAS diagonal ke arkus kosta kanan) & lobus kiri (umbilikus ke epigastrium) parabolik U",
      shortLabel: "Palpasi Hepar Lobus Kanan & Kiri",
      category: "pemeriksaan",
      sceneTarget: "liver_ruq",
      toolUsed: "none",
      clinicalReadout:
        "Sisi palmar radial jari tangan kanan menekan ke dorsal saat ekspirasi maksimal lalu bergerak parabolik (U) ke kranial pada awal inspirasi dalam di lobus kanan dan garis tengah umbilikus-epigastrium."
    },
    {
      id: "palpasi_limpa",
      label: "Palpasi limpa dari SIAS kanan melewati umbilikus ke arkus kosta kiri sepanjang garis Schuffner (S1-S8)",
      shortLabel: "Palpasi Limpa (Schuffner S1-S8)",
      category: "pemeriksaan",
      sceneTarget: "spleen_schuffner",
      toolUsed: "none",
      clinicalReadout:
        "Palpasi parabolik dilakukan dengan sisi palmar radial tangan kanan saat inspirasi dalam sepanjang 8 bagian garis Schuffner sambil menilai incisura lienalis."
    },
    {
      id: "palpasi_mcburney",
      label: "Palpasi titik McBurney (1/3 lateral garis SIAS kanan-umbilikus): nyeri tekan, nyeri ketok, nyeri lepas, & defans muskular",
      shortLabel: "Palpasi Titik McBurney",
      category: "pemeriksaan",
      sceneTarget: "mcburney_rlq",
      toolUsed: "none",
      clinicalReadout:
        "Titik 1/3 lateral garis SIAS kanan-umbilikus diperiksa terhadap nyeri tekan, nyeri ketok, nyeri lepas cepat (Blumberg sign), dan defans muskular."
    },
    {
      id: "palpasi_ballottement",
      label: "Pemeriksaan balotemen / palpasi ginjal bimanual kanan dan kiri pada puncak inspirasi",
      shortLabel: "Balotemen Ginjal Kanan-Kiri",
      category: "pemeriksaan",
      sceneTarget: "flank_ballottement",
      toolUsed: "none",
      clinicalReadout:
        "Tanpa berpindah dari sisi kanan pasien, tangan kiri di pinggang bawah kaudal iga ke-12 (ujung jari di CVA) mendorong ke anterior sementara tangan kanan di lateral m. rectus abdominis bawah kosta menangkap ginjal pada puncak inspirasi di sisi kanan lalu kiri."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Mencuci tangan 6 langkah WHO setelah menyelesaikan pemeriksaan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      toolUsed: "none",
      clinicalReadout:
        "Pemeriksa mencuci tangan 6 langkah WHO setelah selesai kontak fisik dengan pasien."
    },
    {
      id: "edukasi_penutup",
      label: "Mempersilakan pasien merapikan pakaian dan melaporkan hasil pemeriksaan abdomen lengkap",
      shortLabel: "Laporan Hasil & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      setsExposure: false,
      toolUsed: "none",
      clinicalReadout:
        "Pakaian pasien kembali rapi; pemeriksa melaporkan kesimpulan sistematis hasil pemeriksaan fisik abdomen kepada penguji dan pasien."
    }
  ],
  cases: [
    {
      id: "gastro-case-01",
      stationId: "pf-gastro",
      title: "Apendisitis Akut (Nyeri Tekan, Nyeri Ketok, Nyeri Lepas & Defans McBurney Positif)",
      blindTitle: "Kasus Abdomen 01 - Nyeri Perut Akut",
      patientName: "Tn. Rizky Pratama",
      age: 22,
      sex: "Laki-laki",
      dob: "14 Mei 2003",
      mrn: "RM-401822",
      chiefComplaint:
        "Nyeri perut kanan bawah tajam sejak 18 jam lalu yang awalnya terasa samar di ulu hati.",
      vitals: {
        bp: "118/76 mmHg",
        hr: "96 x/menit",
        rr: "20 x/menit",
        temp: "38,1 C",
        spo2: "99%"
      },
      historyBrief:
        "Pasien mengeluh mual dan penurunan nafsu makan sejak kemarin sore. Nyeri bertambah saat berjalan atau batuk. BAB dan BAK dalam batas normal.",
      doorInstruction:
        "Lakukan pemeriksaan fisik abdomen secara lengkap dan sistematis sesuai daftar tilik FKUI pada pasien ini serta laporkan kesimpulan temuan klinis Anda.",
      findingsByAction: {
        salam_identitas:
          "Tn. Rizky Pratama (lahir 14 Mei 2003) menyapa balik sambil memegang perut kanan bawahnya.",
        inspeksi_abdomen:
          "Inspeksi: Abdomen datar simetris, tidak tampak massa/organomegali, warna kulit normal tanpa skar, venektasi (-), caput medusae (-), umbilikus normal, lipat selangkangan/inguinal benjolan hernia (-/-), denyut patologis aorta (-), gerak dinding perut kanan bawah tampak agak tertahan saat napas dalam.",
        auskultasi_abdomen:
          "Auskultasi: Bising usus terdengar 8 x/menit (normoperistaltik cenderung menurun ringan, normal 5-30 x/menit), bruit arterial (-), venous hump (-), succussion splash (-).",
        perkusi_kuadran_asites:
          "Perkusi 9 regio & shifting dullness: Timpani merata pada ke-9 regio abdomen, shifting dullness kanan dan kiri negatif (-), terdapat nyeri ketok lokal ringan di regio iliaka/kuadran kanan bawah.",
        perkusi_batas_hepar:
          "Perkusi hepar: Perubahan sonor paru ke pekak hepar pada ICS V linea midklavikularis kanan, pekak hati tidak menghilang, liver span normal 9 cm.",
        palpasi_kuadran_abdomen:
          "Palpasi superfisial & dalam 9 regio (lokasi nyeri ditanyakan dahulu dan regio kanan bawah dipalpasi paling akhir sambil mengamati wajah pasien): 8 regio lainnya supel tanpa massa/tumor; saat menyentuh regio iliaka kanan pasien meringis dan teraba tahanan otot lokal.",
        palpasi_hepar:
          "Palpasi hepar (lutut fleksi 30-45 derajat): Lobus kanan (dari regio iliaka kanan ke arkus kosta kanan) maupun lobus kiri (dari umbilikus ke epigastrium) tidak teraba membesar pada inspirasi dalam, Murphy sign (-).",
        palpasi_limpa:
          "Palpasi limpa (lutut fleksi 30-45 derajat): Limpa tidak teraba membesar sepanjang garis Schuffner S1-S8 (S0).",
        palpasi_mcburney:
          "Titik McBurney (1/3 lateral garis SIAS kanan-umbilikus): Pasien tampak meringis kesakitan; nyeri tekan (+), nyeri ketok (+), nyeri lepas cepat / Blumberg sign (+), serta defans muskular lokal kuadran kanan bawah (+).",
        palpasi_ballottement:
          "Pemeriksaan balotemen / palpasi ginjal bimanual: Ginjal kanan dan ginjal kiri tidak teraba pada puncak inspirasi dalam (balotemen negatif bilateral, nyeri tekan sudut kostovertebra anterior -/-)."
      },
      expectedSummary:
        "Inspeksi abdomen datar simetris, kulit normal, venektasi/caput medusae (-), umbilikus normal, hernia inguinalis (-/-); auskultasi bising usus 8x/menit tanpa bruit arterial, venous hump, maupun succussion splash; perkusi timpani pada 9 regio abdomen dan shifting dullness kedua sisi negatif; palpasi 9 regio supel kecuali kuadran kanan bawah, hepar lobus kanan-kiri dan limpa (garis Schuffner) tidak teraba; pada titik McBurney (1/3 lateral SIAS kanan-umbilikus) ditemukan nyeri tekan (+), nyeri ketok (+), nyeri lepas (+), dan defans muskular lokal (+); balotemen ginjal bimanual kanan dan kiri negatif. Kesimpulan mengarah pada suspek Apendisitis Akut.",
      vivaQuestion:
        "Mengapa pada pemeriksaan fisik abdomen urutan yang benar adalah inspeksi -> auskultasi -> perkusi -> palpasi, serta regio mana yang wajib dipalpasi paling akhir pada pasien nyeri perut?",
      vivaAnswerKey:
        "Auskultasi wajib dikerjakan segera setelah inspeksi sebelum perkusi dan palpasi karena penekanan/manipulasi dinding perut dapat mengganggu atau mengubah frekuensi bising usus serta memicu spasme nyeri. Regio yang dikeluhkan nyeri (pada kasus ini kuadran kanan bawah) wajib dipalpasi paling akhir sambil memperhatikan ekspresi wajah pasien agar tidak memicu defans/guarding volunter sejak awal."
    },
    {
      id: "gastro-case-02",
      stationId: "pf-gastro",
      title: "Hepatomegali Lobus Kanan-Kiri, Splenomegali Schuffner II & Asites (Hipertensi Porta)",
      blindTitle: "Kasus Abdomen 02 - Perut Membesar Perlahan",
      patientName: "Tn. Hendra Wijaya",
      age: 54,
      sex: "Laki-laki",
      dob: "08 November 1971",
      mrn: "RM-402915",
      chiefComplaint:
        "Perut terasa makin membesar dan begah sejak 2 bulan terakhir disertai cepat kenyang.",
      vitals: {
        bp: "110/70 mmHg",
        hr: "84 x/menit",
        rr: "20 x/menit",
        temp: "36,8 C",
        spo2: "98%"
      },
      historyBrief:
        "Pasien memiliki riwayat hepatitis B kronik yang tidak rutin kontrol. Keluhan nyeri perut akut disangkal, sklera tampak ikterik ringan.",
      doorInstruction:
        "Lakukan pemeriksaan fisik abdomen lengkap sesuai daftar tilik FKUI untuk mengevaluasi pembesaran perut pasien.",
      findingsByAction: {
        salam_identitas:
          "Tn. Hendra Wijaya (lahir 08 November 1971) mengonfirmasi identitasnya dengan kooperatif.",
        inspeksi_abdomen:
          "Inspeksi: Abdomen membuncit simetris melebar ke kedua flank, tampak venektasi kolateral dinding perut (+), umbilikus mendatar, lipat selangkangan/inguinal hernia (-/-), spider naevi di dada bawah (+), pulsasi abnormal aorta (-).",
        auskultasi_abdomen:
          "Auskultasi: Bising usus normal 10 x/menit, bruit arterial hepatika/aorta (-), venous hump periumbilikal (-), succussion splash (-).",
        perkusi_kuadran_asites:
          "Perkusi 9 regio & shifting dullness: Timpani di puncak umbilikus/epigastrium dan berubah redup di kedua sisi lateral flank; ujung jari plesimeter tangan kiri ditahan tetap pada batas redup, pasien dimiringkan kontralateral dan ditunggu 30-60 detik, perkusi ulang berubah dari redup menjadi sonor/timpani pada kedua sisi (shifting dullness positif bilateral / asites derajat sedang).",
        perkusi_batas_hepar:
          "Perkusi hepar: Batas atas pekak hepar di ICS V linea midklavikularis kanan, batas bawah memanjang ke kaudal dengan liver span sekitar 15 cm.",
        palpasi_kuadran_abdomen:
          "Palpasi superfisial & dalam 9 regio (sambil memperhatikan wajah pasien): Tidak tampak meringis kesakitan, defans muskular (-), teraba resistensi organ padat di hipokondrium kanan, epigastrium, dan hipokondrium kiri.",
        palpasi_hepar:
          "Palpasi hepar (lutut fleksi 30-45 derajat, manuver parabolik U): Lobus kanan teraba membesar 3 jari di bawah arkus kosta kanan dan lobus kiri teraba 2 jari di bawah prosesus xifoideus (dari umbilikus ke epigastrium), batas tegas, tepi tumpul, permukaan agak berbenjol halus, konsistensi kenyal-keras, nyeri tekan (-), Murphy sign (-).",
        palpasi_limpa:
          "Palpasi limpa (lutut fleksi 30-45 derajat sepanjang garis Schuffner S1-S8): Limpa teraba membesar mencapai pertengahan garis arkus kosta kiri ke umbilikus (Splenomegali Schuffner II / S2) dengan incisura lienalis teraba di tepi medial.",
        palpasi_mcburney:
          "Titik McBurney (1/3 lateral SIAS kanan-umbilikus): Nyeri tekan (-), nyeri ketok (-), nyeri lepas (-), defans muskular (-).",
        palpasi_ballottement:
          "Pemeriksaan balotemen / palpasi ginjal bimanual: Ginjal kanan dan ginjal kiri tidak teraba membesar pada puncak inspirasi dalam (balotemen negatif bilateral)."
      },
      expectedSummary:
        "Inspeksi abdomen membuncit dengan venektasi dinding perut, umbilikus mendatar, tanpa hernia inguinalis; auskultasi bising usus normal 10x/menit tanpa bruit arterial, venous hump, maupun succussion splash; perkusi 9 regio redup di kedua flank dengan shifting dullness positif pada kedua sisi (asites); palpasi menemukan hepatomegali lobus kanan (3 jari BAC kanan) dan lobus kiri epigastrium (2 jari bawah xifoideus, tepi tumpul, permukaan berbenjol halus, kenyal-keras) serta splenomegali Schuffner II (incisura lienalis teraba), titik McBurney negatif, dan balotemen ginjal kanan-kiri negatif, sesuai penyakit hati kronik dengan hipertensi porta.",
      vivaQuestion:
        "Jelaskan teknik pemeriksaan shifting dullness serta sebutkan 3 pemeriksaan fisik asites berdasarkan derajat banyaknya cairan bebas!",
      vivaAnswerKey:
        "Perkusi dari puncak umbilikus (timpani) ke lateral kiri/kanan hingga batas perubahan suara menjadi redup, tahan ujung jari plesimeter tangan kiri tetap pada batas tersebut tanpa digerakkan, minta pasien miring ke arah kontralateral dan tunggu 30-60 detik, lalu perkusi kembali pada titik yang sama (positif bila redup berubah menjadi sonor/timpani) dan lakukan pada kedua sisi. Tiga tes asites menurut derajatnya: asites minimal dengan puddle sign, asites sedang dengan shifting dullness, dan asites masif/berat dengan tes undulasi (fluid wave)."
    },
    {
      id: "gastro-case-03",
      stationId: "pf-gastro",
      title: "Pemeriksaan Fisik Abdomen Normal (Medical Check-Up)",
      blindTitle: "Kasus Abdomen 03 - Pemeriksaan Rutin",
      patientName: "Nn. Nadira Putri",
      age: 24,
      sex: "Perempuan",
      dob: "21 Januari 2001",
      mrn: "RM-403110",
      chiefComplaint:
        "Pemeriksaan kesehatan rutin prakerja tanpa keluhan nyeri perut, mual, maupun gangguan BAB.",
      vitals: {
        bp: "114/72 mmHg",
        hr: "74 x/menit",
        rr: "16 x/menit",
        temp: "36,6 C",
        spo2: "99%"
      },
      historyBrief:
        "Pasien sehat aktif, nafsu makan baik, pola defekasi rutin 1 kali sehari konsistensi lunak, tidak ada riwayat operasi perut.",
      doorInstruction:
        "Lakukan pemeriksaan fisik abdomen sistematis sesuai daftar tilik FKUI dan laporkan seluruh parameter pemeriksaan fisik normal secara lengkap.",
      findingsByAction: {
        salam_identitas:
          "Nn. Nadira Putri (lahir 21 Januari 2001) membalas salam dengan ramah dan mengonfirmasi identitasnya.",
        inspeksi_abdomen:
          "Inspeksi: Abdomen datar simetris, warna kulit normal tanpa skar/striae, venektasi (-), caput medusae (-), umbilikus cekung di garis tengah, lipat selangkangan/inguinal benjolan hernia (-/-), gerak napas dinding perut simetris, peristaltik/denyut patologis tidak tampak.",
        auskultasi_abdomen:
          "Auskultasi: Bising usus normoperistaltik terdengar 10 x/menit (rentang normal 5-30 x/menit), bruit arterial (-), venous hump (-), succussion splash (-).",
        perkusi_kuadran_asites:
          "Perkusi 9 regio & shifting dullness: Suara timpani merata pada seluruh 9 regio abdomen, tidak ada batas redup di kedua flank, shifting dullness kanan dan kiri negatif (-).",
        perkusi_batas_hepar:
          "Perkusi hepar: Batas atas paru-hepar di ICS V linea midklavikularis kanan, liver span normal 9 cm, ruang Traube timpani.",
        palpasi_kuadran_abdomen:
          "Palpasi superfisial & dalam 9 regio (sambil memperhatikan ekspresi wajah pasien): Dinding abdomen supel/lemas di seluruh 9 regio, ekspresi wajah tenang, massa/tumor (-), nyeri tekan (-).",
        palpasi_hepar:
          "Palpasi hepar (lutut fleksi 30-45 derajat): Lobus kanan (dari regio iliaka kanan ke arkus kosta kanan) dan lobus kiri (dari umbilikus ke epigastrium) tidak teraba pada inspirasi dalam, nyeri tekan/Murphy sign (-).",
        palpasi_limpa:
          "Palpasi limpa (lutut fleksi 30-45 derajat): Limpa tidak teraba sepanjang garis Schuffner S1-S8 (S0).",
        palpasi_mcburney:
          "Titik McBurney (1/3 lateral SIAS kanan-umbilikus): Nyeri tekan (-), nyeri ketok (-), nyeri lepas (-), defans muskular (-).",
        palpasi_ballottement:
          "Pemeriksaan balotemen / palpasi ginjal bimanual: Ginjal kanan dan ginjal kiri tidak teraba pada puncak inspirasi dalam (balotemen negatif bilateral)."
      },
      expectedSummary:
        "Pemeriksaan fisik abdomen dalam batas normal: inspeksi perut datar simetris, kulit normal tanpa skar, venektasi/caput medusae (-), umbilikus normal, hernia inguinalis (-/-); auskultasi bising usus 10x/menit tanpa bruit arterial, venous hump, maupun succussion splash; perkusi timpani di seluruh 9 regio abdomen dengan shifting dullness kedua sisi negatif; palpasi superfisial dan dalam 9 regio supel tanpa massa atau nyeri tekan, hepar lobus kanan-kiri dan limpa (garis Schuffner) tidak teraba, titik McBurney negatif, serta balotemen ginjal bimanual kanan dan kiri negatif.",
      vivaQuestion:
        "Bagaimana teknik palpasi hepar lobus kanan dan lobus kiri serta bagaimana pembagian garis Schuffner pada pemeriksaan limpa sesuai daftar tilik FKUI?",
      vivaAnswerKey:
        "Kedua tungkai pasien dilipat 30-45 derajat agar otot abdomen rileks. Untuk hepar lobus kanan, sisi palmar radial jari tangan kanan diletakkan di regio iliaka kanan/SIAS arah diagonal sejajar arkus kosta kanan, menekan dorsal saat ekspirasi maksimal lalu bergerak parabolik (U) ke kranial menuju arkus kosta kanan pada awal inspirasi dalam; untuk lobus kiri dilakukan datar di garis tengah dari umbilikus ke arah epigastrium. Garis Schuffner ditarik dari arkus kosta kiri melewati umbilikus ke SIAS kanan dan dibagi 8 bagian (S1-S4 di atas umbilikus, S5-S8 dari umbilikus ke SIAS kanan), dipalpasi dari SIAS kanan menuju arkus kosta kiri sambil mengidentifikasi incisura lienalis."
    }
  ]
};

export const PF_URONEFRO_STATION: StationDefinition = {
  id: "pf-uronefro",
  number: 5,
  title: "Pemeriksaan Fisik Uronefrologi",
  shortTitle: "PF Uronefrologi",
  track: "Track B",
  category: "Pemeriksaan Fisik",
  durationSec: 420,
  summary:
    "Pemeriksaan sistem ginjal dan saluran kemih sesuai daftar tilik FKUI: palpasi ginjal bimanual (balotemen) kanan dan kiri pada puncak inspirasi, konfirmasi sudah BAK/belum diikuti palpasi serta perkusi buli di simfisis pubis, posisi duduk untuk nyeri ketok CVA kanan dan kiri dari belakang (pukul 1x mantap beralas punggung tangan kiri), serta inspeksi kedua kaki sekaligus dan palpasi pitting edema di 3 lokasi (atas tibia, belakang maleolus medial, dorsum pedis).",
  anatomyRigKind: "uronephro",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkasan Pemeriksaan Uronefrologi (Opsional)",
  essayPlaceholder:
    "Tuliskan ringkasan hasil balotemen ginjal kanan-kiri, buli suprapubik, nyeri ketok CVA kanan-kiri, serta inspeksi & palpasi edema kaki di 3 lokasi bila diperlukan...",
  tilikItems: [
    {
      id: "uro_01_salam",
      stepNumber: 1,
      label: "Salam dan identifikasi pasien",
      criteria:
        "Memperkenalkan diri serta melakukan identifikasi pasien dengan menanyakan nama lengkap dan tanggal lahir.",
      satisfiedByActions: ["salam_identitas"]
    },
    {
      id: "uro_02_consent",
      stepNumber: 2,
      label: "Penjelasan tindakan dan informed consent",
      criteria:
        "Memberi penjelasan mengenai pemeriksaan fisik uronefrologi (balotemen ginjal, pemeriksaan buli, nyeri ketok CVA, dan pemeriksaan edema kaki) serta meminta informed consent.",
      satisfiedByActions: ["informed_consent"]
    },
    {
      id: "uro_03_posisi_paparan",
      stepNumber: 3,
      label: "Posisi berbaring telentang dan izin membuka pakaian perut-pinggang",
      criteria:
        "Meminta pasien berbaring telentang (pemeriksa berdiri di sisi kanan) serta meminta izin membuka pakaian seperlunya agar area perut, pinggang, dan kedua kaki/tungkai bawah dapat diperiksa.",
      satisfiedByActions: ["posisi_telentang_uro", "izin_buka_pakaian"],
      requiresConsentBefore: true
    },
    {
      id: "uro_04_cuci_awal",
      stepNumber: 4,
      label: "Mencuci tangan sesuai panduan WHO",
      criteria:
        "Mencuci tangan 6 langkah WHO sebelum menyentuh pasien.",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "uro_05_ballottement",
      stepNumber: 5,
      label: "Palpasi ginjal bimanual (balotemen) kanan dan kiri pada puncak inspirasi",
      criteria:
        "Tangan kiri di pinggang bawah pasien kaudal iga ke-12 dengan ujung jari pada CVA diangkat mendorong ginjal ke anterior (tangan kanan belum ikut mendorong), tangan kanan di abdomen atas lateral m. rectus abdominis tepat di bawah iga melakukan palpasi dalam menangkap ginjal pada puncak inspirasi; dilakukan juga pada sisi kontralateral (kiri).",
      satisfiedByActions: ["palpasi_ballottement"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"]
    },
    {
      id: "uro_06_buli",
      stepNumber: 6,
      label: "Pemeriksaan buli: tanya sudah BAK/belum, palpasi, dan perkusi simfisis pubis",
      criteria:
        "Menanyakan apakah pasien sudah buang air kecil (BAK) atau belum, melakukan palpasi buli di simfisis pubis/suprasimfisis (menilai nyeri tekan dan distensi buli), serta melakukan perkusi dari atas ke bawah pada buli yang distensi untuk menentukan tingginya buli.",
      satisfiedByActions: ["periksa_buli_suprapubik"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"]
    },
    {
      id: "uro_07_posisi_duduk",
      stepNumber: 7,
      label: "Meminta pasien duduk untuk pemeriksaan nyeri ketok CVA",
      criteria:
        "Menginstruksikan pasien mengubah posisi menjadi duduk tegak sehingga pemeriksa dapat memeriksa sudut kostovertebra kanan dan kiri dari arah belakang pasien.",
      satisfiedByActions: ["posisi_duduk_cva"],
      requiresConsentBefore: true
    },
    {
      id: "uro_08_ketok_cva",
      stepNumber: 8,
      label: "Pemeriksaan nyeri ketok CVA kanan dan kiri dari belakang pasien",
      criteria:
        "Dari belakang pasien, meletakkan telapak tangan kiri pada sudut kostovertebra kanan, memukulkan bagian ulnar kepalan tangan kanan di atas punggung tangan kiri 1 kali dengan kekuatan cukup/mantap, memperhatikan ekspresi wajah dan menanyakan apakah nyeri, lalu mengulangi tindakan yang sama pada sudut kostovertebra kiri.",
      satisfiedByActions: ["ketok_cva"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["duduk_pemeriksaan"]
    },
    {
      id: "uro_09_edema_tungkai",
      stepNumber: 9,
      label: "Inspeksi kedua kaki sekaligus dan palpasi pitting edema di 3 lokasi",
      criteria:
        "Menginspeksi kedua kaki kiri dan kanan sekaligus (membandingkan vena-vena, tendon, dan penonjolan tulang), dilanjutkan palpasi mencari pitting edema di 3 lokasi: di atas tibia, di belakang maleolus medial, dan di dorsum pedis.",
      satisfiedByActions: ["periksa_edema_pretibial"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["duduk_pemeriksaan", "telentang_datar"]
    },
    {
      id: "uro_10_penutup",
      stepNumber: 10,
      label: "Cuci tangan akhir dan pelaporan hasil pemeriksaan uronefrologi",
      criteria:
        "Mempersilakan pasien merapikan pakaian, mencuci tangan 6 langkah WHO, serta melaporkan seluruh hasil pemeriksaan uronefrologi secara lengkap dan sistematis.",
      satisfiedByActions: ["cuci_tangan_akhir", "edukasi_penutup"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Menyapa, memperkenalkan diri, dan verifikasi nama lengkap serta tanggal lahir",
      shortLabel: "Salam & Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien menjawab salam dan menyebutkan nama lengkap beserta tanggal lahirnya."
    },
    {
      id: "informed_consent",
      label: "Menjelaskan prosedur pemeriksaan uronefrologi, tanya sudah BAK/belum, & informed consent",
      shortLabel: "Informed Consent & Tanya BAK",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien menginformasikan riwayat berkemih terakhirnya dan menyetujui pemeriksaan fisik uronefrologi."
    },
    {
      id: "posisi_telentang_uro",
      label: "Meminta pasien berbaring telentang datar di tempat tidur periksa",
      shortLabel: "Posisi Telentang",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang datar; pemeriksa berdiri di sisi kanan tempat tidur untuk pemeriksaan balotemen ginjal dan buli."
    },
    {
      id: "posisi_duduk_cva",
      label: "Meminta pasien duduk tegak untuk pemeriksaan nyeri ketok sudut kostovertebra (CVA) dari belakang",
      shortLabel: "Instruksi Posisi Duduk",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "duduk_pemeriksaan",
      clinicalReadout:
        "Pasien duduk tegak di tepi tempat tidur; pemeriksa berdiri di belakang pasien sehingga sudut kostovertebra kanan dan kiri terlihat jelas."
    },
    {
      id: "posisi_miring_kiri_salah",
      label: "Meminta pasien tidur miring kiri (Left Lateral Decubitus)",
      shortLabel: "Miring Kiri (LLD)",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "miring_kiri_lld",
      clinicalReadout:
        "Pasien berbaring miring kiri; posisi ini tidak sesuai untuk balotemen ginjal bimanual bilateral maupun evaluasi buli suprapubik."
    },
    {
      id: "izin_buka_pakaian",
      label: "Meminta izin membuka pakaian seperlunya agar area perut, pinggang belakang, dan kedua kaki terlihat",
      shortLabel: "Izin Buka Pakaian",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      setsExposure: true,
      clinicalReadout:
        "Pasien mengizinkan dan membuka pakaian area perut-pinggang serta memaparkan kedua tungkai bawah hingga punggung kaki."
    },
    {
      id: "cuci_tangan_awal",
      label: "Mencuci tangan 6 langkah WHO sebelum pemeriksaan",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      clinicalReadout:
        "Tangan telah dicuci bersih sesuai 6 langkah WHO."
    },
    {
      id: "inspeksi_uro",
      label: "Inspeksi kontur abdomen, simetrisitas flank, dan regio suprasimfisis",
      shortLabel: "Inspeksi Abdomen & Suprapubik",
      category: "pemeriksaan",
      sceneTarget: "abdomen_umbilicus",
      toolUsed: "none",
      clinicalReadout:
        "Pemeriksa mengamati dinding perut, regio pinggang kanan-kiri, dan area di atas simfisis pubis."
    },
    {
      id: "palpasi_ballottement",
      label: "Palpasi ginjal bimanual (balotemen) kanan dan kiri: tangan kiri di CVA dorong anterior, tangan kanan tangkap saat puncak inspirasi",
      shortLabel: "Balotemen Ginjal Kanan-Kiri",
      category: "pemeriksaan",
      sceneTarget: "flank_ballottement",
      toolUsed: "none",
      clinicalReadout:
        "Tangan kiri di pinggang kaudal iga ke-12 (ujung jari di CVA) mengangkat ke anterior sementara tangan kanan di lateral m. rectus abdominis bawah iga menangkap ginjal pada puncak inspirasi di sisi kanan lalu kiri."
    },
    {
      id: "periksa_buli_suprapubik",
      label: "Konfirmasi sudah BAK/belum, palpasi buli di simfisis pubis (nyeri/distensi), & perkusi buli dari atas ke bawah",
      shortLabel: "Tanya BAK, Palpasi & Perkusi Buli",
      category: "pemeriksaan",
      sceneTarget: "suprapubic_bladder",
      toolUsed: "none",
      clinicalReadout:
        "Setelah memastikan status berkemih pasien, pemeriksa memalpasi regio simfisis pubis terhadap nyeri/distensi dan memperkusi dari atas ke bawah untuk menentukan tinggi batas atas buli."
    },
    {
      id: "ketok_cva",
      label: "Pemeriksaan nyeri ketok CVA kanan dan kiri dari belakang (sisi ulnar kepalan kanan pukul 1x mantap di punggung tangan kiri, amati wajah & tanya nyeri)",
      shortLabel: "Nyeri Ketok CVA Kanan-Kiri",
      category: "pemeriksaan",
      sceneTarget: "back_cva",
      toolUsed: "none",
      clinicalReadout:
        "Dari belakang pasien duduk, sisi ulnar kepalan tangan kanan memukul punggung tangan kiri di sudut kostovertebra kanan 1x mantap lalu kiri sambil memperhatikan ekspresi wajah dan menanyakan nyeri."
    },
    {
      id: "periksa_edema_pretibial",
      label: "Inspeksi kedua kaki sekaligus (vena, tendon, penonjolan tulang) & palpasi pitting edema di atas tibia, belakang maleolus medial, dan dorsum pedis",
      shortLabel: "Inspeksi & Palpasi Edema 3 Lokasi",
      category: "pemeriksaan",
      sceneTarget: "legs_pretibial",
      toolUsed: "none",
      clinicalReadout:
        "Kedua kaki kiri dan kanan dibandingkan sekaligus terhadap vena, tendon, dan tonjolan tulang, lalu dipalpasi di 3 lokasi bertulang: atas tibia, belakang maleolus medial, dan dorsum pedis."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Mencuci tangan 6 langkah WHO setelah selesai pemeriksaan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      toolUsed: "none",
      clinicalReadout:
        "Tangan dicuci bersih sesuai prosedur WHO pascapemeriksaan."
    },
    {
      id: "edukasi_penutup",
      label: "Mempersilakan pasien merapikan pakaian dan melaporkan hasil pemeriksaan uronefrologi",
      shortLabel: "Laporan & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      setsExposure: false,
      toolUsed: "none",
      clinicalReadout:
        "Pasien kembali berpakaian rapi; pemeriksa menyampaikan kesimpulan lengkap hasil pemeriksaan uronefrologi."
    }
  ],
  cases: [
    {
      id: "uro-case-01",
      stationId: "pf-uronefro",
      title: "Pielonefritis Akut Dekstra (Nyeri Ketok CVA Kanan Positif)",
      blindTitle: "Kasus Uronefrologi 01 - Demam & Nyeri Pinggang",
      patientName: "Ny. Ratna Sari",
      age: 31,
      sex: "Perempuan",
      dob: "19 Maret 1994",
      mrn: "RM-510244",
      chiefComplaint:
        "Nyeri pinggang kanan menetap disertai demam tinggi menggigil sejak 2 hari lalu.",
      vitals: {
        bp: "116/74 mmHg",
        hr: "102 x/menit",
        rr: "20 x/menit",
        temp: "38,9 C",
        spo2: "99%"
      },
      historyBrief:
        "Empat hari sebelumnya pasien mengeluh nyeri panas saat buang air kecil dan sering berkemih sedikit-sedikit. Pasien baru saja berkemih 20 menit lalu.",
      doorInstruction:
        "Lakukan pemeriksaan fisik uronefrologi secara lengkap sesuai daftar tilik FKUI dan laporkan kesimpulan klinis Anda.",
      findingsByAction: {
        informed_consent:
          "Ny. Ratna menyatakan sudah berkemih 20 menit lalu (urin agak keruh) dan bersedia menjalani pemeriksaan fisik uronefrologi.",
        inspeksi_uro:
          "Inspeksi abdomen & suprapubik: Datar simetris, tidak tampak massa menonjol di kedua flank maupun di atas simfisis pubis.",
        palpasi_ballottement:
          "Palpasi ginjal bimanual (balotemen): Pada puncak inspirasi dalam, ginjal kanan dan ginjal kiri tidak teraba membesar di antara kedua tangan (balotemen negatif bilateral).",
        periksa_buli_suprapubik:
          "Pemeriksaan buli (pasien sudah BAK 20 menit lalu): Buli tidak teraba distensi di simfisis pubis, nyeri tekan suprapubik minimal, perkusi dari atas ke bawah tetap timpani.",
        ketok_cva:
          "Nyeri ketok CVA (posisi duduk dari belakang, pukulan 1x mantap di atas punggung tangan kiri): Pada CVA kanan pasien tampak meringis/tersentak dan mengeluh nyeri tajam (+); pada CVA kiri nyeri ketok (-).",
        periksa_edema_pretibial:
          "Pemeriksaan edema kaki: Inspeksi kedua kaki kiri dan kanan simetris, vena-vena, tendon, dan penonjolan tulang tampak jelas; palpasi di atas tibia (-/-), belakang maleolus medial (-/-), dan dorsum pedis (-/-) tidak ditemukan pitting edema."
      },
      expectedSummary:
        "Balotemen ginjal bimanual kanan dan kiri negatif; pasien sudah BAK, pada palpasi dan perkusi simfisis pubis buli tidak teraba distensi; pada posisi duduk ditemukan nyeri ketok CVA kanan positif tegas sedangkan CVA kiri negatif; inspeksi kedua kaki simetris (vena, tendon, penonjolan tulang jelas) dan palpasi di atas tibia, belakang maleolus medial, serta dorsum pedis pitting edema negatif bilateral. Temuan mengarah pada Pielonefritis Akut Dekstra.",
      vivaQuestion:
        "Mengapa pengetukan sudut kostovertebra (CVA) pada daftar tilik FKUI wajib beralaskan punggung telapak tangan kiri pemeriksa dan dilakukan pada kedua sisi?",
      vivaAnswerKey:
        "Karena memukul sudut kostovertebra langsung tanpa alas telapak tangan kiri akan terasa sangat sakit bahkan pada orang normal akibat benturan langsung pada kulit, otot, dan tulang iga ke-12. Beralaskan telapak tangan kiri dengan 1 pukulan ulnar yang cukup kuat menghantarkan getaran tumpul ke kapsul ginjal, serta wajib dibandingkan kanan dan kiri untuk menilai ambang toleransi nyeri pasien."
    },
    {
      id: "uro-case-02",
      stationId: "pf-uronefro",
      title: "Retensi Urin Akut dengan Distensi Vesika Urinaria Penuh (Suspek BPH)",
      blindTitle: "Kasus Uronefrologi 02 - Tidak Bisa Berkemih",
      patientName: "Tn. Suryono",
      age: 67,
      sex: "Laki-laki",
      dob: "03 Agustus 1958",
      mrn: "RM-510891",
      chiefComplaint:
        "Tidak dapat buang air kecil sama sekali sejak 12 jam lalu disertai rasa penuh dan nyeri di perut bawah.",
      vitals: {
        bp: "146/88 mmHg",
        hr: "92 x/menit",
        rr: "20 x/menit",
        temp: "36,7 C",
        spo2: "98%"
      },
      historyBrief:
        "Sejak 1 tahun terakhir pancaran urin pasien makin lemah dan terputus-putus. Sejak tadi malam pasien ingin berkemih terus-menerus namun urin tidak keluar.",
      doorInstruction:
        "Lakukan pemeriksaan fisik uronefrologi sistematis sesuai daftar tilik FKUI dan sampaikan temuan abnormal utama pasien.",
      findingsByAction: {
        informed_consent:
          "Tn. Suryono menyatakan belum bisa BAK sama sekali sejak 12 jam lalu dan menyetujui pemeriksaan fisik uronefrologi.",
        inspeksi_uro:
          "Inspeksi abdomen & suprapubik: Tampak penonjolan kubah membulat simetris di regio suprapubik/hipogastrium; regio flank kanan-kiri tampak simetris.",
        palpasi_ballottement:
          "Palpasi ginjal bimanual (balotemen): Ginjal kanan dan ginjal kiri tidak teraba membesar saat puncak inspirasi dalam (balotemen -/-).",
        periksa_buli_suprapubik:
          "Pemeriksaan buli (pasien belum BAK 12 jam): Palpasi di atas simfisis pubis teraba distensi buli berupa massa kistik tegang licin konveks dengan nyeri tekan (+) dan rasa ingin berkemih; perkusi dari atas (umbilikus) ke bawah berubah dari timpani menjadi redup/pekak tegas setinggi 3 jari di bawah umbilikus.",
        ketok_cva:
          "Nyeri ketok CVA (posisi duduk dari belakang): Sudut kostovertebra kanan nyeri ketok (-), sudut kostovertebra kiri nyeri ketok (-).",
        periksa_edema_pretibial:
          "Pemeriksaan edema kaki: Inspeksi kedua kaki kiri dan kanan simetris, vena, tendon, dan penonjolan tulang tampak normal; palpasi di atas tibia, belakang maleolus medial, dan dorsum pedis pitting edema (-/-)."
      },
      expectedSummary:
        "Balotemen ginjal bimanual kanan dan kiri negatif; pasien belum dapat BAK sejak 12 jam, palpasi simfisis pubis menunjukkan distensi buli kistik tegang dengan nyeri tekan positif dan perkusi dari atas ke bawah redup/pekak setinggi 3 jari di bawah umbilikus; nyeri ketok CVA kanan dan kiri negatif; inspeksi kedua kaki normal serta palpasi atas tibia, belakang maleolus medial, dan dorsum pedis pitting edema negatif. Kesimpulan: Retensi Urin Akut dengan distensi vesika urinaria penuh (sering akibat BPH).",
      vivaQuestion:
        "Mengapa sebelum memeriksa buli pemeriksa wajib menanyakan apakah pasien sudah BAK atau belum, dan bagaimana arah perkusi untuk menentukan tinggi buli yang distensi?",
      vivaAnswerKey:
        "Buli normal tidak teraba terutama setelah berkemih, namun pada orang sehat yang belum BAK kandung kemih yang sedang penuh fisiologis dapat teraba/redup sehingga harus dikonfirmasi riwayat berkemihnya terlebih dahulu. Bila buli distensi, perkusi dilakukan dari atas ke bawah (dari arah umbilikus yang timpani turun menuju simfisis pubis) untuk menentukan batas atas perubahan suara menjadi redup/pekak."
    },
    {
      id: "uro-case-03",
      stationId: "pf-uronefro",
      title: "Sindrom Nefrotik dengan Pitting Edema Tungkai Bilateral Positif di 3 Lokasi",
      blindTitle: "Kasus Uronefrologi 03 - Kedua Kaki Bengkak & Urin Berbuih",
      patientName: "Tn. Fajar Nugraha",
      age: 26,
      sex: "Laki-laki",
      dob: "11 Juli 1999",
      mrn: "RM-511308",
      chiefComplaint:
        "Kedua punggung kaki dan tungkai bawah membengkak sejak 2 minggu terakhir disertai buang air kecil tampak sangat berbuih.",
      vitals: {
        bp: "126/82 mmHg",
        hr: "80 x/menit",
        rr: "18 x/menit",
        temp: "36,6 C",
        spo2: "99%"
      },
      historyBrief:
        "Bengkak awalnya disadari pada kelopak mata saat bangun pagi lalu menetap di kedua punggung kaki dan pergelangan kaki. Demam dan nyeri pinggang disangkal. Pasien terakhir BAK 45 menit lalu lancar.",
      doorInstruction:
        "Lakukan pemeriksaan fisik uronefrologi lengkap sesuai daftar tilik FKUI dan laporkan seluruh temuan klinis secara sistematis.",
      findingsByAction: {
        informed_consent:
          "Tn. Fajar menyatakan sudah BAK 45 menit lalu (urin tampak berbuih) dan menyetujui pemeriksaan fisik uronefrologi.",
        inspeksi_uro:
          "Inspeksi abdomen & suprapubik: Perut tampak agak cembung ringan simetris, tidak tampak penonjolan massa flank maupun distensi suprapubik.",
        palpasi_ballottement:
          "Palpasi ginjal bimanual (balotemen): Pada puncak inspirasi dalam, ginjal kanan dan ginjal kiri tidak teraba membesar (balotemen -/-).",
        periksa_buli_suprapubik:
          "Pemeriksaan buli (pasien sudah BAK 45 menit lalu): Buli di simfisis pubis tidak teraba distensi, nyeri tekan (-), perkusi suprapubik tidak redup.",
        ketok_cva:
          "Nyeri ketok CVA (posisi duduk dari belakang): Sudut kostovertebra kanan nyeri ketok (-), sudut kostovertebra kiri nyeri ketok (-).",
        periksa_edema_pretibial:
          "Pemeriksaan edema kaki: Inspeksi membandingkan kedua kaki kiri dan kanan sekaligus tampak bengkak simetris, gambaran vena-vena punggung kaki, tendon ekstensor, dan penonjolan tulang maleolus tampak menghilang/tersamar; pada palpasi di atas tibia (+/+), di belakang maleolus medial (+/+), dan di dorsum pedis (+/+) ditemukan pitting edema jelas dengan cekungan yang lambat kembali ke normal."
      },
      expectedSummary:
        "Balotemen ginjal bimanual kanan dan kiri negatif; pasien sudah BAK, palpasi dan perkusi buli di simfisis pubis tidak ditemukan distensi maupun nyeri tekan; nyeri ketok CVA kanan dan kiri negatif; pada pemeriksaan edema kaki, inspeksi kedua kaki tampak udem simetris dengan hilangnya penonjolan vena, tendon, dan kontur maleolus, serta palpasi di 3 lokasi (di atas tibia, belakang maleolus medial, dan dorsum pedis) menunjukkan pitting edema positif bilateral (kembalinya cekungan lambat), mendukung kecurigaan Sindrom Nefrotik.",
      vivaQuestion:
        "Sebutkan apa saja yang wajib dinilai saat inspeksi dan 3 lokasi palpasi pemeriksaan edema kaki menurut daftar tilik FKUI, serta kondisi ginjal apa yang membuat balotemen ginjal teraba positif?",
      vivaAnswerKey:
        "Saat inspeksi kaki wajib dilihat vena-vena, tendon, dan penonjolan tulang dengan membandingkan kaki kiri dan kanan sekaligus. Palpasi edema wajib dilakukan di 3 daerah bertulang: (1) di atas tibia, (2) di belakang maleolus medial, dan (3) di dorsum pedis, lalu dilaporkan apakah pitting (cekungan kembali lambat, misal pada sindrom nefrotik atau gagal jantung) atau non-pitting. Normalnya ginjal tidak teraba; balotemen positif ditemukan misalnya pada hidronefrosis derajat besar atau tumor/kista ginjal."
    }
  ]
};

export const COLOK_DUBUR_STATION: StationDefinition = {
  id: "colok-dubur",
  number: 6,
  title: "Pemeriksaan Colok Dubur (Rectal Toucher)",
  shortTitle: "Colok Dubur (RT)",
  track: "Track A",
  category: "Pemeriksaan Fisik",
  durationSec: 420,
  summary:
    "Pemeriksaan anorektal dan prostat sesuai daftar tilik FKUI: informed consent empatik dengan pendampingan perawat, pasien berbaring miring kiri (LLD) atau litotomi dan menurunkan celana, cuci tangan & sarung tangan non-steril di sisi kanan pasien, inspeksi regio anal dengan membuka gluteus, jeli seluruh jari telunjuk kanan & tepi anus, tangan kiri di suprasimfisis saat insersi sambil tarik napas, nilai tonus sfingter, ampula, mukosa/benjolan intra- & ekstralumen, prostat jam 12, cek sarung tangan (feses/warna, darah, lendir), bersihkan anus dengan kasa tanpa jari pencolok, lepas handscoen, pasien berpakaian, cuci tangan, dan laporan.",
  anatomyRigKind: "rectal_dre",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Laporan Colok Dubur (Opsional)",
  essayPlaceholder:
    "Tuliskan ringkasan inspeksi regio anal, tonus sfingter, ampula & mukosa rekti (benjolan intra/ekstralumen, nyeri), prostat arah jam 12, serta temuan sarung tangan (feses/warna, darah, lendir) bila diperlukan...",
  tilikItems: [
    {
      id: "dre_01_salam",
      stepNumber: 1,
      label: "Salam dan identifikasi pasien",
      criteria:
        "Memperkenalkan diri dan melakukan identifikasi pasien dengan menanyakan nama lengkap dan tanggal lahir.",
      satisfiedByActions: ["salam_identitas"]
    },
    {
      id: "dre_02_consent_sensitif",
      stepNumber: 2,
      label: "Penjelasan tindakan, pendampingan perawat, dan informed consent",
      criteria:
        "Memberi penjelasan kepada pasien mengenai tujuan dan prosedur colok dubur, rasa kurang nyaman sementara, jaminan privasi dengan selalu didampingi perawat (chaperone), serta meminta informed consent.",
      satisfiedByActions: ["informed_consent"]
    },
    {
      id: "dre_03_posisi_privasi",
      stepNumber: 3,
      label: "Mempersilakan pasien berbaring (miring kiri/LLD atau litotomi) dan menurunkan celana",
      criteria:
        "Meminta pasien berkemih bila perlu, menutup tirai privasi, mempersilakan pasien menurunkan celana bawah, serta berbaring dalam posisi Left Lateral Decubitus (Sims) atau Litotomi.",
      satisfiedByActions: [
        "izin_buka_pakaian",
        "posisi_miring_kiri",
        "posisi_litotomi"
      ],
      requiresConsentBefore: true
    },
    {
      id: "dre_04_cuci_awal",
      stepNumber: 4,
      label: "Mencuci tangan sesuai panduan WHO dan mempersiapkan alat",
      criteria:
        "Mencuci tangan 6 langkah WHO dan mempersiapkan peralatan (sarung tangan non-steril, pelumas jeli/silikon cair, kasa/tisu, serta selimut penutup).",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "dre_05_handscoen",
      stepNumber: 5,
      label: "Menggunakan sarung tangan sesuai ukuran (pemeriksa berdiri di sisi kanan pasien)",
      criteria:
        "Mengenakan sarung tangan non-steril sesuai ukuran dengan pemeriksa berdiri di sisi kanan pasien.",
      satisfiedByActions: ["pakai_handscoen_bersih"],
      requiresHandwashBefore: true
    },
    {
      id: "dre_06_inspeksi_perianal",
      stepNumber: 6,
      label: "Inspeksi daerah regio anal dengan membuka kedua gluteus",
      criteria:
        "Membuka kedua gluteus/bokong agar regio perianal terlihat jelas, menilai kulit (kemerahan, ekskoriasi, ulkus, kondiloma), anus (simetris, tertutup), sekret (darah, lendir, nanah), hemoroid eksterna/prolaps, abses, fisura ani (luka robekan anus), fistula ani (lubang external opening), atau tumor.",
      satisfiedByActions: ["inspeksi_perianal"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["miring_kiri_lld", "dorsal_recumbent"]
    },
    {
      id: "dre_07_jeli_pelumas",
      stepNumber: 7,
      label: "Memberikan jeli pada seluruh jari telunjuk kanan dan mengoleskan di tepi anus",
      criteria:
        "Memberikan jeli pelumas hingga mengenai seluruh jari telunjuk kanan berhandscoen dan mengoleskannya di tepi anus pasien (bila jeli mengandung lidokain dapat ditunggu 1-2 menit agar tidak nyeri).",
      satisfiedByActions: ["oles_jeli_pelumas"],
      requiresHandwashBefore: true,
      requiredGlove: "clean"
    },
    {
      id: "dre_08_insersi_rektum",
      stepNumber: 8,
      label: "Tangan kiri di suprasimfisis, insersi telunjuk kanan, nilai sfingter, ampula, mukosa, benjolan intra/ekstralumen, & nyeri",
      criteria:
        "Meletakkan tangan kiri di daerah suprasimfisis, meminta pasien menarik napas saat telunjuk kanan masuk ke anus, lalu menilai: (a) tonus sfingter ani (jepitan kuat/baik atau lemah), (b) ampula rekti (kolaps atau tidak kolaps), (c) mukosa rektum 360 derajat (licin/kasar, benjolan), (d) bila ada benjolan: sirkuler/jam berapa, rapuh/tidak, jarak dari anocutaneous line, konsistensi, mobilitas, (f) benjolan lain di luar lumen, serta (g) nyeri tekan dan arah jam berapa.",
      satisfiedByActions: ["insersi_evaluasi_rektum"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["miring_kiri_lld", "dorsal_recumbent"],
      mustComeAfterTilikIds: ["dre_06_inspeksi_perianal", "dre_07_jeli_pelumas"]
    },
    {
      id: "dre_09_evaluasi_prostat",
      stepNumber: 9,
      label: "Penilaian prostat arah jam 12 (pole atas, nodul/konsistensi, simetrisitas, sulkus medianus, nyeri)",
      criteria:
        "Meraba prostat di arah jam 12 untuk menilai keterabaan pole atas, ada tidaknya nodul atau konsistensi keras vs kenyal, ukuran/simetrisitas lobus kanan-kiri, sulkus medianus, mobilitas, serta nyeri tekan (pada perempuan menilai serviks uterus).",
      satisfiedByActions: ["evaluasi_prostat"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["miring_kiri_lld", "dorsal_recumbent"],
      mustComeAfterTilikIds: ["dre_08_insersi_rektum"]
    },
    {
      id: "dre_10_cek_handscoen_kasa",
      stepNumber: 10,
      label: "Mengeluarkan jari, memeriksa sarung tangan (feses/warna, darah, lendir), dan membersihkan anus",
      criteria:
        "Mengeluarkan jari telunjuk kanan, memeriksa sarung tangan terhadap feses (dan warnanya), darah, serta lendir, lalu membersihkan anus pasien dengan kasa atau tisu (tanpa memakai jari tangan yang digunakan mencolok).",
      satisfiedByActions: ["cek_handscoen_bersihkan_anus"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["dre_08_insersi_rektum"]
    },
    {
      id: "dre_11_lepas_cuci_akhir",
      stepNumber: 11,
      label: "Melepas sarung tangan dan mencuci tangan akhir",
      criteria:
        "Melepas sarung tangan secara terbalik ke tempat sampah medis dan mencuci tangan 6 langkah WHO setelah pemeriksaan.",
      satisfiedByActions: ["lepas_handscoen", "cuci_tangan_akhir"],
      mustComeAfterTilikIds: ["dre_10_cek_handscoen_kasa"]
    },
    {
      id: "dre_12_laporan_penutup",
      stepNumber: 12,
      label: "Mempersilakan memakai celana kembali ke meja periksa, menjelaskan hasil, dan menulis/menyampaikan laporan",
      criteria:
        "Mempersilakan pasien memakai celana kembali dan ke meja periksa, menjelaskan hasil pemeriksaan kepada pasien, serta menyampaikan laporan lengkap hasil colok dubur.",
      satisfiedByActions: ["edukasi_penutup"],
      mustComeAfterTilikIds: ["dre_10_cek_handscoen_kasa"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Menyapa, memperkenalkan diri, dan menanyakan nama lengkap serta tanggal lahir",
      shortLabel: "Salam & Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien menjawab salam dan memverifikasi nama lengkap serta tanggal lahirnya."
    },
    {
      id: "informed_consent",
      label: "Menjelaskan prosedur colok dubur secara empatik (didampingi perawat/chaperone) dan meminta informed consent",
      shortLabel: "Consent RT & Perawat Pendamping",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Dengan didampingi perawat dan jaminan privasi, pasien memahami tujuan pemeriksaan colok dubur serta menyatakan setuju."
    },
    {
      id: "izin_buka_pakaian",
      label: "Meminta pasien berkemih dahulu bila perlu, menurunkan celana bawah, dan menutup tirai/selimut privasi",
      shortLabel: "Turunkan Celana & Tirai Privasi",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      setsExposure: true,
      setsDrape: true,
      clinicalReadout:
        "Tirai privasi ditutup rapat, pasien telah menurunkan celana bawah seperlunya dengan selimut penutup."
    },
    {
      id: "posisi_miring_kiri",
      label: "Mempersilakan pasien berbaring miring kiri dengan tungkai kanan fleksi (Left Lateral Decubitus / Sims)",
      shortLabel: "Posisi Miring Kiri (LLD)",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "miring_kiri_lld",
      clinicalReadout:
        "Pasien berbaring miring kiri membelakangi pemeriksa dengan lutut kanan ditekuk ke arah dada (posisi Sims/LLD)."
    },
    {
      id: "posisi_litotomi",
      label: "Mempersilakan pasien berbaring telentang kedua lutut-panggul fleksi terbuka (Litotomi / Dorsal Recumbent)",
      shortLabel: "Posisi Litotomi",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "dorsal_recumbent",
      clinicalReadout:
        "Pasien berada pada posisi litotomi / dorsal recumbent sehingga regio perianal dan suprasimfisis mudah diakses."
    },
    {
      id: "posisi_telentang_datar_salah",
      label: "Membiarkan pasien berbaring telentang lurus datar (Supine biasa)",
      shortLabel: "Telentang Lurus Datar",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang lurus; regio perianal tertutup rapat oleh kedua paha sehingga akses pemeriksaan tidak adekuat."
    },
    {
      id: "cuci_tangan_awal",
      label: "Mencuci tangan 6 langkah WHO dan mempersiapkan alat (sarung tangan non-steril, jeli pelumas, kasa/tisu)",
      shortLabel: "Cuci Tangan & Siapkan Alat",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      clinicalReadout:
        "Tangan bersih sesuai 6 langkah WHO; sarung tangan non-steril, jeli pelumas, selimut, dan kasa/tisu telah siap."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Menggunakan sarung tangan non-steril sesuai ukuran (pemeriksa berdiri di sisi kanan pasien)",
      shortLabel: "Pakai Handscoen (Kanan Pasien)",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      setsGlove: "clean",
      clinicalReadout:
        "Kedua tangan mengenakan sarung tangan bersih sesuai ukuran; pemeriksa berdiri di sisi kanan pasien."
    },
    {
      id: "inspeksi_perianal",
      label: "Membuka kedua gluteus untuk inspeksi regio anal (kulit, anus, sekret, hemoroid, abses, ulkus, fisura, fistula, tumor)",
      shortLabel: "Buka Gluteus & Inspeksi Regio Anal",
      category: "pemeriksaan",
      sceneTarget: "perianal_rectum",
      toolUsed: "none",
      clinicalReadout:
        "Kedua gluteus dibuka lembut agar seluruh regio perianal dan tepi lubang anus terlihat jelas."
    },
    {
      id: "oles_jeli_pelumas",
      label: "Memberikan jeli pelumas mengenai seluruh jari telunjuk kanan dan mengoleskannya di tepi anus",
      shortLabel: "Jeli Seluruh Telunjuk & Tepi Anus",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "lubricant_gel",
      clinicalReadout:
        "Seluruh jari telunjuk kanan berhandscoen dan tepi anus pasien telah diolesi jeli pelumas secara merata."
    },
    {
      id: "insersi_evaluasi_rektum",
      label: "Tangan kiri di suprasimfisis, insersi telunjuk kanan saat pasien tarik napas, nilai sfingter ani, ampula, mukosa, benjolan intra/ekstralumen, & nyeri",
      shortLabel: "Insersi & Nilai Lumen Rektum",
      category: "pemeriksaan",
      sceneTarget: "perianal_rectum",
      toolUsed: "none",
      clinicalReadout:
        "Tangan kiri diletakkan di daerah suprasimfisis; saat pasien menarik napas/mengejan ringan, telunjuk kanan masuk menilai jepitan sfingter ani, ampula rekti, mukosa 360 derajat, benjolan intra/ekstralumen, dan nyeri tekan."
    },
    {
      id: "evaluasi_prostat",
      label: "Meraba prostat arah jam 12 (pole atas, nodul/konsistensi, simetrisitas lobus, sulkus medianus, mobilitas, & nyeri tekan)",
      shortLabel: "Evaluasi Prostat Jam 12",
      category: "pemeriksaan",
      sceneTarget: "prostate_anterior",
      toolUsed: "none",
      clinicalReadout:
        "Jari telunjuk meraba dinding anterior rektum arah jam 12 untuk menilai pole atas, konsistensi, nodul, simetrisitas kedua lobus, sulkus medianus, dan nyeri tekan."
    },
    {
      id: "cek_handscoen_bersihkan_anus",
      label: "Mengeluarkan telunjuk kanan, memeriksa sarung tangan (feses/warna, darah, lendir), & membersihkan anus dengan kasa/tisu (tanpa jari pencolok)",
      shortLabel: "Cek Handscoen & Bersihkan Anus",
      category: "pemeriksaan",
      sceneTarget: "perianal_rectum",
      toolUsed: "none",
      clinicalReadout:
        "Jari telunjuk kanan dikeluarkan, sarung tangan diamati terhadap feses/warnanya, darah, dan lendir, lalu anus pasien dibersihkan memakai kasa/tisu bersih tanpa menggunakan jari yang dipakai mencolok."
    },
    {
      id: "lepas_handscoen",
      label: "Melepas sarung tangan secara terbalik dan membuang ke tempat sampah medis",
      shortLabel: "Lepas Handscoen",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      setsGlove: "bare",
      toolUsed: "none",
      clinicalReadout:
        "Sarung tangan bekas pakai dilepas secara terbalik ke tempat sampah infeksius."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Mencuci tangan 6 langkah WHO setelah melepas sarung tangan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      toolUsed: "none",
      clinicalReadout:
        "Tangan dicuci bersih dengan sabun dan air mengalir sesuai 6 langkah WHO."
    },
    {
      id: "edukasi_penutup",
      label: "Mempersilakan pasien memakai celana kembali ke meja periksa, menjelaskan hasil, dan menyampaikan laporan lengkap",
      shortLabel: "Pakai Celana & Laporan Hasil",
      category: "penutup",
      sceneTarget: "chair_dialog",
      setsExposure: false,
      setsDrape: false,
      toolUsed: "none",
      clinicalReadout:
        "Pasien telah memakai celana kembali dan duduk di meja periksa; pemeriksa menjelaskan hasil kepada pasien serta menyampaikan laporan lengkap colok dubur."
    }
  ],
  cases: [
    {
      id: "dre-case-01",
      stationId: "colok-dubur",
      title: "Benign Prostatic Hyperplasia (BPH)",
      blindTitle: "Kasus Colok Dubur 01 - Gangguan Pancaran Berkemih",
      patientName: "Tn. Bambang Sudibyo",
      age: 64,
      sex: "Laki-laki",
      dob: "12 April 1961",
      mrn: "RM-620114",
      chiefComplaint:
        "Pancaran buang air kecil melemah, harus mengedan saat mulai berkemih, dan terbangun 4 kali tiap malam sejak 6 bulan terakhir.",
      vitals: {
        bp: "132/82 mmHg",
        hr: "78 x/menit",
        rr: "18 x/menit",
        temp: "36,6 C"
      },
      historyBrief:
        "Keluhan kencing berdarah, demam, penurunan berat badan, maupun riwayat keganasan keluarga disangkal. Pasien belum pernah dipasang kateter sebelumnya.",
      doorInstruction:
        "Lakukan pemeriksaan colok dubur sesuai daftar tilik FKUI pada pasien ini dan laporkan temuan regio anal, rektum, prostat, serta sarung tangan.",
      findingsByAction: {
        inspeksi_perianal:
          "Inspeksi regio anal (kedua gluteus dibuka): Kulit perianal tenang tanpa ekskoriasi/ulkus/kondiloma, anus simetris tertutup, sekret darah/lendir/nanah (-), hemoroid eksterna (-), abses (-), fisura ani (-), lubang fistula eksterna (-), tumor eksternal (-).",
        insersi_evaluasi_rektum:
          "Penilaian lumen rektum (tangan kiri di suprasimfisis): Tonus sfingter ani jepitan kuat/baik, ampula rekti tidak kolaps, mukosa rektum 360 derajat teraba licin, benjolan intralumen (-), benjolan lain di luar lumen selain penonjolan prostat anterior (-), nyeri tekan di seluruh arah jam (-).",
        evaluasi_prostat:
          "Prostat (arah jam 12): Membesar simetris pada lobus kanan dan kiri, konsistensi kenyal elastis (seperti ujung hidung), permukaan licin rata tanpa nodul keras, sulkus medianus mendatar/terdesak, pole atas tidak teraba/tidak tercapai oleh ujung jari pemeriksa, mukosa di atasnya masih mobil, nyeri tekan (-).",
        cek_handscoen_bersihkan_anus:
          "Sarung tangan: Tampak sedikit feses warna kuning kecoklatan normal, darah (-), lendir (-). Anus pasien dibersihkan dengan kasa/tisu bersih tanpa menggunakan jari yang dipakai mencolok."
      },
      expectedSummary:
        "Inspeksi regio anal dengan membuka gluteus normal tanpa fisura, fistula, ulkus, maupun hemoroid eksterna; tonus sfingter ani jepitan kuat/baik, ampula rekti tidak kolaps, mukosa rektum licin tanpa benjolan intralumen maupun ekstralumen lain, nyeri tekan negatif; prostat arah jam 12 membesar simetris, konsistensi kenyal, permukaan rata tanpa nodul, sulkus medianus mendatar, pole atas tidak teraba karena prostat membesar, nyeri tekan negatif; pada sarung tangan tampak feses kuning kecoklatan normal, darah negatif, lendir negatif. Kesan mengarah pada Benign Prostatic Hyperplasia (BPH).",
      vivaQuestion:
        "Sebutkan 6 komponen wajib deskripsi kelenjar prostat serta 3 komponen wajib pemeriksaan sarung tangan setelah jari dikeluarkan pada colok dubur sesuai daftar tilik FKUI!",
      vivaAnswerKey:
        "Enam komponen prostat: (1) bentuk/ukuran dan simetrisitas lobus kanan-kiri, (2) sulkus medianus di garis tengah, (3) konsistensi (kenyal seperti ujung hidung/eminensia tenar vs keras seperti batu), (4) permukaan (licin rata vs nodul/berbenjol), (5) batas/pole atas (teraba jelas atau tidak tercapai jari), dan (6) nyeri tekan. Tiga komponen sarung tangan: (1) feses beserta warnanya, (2) darah, dan (3) lendir."
    },
    {
      id: "dre-case-02",
      stationId: "colok-dubur",
      title: "Suspek Karsinoma Prostat (Keras Berbenjol Asimetris)",
      blindTitle: "Kasus Colok Dubur 02 - Sulit Berkemih & Penurunan BB",
      patientName: "Tn. Darmawan",
      age: 71,
      sex: "Laki-laki",
      dob: "27 September 1954",
      mrn: "RM-620489",
      chiefComplaint:
        "Sulit buang air kecil makin memberat sejak 4 bulan disertai nyeri pegal tulang pinggang bawah dan berat badan turun 6 kg.",
      vitals: {
        bp: "138/84 mmHg",
        hr: "82 x/menit",
        rr: "18 x/menit",
        temp: "36,7 C"
      },
      historyBrief:
        "Pasien pernah mengeluh urin kemerahan satu kali bulan lalu tanpa nyeri kolik. Kakak kandung pasien memiliki riwayat kanker prostat.",
      doorInstruction:
        "Lakukan pemeriksaan colok dubur secara sistematis sesuai daftar tilik FKUI dan laporkan karakteristik kelainan yang Anda temukan.",
      findingsByAction: {
        inspeksi_perianal:
          "Inspeksi regio anal (kedua gluteus dibuka): Kulit sekitar anus normal tanpa tanda inflamasi/ulkus, anus tertutup simetris, sekret (-), hemoroid eksterna (-), fisura/fistula (-), tumor eksternal (-).",
        insersi_evaluasi_rektum:
          "Penilaian lumen rektum (tangan kiri di suprasimfisis): Tonus sfingter ani jepitan baik, ampula rekti tidak kolaps, mukosa dinding posterior-lateral licin tanpa tumor intralumen, dinding anterior arah jam 11-1 teraba kaku kurang mobil, benjolan ekstralumen lain (-), nyeri tekan (-).",
        evaluasi_prostat:
          "Prostat (arah jam 12): Membesar asimetris dominan lobus kanan, konsistensi keras seperti batu (stony hard), teraba nodul multipel berbenjol ireguler, sulkus medianus menghilang/obliterasi, pole atas meluas tidak teraba, mobilitas berkurang, nyeri tekan (-).",
        cek_handscoen_bersihkan_anus:
          "Sarung tangan: Sedikit feses kuning kecoklatan, darah (-), lendir (-). Tepi anus dibersihkan dengan kasa bersih tanpa menggunakan jari pencolok."
      },
      expectedSummary:
        "Inspeksi regio anal normal; tonus sfingter ani jepitan baik, ampula rekti tidak kolaps, mukosa posterior-lateral licin tanpa massa intralumen; pada palpasi prostat arah jam 12 teraba pembesaran asimetris, konsistensi keras seperti batu, permukaan berbenjol dengan nodul multipel, sulkus medianus menghilang, pole atas tidak teraba, kurang mobil, dan nyeri tekan negatif; pada sarung tangan feses kecoklatan normal tanpa darah maupun lendir. Temuan sangat curiga ke arah Karsinoma Prostat.",
      vivaQuestion:
        "Apa perbedaan utama karakteristik palpasi prostat antara BPH dan suspek Karsinoma Prostat, serta struktur apa yang dinilai di arah jam 12 bila pemeriksaan colok dubur dilakukan pada pasien perempuan?",
      vivaAnswerKey:
        "Pada BPH pembesaran prostat simetris, permukaan licin rata, dan konsistensi kenyal seperti ujung hidung; sedangkan pada Karsinoma Prostat pembesaran asimetris, permukaan berbenjol/nodul multipel, konsistensi keras seperti batu (stony hard), sulkus medianus sering hilang, dan mobilitas berkurang. Pada pasien perempuan, perabaan dinding anterior arah jam 12 menilai porsio/serviks uterus."
    },
    {
      id: "dre-case-03",
      stationId: "colok-dubur",
      title: "Hemoroid Interna dengan Prostat Normal",
      blindTitle: "Kasus Colok Dubur 03 - BAB Menetes Darah Segar",
      patientName: "Tn. Aditya Nugroho",
      age: 36,
      sex: "Laki-laki",
      dob: "05 Juli 1989",
      mrn: "RM-620732",
      chiefComplaint:
        "Buang air besar disertai tetesan darah merah segar di akhir defekasi sejak 3 minggu lalu tanpa rasa nyeri tajam.",
      vitals: {
        bp: "120/78 mmHg",
        hr: "76 x/menit",
        rr: "16 x/menit",
        temp: "36,5 C"
      },
      historyBrief:
        "Pasien sering duduk lama dan jarang makan serat. Kadang teraba benjolan lunak keluar saat mengejan keras yang masuk kembali sendiri setelah selesai BAB.",
      doorInstruction:
        "Lakukan pemeriksaan colok dubur sesuai daftar tilik FKUI dan laporkan hasil pemeriksaan anorektal, prostat, serta sarung tangan.",
      findingsByAction: {
        inspeksi_perianal:
          "Inspeksi regio anal (kedua gluteus dibuka): Kulit perianal utuh tanpa ulkus, fisura ani, maupun lubang fistula; saat pasien diminta mengejan ringan tampak prolaps bantalan vaskular kebiruan di arah jam 3 dan jam 7 yang masuk kembali spontan saat berhenti mengejan.",
        insersi_evaluasi_rektum:
          "Penilaian lumen rektum (tangan kiri di suprasimfisis): Tonus sfingter ani jepitan kuat/baik, ampula rekti tidak kolaps berisi sedikit feses lunak, mukosa rektum licin tanpa massa tumor keras/rapuh, teraba penebalan bantalan mukosa lunak kompresibel di atas linea dentata arah jam 3 dan jam 7 (~2 cm dari anocutaneous line), benjolan ekstralumen (-), nyeri tekan (-).",
        evaluasi_prostat:
          "Prostat (arah jam 12): Ukuran normal simetris lobus kanan dan kiri, konsistensi kenyal, permukaan licin rata tanpa nodul, sulkus medianus teraba jelas di garis tengah, pole atas teraba jelas, nyeri tekan (-).",
        cek_handscoen_bersihkan_anus:
          "Sarung tangan: Tampak feses kuning kecoklatan disertai bercak darah merah segar (+), lendir (-). Anus dibersihkan dengan kasa/tisu bersih tanpa menggunakan jari pencolok."
      },
      expectedSummary:
        "Inspeksi regio anal tampak prolaps bantalan hemoroid di arah jam 3 dan 7 saat mengejan yang masuk kembali spontan (grade II), tanpa fisura maupun fistula; tonus sfingter ani jepitan baik, ampula rekti tidak kolaps, mukosa rektum licin tanpa massa padat maupun benjolan ekstralumen, nyeri tekan negatif; prostat arah jam 12 ukuran normal simetris, kenyal, permukaan licin tanpa nodul, sulkus medianus dan pole atas teraba jelas, nyeri tekan negatif; pada sarung tangan tampak feses kuning kecoklatan dengan darah merah segar positif dan lendir negatif. Kesimpulan: Hemoroid Interna Grade II dengan prostat normal.",
      vivaQuestion:
        "Mengapa saat membersihkan anus pasien dengan kasa/tisu setelah mengeluarkan jari, pemeriksa tidak boleh menggunakan jari telunjuk kanan yang baru dipakai mencolok?",
      vivaAnswerKey:
        "Karena jari telunjuk kanan berhandscoen yang baru keluar dari rektum terkontaminasi feses, darah, atau sekret intralumen; menggunakan jari tersebut akan malah mengotori kulit perianal pasien, sehingga pembersihan dilakukan memakai kasa/tisu bersih yang dipegang dengan jari/tangan yang bersih sebelum melepas sarung tangan."
    },
    {
      id: "dre-case-04",
      stationId: "colok-dubur",
      title: "Suspek Karsinoma Rekti Distal (Massa Intralumen Rapuh Mudah Berdarah)",
      blindTitle: "Kasus Colok Dubur 04 - BAB Berdarah Lendir & Perubahan Pola BAB",
      patientName: "Tn. Gunawan Wibowo",
      age: 62,
      sex: "Laki-laki",
      dob: "18 Februari 1963",
      mrn: "RM-621045",
      chiefComplaint:
        "Buang air besar bercampur darah merah gelap dan lendir sejak 3 bulan terakhir disertai tinja mengecil seperti kotoran kambing dan berat badan turun 7 kg.",
      vitals: {
        bp: "124/78 mmHg",
        hr: "86 x/menit",
        rr: "18 x/menit",
        temp: "36,7 C"
      },
      historyBrief:
        "Pasien sering merasa BAB tidak tuntas (tenesmus). Keluhan gangguan pancaran buang air kecil disangkal.",
      doorInstruction:
        "Lakukan pemeriksaan colok dubur lengkap sesuai daftar tilik FKUI dan deskripsikan secara rinci karakteristik benjolan serta temuan sarung tangan.",
      findingsByAction: {
        inspeksi_perianal:
          "Inspeksi regio anal (kedua gluteus dibuka): Kulit perianal tampak agak pucat tanpa fisura ani, fistula, maupun hemoroid eksterna; anus tertutup simetris, tampak sedikit bercak lendir kemerahan di tepi anus.",
        insersi_evaluasi_rektum:
          "Penilaian lumen rektum (tangan kiri di suprasimfisis): Tonus sfingter ani jepitan masih baik, ampula rekti menyempit/tidak kolaps; pada mukosa rektum teraba massa/benjolan intralumen tidak sirkuler penuh melainkan menempati arah jam 4 sampai jam 9, tepi bawah berjarak 4 cm dari anocutaneous line, permukaan kasar berbenjol-benjol (noduler), konsistensi keras, rapuh mudah berdarah saat tersentuh, terfiksasi (immobile) ke dinding rektum, benjolan ekstralumen terpisah (-), nyeri tekan ringan di arah jam 6 (+).",
        evaluasi_prostat:
          "Prostat (arah jam 12): Ukuran normal simetris kanan-kiri, konsistensi kenyal, permukaan licin rata tanpa nodul, sulkus medianus teraba jelas, pole atas teraba jelas, nyeri tekan (-).",
        cek_handscoen_bersihkan_anus:
          "Sarung tangan: Tampak sedikit feses kecoklatan gelap disertai darah merah gelap (+) dan lendir (+). Anus dibersihkan menggunakan kasa/tisu bersih tanpa memakai jari telunjuk pencolok."
      },
      expectedSummary:
        "Inspeksi regio anal tanpa fisura/hemoroid eksterna dengan sedikit lendir kemerahan; tonus sfingter ani baik, ampula rekti menyempit; pada mukosa rektum teraba benjolan intralumen di arah jam 4-9 berjarak 4 cm dari anocutaneous line, permukaan kasar berbenjol, konsistensi keras, rapuh mudah berdarah, immobile/terfiksasi dengan nyeri tekan ringan jam 6; prostat arah jam 12 normal simetris, kenyal, tanpa nodul, pole atas teraba; pada sarung tangan tampak feses kecoklatan disertai darah positif dan lendir positif. Kesimpulan sangat curiga Karsinoma Rekti Distal.",
      vivaQuestion:
        "Apabila pada pemeriksaan colok dubur teraba suatu benjolan di mukosa rektum, parameter apa saja yang wajib dilaporkan secara lengkap menurut daftar tilik dan penyamaan persepsi FKUI?",
      vivaAnswerKey:
        "Parameter wajib benjolan rektum meliputi: (1) apakah benjolan intralumen atau ekstralumen, (2) lokasi melingkar sirkuler atau terletak pada arah jam berapa, (3) jarak tepi bawah benjolan dari anocutaneous line (cm), (4) permukaan (halus/kasar, jumlah nodul), (5) konsistensi (keras/lunak), (6) kerapuhan (rapuh mudah berdarah atau tidak), (7) mobilitas (mobil atau immobile/terfiksasi), serta (8) ada tidaknya nyeri tekan dan arah jamnya."
    }
  ]
};

export const NGT_STATION: StationDefinition = {
  id: "ngt",
  number: 7,
  title: "Pemasangan Pipa Nasogastrik (NGT)",
  shortTitle: "Pemasangan NGT",
  track: "Track A",
  category: "Prosedur & Bedah",
  durationSec: 420,
  summary:
    "Prosedur pemasangan pipa nasogastrik dewasa (14-18 Fr, utamakan 18 Fr) sesuai daftar tilik FKUI: posisi duduk/Semi-Fowler atau berbaring terlentang, cuci tangan & cek alat lengkap di nierbeken, sarung tangan non-steril, handuk di dada, cek patensi nostril & buka paket NGT, pengukuran NEX (tengah telinga - puncak hidung - pertengahan xifoideus & umbilikus) ditandai Micropore dan diulangi sekali lagi, lubrikasi 15 cm dengan air/lubrikan larut air (dilarang vaselin), insersi hingga tanda sambil menelan (tarik segera bila sianosis/distres napas), verifikasi insuflasi udara 20-30 mL (atau 10 mL bila spuit 10 cc) + auskultasi di atas lambung, fiksasi plester butterfly di hidung & pipi tanpa menyumbat hidung, tutup/sambung konektor, lepas handscoen, cuci tangan, dan edukasi (panggil bila muntah/sesak, ganti tiap 3-7 hari).",
  anatomyRigKind: "nasogastric_ngt",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Prosedur Pemasangan NGT (Opsional)",
  essayPlaceholder:
    "Tuliskan catatan ukuran pipa NGT, kedalaman insersi NEX (cm), hasil verifikasi auskultasi udara lambung, serta edukasi pasien bila diperlukan...",
  tilikItems: [
    {
      id: "ngt_01_salam",
      stepNumber: 1,
      label: "Salam dan identifikasi pasien",
      criteria:
        "Memperkenalkan diri serta melakukan identifikasi pasien dengan menanyakan nama lengkap dan tanggal lahir.",
      satisfiedByActions: ["salam_identitas"]
    },
    {
      id: "ngt_02_consent",
      stepNumber: 2,
      label: "Penjelasan tindakan pemasangan NGT dan informed consent",
      criteria:
        "Memberi penjelasan mengenai tujuan dan tahapan pemasangan pipa lambung lewat hidung, rasa kurang nyaman sementara, panduan menelan, serta meminta informed consent.",
      satisfiedByActions: ["informed_consent"]
    },
    {
      id: "ngt_03_posisi",
      stepNumber: 3,
      label: "Posisi pasien duduk / Semi-Fowler atau berbaring terlentang & handuk di dada",
      criteria:
        "Meminta pasien duduk (Semi-Fowler) atau berbaring terlentang (bila anak terlentang: kedua lengan di atas kepala, kepala agak fleksi) serta meletakkan handuk di dada pasien untuk mengantisipasi muntah.",
      satisfiedByActions: ["posisi_semi_fowler", "posisi_telentang_datar_ngt"],
      requiresConsentBefore: true
    },
    {
      id: "ngt_04_cuci_alat",
      stepNumber: 4,
      label: "Cuci tangan WHO dan memeriksa peralatan lengkap di nierbeken",
      criteria:
        "Mencuci tangan dengan sabun/air mengalir atau handrub 6 langkah WHO, serta memeriksa peralatan di nierbeken (NGT dewasa 14-18 Fr utamakan 18 Fr, air hangat/lubrikan larut air, spuit 20-30 cc atau 10 cc, plester kecil penanda & 2 plester besar fiksasi, stetoskop dikalungkan, handuk, sarung tangan non-steril).",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "ngt_05_handscoen",
      stepNumber: 5,
      label: "Memakai sarung tangan non-steril",
      criteria:
        "Mengenakan sarung tangan pemeriksaan non-steril pada kedua tangan.",
      satisfiedByActions: ["pakai_handscoen_bersih"],
      requiresHandwashBefore: true
    },
    {
      id: "ngt_06_patensi_hidung",
      stepNumber: 6,
      label: "Memeriksa lubang hidung (nostril) dan membuka paket pipa NGT",
      criteria:
        "Memeriksa kedua lubang hidung untuk memilih nostril yang paling paten (serta memastikan tidak ada trauma wajah berat / fraktur basis kranii), lalu membuka paket pipa nasogastrik.",
      satisfiedByActions: ["cek_patensi_hidung"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["semi_fowler", "telentang_datar", "duduk_pemeriksaan"]
    },
    {
      id: "ngt_07_ukur_nex",
      stepNumber: 7,
      label: "Mengukur panjang NGT (tengah telinga - puncak hidung - antara xifoideus & umbilikus) + ulangi sekali lagi",
      criteria:
        "Mengukur panjang pipa dari tengah telinga ke puncak hidung lalu diteruskan ke titik tengah antara processus xiphoideus dan umbilikus, menandai dengan plester Micropore, serta mengulangi pengukuran sekali lagi.",
      satisfiedByActions: ["ukur_panjang_nex"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["semi_fowler", "telentang_datar", "duduk_pemeriksaan"],
      mustComeAfterTilikIds: ["ngt_06_patensi_hidung"]
    },
    {
      id: "ngt_08_lubrikasi",
      stepNumber: 8,
      label: "Mencelupkan/melicinkan 15 cm pertama ujung pipa dengan air atau lubrikan larut air",
      criteria:
        "Melicinkan 15 cm pertama ujung NGT ke dalam air hangat atau lubrikan yang larut dalam air; dilarang menggunakan gel non-larut air atau vaselin karena membahayakan bila masuk ke paru dan dapat menyumbat pipa.",
      satisfiedByActions: ["lubrikasi_ujung_ngt"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["ngt_07_ukur_nex"]
    },
    {
      id: "ngt_09_insersi",
      stepNumber: 9,
      label: "Insersi melalui nostril sampai tanda Micropore sambil menelan (tarik segera bila sianosis/masalah respirasi)",
      criteria:
        "Memasukkan ujung pipa melalui nostril terpilih sampai mencapai tanda Micropore (pasien dewasa diminta menelan / diberi minum air bila perlu; tarik pipa segera bila pasien mengalami sianosis atau masalah respirasi).",
      satisfiedByActions: ["insersi_ngt_menelan"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["semi_fowler", "telentang_datar", "duduk_pemeriksaan"],
      mustComeAfterTilikIds: ["ngt_07_ukur_nex", "ngt_08_lubrikasi"]
    },
    {
      id: "ngt_10_verifikasi",
      stepNumber: 10,
      label: "Verifikasi posisi ujung pipa di lambung (semprot udara spuit & auskultasi di atas lambung)",
      criteria:
        "Menyemprotkan udara spuit sebanyak 20-30 mL pada dewasa (atau 10 mL bila spuit 10 cc; bayi 1-2 mL, anak 3-5 mL) ke dalam NGT sambil mendengarkan suara udara di atas lambung/epigastrium dengan stetoskop (bila tidak di lambung segera tarik dan pasang ulang).",
      satisfiedByActions: ["verifikasi_epigastrium"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["semi_fowler", "telentang_datar", "duduk_pemeriksaan"],
      mustComeAfterTilikIds: ["ngt_09_insersi"]
    },
    {
      id: "ngt_11_fiksasi",
      stepNumber: 11,
      label: "Fiksasi plester kupu-kupu di hidung & pipi tanpa menyumbat hidung serta tutup/sambung ujung pipa",
      criteria:
        "Memfiksasi pipa dengan plester kupu-kupu (butterfly) menempel pada hidung dan tulang pipi dengan hati-hati agar tidak menyumbat lubang hidung, lalu menutup ujung pipa bila tidak segera digunakan atau menyambungkan ke konektor.",
      satisfiedByActions: ["fiksasi_plester_ngt"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["ngt_10_verifikasi"]
    },
    {
      id: "ngt_12_penutup",
      stepNumber: 12,
      label: "Merapikan alat, melepas sarung tangan, cuci tangan akhir, dan edukasi pascatindakan",
      criteria:
        "Merapikan alat, melepas dan membuang sarung tangan ke tempatnya, mencuci tangan 6 langkah WHO, serta mengedukasi pasien (segera panggil petugas bila muntah/sesak dan penggantian selang NGT setiap 3-7 hari).",
      satisfiedByActions: ["lepas_handscoen", "cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["ngt_11_fiksasi"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Menyapa, memperkenalkan diri, dan verifikasi nama lengkap serta tanggal lahir",
      shortLabel: "Salam & Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien merespons sapaan dan mengonfirmasi nama lengkap serta tanggal lahirnya."
    },
    {
      id: "informed_consent",
      label: "Menjelaskan tujuan serta tahapan pemasangan NGT dan meminta informed consent",
      shortLabel: "Informed Consent NGT",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien memahami prosedur pemasangan selang lambung lewat hidung dan menyetujui tindakan."
    },
    {
      id: "posisi_semi_fowler",
      label: "Memposisikan pasien duduk / Semi-Fowler 45 derajat dan meletakkan handuk di dada (antisipasi muntah)",
      shortLabel: "Posisi Semi-Fowler & Handuk Dada",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "semi_fowler",
      clinicalReadout:
        "Pasien diposisikan duduk / Semi-Fowler 45 derajat; handuk pelindung telah diletakkan di dada pasien untuk mengantisipasi muntah."
    },
    {
      id: "posisi_telentang_datar_ngt",
      label: "Meminta pasien berbaring terlentang di tempat tidur dan meletakkan handuk di dada (antisipasi muntah)",
      shortLabel: "Berbaring Terlentang & Handuk Dada",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring terlentang nyaman sesuai daftar tilik FKUI dengan handuk diletakkan di dada pasien untuk mengantisipasi kemungkinan muntah."
    },
    {
      id: "cuci_tangan_awal",
      label: "Mencuci tangan 6 langkah WHO dan memeriksa kelengkapan alat di nierbeken (NGT 14-18 Fr, air/jeli larut air, spuit, plester kecil & besar, stetoskop dikalungkan)",
      shortLabel: "Cuci Tangan & Cek Alat Nierbeken",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      clinicalReadout:
        "Tangan bersih sesuai 6 langkah WHO; NGT dewasa 18 Fr (rentang 14-18 Fr), spuit 20-30 cc, air hangat/lubrikan larut air, 1 plester kecil Micropore & 2 plester besar butterfly, handuk, dan stetoskop siap."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Memakai sarung tangan pemeriksaan non-steril",
      shortLabel: "Pakai Handscoen Non-Steril",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      setsGlove: "clean",
      clinicalReadout:
        "Kedua tangan mengenakan sarung tangan bersih non-steril."
    },
    {
      id: "cek_patensi_hidung",
      label: "Memeriksa kedua lubang hidung (nostril) memilih sisi paling paten dan membuka paket pipa NGT",
      shortLabel: "Cek Nostril & Buka Paket NGT",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "none",
      clinicalReadout:
        "Kedua lubang hidung diperiksa untuk memilih nostril paling lapang (bebas trauma wajah berat / fraktur basis kranii) dan paket pipa NGT dibuka."
    },
    {
      id: "ukur_panjang_nex",
      label: "Mengukur panjang pipa (tengah telinga - puncak hidung - titik tengah xifoideus & umbilikus), tandai Micropore, & ulangi pengukuran sekali lagi",
      shortLabel: "Ukur NEX 2x & Tandai Micropore",
      category: "pemeriksaan",
      sceneTarget: "nose_ear_xiphoid",
      toolUsed: "ngt_tube",
      clinicalReadout:
        "Panjang pipa NGT diukur dari tengah telinga ke puncak hidung diteruskan ke titik antara processus xiphoideus dan umbilikus, ditandai Micropore, dan pengukuran diulangi sekali lagi."
    },
    {
      id: "lubrikasi_ujung_ngt",
      label: "Mencelupkan/melicinkan 15 cm pertama ujung pipa NGT dengan air hangat atau lubrikan larut air",
      shortLabel: "Lubrikasi 15 cm Larut Air",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "lubricant_gel",
      clinicalReadout:
        "Sepanjang 15 cm pertama ujung pipa NGT telah dilicinkan menggunakan air hangat / lubrikan yang larut dalam air."
    },
    {
      id: "lubrikasi_vaselin_trap",
      label: "Melumasi ujung pipa NGT menggunakan Vaselin atau gel tidak larut air / minyak",
      shortLabel: "Lubrikasi Vaselin (Minyak)",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "lubricant_gel",
      isTrapAction: true,
      trapWarningNote:
        "Sesuai daftar tilik FKUI: jangan gunakan vaselin atau gel berbasis minyak karena membahayakan bila masuk ke paru (pneumonia lipoid) dan dapat menyumbat pipa NGT.",
      clinicalReadout:
        "Ujung pipa diolesi vaselin berbasis minyak."
    },
    {
      id: "insersi_ngt_menelan",
      label: "Insersi ujung pipa lewat nostril sampai tanda Micropore sambil meminta pasien menelan / minum air (pantau sianosis/respirasi)",
      shortLabel: "Insersi s.d. Tanda & Menelan",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "ngt_tube",
      addsVisualFlag: "ngt_inserted",
      clinicalReadout:
        "Pipa NGT dimasukkan melalui nostril menyusuri dasar hidung sambil meminta pasien menelan hingga mencapai tanda Micropore tanpa sianosis atau masalah respirasi."
    },
    {
      id: "verifikasi_epigastrium",
      label: "Semprotkan 20-30 mL udara spuit (atau 10 mL bila spuit 10 cc) sambil auskultasi suara udara di atas lambung & aspirasi",
      shortLabel: "Verifikasi Udara Spuit & Auskultasi Lambung",
      category: "pemeriksaan",
      sceneTarget: "epigastrium",
      toolUsed: "syringe_50",
      clinicalReadout:
        "Udara disemprotkan melalui spuit ke pipa NGT dan terdengar suara udara jelas di atas lambung pada stetoskop (disertai aspirasi cairan lambung; bila tidak di lambung pipa wajib segera ditarik dan dipasang ulang)."
    },
    {
      id: "fiksasi_plester_ngt",
      label: "Fiksasi plester kupu-kupu (butterfly) menempel di hidung dan tulang pipi tanpa menyumbat lubang hidung, lalu tutup ujung pipa / sambung konektor",
      shortLabel: "Fiksasi Butterfly Pipi-Hidung & Tutup/Sambung",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "none",
      addsVisualFlag: "ngt_fixed",
      clinicalReadout:
        "Pipa NGT terfiksasi aman dengan plester butterfly menempel pada hidung dan tulang pipi tanpa menyumbat lubang hidung pasien, lalu ujung pipa ditutup/disambungkan ke konektor."
    },
    {
      id: "lepas_handscoen",
      label: "Merapikan alat-alat dan melepas sarung tangan ke tempat sampah medis",
      shortLabel: "Rapikan Alat & Lepas Handscoen",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      setsGlove: "bare",
      toolUsed: "none",
      clinicalReadout:
        "Alat-alat dirapikan dan sarung tangan dilepas serta dibuang ke tempat sampah medis."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Mencuci tangan 6 langkah WHO setelah tindakan selesai",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      toolUsed: "none",
      clinicalReadout:
        "Tangan dicuci bersih sesuai 6 langkah WHO."
    },
    {
      id: "edukasi_penutup",
      label: "Edukasi pascatindakan: segera panggil petugas bila muntah/sesak, jangan menarik selang, & selang NGT diganti tiap 3-7 hari",
      shortLabel: "Edukasi Pascatindakan (Ganti 3-7 Hari)",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami bahwa selang NGT sudah terpasang tepat, segera memanggil petugas bila mengalami muntah atau sesak napas, serta mengetahui jadwal penggantian pipa NGT setiap 3-7 hari."
    }
  ],
  cases: [
    {
      id: "ngt-case-01",
      stationId: "ngt",
      title: "Dekompresi Lambung pada Suspek Ileus Obstruktif",
      blindTitle: "Kasus NGT 01 - Muntah Bilier & Distensi Perut",
      patientName: "Tn. Wahyu Saputra",
      age: 58,
      sex: "Laki-laki",
      dob: "16 Oktober 1967",
      mrn: "RM-730155",
      chiefComplaint:
        "Muntah cairan hijau kekuningan berulang disertai perut kembung dan belum buang angin sejak 24 jam lalu.",
      vitals: {
        bp: "124/80 mmHg",
        hr: "98 x/menit",
        rr: "20 x/menit",
        temp: "37,0 C",
        spo2: "98%"
      },
      historyBrief:
        "Pasien memiliki riwayat operasi laparotomi apendiks perforasi 5 tahun silam. Dokter jaga mengindikasikan pemasangan NGT untuk dekompresi lambung.",
      doorInstruction:
        "Lakukan pemasangan pipa nasogastrik (NGT) untuk dekompresi lambung sesuai daftar tilik FKUI secara lengkap dan aman.",
      findingsByAction: {
        cek_patensi_hidung:
          "Patensi nostril & buka paket: Lubang hidung kanan tampak lebih lapang dibanding kiri tanpa deviasi maupun tanda trauma wajah/fraktur basis kranii; paket NGT 18 Fr dibuka.",
        ukur_panjang_nex:
          "Pengukuran NEX: Jarak dari tengah telinga ke puncak hidung diteruskan ke titik tengah antara processus xiphoideus dan umbilikus terukur 56 cm pada NGT 18 Fr, ditandai plester Micropore, dan diulangi sekali lagi dengan hasil konsisten.",
        insersi_ngt_menelan:
          "Insersi NGT: Setelah 15 cm ujung pipa dilicinkan lubrikan larut air, NGT 18 Fr masuk melalui nostril kanan; pasien menelan sesuai aba-aba hingga mencapai batas Micropore 56 cm tanpa batuk hebat, sianosis, maupun distres respirasi.",
        verifikasi_epigastrium:
          "Verifikasi posisi: Insuflasi 20-30 mL udara melalui spuit menghasilkan suara desiran udara jelas di atas lambung pada auskultasi stetoskop epigastrium, disertai keluarnya 45 mL cairan lambung kehijauan (bilier).",
        fiksasi_plester_ngt:
          "Fiksasi & konektor: Pipa difiksasi plester kupu-kupu (butterfly) menempel pada hidung dan tulang pipi kanan tanpa menyumbat lubang hidung, lalu ujung pipa disambungkan ke konektor kantong drainase dekompresi."
      },
      expectedSummary:
        "Pipa NGT 18 Fr berhasil dipasang melalui nostril kanan dengan handuk di dada hingga tanda pengukuran ulang NEX 56 cm menggunakan lubrikan larut air 15 cm; posisi di lambung terkonfirmasi melalui semprotan udara spuit 20-30 mL yang terdengar jelas di atas lambung serta drainase cairan lambung kehijauan, dilanjutkan fiksasi plester butterfly di hidung dan tulang pipi tanpa menyumbat hidung, penyambungan konektor drainase, serta edukasi panggil petugas bila muntah/sesak dan ganti pipa tiap 3-7 hari.",
      vivaQuestion:
        "Sebutkan kontraindikasi mutlak pemasangan NGT melalui hidung, berapa volume udara spuit untuk verifikasi lambung pada bayi, anak, dan dewasa, serta kapan NGT harus diganti?",
      vivaAnswerKey:
        "Kontraindikasi mutlak adalah trauma wajah berat atau kecurigaan fraktur basis kranii karena risiko pipa menembus lamina kribrosa masuk ke intrakranial. Volume udara verifikasi adalah 1-2 mL pada bayi, 3-5 mL pada anak, dan 20-30 mL pada dewasa (bila hanya tersedia spuit 10 cc diperbolehkan 10 mL). Pipa NGT standar perlu diganti berkala setiap 3-7 hari dan pasien diedukasi segera melapor bila ada muntah atau sesak."
    },
    {
      id: "ngt-case-02",
      stationId: "ngt",
      title: "Akses Nutrisi Enteral pada Disfagia Neurogenik Pascastroke",
      blindTitle: "Kasus NGT 02 - Tersedak Saat Makan & Minum",
      patientName: "Ny. Sri Wahyuni",
      age: 63,
      sex: "Perempuan",
      dob: "09 Februari 1962",
      mrn: "RM-730412",
      chiefComplaint:
        "Tersedak setiap kali mencoba menelan air minum maupun bubur sejak perawatan hari ke-4 stroke iskemik.",
      vitals: {
        bp: "136/82 mmHg",
        hr: "80 x/menit",
        rr: "18 x/menit",
        temp: "36,7 C",
        spo2: "99%"
      },
      historyBrief:
        "Pasien sadar penuh (GCS E4M6V5) dan kooperatif mengikuti perintah, namun evaluasi menelan menunjukkan disfagia orofaringeal sehingga memerlukan NGT untuk nutrisi enteral dan obat oral.",
      doorInstruction:
        "Lakukan prosedur pemasangan pipa nasogastrik (NGT) untuk nutrisi enteral sesuai daftar tilik FKUI.",
      findingsByAction: {
        cek_patensi_hidung:
          "Patensi nostril & buka paket: Lubang hidung kiri lapang tanpa polip atau krusta, tidak ada trauma wajah; paket NGT dewasa dibuka.",
        ukur_panjang_nex:
          "Pengukuran NEX: Panjang pipa NGT dari tengah telinga ke puncak hidung diteruskan ke titik tengah antara processus xiphoideus dan umbilikus terukur 52 cm, ditandai Micropore, dan diulangi pengukuran sekali lagi dengan hasil sama.",
        insersi_ngt_menelan:
          "Insersi NGT: Ujung 15 cm dilicinkan air/lubrikan larut air lalu dimasukkan melalui nostril kiri; dengan gerakan menelan sesuai panduan, pipa mencapai tanda Micropore 52 cm tanpa sianosis atau masalah respirasi.",
        verifikasi_epigastrium:
          "Verifikasi posisi: Semprotan 20 mL udara melalui spuit menghasilkan suara udara tegas di atas lambung pada auskultasi epigastrium disertai aspirat 10 mL cairan lambung jernih kekuningan.",
        fiksasi_plester_ngt:
          "Fiksasi & penutupan: Pipa difiksasi plester kupu-kupu (butterfly) menempel di hidung dan tulang pipi kiri tanpa menyumbat lubang hidung, kemudian ujung pipa ditutup rapat karena pemberian nutrisi belum langsung dimulai."
      },
      expectedSummary:
        "Pipa NGT dewasa terpasang lancar melalui nostril kiri sedalam batas pengukuran ulang NEX 52 cm menggunakan lubrikan larut air 15 cm; posisi ujung di lambung terkonfirmasi melalui suara semprotan udara 20 mL di atas lambung, pipa difiksasi plester butterfly pada hidung dan tulang pipi tanpa menyumbat lubang hidung, ujung pipa ditutup rapat, serta pasien diedukasi melapor bila muntah/sesak dan jadwal penggantian NGT setiap 3-7 hari.",
      vivaQuestion:
        "Mengapa daftar tilik FKUI melarang penggunaan vaselin/minyak untuk melicinkan NGT, serta apa tindakan yang wajib segera dilakukan bila pasien mengalami sianosis atau bila ujung pipa terbukti tidak berada di lambung?",
      vivaAnswerKey:
        "Vaselin atau gel berbasis minyak dilarang karena membahayakan paru (memicu pneumonia lipoid) bila salah masuk ke saluran napas serta dapat menyumbat lumen pipa; wajib memakai air atau lubrikan larut air sepanjang 15 cm pertama. Bila saat insersi terjadi sianosis atau masalah respirasi pipa wajib segera ditarik keluar; demikian pula bila saat verifikasi ujung pipa tidak berada di lambung, segera tarik pipa dan coba pasang kembali."
    }
  ]
};
