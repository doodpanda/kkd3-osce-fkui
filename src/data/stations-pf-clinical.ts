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
    "Pemeriksaan fisik abdomen sistematis sesuai daftar tilik FKUI pada posisi telentang lutut fleksi dari sisi kanan pasien: inspeksi didahulukan oleh auskultasi sebelum perkusi (4 kuadran, batas hepar, shifting dullness) serta palpasi umum, hepar, limpa (garis Schuffner), dan titik McBurney.",
  anatomyRigKind: "abdomen_gastro",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkasan Pemeriksaan Abdomen (Opsional)",
  essayPlaceholder:
    "Tuliskan kesimpulan singkat temuan inspeksi, auskultasi, perkusi, dan palpasi abdomen bila diperlukan...",
  tilikItems: [
    {
      id: "gastro_01_salam",
      stepNumber: 1,
      label: "Salam dan identifikasi pasien",
      criteria:
        "Memperkenalkan diri serta menanyakan nama lengkap dan tanggal lahir pasien.",
      satisfiedByActions: ["salam_identitas"]
    },
    {
      id: "gastro_02_consent",
      stepNumber: 2,
      label: "Penjelasan prosedur dan informed consent",
      criteria:
        "Menjelaskan tujuan serta tahapan pemeriksaan fisik abdomen dan meminta persetujuan pasien.",
      satisfiedByActions: ["informed_consent"]
    },
    {
      id: "gastro_03_posisi_paparan",
      stepNumber: 3,
      label: "Posisi telentang lutut fleksi, berdiri di kanan pasien, dan izin buka pakaian",
      criteria:
        "Meminta pasien berbaring telentang dengan kedua lutut fleksi 30-45 derajat untuk merelaksasi otot perut, pemeriksa berdiri di sisi kanan pasien, dan meminta izin memaparkan area abdomen.",
      satisfiedByActions: ["posisi_telentang_fleksi", "izin_buka_pakaian"],
      requiresConsentBefore: true
    },
    {
      id: "gastro_04_cuci_hangat",
      stepNumber: 4,
      label: "Cuci tangan WHO dan menghangatkan telapak tangan",
      criteria:
        "Mencuci tangan 6 langkah WHO dan menggosok kedua telapak tangan agar hangat sebelum menyentuh dinding perut.",
      satisfiedByActions: ["cuci_tangan_awal", "hangatkan_tangan"]
    },
    {
      id: "gastro_05_inspeksi",
      stepNumber: 5,
      label: "Inspeksi bentuk, dinding perut, dan pergerakan abdomen",
      criteria:
        "Mengamati kontur perut (simetris, datar atau membuncit), kulit, venektasi, skar, umbilikus, serta gerak peristaltik dinding abdomen.",
      satisfiedByActions: ["inspeksi_abdomen"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi"]
    },
    {
      id: "gastro_06_auskultasi",
      stepNumber: 6,
      label: "Auskultasi bising usus periumbilikal sebelum perkusi dan palpasi",
      criteria:
        "Mendengarkan frekuensi bising usus periumbilikal (normal 5-30x/menit) serta bunyi vaskular sebelum melakukan perkusi maupun palpasi.",
      satisfiedByActions: ["auskultasi_abdomen"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi"],
      mustComeAfterTilikIds: ["gastro_05_inspeksi"]
    },
    {
      id: "gastro_07_perkusi",
      stepNumber: 7,
      label: "Perkusi 4 kuadran abdomen, batas hepar, dan shifting dullness",
      criteria:
        "Melakukan perkusi sistematis kuadran abdomen, menentukan batas paru-hepar serta liver span, dan memeriksa cairan bebas (shifting dullness) dari umbilikus ke lateral.",
      satisfiedByActions: ["perkusi_kuadran_asites", "perkusi_batas_hepar"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_08_palpasi_umum",
      stepNumber: 8,
      label: "Palpasi superfisial dan dalam seluruh regio abdomen",
      criteria:
        "Menanyakan area nyeri terlebih dahulu (diperiksa paling akhir), melakukan palpasi superfisial 1 tangan lalu palpasi dalam 2 tangan pada 9 regio sambil mengamati ekspresi wajah pasien.",
      satisfiedByActions: ["palpasi_kuadran_abdomen"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_09_hepar_limpa",
      stepNumber: 9,
      label: "Palpasi hepar parabolik dan limpa menurut garis Schuffner",
      criteria:
        "Meraba hepar dari regio iliaka kanan ke arkus kosta kanan dan epigastrium saat inspirasi dalam, dilanjutkan palpasi limpa dari SIAS kanan melewati umbilikus ke arkus kosta kiri.",
      satisfiedByActions: ["palpasi_hepar", "palpasi_limpa"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_10_mcburney",
      stepNumber: 10,
      label: "Palpasi titik McBurney (nyeri tekan, nyeri lepas, defans muskular)",
      criteria:
        "Menentukan titik McBurney pada sepertiga lateral garis SIAS kanan-umbilikus serta menilai nyeri tekan, nyeri lepas (Blumberg), dan defans muskular.",
      satisfiedByActions: ["palpasi_mcburney"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_lutut_fleksi"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    },
    {
      id: "gastro_11_penutup",
      stepNumber: 11,
      label: "Cuci tangan akhir dan pelaporan kesimpulan pemeriksaan",
      criteria:
        "Mempersilakan pasien merapikan pakaian, mencuci tangan pascapemeriksaan, serta menyampaikan kesimpulan hasil pemeriksaan fisik abdomen.",
      satisfiedByActions: ["cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["gastro_06_auskultasi"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Menyapa, memperkenalkan diri, dan verifikasi nama serta tanggal lahir",
      shortLabel: "Salam & Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien menjawab salam dan mengonfirmasi nama lengkap beserta tanggal lahirnya."
    },
    {
      id: "informed_consent",
      label: "Menjelaskan prosedur pemeriksaan abdomen dan meminta informed consent",
      shortLabel: "Informed Consent",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien memahami tujuan pemeriksaan area perut dan menyatakan bersedia diperiksa."
    },
    {
      id: "posisi_telentang_fleksi",
      label: "Meminta pasien telentang dengan lutut fleksi 30-45 derajat (berdiri di sisi kanan)",
      shortLabel: "Telentang Lutut Fleksi",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_lutut_fleksi",
      clinicalReadout:
        "Pasien berbaring telentang dengan kedua lutut ditekuk 30-45 derajat sehingga dinding otot perut rileks; pemeriksa berdiri di sisi kanan tempat tidur."
    },
    {
      id: "posisi_telentang_datar",
      label: "Meminta pasien berbaring telentang lurus datar tanpa menekuk lutut",
      shortLabel: "Telentang Lurus Datar",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang lurus datar; otot dinding perut bagian depan masih agak tegang karena kedua tungkai belum difleksikan."
    },
    {
      id: "izin_buka_pakaian",
      label: "Meminta izin mengangkat pakaian hingga area abdomen terpapar seperlunya",
      shortLabel: "Izin Buka Pakaian Perut",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      setsExposure: true,
      clinicalReadout:
        "Pasien mengizinkan dan menyingkap pakaian dari prosesus xifoideus hingga simfisis pubis dengan tetap menjaga kesopanan."
    },
    {
      id: "cuci_tangan_awal",
      label: "Mencuci tangan 6 langkah WHO dengan handrub/sabun",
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
        "Telapak tangan pemeriksa hangat sehingga tidak memicu refleks tegang dinding perut saat palpasi."
    },
    {
      id: "inspeksi_abdomen",
      label: "Inspeksi kontur abdomen, kulit, venektasi, umbilikus, dan pergerakan napas",
      shortLabel: "Inspeksi Abdomen",
      category: "pemeriksaan",
      sceneTarget: "abdomen_umbilicus",
      toolUsed: "none",
      clinicalReadout:
        "Inspeksi abdomen dilakukan dari sisi kanan dan sejajar permukaan perut pasien."
    },
    {
      id: "auskultasi_abdomen",
      label: "Auskultasi bising usus periumbilikal dan bruit arteri menggunakan stetoskop",
      shortLabel: "Auskultasi Bising Usus",
      category: "pemeriksaan",
      sceneTarget: "abdomen_umbilicus",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Stetoskop diletakkan lembut di regio periumbilikal untuk menilai frekuensi bising usus per menit serta bruit vaskular."
    },
    {
      id: "perkusi_kuadran_asites",
      label: "Perkusi 4 kuadran abdomen dan pemeriksaan cairan bebas (shifting dullness)",
      shortLabel: "Perkusi Kuadran & Asites",
      category: "pemeriksaan",
      sceneTarget: "abdomen_4quad",
      toolUsed: "none",
      clinicalReadout:
        "Perkusi dilakukan dari umbilikus ke lateral kanan-kiri serta keempat kuadran abdomen."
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
      label: "Palpasi superfisial dan dalam 9 regio abdomen (area nyeri diperiksa terakhir)",
      shortLabel: "Palpasi Umum 9 Regio",
      category: "pemeriksaan",
      sceneTarget: "abdomen_4quad",
      toolUsed: "none",
      clinicalReadout:
        "Palpasi superfisial lalu palpasi dalam dilakukan sistematis sambil memantau raut wajah pasien."
    },
    {
      id: "palpasi_hepar",
      label: "Palpasi hepar lobus kanan dan epigastrium dengan manuver parabolik saat inspirasi",
      shortLabel: "Palpasi Hepar",
      category: "pemeriksaan",
      sceneTarget: "liver_ruq",
      toolUsed: "none",
      clinicalReadout:
        "Sisi palmar radial jari tangan kanan menekan saat ekspirasi dan menyongsong tepi hepar ke kranial saat puncak inspirasi."
    },
    {
      id: "palpasi_limpa",
      label: "Palpasi limpa sepanjang garis Schuffner dari SIAS kanan ke arkus kosta kiri",
      shortLabel: "Palpasi Limpa (Schuffner)",
      category: "pemeriksaan",
      sceneTarget: "spleen_schuffner",
      toolUsed: "none",
      clinicalReadout:
        "Palpasi parabolik dilakukan dari regio iliaka kanan melewati umbilikus menuju arkus kosta kiri saat inspirasi dalam."
    },
    {
      id: "palpasi_mcburney",
      label: "Palpasi titik McBurney (nyeri tekan, nyeri lepas Blumberg, dan defans muskular)",
      shortLabel: "Palpasi Titik McBurney",
      category: "pemeriksaan",
      sceneTarget: "mcburney_rlq",
      toolUsed: "none",
      clinicalReadout:
        "Titik sepertiga lateral garis SIAS kanan-umbilikus ditekan perlahan lalu dilepas cepat sambil mengamati ekspresi pasien."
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
      label: "Mempersilakan pasien merapikan pakaian dan melaporkan ringkasan pemeriksaan",
      shortLabel: "Laporan & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      setsExposure: false,
      toolUsed: "none",
      clinicalReadout:
        "Pakaian pasien kembali rapi; pemeriksa menyampaikan ringkasan sistematis hasil pemeriksaan fisik abdomen."
    }
  ],
  cases: [
    {
      id: "gastro-case-01",
      stationId: "pf-gastro",
      title: "Apendisitis Akut (Nyeri Tekan & Lepas McBurney Positif)",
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
        "Lakukan pemeriksaan fisik abdomen secara sistematis sesuai daftar tilik FKUI pada pasien ini dan sampaikan kesimpulan temuan klinis Anda.",
      findingsByAction: {
        salam_identitas:
          "Tn. Rizky Pratama (lahir 14 Mei 2003) menyapa balik sambil memegang perut kanan bawahnya.",
        inspeksi_abdomen:
          "Inspeksi: Abdomen datar simetris, tidak tampak distensi, skar operasi (-), venektasi (-), umbilikus normal, pergerakan dinding perut kanan bawah tampak agak tertahan saat bernapas dalam.",
        auskultasi_abdomen:
          "Auskultasi: Bising usus terdengar 8 x/menit (normoperistaltik cenderung menurun ringan), bruit arteri renalis/aorta (-), metallic sound (-).",
        perkusi_kuadran_asites:
          "Perkusi kuadran: Timpani di keempat kuadran abdomen, shifting dullness (-), tampak nyeri ketok ringan di kuadran kanan bawah (RLQ).",
        perkusi_batas_hepar:
          "Perkusi hepar: Perubahan sonor paru ke pekak hepar pada ICS V linea midklavikularis kanan, pekak menghilang tidak ditemukan, liver span normal 9 cm.",
        palpasi_kuadran_abdomen:
          "Palpasi 9 regio (dimulai dari kuadran kiri yang tidak nyeri, RLQ terakhir): Dinding perut kuadran kiri dan atas lemas tanpa massa; teraba tahanan otot lokal di kuadran kanan bawah.",
        palpasi_hepar:
          "Palpasi hepar: Tepi hati tidak teraba di bawah arkus kosta kanan maupun epigastrium pada inspirasi dalam, nyeri tekan hipokondrium kanan (-).",
        palpasi_limpa:
          "Palpasi limpa: Limpa tidak teraba membesar sepanjang garis Schuffner (S0).",
        palpasi_mcburney:
          "Titik McBurney (1/3 lateral garis SIAS kanan-umbilikus): Pasien meringis kesakitan; nyeri tekan lokal (+), nyeri lepas / Blumberg sign (+), dan defans muskular lokal RLQ (+)."
      },
      expectedSummary:
        "Inspeksi abdomen datar tanpa skar/venektasi; auskultasi bising usus 8x/menit tanpa bruit; perkusi timpani di 4 kuadran, liver span 9 cm, shifting dullness negatif; hepar dan limpa tidak teraba; pada titik McBurney ditemukan nyeri tekan positif, nyeri lepas (Blumberg) positif, serta defans muskular lokal kuadran kanan bawah yang mengarah pada suspek Apendisitis Akut.",
      vivaQuestion:
        "Mengapa pada pemeriksaan fisik abdomen, auskultasi wajib dikerjakan lebih dahulu sebelum perkusi dan palpasi, serta kuadran mana yang harus dipalpasi paling akhir pada kasus ini?",
      vivaAnswerKey:
        "Auskultasi wajib mendahului perkusi dan palpasi agar manipulasi mekanik tangan tidak mengubah frekuensi bising usus secara artifisial maupun memicu spasme nyeri. Kuadran kanan bawah (area yang dikeluhkan nyeri) wajib dipalpasi paling akhir agar pasien tidak mengalami guarding/defans volunter sejak awal pemeriksaan."
    },
    {
      id: "gastro-case-02",
      stationId: "pf-gastro",
      title: "Hepatomegali disertai Splenomegali dan Asites (Hipertensi Porta)",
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
          "Inspeksi: Abdomen tampak membuncit simetris (cembung ke kedua flank/frog-belly ringan), tampak pelebaran vena kolateral dinding perut (+), umbilikus mendatar, spider naevi di dada bawah (+).",
        auskultasi_abdomen:
          "Auskultasi: Bising usus normal 10 x/menit, tidak terdengar bruit arteri hepatika maupun venous hump periumbilikal.",
        perkusi_kuadran_asites:
          "Perkusi kuadran & asites: Timpani di puncak umbilikus dan berubah redup/pekak di kedua sisi lateral flank; saat pasien dimiringkan kontralateral dan ditunggu 30-60 detik, area redup berubah menjadi timpani (shifting dullness positif).",
        perkusi_batas_hepar:
          "Perkusi hepar: Batas atas pekak hepar di ICS V linea midklavikularis kanan, batas bawah memanjang ke kaudal dengan liver span terukur sekitar 15 cm.",
        palpasi_kuadran_abdomen:
          "Palpasi 9 regio: Dinding abdomen tidak ada defans muskular, nyeri tekan umum (-), teraba tahanan padat di kuadran kanan atas dan kiri atas.",
        palpasi_hepar:
          "Palpasi hepar: Hepar teraba membesar 3 jari di bawah arkus kosta kanan dan 2 jari di bawah prosesus xifoideus, tepi tumpul, permukaan agak berbenjol halus, konsistensi kenyal-keras, nyeri tekan minimal.",
        palpasi_limpa:
          "Palpasi limpa: Ujung limpa teraba membesar saat inspirasi dalam mencapai pertengahan garis arkus kosta kiri ke umbilikus (Splenomegali Schuffner II).",
        palpasi_mcburney:
          "Titik McBurney: Nyeri tekan (-), nyeri lepas (-), defans muskular (-)."
      },
      expectedSummary:
        "Inspeksi abdomen membuncit dengan venektasi dinding perut dan umbilikus mendatar; auskultasi bising usus normal 10x/menit; perkusi menunjukkan liver span 15 cm dan shifting dullness positif (asites); palpasi menemukan hepatomegali (3 jari BAC kanan, tepi tumpul, konsistensi kenyal-keras, permukaan berbenjol halus) serta splenomegali Schuffner II tanpa nyeri tekan McBurney, sesuai gambaran penyakit hati kronik dengan hipertensi porta.",
      vivaQuestion:
        "Jelaskan secara singkat bagaimana teknik melakukan manuver shifting dullness sesuai daftar tilik FKUI!",
      vivaAnswerKey:
        "Perkusi dimulai dari puncak umbilikus (timpani) ke arah lateral kiri atau kanan hingga ditemukan batas perubahan suara menjadi redup/pekak; jari plesimeter ditahan sebagai penanda batas tersebut, pasien diminta miring ke sisi kontralateral, ditunggu 30-60 detik agar cairan bebas berpindah karena gravitasi, lalu diperkusi kembali: shifting dullness positif bila area yang tadinya redup berubah menjadi timpani/sonor."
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
          "Inspeksi: Abdomen datar simetris, kulit utuh tanpa skar/striae, venektasi (-), umbilikus cekung di garis tengah tanpa tanda radang/hernia, gerak dinding perut mengikuti napas secara simetris.",
        auskultasi_abdomen:
          "Auskultasi: Bising usus normoperistaltik terdengar 10 x/menit di periumbilikal, bruit vaskular (-).",
        perkusi_kuadran_asites:
          "Perkusi kuadran & asites: Suara timpani merata pada seluruh empat kuadran abdomen, shifting dullness (-).",
        perkusi_batas_hepar:
          "Perkusi hepar: Batas atas paru-hepar di ICS V linea midklavikularis kanan, liver span normal 9 cm, ruang Traube timpani.",
        palpasi_kuadran_abdomen:
          "Palpasi 9 regio: Dinding abdomen supel (lemas) baik pada palpasi superfisial maupun palpasi dalam, massa (-), nyeri tekan di seluruh kuadran (-).",
        palpasi_hepar:
          "Palpasi hepar: Hepar tidak teraba di bawah arkus kosta kanan maupun di regio epigastrium saat puncak inspirasi.",
        palpasi_limpa:
          "Palpasi limpa: Limpa tidak teraba sepanjang garis Schuffner (S0).",
        palpasi_mcburney:
          "Titik McBurney: Tidak ada nyeri tekan, nyeri lepas (-), defans muskular (-)."
      },
      expectedSummary:
        "Pemeriksaan fisik abdomen dalam batas normal: inspeksi perut datar simetris tanpa skar maupun venektasi; auskultasi bising usus normoperistaltik 10x/menit tanpa bruit; perkusi timpani di keempat kuadran dengan liver span 9 cm dan shifting dullness negatif; palpasi abdomen supel tanpa nyeri tekan atau massa, hepar dan limpa tidak teraba, serta titik McBurney negatif.",
      vivaQuestion:
        "Berapakah rentang frekuensi bising usus normal per menit pada orang dewasa dan bagaimana arah garis Schuffner pada pemeriksaan limpa?",
      vivaAnswerKey:
        "Frekuensi bising usus normal dewasa adalah 5-30 kali per menit (umumnya sekitar 10x/menit di periumbilikal). Garis Schuffner ditarik dari arkus kosta kiri melewati umbilikus menuju SIAS kanan dan dibagi menjadi 8 bagian (Schuffner I sampai IV di atas umbilikus, dan V sampai VIII dari umbilikus ke SIAS kanan)."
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
    "Pemeriksaan sistem ginjal dan saluran kemih sesuai daftar tilik FKUI meliputi palpasi bimanual ginjal (balotemen) dan pemeriksaan kandung kemih suprapubik pada posisi telentang, dilanjutkan instruksi duduk untuk nyeri ketok sudut kostovertebra (CVA) serta evaluasi pitting edema tungkai.",
  anatomyRigKind: "uronephro",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkasan Pemeriksaan Uronefrologi (Opsional)",
  essayPlaceholder:
    "Tuliskan ringkasan hasil balotemen ginjal, buli suprapubik, nyeri ketok CVA, dan edema tungkai bila diperlukan...",
  tilikItems: [
    {
      id: "uro_01_salam",
      stepNumber: 1,
      label: "Salam dan identifikasi pasien",
      criteria:
        "Memperkenalkan diri serta memverifikasi nama lengkap dan tanggal lahir pasien.",
      satisfiedByActions: ["salam_identitas"]
    },
    {
      id: "uro_02_consent",
      stepNumber: 2,
      label: "Penjelasan prosedur, konfirmasi berkemih, dan informed consent",
      criteria:
        "Menjelaskan pemeriksaan fisik ginjal, kandung kemih, punggung, dan tungkai, menanyakan riwayat berkemih terakhir, serta meminta persetujuan pasien.",
      satisfiedByActions: ["informed_consent"]
    },
    {
      id: "uro_03_posisi_paparan",
      stepNumber: 3,
      label: "Posisi telentang datar dan izin membuka pakaian perut-pinggang",
      criteria:
        "Meminta pasien berbaring telentang dan meminta izin membuka pakaian seperlunya agar area abdomen serta pinggang terpapar.",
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
      id: "uro_05_inspeksi",
      stepNumber: 5,
      label: "Inspeksi kontur abdomen, regio flank, dan suprapubik",
      criteria:
        "Mengamati simetrisitas perut, ada tidaknya penonjolan massa pinggang/flank, maupun penonjolan kandung kemih di suprasimfisis.",
      satisfiedByActions: ["inspeksi_uro"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"]
    },
    {
      id: "uro_06_ballottement",
      stepNumber: 6,
      label: "Palpasi bimanual ginjal (balotemen) kanan dan kiri",
      criteria:
        "Meletakkan tangan kiri di bawah pinggang kaudal iga ke-12 (CVA) mendorong ke anterior dan tangan kanan di lateral m. rectus abdominis menangkap ginjal pada puncak inspirasi dalam pada sisi kanan dan kiri.",
      satisfiedByActions: ["palpasi_ballottement"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["uro_05_inspeksi"]
    },
    {
      id: "uro_07_buli",
      stepNumber: 7,
      label: "Palpasi dan perkusi kandung kemih (buli) suprapubik",
      criteria:
        "Meraba regio simfisis pubis terhadap distensi atau nyeri tekan serta melakukan perkusi dari atas ke bawah untuk menentukan tinggi batas buli.",
      satisfiedByActions: ["periksa_buli_suprapubik"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["uro_05_inspeksi"]
    },
    {
      id: "uro_08_posisi_duduk",
      stepNumber: 8,
      label: "Menginstruksikan pasien duduk untuk pemeriksaan punggung",
      criteria:
        "Meminta pasien mengubah posisi dari berbaring menjadi duduk tegak agar sudut kostovertebra kanan dan kiri dapat diakses dari arah belakang.",
      satisfiedByActions: ["posisi_duduk_cva"],
      requiresConsentBefore: true
    },
    {
      id: "uro_09_ketok_cva",
      stepNumber: 9,
      label: "Pemeriksaan nyeri ketok sudut kostovertebra (CVA) kanan dan kiri",
      criteria:
        "Dari belakang pasien, meletakkan telapak tangan kiri rata pada sudut kostovertebra lalu memukulkan sisi ulnar kepalan tangan kanan di atas tangan kiri secara tegas pada sisi kanan dan kiri sambil menilai nyeri.",
      satisfiedByActions: ["ketok_cva"],
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["duduk_pemeriksaan"]
    },
    {
      id: "uro_10_edema_tungkai",
      stepNumber: 10,
      label: "Inspeksi dan palpasi pitting edema kedua tungkai",
      criteria:
        "Membandingkan kedua kaki dan tungkai (vena, tendon, penonjolan tulang) serta memalpasi edema di atas tibia (pretibial), belakang maleolus medialis, dan dorsum pedis.",
      satisfiedByActions: ["periksa_edema_pretibial"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredPositions: ["duduk_pemeriksaan", "telentang_datar"]
    },
    {
      id: "uro_11_penutup",
      stepNumber: 11,
      label: "Cuci tangan akhir dan pelaporan hasil pemeriksaan uronefrologi",
      criteria:
        "Mempersilakan pasien merapikan pakaian, mencuci tangan 6 langkah WHO, serta melaporkan seluruh hasil pemeriksaan uronefrologi secara sistematis.",
      satisfiedByActions: ["cuci_tangan_akhir", "edukasi_penutup"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Menyapa, memperkenalkan diri, dan verifikasi nama serta tanggal lahir",
      shortLabel: "Salam & Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien menjawab salam dan menyebutkan nama lengkap beserta tanggal lahirnya."
    },
    {
      id: "informed_consent",
      label: "Menjelaskan prosedur pemeriksaan ginjal-saluran kemih, tanya riwayat berkemih, & informed consent",
      shortLabel: "Informed Consent & Tanya BAK",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Pasien menginformasikan waktu berkemih terakhirnya dan menyetujui pemeriksaan fisik uronefrologi."
    },
    {
      id: "posisi_telentang_uro",
      label: "Meminta pasien berbaring telentang datar di tempat tidur periksa",
      shortLabel: "Posisi Telentang",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang datar; pemeriksa berdiri di sisi kanan tempat tidur untuk pemeriksaan anterior."
    },
    {
      id: "posisi_duduk_cva",
      label: "Meminta pasien duduk tegak untuk pemeriksaan sudut kostovertebra (CVA) punggung",
      shortLabel: "Instruksi Posisi Duduk",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "duduk_pemeriksaan",
      clinicalReadout:
        "Pasien duduk tegak di tepi tempat tidur sehingga punggung bawah dan sudut kostovertebra kanan-kiri terpapar jelas."
    },
    {
      id: "posisi_miring_kiri_salah",
      label: "Meminta pasien tidur miring kiri (Left Lateral Decubitus)",
      shortLabel: "Miring Kiri (LLD)",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "miring_kiri_lld",
      clinicalReadout:
        "Pasien berbaring miring kiri; posisi ini menyulitkan balotemen ginjal bilateral dan pemeriksaan buli suprapubik."
    },
    {
      id: "izin_buka_pakaian",
      label: "Meminta izin membuka pakaian seperlunya agar area perut, pinggang, dan tungkai bawah terlihat",
      shortLabel: "Izin Buka Pakaian",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      setsExposure: true,
      clinicalReadout:
        "Pasien mengizinkan dan membuka bagian pakaian area perut serta pinggang bawah seperlunya."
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
      shortLabel: "Inspeksi Abdomen & Flank",
      category: "pemeriksaan",
      sceneTarget: "abdomen_umbilicus",
      toolUsed: "none",
      clinicalReadout:
        "Pemeriksa mengamati dinding perut, regio pinggang kanan-kiri, dan area di atas simfisis pubis."
    },
    {
      id: "palpasi_ballottement",
      label: "Palpasi bimanual ginjal (balotemen) kanan dan kiri saat inspirasi dalam",
      shortLabel: "Balotemen Ginjal Kanan-Kiri",
      category: "pemeriksaan",
      sceneTarget: "flank_ballottement",
      toolUsed: "none",
      clinicalReadout:
        "Tangan kiri mendorong pinggang kaudal iga ke-12 ke anterior sementara tangan kanan melakukan palpasi dalam saat puncak inspirasi pada kedua sisi."
    },
    {
      id: "periksa_buli_suprapubik",
      label: "Palpasi dan perkusi kandung kemih (buli) di regio suprasimfisis dari atas ke bawah",
      shortLabel: "Palpasi & Perkusi Buli",
      category: "pemeriksaan",
      sceneTarget: "suprapubic_bladder",
      toolUsed: "none",
      clinicalReadout:
        "Pemeriksa meraba dan memperkusi area suprapubik untuk menilai distensi maupun nyeri tekan kandung kemih."
    },
    {
      id: "ketok_cva",
      label: "Pemeriksaan nyeri ketok CVA kanan dan kiri dengan sisi ulnar kepalan tangan di atas tangan kiri",
      shortLabel: "Nyeri Ketok CVA Kanan-Kiri",
      category: "pemeriksaan",
      sceneTarget: "back_cva",
      toolUsed: "none",
      clinicalReadout:
        "Pemeriksa mengetukkan sisi ulnar kepalan tangan kanan secara beralas di sudut kostovertebra kanan lalu kiri sambil menanyakan nyeri."
    },
    {
      id: "periksa_edema_pretibial",
      label: "Inspeksi kedua kaki serta palpasi pitting edema pretibial, maleolus medialis, dan dorsum pedis",
      shortLabel: "Cek Pitting Edema Tungkai",
      category: "pemeriksaan",
      sceneTarget: "legs_pretibial",
      toolUsed: "none",
      clinicalReadout:
        "Kedua tungkai dibandingkan simultan lalu ditekan lembut di atas tibia, belakang maleolus medialis, dan punggung kaki."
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
          "Ny. Ratna menyatakan baru berkemih 20 menit lalu (urin keruh sedikit) dan bersedia menjalani pemeriksaan.",
        inspeksi_uro:
          "Inspeksi: Abdomen dan regio suprasimfisis datar simetris, tidak tampak massa menonjol maupun hiperemis di kedua flank.",
        palpasi_ballottement:
          "Balotemen ginjal: Kutub bawah ginjal kanan dan kiri tidak teraba membesar (balotemen negatif bilateral), namun pasien mengeluh sedikit ngilu saat penekanan dalam di kuadran kanan atas.",
        periksa_buli_suprapubik:
          "Pemeriksaan buli: Kandung kemih tidak teraba distensi di atas simfisis pubis, perkusi timpani, nyeri tekan suprapubik minimal.",
        ketok_cva:
          "Nyeri ketok CVA (posisi duduk): Pada pengetukan sudut kostovertebra kanan pasien tampak tersentak dan menyatakan nyeri tajam (+); sudut kostovertebra kiri nyeri ketok (-).",
        periksa_edema_pretibial:
          "Pemeriksaan tungkai: Kedua kaki simetris, penonjolan vena/tendon normal, pitting edema pretibial (-/-), retro-maleolus medialis (-/-), dorsum pedis (-/-)."
      },
      expectedSummary:
        "Inspeksi abdomen dan suprapubik datar simetris; balotemen ginjal kanan dan kiri negatif; palpasi dan perkusi buli suprasimfisis tidak menunjukkan distensi; pada posisi duduk ditemukan nyeri ketok CVA kanan positif tegas sedangkan CVA kiri negatif; tidak ditemukan pitting edema pada kedua tungkai. Temuan mendukung kecurigaan Pielonefritis Akut Dekstra (atau kolik/obstruksi traktus urinarius atas kanan dengan infeksi).",
      vivaQuestion:
        "Mengapa pengetukan sudut kostovertebra (CVA) pada daftar tilik FKUI dilakukan secara tidak langsung beralaskan telapak tangan kiri pemeriksa dan bukan memukul kulit punggung secara langsung?",
      vivaAnswerKey:
        "Meletakkan telapak tangan kiri rata pada sudut kostovertebra (antara iga ke-12 dan otot paravertebra) lalu mengetuk punggung tangan kiri dengan sisi ulnar kepalan tangan kanan menghantarkan getaran tumpul terukur ke kapsul ginjal tanpa melukai kulit/jaringan lunak superfisial, sehingga nyeri yang timbul benar-benar merefleksikan peregangan atau inflamasi kapsul ginjal."
    },
    {
      id: "uro-case-02",
      stationId: "pf-uronefro",
      title: "Retensi Urin Akut dengan Distensi Vesika Urinaria Penuh",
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
          "Tn. Suryono mengeluh belum bisa berkemih sejak 12 jam lalu dan menyetujui pemeriksaan fisik.",
        inspeksi_uro:
          "Inspeksi: Tampak penonjolan kubah membulat simetris di regio suprapubik/hipogastrium; regio flank kanan-kiri tampak simetris.",
        palpasi_ballottement:
          "Balotemen ginjal: Ginjal kanan dan kiri tidak teraba membesar saat inspirasi dalam (balotemen -/-).",
        periksa_buli_suprapubik:
          "Pemeriksaan buli: Teraba massa kistik tegang, permukaan licin, batas atas konveks mencapai 3 jari di bawah umbilikus, nyeri tekan suprapubik (+) disertai rasa ingin berkemih mendesak; perkusi dari umbilikus ke kaudal berubah dari timpani menjadi pekak tegas setinggi 3 jari infraumbilikal.",
        ketok_cva:
          "Nyeri ketok CVA (posisi duduk): Sudut kostovertebra kanan nyeri ketok (-), sudut kostovertebra kiri nyeri ketok (-).",
        periksa_edema_pretibial:
          "Pemeriksaan tungkai: Kedua kaki simetris, tidak tampak udem; palpasi pretibial, belakang maleolus medialis, dan dorsum pedis pitting edema (-/-)."
      },
      expectedSummary:
        "Inspeksi tampak penonjolan bulat di regio suprapubik; balotemen ginjal kanan dan kiri negatif; palpasi serta perkusi suprasimfisis menunjukkan distensi kandung kemih penuh (massa kistik tegang dan pekak konveks setinggi 3 jari di bawah umbilikus dengan nyeri tekan positif); nyeri ketok CVA kanan-kiri negatif; edema tungkai negatif. Kesimpulan: Retensi Urin Akut (vesika urinaria penuh).",
      vivaQuestion:
        "Bagaimana arah perkusi kandung kemih yang benar menurut daftar tilik FKUI untuk menentukan tinggi distensi buli, dan apa tindakan dekompresi awal yang diindikasikan pada pasien ini?",
      vivaAnswerKey:
        "Perkusi dilakukan dari atas ke bawah (kranial dari sekitar umbilikus yang bersuara timpani menuju kaudal ke arah simfisis pubis) untuk mengidentifikasi batas perubahan suara timpani menjadi redup/pekak pada kubah atas vesika urinaria. Tindakan awal adalah pemasangan kateter uretra menetap (Foley) secara steril bila tidak ada kontraindikasi striktur/ruptur uretra."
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
    "Pemeriksaan anorektal dan kelenjar prostat sesuai daftar tilik FKUI meliputi informed consent sensitif, posisi Left Lateral Decubitus atau Litotomi, pemakaian handscoen bersih dan jeli, inspeksi perianal, evaluasi tonus sfingter ani, mukosa-ampula rekti, prostat arah jam 12, serta inspeksi sarung tangan.",
  anatomyRigKind: "rectal_dre",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Laporan Colok Dubur (Opsional)",
  essayPlaceholder:
    "Tuliskan ringkasan inspeksi perianal, tonus sfingter/mukosa/ampula rekti, prostat arah jam 12, dan sarung tangan bila diperlukan...",
  tilikItems: [
    {
      id: "dre_01_salam",
      stepNumber: 1,
      label: "Salam dan identifikasi pasien",
      criteria:
        "Memperkenalkan diri serta menanyakan nama lengkap dan tanggal lahir pasien.",
      satisfiedByActions: ["salam_identitas"]
    },
    {
      id: "dre_02_consent_sensitif",
      stepNumber: 2,
      label: "Penjelasan prosedur empatik dan informed consent pemeriksaan sensitif",
      criteria:
        "Menjelaskan tujuan, prosedur pemasukan jari berpelumas ke anus, rasa kurang nyaman sementara, jaminan privasi, serta meminta persetujuan eksplisit pasien.",
      satisfiedByActions: ["informed_consent"]
    },
    {
      id: "dre_03_posisi_privasi",
      stepNumber: 3,
      label: "Instruksi berkemih, buka pakaian bawah, dan posisi miring kiri (LLD) atau litotomi",
      criteria:
        "Meminta pasien mengosongkan kandung kemih dan menurunkan celana bawah dengan menutup tirai privasi, lalu mengatur posisi Left Lateral Decubitus (Sims) atau Litotomi.",
      satisfiedByActions: ["izin_buka_pakaian", "posisi_miring_kiri", "posisi_litotomi"],
      requiresConsentBefore: true
    },
    {
      id: "dre_04_cuci_awal",
      stepNumber: 4,
      label: "Mencuci tangan sesuai panduan WHO dan menyiapkan alat",
      criteria:
        "Mencuci tangan 6 langkah WHO dan memastikan ketersediaan sarung tangan, jeli pelumas, serta kasa/tisu.",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "dre_05_handscoen",
      stepNumber: 5,
      label: "Memakai sarung tangan bersih (pemeriksa berdiri di sisi kanan pasien)",
      criteria:
        "Mengenakan sarung tangan non-steril sesuai ukuran dengan berdiri di sisi kanan tempat tidur periksa.",
      satisfiedByActions: ["pakai_handscoen_bersih"],
      requiresHandwashBefore: true
    },
    {
      id: "dre_06_inspeksi_perianal",
      stepNumber: 6,
      label: "Inspeksi daerah regio perianal",
      criteria:
        "Membuka kedua bokong untuk mengamati kulit perianal, simetrisitas anus, sekret (darah/lendir/nanah), hemoroid eksterna/prolaps, abses, fisura, atau fistula.",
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
      label: "Mengoleskan jeli pelumas pada telunjuk kanan dan tepi anus",
      criteria:
        "Memberikan jeli pelumas secukupnya pada jari telunjuk kanan berhandscoen dan mengoleskannya di tepi anus.",
      satisfiedByActions: ["oles_jeli_pelumas"],
      requiresHandwashBefore: true,
      requiredGlove: "clean"
    },
    {
      id: "dre_08_insersi_rektum",
      stepNumber: 8,
      label: "Insersi lembut saat pasien bernapas dalam, evaluasi sfingter ani, mukosa, dan ampula rekti",
      criteria:
        "Tangan kiri di suprasimfisis, meminta pasien menarik napas dalam/rileks saat telunjuk kanan masuk ke anus, lalu menilai tonus sfingter ani, licin/tidaknya mukosa rektum (massa/benjolan & arah jam), serta ampula rekti.",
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
      label: "Evaluasi kelenjar prostat arah jam 12",
      criteria:
        "Menilai ukuran dan simetrisitas lobus kanan-kiri prostat, konsistensi, permukaan/nodul, sulkus medianus, keterabaan pole atas, serta nyeri tekan.",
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
      label: "Mengeluarkan jari, memeriksa sarung tangan, dan membersihkan anus pasien",
      criteria:
        "Menarik keluar jari telunjuk perlahan, mengamati sarung tangan terhadap feses (beserta warnanya), darah, atau lendir, lalu membersihkan area anus dengan kasa/tisu.",
      satisfiedByActions: ["cek_handscoen_bersihkan_anus"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["dre_08_insersi_rektum"]
    },
    {
      id: "dre_11_lepas_cuci_akhir",
      stepNumber: 11,
      label: "Merapikan alat, melepas sarung tangan, dan mencuci tangan akhir",
      criteria:
        "Merapikan alat, melepas sarung tangan secara terbalik ke tempat sampah medis, kemudian mencuci tangan setelah pemeriksaan sesuai 6 langkah WHO.",
      satisfiedByActions: ["lepas_handscoen", "cuci_tangan_akhir"],
      mustComeAfterTilikIds: ["dre_10_cek_handscoen_kasa"]
    },
    {
      id: "dre_12_laporan_penutup",
      stepNumber: 12,
      label: "Mempersilakan pasien berpakaian kembali dan menyampaikan laporan hasil",
      criteria:
        "Mempersilakan pasien mengenakan celana kembali ke meja konsultasi, menjelaskan temuan, dan melaporkan hasil pemeriksaan colok dubur secara lengkap.",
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
      label: "Menjelaskan prosedur pemeriksaan colok dubur secara empatik dan meminta informed consent",
      shortLabel: "Consent Sensitif RT",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      clinicalReadout:
        "Setelah mendapat penjelasan tujuan dan jaminan privasi, pasien menyatakan setuju menjalani pemeriksaan colok dubur."
    },
    {
      id: "izin_buka_pakaian",
      label: "Meminta pasien berkemih dahulu, menurunkan celana bawah, dan menutup tirai privasi",
      shortLabel: "Berkemih & Buka Celana",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      setsExposure: true,
      setsDrape: true,
      clinicalReadout:
        "Pasien telah berkemih, tirai privasi ditutup rapat, dan pakaian bawah diturunkan seperlunya dengan selimut penutup."
    },
    {
      id: "posisi_miring_kiri",
      label: "Mengatur posisi pasien miring kiri dengan tungkai atas fleksi (Left Lateral Decubitus / Sims)",
      shortLabel: "Posisi Miring Kiri (LLD)",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "miring_kiri_lld",
      clinicalReadout:
        "Pasien berbaring miring kiri membelakangi pemeriksa dengan lutut kanan ditekuk ke arah dada (posisi Sims/LLD)."
    },
    {
      id: "posisi_litotomi",
      label: "Mengatur posisi pasien telentang kedua lutut-panggul fleksi terbuka (Litotomi / Dorsal Recumbent)",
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
      label: "Mencuci tangan 6 langkah WHO dan memeriksa kelengkapan jeli, kasa, serta handscoen",
      shortLabel: "Cuci Tangan & Cek Alat",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      clinicalReadout:
        "Tangan bersih sesuai 6 langkah WHO; sarung tangan non-steril, jeli pelumas, dan kasa siap di meja instrumen."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Memakai sarung tangan bersih (non-steril) sesuai ukuran di sisi kanan pasien",
      shortLabel: "Pakai Handscoen Bersih",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      setsGlove: "clean",
      clinicalReadout:
        "Kedua tangan mengenakan handscoen bersih non-steril; pemeriksa berdiri di sisi kanan tempat tidur pasien."
    },
    {
      id: "inspeksi_perianal",
      label: "Inspeksi regio perianal (kulit, anus, sekret, hemoroid eksterna, abses, fisura/fistula)",
      shortLabel: "Inspeksi Regio Perianal",
      category: "pemeriksaan",
      sceneTarget: "perianal_rectum",
      toolUsed: "none",
      clinicalReadout:
        "Kedua bokong diregangkan lembut untuk menilai kondisi kulit perianal dan tepi anus."
    },
    {
      id: "oles_jeli_pelumas",
      label: "Mengoleskan jeli pelumas larut air pada jari telunjuk kanan dan tepi anus",
      shortLabel: "Aplikasi Jeli Pelumas",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "lubricant_gel",
      clinicalReadout:
        "Jari telunjuk kanan sarung tangan dan tepi anus telah dilumasi jeli secara merata."
    },
    {
      id: "insersi_evaluasi_rektum",
      label: "Minta pasien tarik napas dalam, insersi telunjuk lembut, nilai sfingter ani, mukosa, & ampula rekti",
      shortLabel: "Insersi & Nilai Rektum",
      category: "pemeriksaan",
      sceneTarget: "perianal_rectum",
      toolUsed: "none",
      clinicalReadout:
        "Tangan kiri di suprasimfisis; saat pasien inspirasi dalam, jari telunjuk kanan masuk lembut menilai tonus sfingter, dinding mukosa melingkar, dan ampula rekti."
    },
    {
      id: "evaluasi_prostat",
      label: "Meraba prostat di arah jam 12 (ukuran/simetrisitas, konsistensi, permukaan, sulkus, pole atas, nyeri)",
      shortLabel: "Evaluasi Prostat Jam 12",
      category: "pemeriksaan",
      sceneTarget: "prostate_anterior",
      toolUsed: "none",
      clinicalReadout:
        "Bantalan jari telunjuk meraba dinding anterior rektum arah jam 12 untuk mendeskripsikan karakteristik prostat secara sistematis."
    },
    {
      id: "cek_handscoen_bersihkan_anus",
      label: "Menarik jari keluar, memeriksa sarung tangan (feses/darah/lendir), dan menyeka anus dengan kasa",
      shortLabel: "Cek Handscoen & Seka Kasa",
      category: "pemeriksaan",
      sceneTarget: "perianal_rectum",
      toolUsed: "none",
      clinicalReadout:
        "Jari dikeluarkan perlahan, ujung sarung tangan diamati terhadap feses/darah/lendir, lalu sisa jeli di perianal dibersihkan dengan kasa."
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
        "Sarung tangan bekas pakai dilepas secara aseptik ke wadah limbah infeksius."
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
      label: "Mempersilakan pasien memakai celana kembali dan menyampaikan laporan hasil pemeriksaan",
      shortLabel: "Laporan & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      setsExposure: false,
      setsDrape: false,
      toolUsed: "none",
      clinicalReadout:
        "Pasien kembali duduk nyaman di kursi konsultasi; pemeriksa melaporkan hasil pemeriksaan colok dubur secara sistematis."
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
        "Keluhan kencing berdarah, demam, maupun penurunan berat badan disangkal. Pasien belum pernah dipasang kateter sebelumnya.",
      doorInstruction:
        "Lakukan pemeriksaan colok dubur sesuai daftar tilik FKUI pada pasien ini dan laporkan temuan perianal, rektum, prostat, serta sarung tangan.",
      findingsByAction: {
        inspeksi_perianal:
          "Inspeksi perianal: Kulit perianal tenang tanpa ekskoriasi/kondiloma, anus simetris tertutup, sekret darah/nanah (-), hemoroid eksterna (-), fisura/fistula (-).",
        insersi_evaluasi_rektum:
          "Rektum: Tonus sfingter ani menjepit jari dengan kuat (baik), mukosa rektum teraba licin melingkar tanpa massa intralumen, ampula rekti tidak kolaps.",
        evaluasi_prostat:
          "Prostat (arah jam 12): Membesar simetris pada lobus kanan dan kiri, konsistensi kenyal elastis (seperti ujung hidung), permukaan licin rata tanpa nodul keras, sulkus medianus mendatar/terdesak, batas pole atas tidak tercapai oleh ujung jari pemeriksa, nyeri tekan (-).",
        cek_handscoen_bersihkan_anus:
          "Sarung tangan: Tampak sedikit feses warna kuning kecoklatan normal, darah (-), lendir (-). Area perianal dibersihkan dengan kasa."
      },
      expectedSummary:
        "Inspeksi perianal tenang tanpa lesi maupun hemoroid eksterna; tonus sfingter ani baik, mukosa rektum licin, ampula rekti tidak kolaps; prostat arah jam 12 membesar simetris, konsistensi kenyal, permukaan rata tanpa nodul, sulkus medianus mendatar, pole atas tidak tercapai jari, nyeri tekan negatif; sarung tangan feses kuning kecoklatan normal tanpa darah maupun lendir. Kesan mengarah pada Benign Prostatic Hyperplasia (BPH).",
      vivaQuestion:
        "Sebutkan 6 komponen wajib deskripsi kelenjar prostat pada pemeriksaan colok dubur sesuai penyamaan persepsi FKUI!",
      vivaAnswerKey:
        "Enam komponen wajib prostat adalah: (1) ukuran/bentuk dan simetrisitas lobus kanan-kiri, (2) sulkus medianus (teraba jelas, mendatar, atau hilang), (3) konsistensi (kenyal seperti ujung hidung pada normal/BPH atau keras seperti batu pada keganasan), (4) permukaan (licin rata atau berbenjol/nodul), (5) batas/pole atas (teraba jelas atau tidak tercapai jari), dan (6) nyeri tekan."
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
        "Pasien pernah mengeluh urin kemerahan satu kali bulan lalu tanpa nyeri kolik. Riwayat trauma pinggang disangkal.",
      doorInstruction:
        "Lakukan pemeriksaan colok dubur secara sistematis sesuai daftar tilik FKUI dan laporkan karakteristik kelainan yang Anda temukan.",
      findingsByAction: {
        inspeksi_perianal:
          "Inspeksi perianal: Kulit sekitar anus normal tanpa tanda inflamasi, anus tertutup simetris, sekret (-), massa eksternal/hemoroid (-), fisura (-).",
        insersi_evaluasi_rektum:
          "Rektum: Tonus sfingter ani baik, ampula rekti tidak kolaps, mukosa dinding posterior-lateral licin namun dinding anterior arah jam 11-1 teraba kaku dan kurang mobil.",
        evaluasi_prostat:
          "Prostat (arah jam 12): Membesar asimetris dominan lobus kanan, konsistensi keras seperti batu (stony hard), permukaan berbenjol-benjol (noduler ireguler), sulkus medianus menghilang/obliterasi, batas atas meluas tidak teraba jelas, nyeri tekan (-).",
        cek_handscoen_bersihkan_anus:
          "Sarung tangan: Sedikit feses kecoklatan, darah segar (-), lendir (-). Tepi anus telah dibersihkan dengan kasa."
      },
      expectedSummary:
        "Inspeksi perianal dalam batas normal; tonus sfingter ani baik, ampula rekti tidak kolaps; pada palpasi prostat arah jam 12 teraba pembesaran asimetris dengan konsistensi keras seperti batu, permukaan berbenjol noduler, sulkus medianus menghilang, batas pole atas tidak teraba jelas, dan nyeri tekan negatif; pada sarung tangan tidak tampak darah maupun lendir. Temuan sangat curiga ke arah Karsinoma Prostat.",
      vivaQuestion:
        "Apa perbedaan utama karakteristik palpasi prostat antara BPH dan suspek Karsinoma Prostat pada colok dubur?",
      vivaAnswerKey:
        "Pada BPH pembesaran prostat bersifat simetris, permukaan licin rata, dan konsistensi kenyal elastis seperti ujung hidung/eminensia tenar; sedangkan pada Karsinoma Prostat pembesaran umumnya asimetris, permukaan berbenjol-benjol (nodul ireguler), konsistensi keras seperti batu (stony hard), dan sulkus medianus sering terobliterasi/hilang."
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
          "Inspeksi perianal: Kulit perianal utuh tanpa fisura ani maupun fistula; saat pasien diminta mengejan ringan tampak penonjolan bantalan vaskular kebiruan di arah jam 3 dan jam 7 yang masuk kembali spontan saat berhenti mengejan.",
        insersi_evaluasi_rektum:
          "Rektum: Tonus sfingter ani menjepit baik, ampula rekti tidak kolaps dan berisi sedikit feses lunak, mukosa rektum licin tanpa tumor keras/rapuh, teraba penebalan bantalan mukosa lunak kompresibel di atas linea dentata arah jam 3 dan jam 7 tanpa nyeri tekan.",
        evaluasi_prostat:
          "Prostat (arah jam 12): Ukuran normal simetris kanan-kiri, konsistensi kenyal, permukaan licin rata tanpa nodul, sulkus medianus teraba jelas di garis tengah, pole atas teraba jelas, nyeri tekan (-).",
        cek_handscoen_bersihkan_anus:
          "Sarung tangan: Tampak feses kuning kecoklatan disertai bercak darah merah segar (hematokezia ringan) (+), lendir (-). Area perianal dibersihkan dengan tisu/kasa."
      },
      expectedSummary:
        "Inspeksi perianal tampak prolaps bantalan hemoroid di arah jam 3 dan 7 saat mengejan yang masuk kembali spontan (grade II), tanpa fisura; tonus sfingter ani baik, ampula rekti tidak kolaps, mukosa rektum licin tanpa massa padat/tumor; kelenjar prostat arah jam 12 ukuran normal simetris, kenyal, permukaan licin, sulkus medianus dan pole atas teraba jelas, nyeri tekan negatif; pada sarung tangan tampak feses kecoklatan dengan bercak darah merah segar tanpa lendir. Kesimpulan: Hemoroid Interna Grade II dengan prostat normal.",
      vivaQuestion:
        "Apabila pada pemeriksaan colok dubur teraba suatu massa atau benjolan padat di mukosa rektum, poin deskripsi apa saja yang wajib dilaporkan menurut tilik FKUI?",
      vivaAnswerKey:
        "Wajib dilaporkan: lokasi benjolan (apakah melingkar sirkuler atau pada posisi arah jam berapa), jarak tepi bawah massa dari anocutaneous line (cm), permukaan (halus/kasar/bernodul), konsistensi serta kerapuhan (mudah berdarah atau tidak), dan mobilitas massa (mobil atau terfiksasi ke jaringan sekitar)."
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
    "Prosedur pemasangan pipa nasogastrik dewasa (14-18 Fr) sesuai daftar tilik FKUI: posisi duduk/Semi-Fowler, evaluasi patensi nostril, pengukuran panjang NEX berulang, lubrikasi larut air, insersi dengan instruksi fleksi leher dan menelan, verifikasi auskultasi epigastrium serta aspirasi lambung, dan fiksasi kupu-kupu.",
  anatomyRigKind: "nasogastric_ngt",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Prosedur Pemasangan NGT (Opsional)",
  essayPlaceholder:
    "Tuliskan catatan ukuran selang, kedalaman insersi NEX (cm), dan hasil verifikasi posisi lambung bila diperlukan...",
  tilikItems: [
    {
      id: "ngt_01_salam",
      stepNumber: 1,
      label: "Salam dan identifikasi pasien",
      criteria:
        "Memperkenalkan diri serta memverifikasi nama lengkap dan tanggal lahir pasien.",
      satisfiedByActions: ["salam_identitas"]
    },
    {
      id: "ngt_02_consent",
      stepNumber: 2,
      label: "Penjelasan prosedur pemasangan NGT dan informed consent",
      criteria:
        "Menjelaskan tujuan pemasangan selang lambung, sensasi tidak nyaman saat melewati hidung-tenggorokan, aba-aba menelan, serta meminta persetujuan pasien.",
      satisfiedByActions: ["informed_consent"]
    },
    {
      id: "ngt_03_posisi",
      stepNumber: 3,
      label: "Posisi pasien duduk / Semi-Fowler dan pemasangan handuk dada",
      criteria:
        "Memposisikan pasien duduk atau Semi-Fowler 45 derajat dan meletakkan handuk/alas di dada untuk mengantisipasi muntah.",
      satisfiedByActions: ["posisi_semi_fowler"],
      requiresConsentBefore: true
    },
    {
      id: "ngt_04_cuci_alat",
      stepNumber: 4,
      label: "Cuci tangan WHO dan pemeriksaan kelengkapan alat NGT",
      criteria:
        "Mencuci tangan 6 langkah WHO dan memeriksa kelengkapan pipa NGT dewasa (14-18 Fr), spuit, stetoskop, pelumas larut air, serta plester.",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "ngt_05_handscoen",
      stepNumber: 5,
      label: "Memakai sarung tangan bersih (non-steril)",
      criteria:
        "Mengenakan sarung tangan non-steril pada kedua tangan sebelum memeriksa lubang hidung dan membuka paket pipa NGT.",
      satisfiedByActions: ["pakai_handscoen_bersih"],
      requiresHandwashBefore: true
    },
    {
      id: "ngt_06_patensi_hidung",
      stepNumber: 6,
      label: "Memeriksa patensi lubang hidung (nostril)",
      criteria:
        "Memeriksa kelapangan kedua lubang hidung untuk memilih sisi nostril yang paling paten dan bebas sumbatan.",
      satisfiedByActions: ["cek_patensi_hidung"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["semi_fowler"]
    },
    {
      id: "ngt_07_ukur_nex",
      stepNumber: 7,
      label: "Mengukur panjang pipa NGT (telinga - puncak hidung - xifoideus/umbilikus)",
      criteria:
        "Mengukur panjang pipa dari tengah/lobus telinga ke puncak hidung lalu ke titik antara processus xiphoideus dan umbilikus, memberi tanda plester Micropore, dan mengulangi pengecekan.",
      satisfiedByActions: ["ukur_panjang_nex"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["semi_fowler"],
      mustComeAfterTilikIds: ["ngt_06_patensi_hidung"]
    },
    {
      id: "ngt_08_lubrikasi",
      stepNumber: 8,
      label: "Melicinkan 15 cm ujung pipa NGT dengan lubrikan larut air",
      criteria:
        "Melumasi 15 cm pertama ujung NGT menggunakan air atau jeli larut air, serta menghindari vaselin/minyak.",
      satisfiedByActions: ["lubrikasi_ujung_ngt"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["ngt_07_ukur_nex"]
    },
    {
      id: "ngt_09_insersi",
      stepNumber: 9,
      label: "Insersi menyusuri dasar hidung, instruksi fleksi leher & menelan hingga tanda",
      criteria:
        "Memasukkan pipa menyusuri dasar kavum nasi, meminta pasien menekuk kepala sedikit dan menelan saat melewati nasofaring (tarik segera bila sianosis/distres napas), lalu mendorong sampai batas tanda.",
      satisfiedByActions: ["insersi_ngt_menelan"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["semi_fowler"],
      mustComeAfterTilikIds: ["ngt_07_ukur_nex", "ngt_08_lubrikasi"]
    },
    {
      id: "ngt_10_verifikasi",
      stepNumber: 10,
      label: "Verifikasi ketepatan posisi di lambung (insuflasi udara epigastrium & aspirasi)",
      criteria:
        "Menyemprotkan 20-30 mL udara dengan spuit sambil mendengarkan suara udara (whoosh) di epigastrium memakai stetoskop serta mengaspirasi cairan lambung.",
      satisfiedByActions: ["verifikasi_epigastrium"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      requiredPositions: ["semi_fowler"],
      mustComeAfterTilikIds: ["ngt_09_insersi"]
    },
    {
      id: "ngt_11_fiksasi",
      stepNumber: 11,
      label: "Fiksasi plester kupu-kupu di hidung/pipi dan penutupan ujung pipa",
      criteria:
        "Memfiksasi pipa NGT di hidung dan tulang pipi tanpa menyumbat lubang hidung, lalu menutup klem atau menyambungkan ujung pipa ke konektor/kantong drainase.",
      satisfiedByActions: ["fiksasi_plester_ngt"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["ngt_10_verifikasi"]
    },
    {
      id: "ngt_12_penutup",
      stepNumber: 12,
      label: "Merapikan alat, melepas sarung tangan, cuci tangan akhir, dan edukasi",
      criteria:
        "Merapikan peralatan, melepas sarung tangan ke tempat sampah medis, mencuci tangan 6 langkah WHO, serta mengedukasi pasien agar tidak menarik selang.",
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
      label: "Memposisikan pasien duduk / Semi-Fowler 45 derajat dan memasang handuk di dada",
      shortLabel: "Posisi Semi-Fowler & Handuk",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "semi_fowler",
      clinicalReadout:
        "Sandaran tempat tidur dinaikkan ke posisi Semi-Fowler 45 derajat; handuk pelindung terpasang di dada pasien bersama bengkok."
    },
    {
      id: "posisi_telentang_datar_ngt",
      label: "Membiarkan pasien berbaring telentang lurus datar tanpa elevasi kepala",
      shortLabel: "Telentang Lurus Datar",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang datar; posisi ini menyulitkan refleks menelan dan meningkatkan risiko regurgitasi/aspirasi saat insersi NGT."
    },
    {
      id: "cuci_tangan_awal",
      label: "Mencuci tangan 6 langkah WHO dan menyiapkan pipa NGT 16-18 Fr, spuit, stetoskop, serta plester",
      shortLabel: "Cuci Tangan & Cek Alat",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      setsHandwash: true,
      clinicalReadout:
        "Tangan bersih sesuai 6 langkah WHO; NGT dewasa 18 Fr, spuit kateter-tip, jeli larut air, plester Micropore, dan stetoskop siap di baki."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Memakai sarung tangan pemeriksaan non-steril",
      shortLabel: "Pakai Handscoen Bersih",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      setsGlove: "clean",
      clinicalReadout:
        "Kedua tangan mengenakan sarung tangan bersih non-steril."
    },
    {
      id: "cek_patensi_hidung",
      label: "Memeriksa kedua lubang hidung (nostril) untuk memilih sisi insersi yang paling lapang",
      shortLabel: "Cek Patensi Hidung",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "none",
      clinicalReadout:
        "Aliran udara kedua lubang hidung diperiksa bergantian dan tidak tampak trauma wajah/basis kranii."
    },
    {
      id: "ukur_panjang_nex",
      label: "Mengukur panjang NEX (telinga - puncak hidung - xifoideus/umbilikus) dua kali dan menandai plester",
      shortLabel: "Ukur Kedalaman NEX",
      category: "pemeriksaan",
      sceneTarget: "nose_ear_xiphoid",
      toolUsed: "ngt_tube",
      clinicalReadout:
        "Panjang pipa NGT diukur dari lobus telinga ke puncak hidung hingga pertengahan xifoideus-umbilikus, diulang sekali untuk kepastian, lalu diberi batas Micropore."
    },
    {
      id: "lubrikasi_ujung_ngt",
      label: "Melicinkan 15 cm pertama ujung pipa NGT menggunakan jeli pelumas larut air",
      shortLabel: "Lubrikasi Jeli Larut Air",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "lubricant_gel",
      clinicalReadout:
        "Sepanjang 15 cm ujung pipa NGT telah dilicinkan dengan pelumas larut air (water-soluble jelly)."
    },
    {
      id: "lubrikasi_vaselin_trap",
      label: "Melumasi ujung pipa NGT menggunakan salep Vaselin / minyak mineral",
      shortLabel: "Lubrikasi Vaselin (Minyak)",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "lubricant_gel",
      isTrapAction: true,
      trapWarningNote:
        "Sesuai daftar tilik FKUI: dilarang melumasi NGT dengan vaselin atau minyak karena berisiko memicu pneumonia lipoid berat bila masuk ke saluran napas serta dapat menyumbat pipa.",
      clinicalReadout:
        "Ujung pipa diolesi vaselin berbasis minyak."
    },
    {
      id: "insersi_ngt_menelan",
      label: "Insersi menyusuri dasar hidung, minta pasien fleksi leher & menelan saat di nasofaring hingga tanda",
      shortLabel: "Insersi & Instruksi Menelan",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "ngt_tube",
      addsVisualFlag: "ngt_inserted",
      clinicalReadout:
        "Ujung NGT didorong lembut menyusuri dasar kavum nasi; saat mencapai nasofaring kepala pasien difleksikan sedikit sambil menelan hingga batas tanda Micropore tercapai tanpa batuk hebat atau sianosis."
    },
    {
      id: "verifikasi_epigastrium",
      label: "Insuflasi 20-30 mL udara spuit sambil auskultasi epigastrium dan aspirasi cairan lambung",
      shortLabel: "Verifikasi Epigastrium & Aspirat",
      category: "pemeriksaan",
      sceneTarget: "epigastrium",
      toolUsed: "syringe_50",
      clinicalReadout:
        "Stetoskop ditempelkan di epigastrium saat 20 mL udara disemprotkan cepat ke NGT dilanjutkan aspirasi pelan isi lambung."
    },
    {
      id: "fiksasi_plester_ngt",
      label: "Fiksasi plester kupu-kupu (butterfly) di hidung dan pipi tanpa menekan ala nasi serta tutup/sambung pipa",
      shortLabel: "Fiksasi Plester Butterfly",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "none",
      addsVisualFlag: "ngt_fixed",
      clinicalReadout:
        "Pipa NGT terfiksasi rapi dengan plester butterfly di punggung hidung dan tulang pipi tanpa menekan cuping hidung."
    },
    {
      id: "lepas_handscoen",
      label: "Merapikan alat dan melepas sarung tangan ke tempat sampah medis",
      shortLabel: "Rapikan Alat & Lepas APD",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      setsGlove: "bare",
      toolUsed: "none",
      clinicalReadout:
        "Instrumen dirapikan dan sarung tangan dibuang ke tempat sampah infeksius."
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
      label: "Menjelaskan bahwa selang telah terpasang tepat dan mengedukasi pasien agar tidak menarik selang",
      shortLabel: "Edukasi & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien tampak tenang, memahami posisi selang NGT, dan mengetahui hal yang perlu dilaporkan bila terasa mual atau sesak."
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
          "Patensi nostril: Lubang hidung kanan tampak lebih lapang dan aliran hembusan napasnya lebih kuat dibanding sisi kiri; tidak ada deviasi maupun tanda fraktur wajah.",
        ukur_panjang_nex:
          "Pengukuran NEX: Jarak dari lobus telinga ke puncak hidung diteruskan ke pertengahan processus xiphoideus-umbilikus terukur 56 cm pada NGT 18 Fr dan telah ditandai plester Micropore.",
        insersi_ngt_menelan:
          "Insersi NGT: Pipa 18 Fr masuk mulus melalui dasar kavum nasi kanan; saat leher difleksikan dan pasien menelan, pipa mencapai batas tanda 56 cm tanpa batuk, stridor, maupun sianosis.",
        verifikasi_epigastrium:
          "Verifikasi posisi: Insuflasi 20 mL udara menghasilkan bunyi desiran udara (whoosh) jelas pada stetoskop di epigastrium; aspirasi spuit mengeluarkan 45 mL cairan lambung keruh kehijauan (bilier).",
        fiksasi_plester_ngt:
          "Fiksasi & drainase: Pipa difiksasi plester kupu-kupu pada hidung dan pipi kanan tanpa menekan ala nasi, lalu ujung NGT disambungkan ke kantong drainase dekompresi."
      },
      expectedSummary:
        "Pipa NGT ukuran 18 Fr berhasil dipasang melalui lubang hidung kanan pada posisi Semi-Fowler hingga batas pengukuran NEX 56 cm menggunakan lubrikan larut air; konfirmasi posisi intragastrik positif melalui bunyi udara insuflasi 20 mL di epigastrium serta aspirasi cairan lambung kehijauan, dilanjutkan fiksasi butterfly dan penyambungan ke kantong drainase.",
      vivaQuestion:
        "Sebutkan kontraindikasi absolut pemasangan NGT melalui hidung serta tanda klinis yang mengharuskan Anda segera menarik kembali pipa saat insersi!",
      vivaAnswerKey:
        "Kontraindikasi utama adalah trauma maksilofasial berat atau kecurigaan fraktur basis kranii (risiko pipa menembus lamina kribrosa ke intrakranial). Pipa wajib segera ditarik kembali apabila saat insersi pasien mengalami batuk hebat terus-menerus, sesak napas/distres respirasi, suara serak mendadak/afonia, atau sianosis/desaturasi yang menandakan pipa masuk ke trakea."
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
          "Patensi nostril: Lubang hidung kiri lapang tanpa polip atau krusta, hembusan udara lancar.",
        ukur_panjang_nex:
          "Pengukuran NEX: Kedalaman pipa NGT 16 Fr dari tengah telinga ke puncak hidung lalu ke titik antara xifoideus dan umbilikus terukur 52 cm (diulang 2 kali konsisten) dan ditandai Micropore.",
        insersi_ngt_menelan:
          "Insersi NGT: Pipa masuk menyusuri dasar hidung kiri; dengan fleksi kepala ke depan dan gerakan menelan kering sesuai aba-aba, pipa mencapai tanda 52 cm tanpa batuk maupun penurunan SpO2.",
        verifikasi_epigastrium:
          "Verifikasi posisi: Terdengar suara udara insuflasi 20 mL yang tegas di epigastrium melalui stetoskop, serta teraspirasi 10 mL cairan lambung jernih kekuningan.",
        fiksasi_plester_ngt:
          "Fiksasi & penutupan: Pipa difiksasi plester butterfly pada hidung dan tulang pipi kiri tanpa menyumbat lubang hidung, ujung pipa ditutup rapat dengan klem penutup karena pemberian nutrisi belum langsung dimulai."
      },
      expectedSummary:
        "Pipa NGT 16 Fr terpasang lancar melalui nostril kiri pada posisi Semi-Fowler sedalam batas NEX 52 cm dengan lubrikan larut air; ketepatan ujung di lambung terkonfirmasi melalui auskultasi insuflasi 20 mL udara di epigastrium dan aspirat cairan lambung jernih kekuningan, pipa telah difiksasi aman serta ditutup klem.",
      vivaQuestion:
        "Mengapa pada daftar tilik FKUI ditekankan agar pelumasan ujung NGT wajib memakai air atau lubrikan larut air dan dilarang memakai vaselin?",
      vivaAnswerKey:
        "Karena vaselin berbahan dasar minyak/hidrokarbon tidak dapat diabsorpsi oleh mukosa saluran napas; apabila ujung NGT tidak sengaja masuk ke trakeobronkial, vaselin dapat memicu pneumonia lipoid eksogen yang berat serta berisiko menggumpal menyumbat lumen pipa NGT."
    }
  ]
};
