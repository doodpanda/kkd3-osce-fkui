import type { StationDefinition } from "@/types/osce";

export const KATETER_STATION: StationDefinition = {
  id: "kateter",
  number: 8,
  title: "Pemasangan Kateter Uretra Menetap (Foley)",
  shortTitle: "Kateterisasi Uretra",
  track: "Track B",
  category: "Prosedur & Bedah",
  durationSec: 420,
  summary:
    "Prosedur kateterisasi kandung kemih dengan prinsip sterilitas bedah: cuci tangan dan sarung tangan steril, asepsis meatus uretra eksterna serta duk bolong steril, instilasi jeli anestesi-lubrikan, insersi kateter Foley hingga urin keluar, inflasi balon dengan Aquabidest steril (bukan NaCl), dan fiksasi paha atas/inguinal.",
  anatomyRigKind: "catheter_foley",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkas Tindakan Kateterisasi (Opsional)",
  essayPlaceholder:
    "Opsional: catat ukuran kateter Foley, volume serta warna urin awal yang keluar, volume Aquabidest balon, dan rencana pemantauan diuresis...",
  tilikItems: [
    {
      id: "kat_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi pasien & informed consent",
      criteria:
        "Memperkenalkan diri, memverifikasi nama serta tanggal lahir pasien, menjelaskan tujuan serta prosedur pemasangan kateter, dan meminta persetujuan tindakan.",
      satisfiedByActions: ["salam_identitas", "informed_consent"]
    },
    {
      id: "kat_02_posisi_paparan",
      stepNumber: 2,
      label: "Mengatur posisi berbaring & izin membuka pakaian bawah",
      criteria:
        "Mempersilakan pasien berbaring telentang (laki-laki) atau dorsal recumbent (perempuan), meminta izin melepas pakaian bawah, dan berdiri di sisi kanan pasien.",
      satisfiedByActions: [
        "instruksi_posisi_supine",
        "instruksi_posisi_dorsal_recumbent",
        "izin_buka_pakaian"
      ],
      requiresConsentBefore: true,
      mustComeAfterTilikIds: ["kat_01_salam_consent"]
    },
    {
      id: "kat_03_cuci_alat",
      stepNumber: 3,
      label: "Cuci tangan WHO & siapkan set kateter steril",
      criteria:
        "Mencuci tangan 6 langkah WHO lalu menyiapkan set kateter steril, kasa povidon iodin, jeli lubrikan, urine bag, dan spuit berisi Aquabidest steril 10 mL di nierbeken.",
      satisfiedByActions: ["cuci_tangan_awal", "siapkan_set_kateter"],
      requiresConsentBefore: true
    },
    {
      id: "kat_04_handscoen_steril",
      stepNumber: 4,
      label: "Memakai sarung tangan steril secara aseptik",
      criteria:
        "Mengenakan handscoen steril dengan teknik tanpa sentuh sisi luar (bukan sarung tangan bersih non-steril).",
      satisfiedByActions: ["pakai_handscoen_steril"],
      requiresHandwashBefore: true,
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["kat_03_cuci_alat"]
    },
    {
      id: "kat_05_asepsis_duk",
      stepNumber: 5,
      label: "Asepsis povidon iodin meatus uretra & pasang duk bolong steril",
      criteria:
        "Melakukan tindakan a dan antisepsis dari meatus uretra/glans atau vulva ke perifer memakai klem dan kasa povidon iodin, lalu memasang duk bolong steril.",
      satisfiedByActions: ["asepsis_meatus_duk"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "dorsal_recumbent"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["kat_04_handscoen_steril"]
    },
    {
      id: "kat_06_instilasi_jeli",
      stepNumber: 6,
      label: "Fiksasi anatomis tangan kiri & instilasi jeli anestesi-lubrikan steril",
      criteria:
        "Memegang penis tegak lurus (atau membuka labia minora) dengan tangan kiri non-dominan dan memasukkan jeli anestesi-lubrikan steril ke uretra dengan tangan kanan.",
      satisfiedByActions: ["instilasi_jeli_uretra"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "dorsal_recumbent"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["kat_05_asepsis_duk"]
    },
    {
      id: "kat_07_insersi_kateter",
      stepNumber: 7,
      label: "Insersi kateter Foley perlahan hingga urin mengalir keluar",
      criteria:
        "Memasukkan kateter Foley secara steril dengan tangan kanan sambil meminta pasien menarik napas dalam hingga urin mengalir keluar (dan dorong sampai percabangan Y pada laki-laki).",
      satisfiedByActions: ["insersi_kateter_foley"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "dorsal_recumbent"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["kat_06_instilasi_jeli"]
    },
    {
      id: "kat_08_inflasi_balon",
      stepNumber: 8,
      label: "Inflasi balon dengan Aquabidest steril 10-15 mL, tarik lembut & sambung urine bag",
      criteria:
        "Mengembangkan balon kateter memakai Aquabidest (WFI) steril sesuai volume tertera (10-15 mL), menarik kateter perlahan hingga terasa tahanan leher buli, dan menyambungkan urine bag.",
      satisfiedByActions: ["inflasi_balon_aquabidest"],
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar", "dorsal_recumbent"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["kat_07_insersi_kateter"]
    },
    {
      id: "kat_09_fiksasi_paha",
      stepNumber: 9,
      label: "Melepas duk bolong & fiksasi plester kateter di paha atas/inguinal",
      criteria:
        "Melepas duk bolong steril lalu memfiksasi selang kateter dengan plester ke regio paha atas/inguinal tanpa tarikan dan menggantung urine bag lebih rendah dari vesika urinaria.",
      satisfiedByActions: ["fiksasi_kateter_paha"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["kat_08_inflasi_balon"]
    },
    {
      id: "kat_10_penutup",
      stepNumber: 10,
      label: "Merapikan alat, lepas sarung tangan, cuci tangan akhir & edukasi",
      criteria:
        "Membuang bahan habis pakai sesuai tempatnya, melepas sarung tangan, mencuci tangan akhir, dan mengedukasi pasien mengenai perawatan kateter serta posisi urine bag.",
      satisfiedByActions: ["cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["kat_09_fiksasi_paha"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Salam, Perkenalan Diri & Konfirmasi Nama serta Tanggal Lahir Pasien",
      shortLabel: "Salam & Identifikasi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien mengonfirmasi nama lengkap dan tanggal lahir; hubungan dokter-pasien terbina baik."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Indikasi serta Prosedur Kateterisasi & Minta Informed Consent",
      shortLabel: "Informed Consent",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Tujuan pengaliran urin serta rasa sedikit mengganjal saat insersi dijelaskan; pasien menyatakan bersedia."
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
        "Pasien berbaring telentang rileks di atas meja periksa; pemeriksa mengambil posisi di sisi kanan pasien."
    },
    {
      id: "instruksi_posisi_dorsal_recumbent",
      label: "Instruksikan Pasien Posisi Dorsal Recumbent (Lutut Fleksi & Abduksi)",
      shortLabel: "Posisi Dorsal Recumbent",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "dorsal_recumbent",
      clinicalReadout:
        "Pasien berbaring pada posisi dorsal recumbent dengan lutut ditekuk; pemeriksa berdiri di sisi kanan pasien."
    },
    {
      id: "instruksi_posisi_duduk_distraktor",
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
      label: "Minta Izin Melepas Pakaian Bawah Pasien & Pasang Tirai Privasi",
      shortLabel: "Izin Buka Pakaian Bawah",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      setsExposure: true,
      clinicalReadout:
        "Tirai privasi ditutup dan pakaian bawah pasien dibuka seperlunya dengan menjaga kenyamanan pasien."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah WHO Sebelum Membuka Set Steril",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan aseptik 6 langkah WHO telah dilakukan hingga kering."
    },
    {
      id: "pakai_handscoen_steril",
      label: "Kenakan Sarung Tangan Steril Bedah (Teknik Tanpa Sentuh Sisi Luar)",
      shortLabel: "Pakai Handscoen Steril",
      category: "cuci_apd",
      sceneTarget: "glove_pack_sterile",
      toolUsed: "none",
      setsGlove: "sterile",
      clinicalReadout:
        "Kedua tangan telah mengenakan handscoen steril secara aseptik tanpa menyentuh permukaan non-steril."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Ambil & Kenakan Handscoen Bersih Non-Steril dari Kotak Dispenser",
      shortLabel: "Pakai Handscoen Bersih",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      toolUsed: "none",
      setsGlove: "clean",
      clinicalReadout:
        "Handscoen pemeriksaan bersih (non-steril) dikenakan dari kotak sarung tangan."
    },
    {
      id: "siapkan_set_kateter",
      label: "Buka Set Kateter Steril, Jeli, Povidon Iodin, Urine Bag & Spuit Aquabidest 10 mL",
      shortLabel: "Siapkan Set Kateter",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "catheter_set",
      clinicalReadout:
        "Set kateter Foley ukuran sesuai, klem, kasa povidon iodin, jeli lidokain steril, spuit Aquabidest 10 mL, duk bolong, dan urine bag siap di nierbeken."
    },
    {
      id: "asepsis_meatus_duk",
      label: "Asepsis Povidon Iodin Sentrifugal pada Meatus/Glans & Pasang Duk Bolong Steril",
      shortLabel: "Asepsis & Duk Steril",
      category: "pemeriksaan",
      sceneTarget: "sterile_drape_zone",
      toolUsed: "povidone_swab",
      setsDrape: true,
      clinicalReadout:
        "Meatus uretra eksterna dan jaringan sekitar dibersihkan secara sentrifugal menggunakan klem serta kasa povidon iodin; duk bolong steril terpasang."
    },
    {
      id: "instilasi_jeli_uretra",
      label: "Pegang Anatomi dengan Tangan Kiri & Instilasi Jeli Anestesi-Lubrikan Steril Intrauretra",
      shortLabel: "Instilasi Jeli Uretra",
      category: "pemeriksaan",
      sceneTarget: "urethral_meatus",
      toolUsed: "lubricant_gel",
      clinicalReadout:
        "Tangan kiri mempertahankan eksposur meatus (tangan kiri kini dianggap kontaminasi untuk memegang kateter); jeli anestesi-lubrikan steril dimasukkan ke lumen uretra."
    },
    {
      id: "insersi_kateter_foley",
      label: "Insersi Kateter Foley Tangan Kanan Secara Steril Hingga Urin Mengalir Keluar",
      shortLabel: "Insersi Kateter Foley",
      category: "pemeriksaan",
      sceneTarget: "urethral_meatus",
      toolUsed: "catheter_set",
      addsVisualFlag: "catheter_inserted",
      clinicalReadout:
        "Kateter Foley masuk mulus tanpa paksaan saat pasien menarik napas dalam; tampak aliran urin keluar melalui lumen kateter."
    },
    {
      id: "inflasi_balon_aquabidest",
      label: "Kembangkan Balon dengan Aquabidest Steril 10-15 mL, Tarik Lembut & Sambung Urine Bag",
      shortLabel: "Inflasi Balon Aquabidest",
      category: "pemeriksaan",
      sceneTarget: "catheter_balloon_port",
      toolUsed: "syringe_aqua",
      clinicalReadout:
        "Balon kateter dikembangkan dengan 10 mL Aquabidest (WFI) steril tanpa nyeri; ditarik perlahan hingga tertahan di leher vesika dan disambungkan ke urine bag tertutup."
    },
    {
      id: "inflasi_balon_nacl_trap",
      label: "Kembangkan Balon Kateter Menggunakan Spuit Larutan NaCl 0,9% 10 mL",
      shortLabel: "Inflasi Balon NaCl 0,9%",
      category: "pemeriksaan",
      sceneTarget: "catheter_balloon_port",
      toolUsed: "syringe_nacl_trap",
      isTrapAction: true,
      trapWarningNote:
        "Larutan NaCl 0,9% berisiko mengkristal di dalam saluran/balon kateter sehingga menyumbat katup saat deflasi; wajib gunakan Aquabidest (WFI) steril.",
      clinicalReadout:
        "Cairan NaCl 0,9% disuntikkan ke dalam port balon kateter Foley."
    },
    {
      id: "fiksasi_kateter_paha",
      label: "Lepas Duk Bolong & Fiksasi Plester Kateter ke Paha Atas / Regio Inguinal",
      shortLabel: "Lepas Duk & Fiksasi",
      category: "pemeriksaan",
      sceneTarget: "thigh_fixation",
      toolUsed: "none",
      setsDrape: false,
      clinicalReadout:
        "Duk bolong dilepas; kateter difiksasi longgar dengan plester di paha atas/inguinal dan urine bag digantung di bawah tinggi kandung kemih."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Rapikan Alat ke Sampah Medis, Lepas Handscoen & Cuci Tangan Akhir",
      shortLabel: "Lepas APD & Cuci Tangan",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsGlove: "bare",
      setsHandwash: true,
      clinicalReadout:
        "Sampah medis dan benda habis pakai dibuang ke tempatnya, sarung tangan dilepas, dan cuci tangan akhir WHO selesai."
    },
    {
      id: "edukasi_penutup",
      label: "Laporkan Hasil Pemasangan & Edukasi Perawatan Kateter serta Posisi Urine Bag",
      shortLabel: "Edukasi & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien diedukasi agar tidak menarik selang, menjaga urine bag selalu lebih rendah dari kandung kemih serta tidak menyentuh lantai, dan melapor bila nyeri atau aliran macet."
    }
  ],
  cases: [
    {
      id: "kateter-01-retensi-bph",
      stationId: "kateter",
      title: "Retensi Urin Akut e.c. Pembesaran Prostat Jinak (BPH)",
      blindTitle: "Kasus Kateterisasi 1 - Keluhan Tidak Bisa Berkemih Akut",
      patientName: "Tn. Haryono",
      age: 66,
      sex: "Laki-laki",
      dob: "14 Mei 1960",
      mrn: "RM-308114",
      chiefComplaint:
        "Tidak dapat buang air kecil sejak 10 jam lalu disertai rasa penuh dan nyeri di perut bagian bawah.",
      vitals: {
        bp: "146/88 mmHg",
        hr: "96 x/menit",
        rr: "20 x/menit",
        temp: "36,7 C",
        spo2: "98%"
      },
      historyBrief:
        "Pasien mengeluh pancaran kencing melemah dan sering terbangun malam hari sejak 1 tahun terakhir. Tidak ada riwayat jatuh terduduk, kecelakaan, maupun keluar darah menetes dari ujung kemaluan. Pada pemeriksaan suprapubik tampak dan teraba vesika urinaria penuh, nyeri tekan (+), tanpa tanda ruptur uretra.",
      doorInstruction:
        "Lakukan prosedur pemasangan kateter uretra menetap (Foley) secara steril sesuai daftar tilik FKUI serta sampaikan edukasi pasca-pemasangan kepada pasien.",
      findingsByAction: {
        salam_identitas:
          "Tn. Haryono (66 tahun, lahir 14 Mei 1960) meringis menahan rasa penuh di perut bawah dan mengonfirmasi identitasnya.",
        asepsis_meatus_duk:
          "Glans penis dan meatus uretra eksterna tidak tampak darah (meatal bleeding negatif); asepsis povidon iodin dari meatus ke pangkal penis selesai dan duk bolong steril terpasang.",
        instilasi_jeli_uretra:
          "Penis dipegang tegak lurus 90 derajat dengan tangan kiri untuk meluruskan uretra pars pendularis; jeli lidokain steril diinstilasikan intrauretra.",
        insersi_kateter_foley:
          "Kateter Foley 16 Fr masuk melewati tahanan ringan sfingter/prostat hingga mencapai percabangan Y; keluar urin kuning jernih sebanyak 650 mL dan keluhan nyeri suprapubik langsung berkurang.",
        inflasi_balon_aquabidest:
          "Balon dikembangkan dengan 10 mL Aquabidest steril setelah percabangan Y mencapai meatus (memastikan balon di dalam buli, bukan di uretra prostatika), lalu ditarik lembut hingga tertahan.",
        fiksasi_kateter_paha:
          "Duk bolong dilepas; kateter difiksasi ke arah kranial-lateral (inguinal/paha atas) untuk mencegah penekanan sudut penoskrotal."
      },
      expectedSummary:
        "Telah dipasang kateter Foley 16 Fr secara steril pada Tn. Haryono atas indikasi retensi urin akut e.c. suspek BPH tanpa kontraindikasi trauma uretra. Keluar urin kuning jernih 650 mL, balon dikembangkan dengan Aquabidest steril 10 mL, fiksasi di regio paha atas/inguinal, dan urine bag terpasang tertutup.",
      vivaQuestion:
        "Sebutkan tanda klinis klasik kecurigaan ruptur uretra yang menjadi kontraindikasi mutlak pemasangan kateter uretra, dan apa tindakan dekompresi alternatifnya?",
      vivaAnswerKey:
        "Trias ruptur uretra: darah menetes di meatus uretra eksterna (meatal bleeding), hematoma perineum/skrotum (butterfly hematoma) disertai retensi urin, serta prostat melayang (high-riding prostate) pada colok dubur. Tindakan alternatifnya adalah pungsi/sistostomi suprapubik."
    },
    {
      id: "kateter-02-diuresis-syok",
      stationId: "kateter",
      title: "Pemantauan Diuresis Ketat pada Syok Hipovolemik Dehidrasi Berat",
      blindTitle: "Kasus Kateterisasi 2 - Pemantauan Urine Output Pasien Dehidrasi Berat",
      patientName: "Ny. Ratna Sari",
      age: 52,
      sex: "Perempuan",
      dob: "22 Agustus 1974",
      mrn: "RM-308229",
      chiefComplaint:
        "Lemas berat akibat buang air besar cair lebih dari 12 kali sejak kemarin disertai jarang berkemih.",
      vitals: {
        bp: "88/56 mmHg",
        hr: "118 x/menit",
        rr: "24 x/menit",
        temp: "37,2 C",
        spo2: "97%"
      },
      historyBrief:
        "Pasien sedang mendapatkan resusitasi cairan kristaloid intravena cepat di IGD. Dokter jaga menginstruksikan pemasangan kateter Foley menetap untuk memantau produksi urin per jam (target diuresis minimal 0,5 mL/kgBB/jam). Tidak ada kelainan maupun trauma urogenital.",
      doorInstruction:
        "Lakukan pemasangan kateter uretra menetap secara steril pada pasien perempuan ini untuk pemantauan diuresis ketat sesuai daftar tilik FKUI.",
      findingsByAction: {
        salam_identitas:
          "Ny. Ratna Sari (52 tahun, lahir 22 Agustus 1974) tampak lemas namun sadar penuh dan mengonfirmasi identitasnya.",
        instruksi_posisi_dorsal_recumbent:
          "Pasien diposisikan dorsal recumbent (kedua lutut fleksi dan sedikit abduksi) sehingga area vulva terpapar jelas.",
        asepsis_meatus_duk:
          "Labia mayora, labia minora, dan meatus uretra eksterna dibersihkan dengan kasa povidon iodin satu arah dari depan ke belakang; duk bolong steril dipasang.",
        instilasi_jeli_uretra:
          "Tangan kiri membuka labia minora untuk memperlihatkan meatus uretra eksterna di anterior introitus vagina; jeli lubrikan steril diaplikasikan.",
        insersi_kateter_foley:
          "Kateter Foley 14 Fr dimasukkan lembut ke meatus uretra sepanjang 6 cm hingga urin kuning pekat mengalir keluar sebanyak 75 mL, lalu didorong 2-3 cm lagi sebelum inflasi balon.",
        inflasi_balon_aquabidest:
          "Balon dikembangkan dengan 10 mL Aquabidest steril tanpa keluhan nyeri, ditarik lembut hingga tertahan, dan disambungkan ke urine bag berukur volume."
      },
      expectedSummary:
        "Telah dipasang kateter Foley 14 Fr secara steril pada posisi dorsal recumbent untuk pemantauan diuresis ketat syok hipovolemik. Keluar urin awal kuning pekat 75 mL, balon dikembangkan dengan Aquabidest steril 10 mL, kateter difiksasi di paha dalam/atas, dan evaluasi produksi urin dilanjutkan tiap jam (target >= 0,5 mL/kgBB/jam).",
      vivaQuestion:
        "Mengapa pengembangan balon kateter Foley wajib menggunakan Aquabidest steril dan tidak dianjurkan memakai larutan NaCl 0,9%?",
      vivaAnswerKey:
        "Larutan NaCl 0,9% dapat membentuk endapan kristal natrium klorida di saluran inflasi maupun di dalam balon kateter sehingga menyumbat katup dan menyebabkan balon gagal dikempiskan saat kateter akan dilepas."
    }
  ]
};

export const INTUBASI_STATION: StationDefinition = {
  id: "intubasi",
  number: 9,
  title: "Intubasi Endotrakeal & Ventilasi Bag-Valve-Mask",
  shortTitle: "Intubasi & BVM",
  track: "Track B",
  category: "Prosedur & Bedah",
  durationSec: 420,
  summary:
    "Manajemen jalan napas lanjut gawat darurat: persiapan lengkap alat STATICS (tes lampu laringoskop dan kebocoran cuff ETT), posisi sniffing, preoksigenasi BVM teknik C-E clamp, laringoskopi tangan kiri tanpa mengungkit gigi atas, insersi ETT dan inflasi cuff, konfirmasi auskultasi 5 titik (epigastrium lebih dulu), serta pemasangan OPA dan fiksasi.",
  anatomyRigKind: "airway_intubation",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkas Pasca-Intubasi (Opsional)",
  essayPlaceholder:
    "Opsional: catat ukuran ETT, kedalaman batas angka di bibir (cm), hasil auskultasi 5 titik, dan rencana pengaturan ventilasi...",
  tilikItems: [
    {
      id: "int_01_indikasi_consent",
      stepNumber: 1,
      label: "Konfirmasi indikasi intubasi & informed consent keluarga/pasien",
      criteria:
        "Mengidentifikasi pasien, menetapkan indikasi definitif intubasi endotrakeal, serta menjelaskan tindakan dan meminta persetujuan kepada keluarga/wali.",
      satisfiedByActions: ["salam_identitas", "informed_consent"]
    },
    {
      id: "int_02_cuci_tangan",
      stepNumber: 2,
      label: "Mencuci tangan 6 langkah WHO",
      criteria:
        "Melakukan kebersihan tangan sesuai prosedur sebelum mengenakan APD dan menyiapkan instrumen jalan napas.",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "int_03_apd_statics",
      stepNumber: 3,
      label: "Memakai APD & cek alat STATICS (lampu laringoskop & kebocoran cuff ETT)",
      criteria:
        "Mengenakan sarung tangan serta pelindung mata/masker, lalu memeriksa kelengkapan STATICS di awal: lampu laringoskop menyala putih fokus, tes kebocoran balon ETT, lubrikasi stylet di dalam ETT, monitor, dan jalur IV.",
      satisfiedByActions: ["pakai_handscoen_bersih", "cek_alat_statics"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_02_cuci_tangan"]
    },
    {
      id: "int_04_posisi_sniffing",
      stepNumber: 4,
      label: "Mengatur posisi Sniffing / Head-tilt Chin-lift",
      criteria:
        "Berdiri di kepala tempat tidur datar, menempatkan bantal tipis oksipital (bila tanpa curiga cedera servikal), dan membuka jalan napas dengan posisi sniffing / head-tilt chin-lift.",
      satisfiedByActions: ["instruksi_posisi_sniffing"],
      requiresConsentBefore: true,
      requiredPositions: ["sniffing_airway"],
      mustComeAfterTilikIds: ["int_03_apd_statics"]
    },
    {
      id: "int_05_preoksigenasi_bvm",
      stepNumber: 5,
      label: "Preoksigenasi O2 100% dengan ventilasi Bag-Valve-Mask teknik C-E clamp",
      criteria:
        "Melakukan preoksigenasi oksigen 100% selama 2-3 menit memakai BVM dengan pegangan C-E rapat hingga dada mengembang simetris (serta pemberian anestesi/sedasi sesuai indikasi).",
      satisfiedByActions: ["preoksigenasi_bvm_ce"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredPositions: ["sniffing_airway"],
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_03_apd_statics", "int_04_posisi_sniffing"]
    },
    {
      id: "int_06_laringoskopi_kiri",
      stepNumber: 6,
      label: "Laringoskop tangan KIRI, cross-finger, ujung di valekula & angkat 45 derajat tanpa ungkit gigi",
      criteria:
        "Memegang laringoskop dengan tangan kiri, membuka mulut cross-finger tangan kanan, menyisihkan lidah ke kiri, menempatkan bilah Macintosh di valekula, dan mengangkat 45 derajat anterokranial tanpa bertumpu pada gigi seri atas hingga plika vokalis terlihat.",
      satisfiedByActions: ["laringoskopi_kiri_valekula"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredPositions: ["sniffing_airway"],
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_05_preoksigenasi_bvm"]
    },
    {
      id: "int_07_insersi_ett_cuff",
      stepNumber: 7,
      label: "Insersi ETT melewati plika vokalis, cabut stylet & kembangkan cuff",
      criteria:
        "Memasukkan ETT dengan tangan kanan melewati pita suara hingga batas marka hitam, mencabut stylet dan laringoskop hati-hati sambil memfiksasi ETT dengan jari, lalu mengembangkan balon (cuff).",
      satisfiedByActions: ["insersi_ett_cuff"],
      requiresHandwashBefore: true,
      requiredPositions: ["sniffing_airway"],
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_06_laringoskopi_kiri"]
    },
    {
      id: "int_08_auskultasi_epigastrium",
      stepNumber: 8,
      label: "Hubungkan BVM & auskultasi epigastrium TERLEBIH DAHULU (pastikan negatif)",
      criteria:
        "Menyambungkan BVM ke ETT dan mendengarkan regio epigastrium pertama kali untuk menyingkirkan intubasi esofagus (tidak terdengar bunyi gurgling).",
      satisfiedByActions: ["auskultasi_epigastrium_dulu"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_07_insersi_ett_cuff"]
    },
    {
      id: "int_09_auskultasi_paru",
      stepNumber: 9,
      label: "Auskultasi 4 titik paru bilateral (apeks & basal) serta evaluasi embun ETT",
      criteria:
        "Melanjutkan auskultasi apeks dan basal paru kanan-kiri untuk memastikan suara napas vesikuler simetris (tidak intubasi endobronkial kanan) disertai pengembangan dada dan embun ekshalasi pada ETT.",
      satisfiedByActions: ["auskultasi_paru_4titik"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_08_auskultasi_epigastrium"]
    },
    {
      id: "int_10_fiksasi_opa",
      stepNumber: 10,
      label: "Pasang pipa orofaring (OPA/bite-block) & fiksasi plester ETT di bibir",
      criteria:
        "Memasang OPA sebagai pencegah gigitan (bite-block) dan memfiksasi ETT dengan plester sambil mencatat batas angka kedalaman setinggi bibir (20-22 cm).",
      satisfiedByActions: ["fiksasi_opa_plester"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["int_09_auskultasi_paru"]
    },
    {
      id: "int_11_penutup",
      stepNumber: 11,
      label: "Merapikan alat, melepas APD, cuci tangan akhir & laporan pasca-intubasi",
      criteria:
        "Merapikan instrumen terkontaminasi, melepas sarung tangan, mencuci tangan akhir, dan menyampaikan ringkasan posisi ETT serta pemantauan pasca-intubasi.",
      satisfiedByActions: ["cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["int_10_fiksasi_opa"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Verifikasi Identitas Pasien, Cek Kesadaran & Nilai Indikasi Jalan Napas",
      shortLabel: "Cek Identitas & Indikasi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Identitas pasien terverifikasi; pasien mengalami ancaman gagal napas/penurunan kesadaran yang memenuhi indikasi intubasi endotrakeal."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Prosedur Gawat Darurat & Minta Informed Consent kepada Keluarga",
      shortLabel: "Informed Consent Keluarga",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Keluarga memahami kondisi kritis pasien serta tujuan pemasangan pipa napas dan menandatangani persetujuan tindakan."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah WHO Sebelum Memakai APD",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan antiseptik 6 langkah WHO selesai dilakukan."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Kenakan APD Lengkap (Handscoen, Masker & Pelindung Mata/Goggle)",
      shortLabel: "Pakai APD & Handscoen",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      toolUsed: "none",
      setsGlove: "clean",
      clinicalReadout:
        "Sarung tangan pemeriksaan, masker medis, dan kacamata pelindung goggle telah terpasang."
    },
    {
      id: "cek_alat_statics",
      label: "Cek Alat STATICS: Tes Lampu Laringoskop Putih Terang, Cek Bocor Cuff ETT & Pasang Stylet Berlubrikan",
      shortLabel: "Persiapan Alat STATICS",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "ett_tube",
      clinicalReadout:
        "STATICS lengkap: lampu bilah Macintosh menyala putih terang fokus, balon ETT mengembang rapat tanpa bocor lalu dikempiskan kembali, stylet berlubrikan terpasang tidak melewati ujung ETT, suction, OPA, BVM O2, jalur IV, dan monitor siap."
    },
    {
      id: "instruksi_posisi_sniffing",
      label: "Atur Tempat Tidur Datar, Pasang Ganjal Oksipital Tipis & Buka Jalan Napas (Sniffing / Head-Tilt Chin-Lift)",
      shortLabel: "Posisi Sniffing Airway",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "sniffing_airway",
      clinicalReadout:
        "Operator berdiri di kepala tempat tidur; aksis oral-faring-laring sejajar dalam posisi sniffing (tanpa tanda trauma servikal)."
    },
    {
      id: "instruksi_posisi_semi_fowler_distraktor",
      label: "Posisikan Pasien Duduk Setengah Tegak (Semi-Fowler 45 Derajat)",
      shortLabel: "Posisi Semi-Fowler",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "semi_fowler",
      clinicalReadout:
        "Sandaran kepala tempat tidur dinaikkan 45 derajat."
    },
    {
      id: "preoksigenasi_bvm_ce",
      label: "Preoksigenasi O2 100% dengan Bag-Valve-Mask Teknik Pegangan C-E Clamp (+ Anestesi/Sedasi)",
      shortLabel: "Preoksigenasi BVM C-E",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "ambu_bag",
      clinicalReadout:
        "Sungkup BVM menutup hidung-mulut rapat dengan teknik C-E clamp; ventilasi 2-3 menit menghasilkan pengembangan dada simetris dan SpO2 meningkat optimal sebelum apneu intubasi."
    },
    {
      id: "laringoskopi_kiri_valekula",
      label: "Pegang Laringoskop Tangan KIRI, Cross-Finger, Sisihkan Lidah & Angkat Valekula 45 Derajat Tanpa Ungkit Gigi",
      shortLabel: "Laringoskopi Tangan Kiri",
      category: "pemeriksaan",
      sceneTarget: "vocal_cords",
      toolUsed: "laryngoscope_left",
      clinicalReadout:
        "Mulut dibuka cross-finger, bilah Macintosh masuk dari sisi kanan mulut menyisihkan lidah ke kiri menuju valekula; tarikan anterokranial 45 derajat tanpa mengungkit gigi seri atas memperlihatkan plika vokalis dan rima glotis jelas."
    },
    {
      id: "laringoskopi_kanan_trap",
      label: "Pegang Laringoskop Menggunakan Tangan KANAN & Masukkan dari Tengah Lidah",
      shortLabel: "Laringoskop Tangan Kanan",
      category: "pemeriksaan",
      sceneTarget: "vocal_cords",
      toolUsed: "laryngoscope_right_trap",
      isTrapAction: true,
      trapWarningNote:
        "Bilah laringoskop standar dirancang khusus untuk dipegang dengan tangan KIRI agar flens bilah menyisihkan lidah ke kiri; memegang dengan tangan kanan menghalangi visualisasi glotis dan jalur masuk ETT.",
      clinicalReadout:
        "Gagang laringoskop dipegang pada tangan kanan sehingga lidah menumpuk di sisi kanan dan menghalangi pandangan."
    },
    {
      id: "ungkit_gigi_atas_trap",
      label: "Ungkit Gagang Laringoskop ke Belakang dengan Menumpu pada Gigi Seri Atas",
      shortLabel: "Ungkit pada Gigi Atas",
      category: "pemeriksaan",
      sceneTarget: "vocal_cords",
      toolUsed: "laryngoscope_left",
      isTrapAction: true,
      trapWarningNote:
        "Dilarang menjadikan gigi seri maksila sebagai titik tumpu pengungkit laringoskop karena berisiko mematahkan gigi dan melukai mukosa; angkat gagang lurus 45 derajat ke depan-atas.",
      clinicalReadout:
        "Bilah laringoskop menekan gigi seri rahang atas pasien sebagai tumpuan."
    },
    {
      id: "insersi_ett_cuff",
      label: "Insersi ETT Tangan Kanan Melewati Plika Vokalis, Cabut Stylet & Kembangkan Balon Cuff",
      shortLabel: "Insersi ETT & Inflasi Cuff",
      category: "pemeriksaan",
      sceneTarget: "neck_trachea",
      toolUsed: "ett_tube",
      addsVisualFlag: "ett_inserted",
      clinicalReadout:
        "ETT dimasukkan lembut melewati plika vokalis hingga batas pita hitam, stylet dan laringoskop dicabut hati-hati sambil menahan ETT di sudut mulut, lalu balon cuff dikembangkan secukupnya."
    },
    {
      id: "auskultasi_epigastrium_dulu",
      label: "Sambungkan BVM & Auskultasi Regio Epigastrium Terlebih Dahulu",
      shortLabel: "Auskultasi Epigastrium",
      category: "pemeriksaan",
      sceneTarget: "epigastrium",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Saat ventilasi BVM diberikan, auskultasi epigastrium negatif (tidak terdengar bunyi gurgling udara masuk lambung)."
    },
    {
      id: "auskultasi_paru_4titik",
      label: "Auskultasi 4 Titik Paru Bilateral (Apeks & Basal Kanan-Kiri) + Cek Embun ETT",
      shortLabel: "Auskultasi 4 Titik Paru",
      category: "pemeriksaan",
      sceneTarget: "lungs_5point",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Suara napas vesikuler terdengar sama kuat dan simetris pada apeks serta basal paru kanan dan kiri; tampak dinding dada mengembang simetris dan embun kondensasi di lumen ETT saat ekshalasi."
    },
    {
      id: "fiksasi_opa_plester",
      label: "Pasang Pipa Orofaring (OPA / Bite-Block) & Fiksasi Plester ETT Setinggi Angka Bibir",
      shortLabel: "Pasang OPA & Fiksasi ETT",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "none",
      clinicalReadout:
        "OPA terpasang mencegah tergigitnya pipa; ETT difiksasi kuat dengan plester di tepi bibir pada kedalaman 21 cm."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Rapikan Instrumen Laringoskop, Lepas APD & Cuci Tangan Akhir",
      shortLabel: "Lepas APD & Cuci Tangan",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsGlove: "bare",
      setsHandwash: true,
      clinicalReadout:
        "Bilah laringoskop ditempatkan di wadah dekontaminasi, sarung tangan dilepas, dan cuci tangan akhir WHO selesai."
    },
    {
      id: "edukasi_penutup",
      label: "Laporkan Kedalaman ETT, Konfirmasi 5 Titik & Rencana Foto Toraks Pasca-Intubasi",
      shortLabel: "Laporan Pasca-Intubasi",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Tim resusitasi dan keluarga mendapat laporan bahwa jalan napas definitif ETT terpasang aman serta ventilasi terpantau stabil."
    }
  ],
  cases: [
    {
      id: "intubasi-01-gagal-napas-pneumonia",
      stationId: "intubasi",
      title: "Gagal Napas Hipoksemik Akut e.c. Pneumonia Berat",
      blindTitle: "Kasus Jalan Napas 1 - Sesak Berat & Penurunan Kesadaran di IGD",
      patientName: "Tn. Darmawan",
      age: 58,
      sex: "Laki-laki",
      dob: "09 Maret 1968",
      mrn: "RM-309412",
      chiefComplaint:
        "Sesak napas memberat disertai penurunan kesadaran dan kelelahan otot napas sejak 1 jam lalu.",
      vitals: {
        bp: "106/68 mmHg",
        hr: "120 x/menit",
        rr: "36 x/menit",
        temp: "38,6 C",
        spo2: "78% (NRM 15 L/menit)"
      },
      historyBrief:
        "Pasien dirawat di ruang resusitasi IGD dengan pneumonia lobaris bilateral. Kesadaran turun menjadi somnolen (GCS E2V2M4 = 8), tampak retraksi interkostal dan suprasternal dalam, saturasi oksigen tetap 78% meskipun sudah memakai Non-Rebreathing Mask 15 L/menit. Tidak ada riwayat trauma kepala atau leher.",
      doorInstruction:
        "Lakukan manajemen jalan napas ventilasi Bag-Valve-Mask dilanjutkan intubasi endotrakeal secara sistematis sesuai daftar tilik FKUI.",
      findingsByAction: {
        cek_alat_statics:
          "STATICS siap: ETT ukuran 7,5 mm lulus tes kebocoran balon, stylet berlubrikan terpasang di dalam ETT, laringoskop Macintosh no. 3 menyala putih terang, suction dan monitor aktif.",
        preoksigenasi_bvm_ce:
          "Preoksigenasi BVM O2 100% pegangan C-E menaikkan SpO2 dari 78% ke 94%; semprotan anestesi topikal dan induksi diberikan sesuai protokol.",
        insersi_ett_cuff:
          "ETT 7,5 mm masuk melewati plika vokalis hingga kedalaman 21 cm di batas bibir; stylet dilepas dan balon cuff dikembangkan dengan spuit udara.",
        auskultasi_epigastrium_dulu:
          "Auskultasi epigastrium negatif (tidak ada bunyi gurgling lambung).",
        auskultasi_paru_4titik:
          "Suara napas terdengar simetris pada apeks dan basal kanan-kiri disertai ronkhi basah halus dasar paru bilateral; SpO2 naik menjadi 97%."
      },
      expectedSummary:
        "Telah dilakukan intubasi endotrakeal ETT 7,5 mm pada Tn. Darmawan atas indikasi gagal napas hipoksemik akut dan penurunan kesadaran (GCS 8). Setelah persiapan STATICS dan preoksigenasi BVM C-E clamp, laringoskopi tangan kiri memperlihatkan glotis jelas, ETT terfiksasi setinggi 21 cm di bibir dengan OPA, auskultasi epigastrium negatif dan 4 titik paru simetris.",
      vivaQuestion:
        "Apa temuan pemeriksaan fisik bila pipa endotrakeal terdorong terlalu dalam ( misalnya 26 cm di bibir), dan bagaimana langkah koreksinya?",
      vivaAnswerKey:
        "Terjadi intubasi endobronkial kanan (karena bronkus utama kanan lebih lebar dan vertikal) yang ditandai suara napas paru kiri melemah/hilang dan pengembangan dada asimetris. Koreksinya: kempiskan balon cuff, tarik ETT perlahan 2-3 cm hingga batas 20-22 cm di bibir, kembangkan kembali cuff, lalu konfirmasi ulang auskultasi 5 titik."
    },
    {
      id: "intubasi-02-koma-hipoventilasi",
      stationId: "intubasi",
      title: "Proteksi Jalan Napas pada Koma (GCS 7) & Hipoventilasi Berat",
      blindTitle: "Kasus Jalan Napas 2 - Pasien Tidak Sadar dengan Napas Dangkal Lambat",
      patientName: "Nn. Karina Putri",
      age: 29,
      sex: "Perempuan",
      dob: "18 November 1997",
      mrn: "RM-309518",
      chiefComplaint:
        "Ditemukan tidak sadarkan diri di kamar dengan napas sangat lambat dan terdengar suara mengorok.",
      vitals: {
        bp: "100/64 mmHg",
        hr: "62 x/menit",
        rr: "7 x/menit",
        temp: "36,3 C",
        spo2: "81% (udara ruang)"
      },
      historyBrief:
        "Pasien dibawa keluarga ke IGD dalam kondisi koma (GCS E2V1M4 = 7), refleks muntah menurun, terdengar snoring akibat jatuhnya pangkal lidah, tanpa jejas trauma kepala maupun servikal. Jalur intravena dan monitor tanda vital telah terpasang oleh perawat.",
      doorInstruction:
        "Lakukan pembebasan jalan napas, ventilasi masker (BVM), dan intubasi endotrakeal untuk proteksi jalan napas sesuai daftar tilik FKUI.",
      findingsByAction: {
        cek_alat_statics:
          "STATICS lengkap: ETT ukuran 7,0 mm tanpa kebocoran cuff, stylet berlubrikan siap, bilah Macintosh no. 3 lampu putih fokus, OPA dan suction siap pakai.",
        instruksi_posisi_sniffing:
          "Setelah posisi sniffing dan head-tilt chin-lift dilakukan, suara mengorok (snoring) berkurang karena pangkal lidah terangkat.",
        preoksigenasi_bvm_ce:
          "Ventilasi BVM pegangan C-E dengan O2 100% menghasilkan ekspansi toraks adekuat dan SpO2 meningkat menjadi 98%.",
        insersi_ett_cuff:
          "ETT ukuran 7,0 mm terinsersi mulus melewati pita suara hingga angka 20 cm setinggi sudut bibir; stylet dicabut dan cuff dikembangkan.",
        fiksasi_opa_plester:
          "OPA dipasang sebagai bite-block dan ETT difiksasi plester pada batas 20 cm di bibir."
      },
      expectedSummary:
        "Telah dilakukan pembebasan jalan napas posisi sniffing, preoksigenasi BVM C-E clamp, dan intubasi endotrakeal ETT 7,0 mm pada Nn. Karina (GCS 7, hipoventilasi berat). Posisi ETT terkonfirmasi intratrakeal melalui auskultasi epigastrium negatif, vesikuler simetris 4 titik paru, embun positif, serta terfiksasi 20 cm di bibir bersama OPA.",
      vivaQuestion:
        "Uraikan kepanjangan akronim STATICS dalam persiapan alat sebelum tindakan intubasi endotrakeal!",
      vivaAnswerKey:
        "Scope (laringoskop lampu terang dan stetoskop), Tube (pipa endotrakeal ukuran sesuai dengan tes cuff), Airway (OPA/NPA dan perangkat ventilasi BVM), Tape (plester fiksasi), Introducer (stylet/mandrin dan forsep Magill), Connector (penyambung ETT ke BVM/ventilator), serta Suction (alat penghisap lendir siap pakai)."
    }
  ]
};

export const AGD_STATION: StationDefinition = {
  id: "agd",
  number: 10,
  title: "Pungsi Arteri Radialis & Pengambilan Sampel AGD",
  shortTitle: "Pungsi Arteri & AGD",
  track: "Track A",
  category: "Prosedur & Bedah",
  durationSec: 420,
  summary:
    "Pengambilan sampel darah arteri radialis untuk Analisis Gas Darah (AGD): wajib diawali Modified Allen Test untuk menilai sirkulasi kolateral arteri ulnaris, pembilasan spuit dengan heparin 0,1 mL, asepsis alkohol 70%, penusukan sudut 30-45 derajat bevel menghadap atas, kompresi kuat lokasi pungsi minimal 5 menit, pengeluaran gelembung udara, dan penyimpanan kedap udara di wadah es.",
  anatomyRigKind: "arterial_agd",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkas Pengambilan Sampel AGD (Opsional)",
  essayPlaceholder:
    "Opsional: catat hasil Modified Allen Test (detik reperfusi), lokasi arteri, volume darah arteri, serta FiO2 dan suhu pasien untuk formulir laboratorium AGD...",
  tilikItems: [
    {
      id: "agd_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi pasien & informed consent (peringatkan nyeri tusukan)",
      criteria:
        "Memperkenalkan diri, memverifikasi identitas pasien, menjelaskan tujuan pengambilan darah arteri termasuk rasa nyeri singkat saat tusukan, dan meminta persetujuan.",
      satisfiedByActions: ["salam_identitas", "informed_consent"]
    },
    {
      id: "agd_02_cuci_tangan",
      stepNumber: 2,
      label: "Mencuci tangan 6 langkah WHO",
      criteria:
        "Mencuci tangan sesuai prosedur sebelum menyiapkan spuit AGD dan menyentuh pasien.",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "agd_03_apd_spuit",
      stepNumber: 3,
      label: "Memakai sarung tangan bersih & menyiapkan spuit AGD berheparin (0,1 mL)",
      criteria:
        "Memeriksa kelengkapan alat, mengenakan handscoen bersih, dan membilas spuit 3 mL dengan heparin 0,1 mL secukupnya (tanpa berlebih agar tidak mengganggu hasil mesin AGD).",
      satisfiedByActions: ["pakai_handscoen_bersih", "siapkan_spuit_heparin"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_02_cuci_tangan"]
    },
    {
      id: "agd_04_allen_test",
      stepNumber: 4,
      label: "Melakukan Modified Allen Test (cek patensi kolateral a. ulnaris)",
      criteria:
        "Menekan a. radialis dan a. ulnaris bersamaan saat pasien mengepal hingga telapak pucat, lalu melepas tekanan a. ulnaris saja dan memastikan telapak kembali merah < 7 detik.",
      satisfiedByActions: ["modified_allen_test"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredGlove: "clean"
    },
    {
      id: "agd_05_ganjal_palpasi",
      stepNumber: 5,
      label: "Pasang pengalas, dorsofleksi ringan pergelangan tangan & raba pulsasi a. radialis",
      criteria:
        "Memasang kain pengalas serta gulungan handuk kecil di bawah pergelangan tangan (sedikit dorsofleksi) dan meraba titik pulsasi a. radialis yang paling kuat dan jelas.",
      satisfiedByActions: ["ganjal_dan_palpasi_radialis"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_04_allen_test"]
    },
    {
      id: "agd_06_asepsis_alkohol",
      stepNumber: 6,
      label: "Desinfeksi kulit dengan kapas alkohol 70% & regangkan kulit dengan 2 jari kiri",
      criteria:
        "Membersihkan area pungsi menggunakan kapas alkohol 70%, lalu meraba/memfiksasi pulsasi dengan telunjuk dan jari tengah tangan kiri sambil meregangkan kulit di antaranya.",
      satisfiedByActions: ["asepsis_alkohol_radialis"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_04_allen_test", "agd_05_ganjal_palpasi"]
    },
    {
      id: "agd_07_pungsi_arteri",
      stepNumber: 7,
      label: "Pungsi a. radialis sudut 30-45 derajat (bevel atas) hingga darah merah terang naik pasif",
      criteria:
        "Memegang spuit seperti pensil dengan tangan kanan, menusukkan jarum pada sudut 30-45 derajat menghadap aliran darah (bevel ke atas) hingga tekanan arteri mendorong darah merah terang masuk +/- 2 mL.",
      satisfiedByActions: ["pungsi_arteri_radialis"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_03_apd_spuit", "agd_04_allen_test", "agd_06_asepsis_alkohol"]
    },
    {
      id: "agd_08_kompresi_5menit",
      stepNumber: 8,
      label: "Cabut jarum & tekan kuat lokasi pungsi dengan kasa steril minimal 5-10 menit",
      criteria:
        "Mencabut jarum tanpa menghisap udara luar lalu menekan langsung bekas tusukan dengan kasa steril secara mantap selama minimal 5-10 menit untuk mencegah hematoma.",
      satisfiedByActions: ["kompresi_arteri_5menit"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_07_pungsi_arteri"]
    },
    {
      id: "agd_09_sampel_es",
      stepNumber: 9,
      label: "Keluarkan gelembung udara, tutup kedap udara, gulung pelan & simpan di wadah es",
      criteria:
        "Membuang gelembung udara dari spuit, menutup ujung jarum/spuit dengan karet gabus kedap udara, memutar lembut di telapak tangan agar bercampur heparin, dan menaruhnya di wadah es.",
      satisfiedByActions: ["kelola_sampel_wadah_es"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_07_pungsi_arteri"]
    },
    {
      id: "agd_10_perfusi_tajam",
      stepNumber: 10,
      label: "Buang jarum ke safety box, plester kasa & cek ulang perfusi distal tangan",
      criteria:
        "Membuang benda tajam ke safety box, menutup bekas tusukan dengan kasa povidon/plester setelah perdarahan berhenti, dan mengecek kembali perfusi serta nadi distal jari.",
      satisfiedByActions: ["cek_perfusi_dan_safety_box"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["agd_08_kompresi_5menit"]
    },
    {
      id: "agd_11_penutup",
      stepNumber: 11,
      label: "Melepas sarung tangan, mencuci tangan akhir & edukasi pasien",
      criteria:
        "Merapikan sampah medis, melepas sarung tangan, mencuci tangan akhir, dan mengedukasi pasien untuk segera melapor bila pergelangan tangan bengkak, nyeri hebat, atau jari kesemutan.",
      satisfiedByActions: ["cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["agd_09_sampel_es", "agd_10_perfusi_tajam"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Salam, Perkenalan Diri & Konfirmasi Nama serta Tanggal Lahir Pasien",
      shortLabel: "Salam & Identifikasi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien mengonfirmasi nama lengkap dan tanggal lahir sesuai gelang identitas."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Tujuan Pengambilan Darah Arteri (Peringatkan Nyeri Singkat) & Minta Informed Consent",
      shortLabel: "Informed Consent AGD",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami bahwa pungsi arteri di pergelangan tangan terasa sedikit lebih nyeri dibanding vena biasa namun singkat; persetujuan diberikan."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah WHO Sebelum Menyiapkan Alat",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan 6 langkah WHO telah dilakukan dengan benar."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Periksa Kelengkapan Alat & Kenakan Sarung Tangan Bersih",
      shortLabel: "Pakai Handscoen Bersih",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      toolUsed: "none",
      setsGlove: "clean",
      clinicalReadout:
        "Alat pungsi arteri lengkap dan sarung tangan pemeriksaan bersih telah dikenakan."
    },
    {
      id: "siapkan_spuit_heparin",
      label: "Siapkan Spuit AGD 3 mL Berheparin 0,1 mL (Bilas Dinding & Keluarkan Udara/Kelebihan)",
      shortLabel: "Siapkan Spuit Heparin",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "agd_syringe",
      clinicalReadout:
        "Spuit 3 mL telah dibilas 0,1 mL heparin untuk mencegah pembekuan tanpa menyisakan heparin cair berlebih."
    },
    {
      id: "heparin_berlebih_trap",
      label: "Isi Spuit AGD dengan 1,5 mL Heparin Cair Penuh Tanpa Membuang Kelebihannya",
      shortLabel: "Isi Heparin Berlebihan",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "agd_syringe",
      isTrapAction: true,
      trapWarningNote:
        "Sesuai daftar tilik FKUI, heparin cukup 0,1 mL untuk melapisi spuit; heparin cair berlebihan mengencerkan sampel darah dan menurunkan nilai pH serta PaCO2 pada mesin AGD.",
      clinicalReadout:
        "Spuit 3 mL terisi banyak cairan heparin."
    },
    {
      id: "modified_allen_test",
      label: "Lakukan Modified Allen Test (Kompresi a. Radialis + a. Ulnaris -> Lepas a. Ulnaris)",
      shortLabel: "Modified Allen Test",
      category: "pemeriksaan",
      sceneTarget: "wrist_allen_test",
      toolUsed: "none",
      clinicalReadout:
        "Telapak tangan memucat saat kedua arteri ditekan dan pasien mengepal; ketika tekanan a. ulnaris dilepas, telapak kembali merah merata dalam 4 detik (< 7 detik, kolateral paten)."
    },
    {
      id: "ganjal_dan_palpasi_radialis",
      label: "Pasang Pengalas, Ganjal Pergelangan Tangan Sedikit Dorsofleksi & Raba Pulsasi a. Radialis",
      shortLabel: "Ganjal & Raba a. Radialis",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "none",
      setsExposure: true,
      clinicalReadout:
        "Gulungan handuk kecil terpasang di bawah pergelangan tangan dalam dorsofleksi ringan; pulsasi a. radialis teraba kuat dan jelas di sisi lateral tendon fleksor karpi radialis."
    },
    {
      id: "asepsis_alkohol_radialis",
      label: "Asepsis Kulit dengan Kapas Alkohol 70% & Regangkan Kulit dengan 2 Jari Kiri",
      shortLabel: "Asepsis Alkohol 70%",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "alcohol_swab",
      clinicalReadout:
        "Permukaan kulit didesinfeksi dengan kapas alkohol 70% hingga kering; telunjuk dan jari tengah kiri memfiksasi pulsasi sambil meregangkan kulit tempat tusukan."
    },
    {
      id: "pungsi_arteri_radialis",
      label: "Pungsi a. Radialis Sudut 30-45 Derajat (Bevel Atas, Pegang bak Pensil) Hingga Darah Naik Pasif +/- 2 mL",
      shortLabel: "Pungsi a. Radialis 30-45",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "agd_syringe",
      clinicalReadout:
        "Jarum menembus a. radialis pada sudut 45 derajat bevel menghadap atas; darah arteri merah terang menyembur halus dan mendorong torak spuit secara pasif hingga terisi 2 mL."
    },
    {
      id: "kompresi_arteri_5menit",
      label: "Cabut Jarum Tanpa Menghisap Udara & Tekan Kuat Kasa Steril Minimal 5-10 Menit",
      shortLabel: "Kompresi >= 5 Menit",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "none",
      clinicalReadout:
        "Jarum dicabut mulus dan lokasi pungsi langsung ditekan kuat dengan kasa steril selama 5-10 menit penuh hingga hemostasis tercapai tanpa hematoma."
    },
    {
      id: "kelola_sampel_wadah_es",
      label: "Buang Gelembung Udara, Tutup Karet Kedap Udara, Gulung Lembut & Masukkan Wadah Es",
      shortLabel: "Kedap Udara & Wadah Es",
      category: "pemeriksaan",
      sceneTarget: "ice_container",
      toolUsed: "agd_syringe",
      clinicalReadout:
        "Gelembung udara dikeluarkan vertikal, ujung spuit ditutup karet kedap udara, sampel digulung perlahan agar homogen dengan heparin, lalu ditempatkan di wadah es berlabel identitas dan FiO2."
    },
    {
      id: "sampel_berudara_tanpa_es_trap",
      label: "Biarkan Gelembung Udara di Spuit, Kocok Kuat & Taruh Terbuka di Suhu Ruang",
      shortLabel: "Biarkan Udara & Tanpa Es",
      category: "pemeriksaan",
      sceneTarget: "ice_container",
      toolUsed: "agd_syringe",
      isTrapAction: true,
      trapWarningNote:
        "Gelembung udara menyebabkan PaO2 meningkat palsu dan PaCO2 turun palsu, kocokan keras memicu hemolisis, dan suhu ruang membuat sel darah terus mengonsumsi O2.",
      clinicalReadout:
        "Spuit AGD masih menyisakan gelembung udara dan diletakkan di meja suhu ruang."
    },
    {
      id: "cek_perfusi_dan_safety_box",
      label: "Buang Jarum ke Safety Box, Tutup Kasa Betadine/Plester & Cek Ulang Perfusi Distal Jari",
      shortLabel: "Safety Box & Cek Perfusi",
      category: "pemeriksaan",
      sceneTarget: "wrist_allen_test",
      toolUsed: "none",
      clinicalReadout:
        "Jarum dibuang aman ke safety box tanpa recapping dua tangan; bekas pungsi ditutup kasa dan plester; ujung jari tampak hangat merah muda dengan CRT < 2 detik."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Rapikan Alat Medis, Lepas Handscoen & Cuci Tangan Akhir",
      shortLabel: "Lepas APD & Cuci Tangan",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsGlove: "bare",
      setsHandwash: true,
      clinicalReadout:
        "Limbah infeksius dibuang pada tempatnya, sarung tangan dilepas, dan cuci tangan akhir WHO selesai."
    },
    {
      id: "edukasi_penutup",
      label: "Sampaikan Tindakan Selesai & Edukasi Tanda Bahaya Hematoma/Kebas Jari",
      shortLabel: "Edukasi & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien diedukasi untuk tidak mengangkat beban berat dengan tangan tersebut sementara waktu dan melapor bila timbul bengkak, perdarahan, atau rasa baal di jari."
    }
  ],
  cases: [
    {
      id: "agd-01-ppok-eksaserbasi",
      stationId: "agd",
      title: "Eksaserbasi Akut PPOK Berat dengan Kecurigaan Asidosis Respiratorik",
      blindTitle: "Kasus AGD 1 - Sesak Napas Kronik Memberat pada Perokok Berat",
      patientName: "Tn. Suryadi",
      age: 64,
      sex: "Laki-laki",
      dob: "03 Juli 1962",
      mrn: "RM-310105",
      chiefComplaint:
        "Sesak napas memberat sejak 2 hari lalu disertai batuk berdahak kekuningan dan napas berbunyi mengi.",
      vitals: {
        bp: "138/84 mmHg",
        hr: "106 x/menit",
        rr: "30 x/menit",
        temp: "37,6 C",
        spo2: "87% (udara ruang)"
      },
      historyBrief:
        "Pasien memiliki riwayat PPOK dan merokok 40 pack-years. Tampak bernapas dengan bibir mencucu (pursed-lip breathing) dan sela iga melebar. Dokter meminta pengambilan darah arteri untuk menilai retensi CO2, derajat asidosis respiratorik, dan oksigenasi.",
      doorInstruction:
        "Lakukan pengambilan sampel darah arteri radialis untuk pemeriksaan Analisis Gas Darah (AGD) secara aman dan sistematis sesuai daftar tilik FKUI.",
      findingsByAction: {
        modified_allen_test:
          "Modified Allen Test pergelangan tangan kanan positif normal: warna merah telapak tangan kembali merata dalam 4 detik setelah penekanan a. ulnaris dilepaskan.",
        ganjal_dan_palpasi_radialis:
          "Pergelangan tangan kanan diganjal gulungan handuk kecil; pulsasi a. radialis kanan teraba kuat dan teratur 106 x/menit.",
        pungsi_arteri_radialis:
          "Tusukan sudut 45 derajat tepat memasuki lumen a. radialis; darah arteri merah terang berdenyut mendorong spuit secara pasif sebanyak 2 mL.",
        cek_perfusi_dan_safety_box:
          "Setelah penekanan 5 menit, tidak tampak hematoma di pergelangan tangan kanan; akral jari-jari hangat dengan CRT < 2 detik."
      },
      expectedSummary:
        "Telah dilakukan pungsi a. radialis kanan pada Tn. Suryadi untuk pemeriksaan AGD atas indikasi eksaserbasi akut PPOK (SpO2 87% udara ruang). Modified Allen Test paten (reperfusi 4 detik), diambil 2 mL darah arteri pada spuit berheparin 0,1 mL sudut 45 derajat, kompresi 5-10 menit tanpa hematoma, gelembung udara dibuang, sampel ditutup kedap udara di wadah es, dan perfusi distal baik.",
      vivaQuestion:
        "Bagaimana interpretasi Modified Allen Test bila telapak tangan tetap pucat lebih dari 10-15 detik setelah tekanan arteri ulnaris dilepas, dan apa keputusan klinis Anda?",
      vivaAnswerKey:
        "Hasil tersebut menunjukkan Modified Allen Test abnormal/negatif (sirkulasi kolateral arteri ulnaris inadekuat). Pungsi arteri radialis pada tangan tersebut DILARANG dilakukan karena risiko trombosis dan iskemia nekrosis tangan; periksa pergelangan tangan kontralateral atau pilih lokasi alternatif (misalnya a. brakialis atau a. femoralis)."
    },
    {
      id: "agd-02-kad-kussmaul",
      stationId: "agd",
      title: "Ketoasidosis Diabetikum (KAD) dengan Pernapasan Kussmaul",
      blindTitle: "Kasus AGD 2 - Napas Cepat Dalam & Hiperglikemia Berat",
      patientName: "Nn. Nadia Maharani",
      age: 24,
      sex: "Perempuan",
      dob: "27 Januari 2002",
      mrn: "RM-310244",
      chiefComplaint:
        "Napas tampak cepat dan dalam disertai nyeri ulu hati, mual muntah, dan lemas sejak pagi ini.",
      vitals: {
        bp: "102/66 mmHg",
        hr: "116 x/menit",
        rr: "32 x/menit (Kussmaul)",
        temp: "36,9 C",
        spo2: "98% (udara ruang)"
      },
      historyBrief:
        "Pasien penyandang diabetes melitus tipe 1 yang menghentikan suntikan insulin sejak 3 hari lalu. Gula darah sewaktu kapiler 468 mg/dL, keton urin +3. Diperlukan pengambilan darah arteri untuk mengevaluasi pH darah, bikarbonat (HCO3-), dan kompensasi PaCO2.",
      doorInstruction:
        "Lakukan prosedur pungsi arteri radialis dan penanganan pra-analitik sampel AGD sesuai daftar tilik FKUI.",
      findingsByAction: {
        modified_allen_test:
          "Modified Allen Test tangan kanan paten: reperfusi kapiler telapak tangan kembali merah muda dalam 3 detik (< 7 detik).",
        pungsi_arteri_radialis:
          "Jarum menembus a. radialis pada sudut 30-45 derajat bevel ke atas; darah merah cerah naik pasif ke dalam spuit sebanyak 2 mL.",
        kelola_sampel_wadah_es:
          "Seluruh gelembung udara dikeluarkan segera, ujung spuit ditutup karet kedap udara, digulung lembut di antara kedua telapak tangan, dan dimasukkan ke wadah es untuk dikirim segera ke laboratorium."
      },
      expectedSummary:
        "Telah diambil sampel darah arteri radialis kanan 2 mL pada Nn. Nadia atas indikasi kecurigaan asidosis metabolik pada Ketoasidosis Diabetikum. Modified Allen Test paten (3 detik), asepsis alkohol 70%, pungsi sudut 30-45 derajat, kompresi 5-10 menit, sampel bebas gelembung udara dalam spuit tertutup kedap di wadah es, serta perfusi jari distal intak.",
      vivaQuestion:
        "Mengapa gelembung udara di dalam spuit AGD harus segera dibuang dan sampel ditempatkan di wadah es bila analisis tidak langsung dilakukan?",
      vivaAnswerKey:
        "Gelembung udara memiliki tekanan O2 sekitar 150 mmHg dan CO2 mendekati 0 mmHg sehingga menyebabkan PaO2 meningkat palsu dan PaCO2 menurun palsu akibat equilibrasi gas. Pendinginan di wadah es menghambat metabolisme sel darah (leukosit/retikulosit) agar tidak terus mengonsumsi O2 dan memproduksi CO2 serta asam laktat yang menurunkan pH."
    }
  ]
};

export const BSS_STATION: StationDefinition = {
  id: "bss",
  number: 11,
  title: "Basic Surgical Skills (Asepsis, Anestesi Lokal & Jahit Luka)",
  shortTitle: "Basic Surgical Skills",
  track: "Track B",
  category: "Prosedur & Bedah",
  durationSec: 420,
  summary:
    "Keterampilan dasar bedah penjahitan luka robek bersih (simple interrupted suture): cuci tangan dan handscoen steril, asepsis povidon iodin sentrifugal serta duk bolong steril, infiltrasi lidokain dengan aspirasi lebih dulu, penjepitan jarum 2/3 dari ujung tajam pada needle holder tanpa jari, tusukan 90 derajat tegak lurus kulit 0,5 cm dari tepi luka, simpul instrumen surgeon's knot (2-1-1) di tepi luka, dan pembalutan steril.",
  anatomyRigKind: "suture_bss",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkas Tindakan Bedah Minor (Opsional)",
  essayPlaceholder:
    "Opsional: catat jenis dan ukuran benang, jumlah jahitan simple interrupted, anestesi lokal yang diberikan, serta jadwal kontrol angkat jahitan...",
  tilikItems: [
    {
      id: "bss_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi pasien & informed consent penjahitan luka",
      criteria:
        "Memperkenalkan diri, memverifikasi identitas pasien, menjelaskan prosedur pembersihan luka, anestesi lokal, serta penjahitan luka, dan meminta informed consent.",
      satisfiedByActions: ["salam_identitas", "informed_consent"]
    },
    {
      id: "bss_02_posisi_lampu",
      stepNumber: 2,
      label: "Mengatur posisi pasien & memaparkan area luka di bawah lampu tindakan",
      criteria:
        "Memposisikan pasien berbaring nyaman, meminta izin membuka pakaian/penutup area luka, dan mengarahkan lampu tindakan ke lapangan luka.",
      satisfiedByActions: ["posisi_luka_bawah_lampu", "izin_buka_pakaian"],
      requiresConsentBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["bss_01_salam_consent"]
    },
    {
      id: "bss_03_cuci_alat",
      stepNumber: 3,
      label: "Cuci tangan WHO & menyiapkan set instrumen bedah minor steril",
      criteria:
        "Mencuci tangan 6 langkah WHO lalu menyiapkan set instrumen bedah minor steril (needle holder, pinset sirurgis/anatomis, gunting benang, jarum-benang, povidon iodin, lidokain, dan kasa).",
      satisfiedByActions: ["cuci_tangan_awal", "siapkan_instrumen_bss"],
      requiresConsentBefore: true
    },
    {
      id: "bss_04_handscoen_steril",
      stepNumber: 4,
      label: "Memakai sarung tangan steril secara aseptik",
      criteria:
        "Mengenakan handscoen steril bedah dengan benar sesuai prinsip steril dan non-steril.",
      satisfiedByActions: ["pakai_handscoen_steril"],
      requiresHandwashBefore: true,
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_03_cuci_alat"]
    },
    {
      id: "bss_05_asepsis_duk",
      stepNumber: 5,
      label: "Asepsis povidon iodin sentrifugal (tengah ke perifer) & pasang duk bolong steril",
      criteria:
        "Memegang kasa berantiseptik povidon iodin secukupnya dengan klem/instrumen, melakukan asepsis melingkar dari tepi luka ke perifer, lalu memasang duk bolong steril.",
      satisfiedByActions: ["asepsis_sentrifugal_luka", "pasang_duk_steril_bss"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_04_handscoen_steril"]
    },
    {
      id: "bss_06_anestesi_lokal",
      stepNumber: 6,
      label: "Infiltrasi lidokain 2% tepi luka dengan aspirasi lebih dulu & cek nyeri pinset",
      criteria:
        "Melakukan infiltrasi anestesi lokal subkutan sepanjang tepi luka dengan aspirasi spuit terlebih dahulu (pastikan tidak intravaskular), menunggu kerja obat, dan menguji efek kebal dengan jepitan pinset.",
      satisfiedByActions: ["infiltrasi_lidokain_aspirasi"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_05_asepsis_duk"]
    },
    {
      id: "bss_07_tusukan_jarum",
      stepNumber: 7,
      label: "Jepit jarum 2/3 dari ujung tajam tanpa jari & tusuk tegak lurus 90 derajat (0,5 cm dari tepi)",
      criteria:
        "Menempatkan jarum pada needle holder posisi 2/3 dari ujung tajam menggunakan pinset (tanpa menyentuh jarum dengan jari), memegang pinset sirurgis bak pensil, dan menusuk kulit tegak lurus 90 derajat berjarak +/- 0,5 cm dari kedua tepi luka dengan kedalaman simetris.",
      satisfiedByActions: ["tusukan_jarum_tegak_lurus"],
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_06_anestesi_lokal"]
    },
    {
      id: "bss_08_surgeons_knot",
      stepNumber: 8,
      label: "Simpul instrumen Surgeon's Knot (2-1-1) eversi rapi & ditarik ke sisi luka",
      criteria:
        "Membuat simpul surgical knot memakai instrumen (lilitan ganda pertama 2x diikuti lilitan tunggal berlawanan arah 1-1) hingga tepi luka aproksimasi eversi tanpa tegang berlebihan dan simpul diletakkan di tepi luka.",
      satisfiedByActions: ["simpul_surgeons_knot"],
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_07_tusukan_jarum"]
    },
    {
      id: "bss_09_potong_benang",
      stepNumber: 9,
      label: "Potong benang sisakan ekor 0,5-1 cm & lengkapi jahitan simple interrupted",
      criteria:
        "Memotong benang memakai gunting benang tidak terlalu pendek (menyisakan 0,5-1 cm untuk memfasilitasi angkat jahitan) dan melanjutkan jahitan terputus berjarak proporsional.",
      satisfiedByActions: ["potong_benang_proporsional"],
      requiresHandwashBefore: true,
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_08_surgeons_knot"]
    },
    {
      id: "bss_10_dressing_tajam",
      stepNumber: 10,
      label: "Tutup luka dengan kasa steril (wound dressing) & buang jarum ke safety box",
      criteria:
        "Melepas duk bolong, menutup luka jahitan dengan kasa steril dan plester, serta membuang jarum jahit dan jarum suntik langsung ke dalam safety box.",
      satisfiedByActions: ["tutup_kasa_buang_jarum"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["bss_09_potong_benang"]
    },
    {
      id: "bss_11_penutup",
      stepNumber: 11,
      label: "Melepas sarung tangan, cuci tangan akhir & edukasi perawatan luka",
      criteria:
        "Melepas sarung tangan, mencuci tangan akhir, dan mengedukasi pasien untuk menjaga luka tetap kering, mengganti kasa bila basah/rembes, serta jadwal kontrol pencabutan benang.",
      satisfiedByActions: ["cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["bss_10_dressing_tajam"]
    }
  ],
  availableActions: [
    {
      id: "salam_identitas",
      label: "Salam, Perkenalan Diri & Konfirmasi Nama serta Tanggal Lahir Pasien",
      shortLabel: "Salam & Identifikasi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menyapa balik dan mengonfirmasi nama lengkap serta tanggal lahirnya."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Prosedur Asepsis, Anestesi Lokal serta Penjahitan Luka & Minta Informed Consent",
      shortLabel: "Informed Consent BSS",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami bahwa area luka akan dibius lokal terlebih dahulu sehingga hanya terasa tarikan ringan saat dijahit; pasien setuju."
    },
    {
      id: "posisi_luka_bawah_lampu",
      label: "Atur Pasien Berbaring Telentang Nyaman & Arahkan Lampu Tindakan ke Area Luka",
      shortLabel: "Posisi & Lampu Tindakan",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang stabil dan pencahayaan lampu prosedur fokus menerangi lapangan luka."
    },
    {
      id: "instruksi_posisi_miring_distraktor",
      label: "Instruksikan Pasien Berbaring Miring Kiri (Left Lateral Decubitus)",
      shortLabel: "Posisi Miring Kiri",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "miring_kiri_lld",
      clinicalReadout:
        "Pasien berbaring miring ke sisi kiri."
    },
    {
      id: "izin_buka_pakaian",
      label: "Minta Izin Membuka Pakaian / Penutup pada Ekstremitas yang Terluka",
      shortLabel: "Paparkan Area Luka",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      setsExposure: true,
      clinicalReadout:
        "Area sekitar luka robek terpapar jelas dan bebas dari halangan pakaian."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah WHO Sebelum Menyiapkan Set Bedah Minor",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan antiseptik 6 langkah WHO selesai dilakukan."
    },
    {
      id: "pakai_handscoen_steril",
      label: "Kenakan Sarung Tangan Steril Bedah Secara Aseptik",
      shortLabel: "Pakai Handscoen Steril",
      category: "cuci_apd",
      sceneTarget: "glove_pack_sterile",
      toolUsed: "none",
      setsGlove: "sterile",
      clinicalReadout:
        "Handscoen steril bedah terpasang dengan menjaga sterilitas permukaan luar sarung tangan."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Ambil & Kenakan Handscoen Bersih Non-Steril dari Kotak Sarung Tangan",
      shortLabel: "Pakai Handscoen Bersih",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      toolUsed: "none",
      setsGlove: "clean",
      clinicalReadout:
        "Sarung tangan bersih non-steril dikenakan pada kedua tangan."
    },
    {
      id: "siapkan_instrumen_bss",
      label: "Siapkan Set Instrumen Bedah Minor Steril, Benang Monofilamen, Lidokain 2% & Povidon Iodin",
      shortLabel: "Siapkan Instrumen Bedah",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "suture_kit",
      clinicalReadout:
        "Needle holder, pinset sirurgis, pinset anatomis, gunting benang, klem, jarum cutting + benang non-absorbable, kasa steril, kom povidon iodin, dan spuit lidokain 2% siap."
    },
    {
      id: "asepsis_sentrifugal_luka",
      label: "Asepsis Povidon Iodin Sentrifugal (Melingkar dari Tepi Luka ke Perifer) dengan Klem & Kasa",
      shortLabel: "Asepsis Sentrifugal",
      category: "pemeriksaan",
      sceneTarget: "wound_center_asepsis",
      toolUsed: "povidone_swab",
      clinicalReadout:
        "Kulit sekitar luka diusap povidon iodin secukupnya menggunakan klem dan kasa secara sentrifugal dari dalam ke luar tanpa kembali ke area tengah."
    },
    {
      id: "pasang_duk_steril_bss",
      label: "Pasang Duk Bolong Steril Membatasi Lapangan Penjahitan Luka",
      shortLabel: "Pasang Duk Bolong Steril",
      category: "alat",
      sceneTarget: "sterile_drape_zone",
      toolUsed: "sterile_drape",
      setsDrape: true,
      clinicalReadout:
        "Duk bolong steril menutup area sekitar sehingga hanya lapangan luka steril yang terpapar."
    },
    {
      id: "infiltrasi_lidokain_aspirasi",
      label: "Infiltrasi Lidokain 2% Subkutan Tepi Luka dengan Aspirasi Lebih Dulu + Uji Jepit Pinset",
      shortLabel: "Infiltrasi Lidokain + Aspirasi",
      category: "pemeriksaan",
      sceneTarget: "wound_center_asepsis",
      toolUsed: "lidocaine_syringe",
      clinicalReadout:
        "Aspirasi spuit negatif (tidak ada darah intravaskular); lidokain 2% diinfiltrasikan merata ke tepi luka. Setelah ditunggu, uji jepit pinset sirurgis tidak menimbulkan nyeri tajam."
    },
    {
      id: "infiltrasi_tanpa_aspirasi_trap",
      label: "Suntikkan Lidokain 2% Langsung Cepat Tanpa Melakukan Aspirasi Spuit",
      shortLabel: "Infiltrasi Tanpa Aspirasi",
      category: "pemeriksaan",
      sceneTarget: "wound_center_asepsis",
      toolUsed: "lidocaine_syringe",
      isTrapAction: true,
      trapWarningNote:
        "Menyuntikkan anestesi lokal tanpa aspirasi terlebih dahulu berisiko masuk ke pembuluh darah (intravaskular) dan memicu toksisitas sistemik anestesi lokal.",
      clinicalReadout:
        "Cairan lidokain langsung didorong tanpa mengecek aspirasi darah."
    },
    {
      id: "tusukan_jarum_tegak_lurus",
      label: "Jepit Jarum 2/3 dari Ujung Tajam di Needle Holder (Tanpa Jari) & Tusuk 90 Derajat 0,5 cm dari Tepi Luka",
      shortLabel: "Tusukan 90 Derajat Simetris",
      category: "pemeriksaan",
      sceneTarget: "wound_edges_suture",
      toolUsed: "suture_kit",
      clinicalReadout:
        "Jarum dijepit pada 2/3 dari ujung tajam dengan bantuan pinset; tepi kulit diangkat lembut dengan pinset sirurgis, jarum masuk tegak lurus 90 derajat 0,5 cm dari tepi luka dan keluar simetris di sisi seberang mengikuti lengkung jarum."
    },
    {
      id: "pegang_jarum_dengan_jari_trap",
      label: "Pegang & Atur Posisi Jarum Jahit Langsung Menggunakan Jari Tangan",
      shortLabel: "Pegang Jarum dengan Jari",
      category: "pemeriksaan",
      sceneTarget: "wound_edges_suture",
      toolUsed: "suture_kit",
      isTrapAction: true,
      trapWarningNote:
        "Sesuai daftar tilik BSS FKUI, dilarang memegang jarum jahit langsung dengan jari tangan karena berisiko tertusuk benda tajam (needle-stick injury); wajib gunakan pinset dan needle holder.",
      clinicalReadout:
        "Jari tangan menyentuh langsung ujung/badan jarum jahit tajam saat memasangnya ke needle holder."
    },
    {
      id: "simpul_surgeons_knot",
      label: "Buat Simpul Instrumen Surgeon's Knot (2-1-1) Eversi Rapi & Tarik Simpul ke Sisi Luka",
      shortLabel: "Simpul Surgeon's Knot 2-1-1",
      category: "pemeriksaan",
      sceneTarget: "wound_edges_suture",
      toolUsed: "suture_kit",
      addsVisualFlag: "suture_knotted",
      clinicalReadout:
        "Lilitan pertama ganda (2x) diikuti lilitan pengunci berlawanan arah (1-1) menghasilkan aproksimasi tepi luka yang rata dan sedikit eversi; simpul ditarik rapi ke satu sisi luka."
    },
    {
      id: "potong_benang_proporsional",
      label: "Potong Benang Sisakan Ekor 0,5-1 cm & Selesaikan Jahitan Simple Interrupted Proporsional",
      shortLabel: "Potong Benang 0,5-1 cm",
      category: "pemeriksaan",
      sceneTarget: "wound_edges_suture",
      toolUsed: "suture_kit",
      clinicalReadout:
        "Benang dipotong menyisakan ekor 0,7 cm agar tidak mudah lepas namun mudah dicabut; 3 jahitan simple interrupted terpasang rapi menutup seluruh panjang luka."
    },
    {
      id: "tutup_kasa_buang_jarum",
      label: "Lepas Duk, Pasang Kasa Steril (Wound Dressing) & Buang Jarum ke Safety Box",
      shortLabel: "Dressing Kasa & Safety Box",
      category: "pemeriksaan",
      sceneTarget: "instrument_tray",
      toolUsed: "none",
      setsDrape: false,
      clinicalReadout:
        "Duk bolong dilepas, luka ditutup kasa steril dan plester rapi, serta jarum jahit maupun jarum spuit langsung dibuang ke dalam safety box."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Rapikan Instrumen Bedah, Lepas Handscoen Steril & Cuci Tangan Akhir",
      shortLabel: "Lepas APD & Cuci Tangan",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsGlove: "bare",
      setsHandwash: true,
      clinicalReadout:
        "Instrumen logam dimasukkan ke bak dekontaminasi, sarung tangan dilepas, dan cuci tangan akhir WHO selesai."
    },
    {
      id: "edukasi_penutup",
      label: "Edukasi Perawatan Luka (Jaga Tetap Kering, Ganti Kasa Bila Basah & Jadwal Angkat Jahitan)",
      shortLabel: "Edukasi Luka & Kontrol",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien diedukasi menjaga balutan tetap kering dan bersih, mengganti kasa bila rembes/basah, mengenali tanda infeksi (kemerahan, nanah, demam), serta kontrol angkat jahitan tepat waktu."
    }
  ],
  cases: [
    {
      id: "bss-01-vulnus-antebrakii",
      stationId: "bss",
      title: "Vulnus Laceratum Bersih Regio Antebrakii Dextra",
      blindTitle: "Kasus BSS 1 - Luka Robek Lengan Bawah Kanan Akibat Kaca",
      patientName: "Sdr. Rizky Pratama",
      age: 23,
      sex: "Laki-laki",
      dob: "11 April 2003",
      mrn: "RM-311082",
      chiefComplaint:
        "Luka robek berdarah di lengan bawah kanan bagian punggung setelah tergores pecahan kaca jendela 1 jam lalu.",
      vitals: {
        bp: "118/76 mmHg",
        hr: "84 x/menit",
        rr: "18 x/menit",
        temp: "36,6 C",
        spo2: "99%"
      },
      historyBrief:
        "Luka sudah ditekan kasa bersih oleh pasien. Tampak vulnus laceratum linier sepanjang 3,5 cm, tepi rata, kedalaman mencapai jaringan subkutis tanpa mengenai tendon maupun arteri, dasar luka bersih tanpa serpihan kaca, fungsi ekstensi-fleksi dan sensorik jari tangan kanan normal, tidak ada alergi obat bius lokal.",
      doorInstruction:
        "Lakukan tindakan asepsis, infiltrasi anestesi lokal, penjahitan luka teknik simple interrupted suture, serta edukasi perawatan luka sesuai daftar tilik FKUI.",
      findingsByAction: {
        asepsis_sentrifugal_luka:
          "Luka robek 3,5 cm di antebrakii dorsalis dextra tampak bersih tanpa benda asing; asepsis povidon iodin sentrifugal dari tepi luka ke luar selesai.",
        infiltrasi_lidokain_aspirasi:
          "Aspirasi negatif; lidokain 2% tanpa epinefrin diinfiltrasikan subkutan sepanjang kedua tepi luka. Uji jepit pinset sirurgis negatif nyeri.",
        simpul_surgeons_knot:
          "Tepi luka menyatu eversi rapi dengan simpul instrumen surgeon's knot (2-1-1) ditempatkan di sisi luka.",
        edukasi_penutup:
          "Sdr. Rizky memahami instruksi menjaga kasa tetap kering, mengganti balutan bila basah, dan kembali kontrol untuk angkat jahitan lengan dalam 7-10 hari."
      },
      expectedSummary:
        "Telah dilakukan penutupan luka primer (hecting) teknik simple interrupted suture sebanyak 3 jahitan benang monofilamen non-absorbable 4-0 pada vulnus laceratum bersih 3,5 cm regio antebrakii dextra dengan prinsip steril, infiltrasi lidokain 2% pasca-aspirasi, tusukan 90 derajat simetris, surgeon's knot di tepi luka, ekor benang 0,5-1 cm, dressing kasa steril, dan edukasi angkat jahitan 7-10 hari.",
      vivaQuestion:
        "Pada lokasi anatomis mana saja penggunaan anestesi lokal lidokain yang dicampur epinefrin (adrenalin) dikontraindikasikan, dan apa alasannya?",
      vivaAnswerKey:
        "Dikontraindikasikan pada organ dengan peredaran darah arteri terminal (end-artery) tanpa kolateral memadai seperti jari tangan dan kaki (digiti), ujung hidung, daun/cuping telinga, serta penis, karena vasokonstriksi kuat akibat epinefrin berisiko menyebabkan iskemia hingga nekrosis jaringan distal."
    },
    {
      id: "bss-02-vulnus-tibialis",
      stationId: "bss",
      title: "Vulnus Laceratum Regio Kruris / Tibialis Anterior Sinistra",
      blindTitle: "Kasus BSS 2 - Luka Robek Tungkai Bawah Kiri Pasca Terbentur",
      patientName: "Ny. Maya Kusuma",
      age: 31,
      sex: "Perempuan",
      dob: "30 September 1995",
      mrn: "RM-311196",
      chiefComplaint:
        "Luka terbuka sepanjang 3 cm di tungkai bawah kiri depan setelah terbentur tepi rak logam bersih 45 menit lalu.",
      vitals: {
        bp: "114/72 mmHg",
        hr: "80 x/menit",
        rr: "18 x/menit",
        temp: "36,8 C",
        spo2: "99%"
      },
      historyBrief:
        "Tidak ada riwayat pingsan maupun patah tulang. Pada regio kruris anterior sinistra tampak luka robek linier 3 cm tepi rata, perdarahan merembes minimal, tulang tibia tidak terpapar, pulsasi a. dorsalis pedis dan a. tibialis posterior kuat, imunisasi tetanus masih aktif, tidak ada riwayat alergi obat.",
      doorInstruction:
        "Lakukan prosedur bedah dasar asepsis, anestesi lokal, penjahitan terputus sederhana (simple interrupted suture), dan pembalutan steril sesuai daftar tilik FKUI.",
      findingsByAction: {
        infiltrasi_lidokain_aspirasi:
          "Aspirasi spuit negatif darah; infiltrasi lidokain 2% menghasilkan anestesi penuh pada uji jepit pinset sirurgis.",
        tusukan_jarum_tegak_lurus:
          "Jarum cutting pada 2/3 ujung tajam di needle holder menembus kulit tegak lurus 90 derajat sejauh 0,5 cm dari tepi luka dengan kedalaman dermis yang sama di kedua sisi.",
        potong_benang_proporsional:
          "Tiga jahitan simple interrupted benang non-absorbable 3-0 menutup luka tanpa tegangan berlebih dengan sisa ekor benang 0,8 cm.",
        edukasi_penutup:
          "Pasien diedukasi menjaga luka tetap kering, waspada tanda infeksi, dan kontrol pencabutan benang ekstremitas bawah pada hari ke-10 sampai ke-14."
      },
      expectedSummary:
        "Telah dilakukan tindakan asepsis sentrifugal, pemasangan duk bolong steril, infiltrasi lidokain 2% dengan aspirasi negatif, serta penjahitan 3 simpul simple interrupted suture (surgeon's knot 2-1-1 di sisi luka, ekor benang 0,5-1 cm) pada vulnus laceratum bersih 3 cm regio kruris anterior sinistra, dilanjutkan wound dressing steril dan edukasi kontrol angkat benang 10-14 hari.",
      vivaQuestion:
        "Mengapa jarum jahit wajib ditusukkan tegak lurus (90 derajat) terhadap permukaan kulit dan simpul harus ditarik ke salah satu sisi luka?",
      vivaAnswerKey:
        "Tusukan 90 derajat mengikuti kelengkungan jarum menghasilkan eversi ringan tepi luka sehingga lapisan dermis bertemu dermis dengan baik (mencegah inversi tepi kulit yang menghambat penyembuhan). Simpul diletakkan di tepi luka agar tidak mengiritasi garis epitelisasi luka, mengurangi penumpukan krusta di atas insisi, dan memudahkan identifikasi saat pencabutan benang."
    }
  ]
};
