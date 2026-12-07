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
    "Prosedur kateterisasi kandung kemih steril sesuai daftar tilik FKUI: cuci tangan, siapkan spuit 10 cc berisi WFI/Aquabidest di nierbeken beserta set kateter ukuran sesuai (anak 8-10 Fr; dewasa perempuan 14 Fr, laki-laki 16 Fr, BPH >55 tahun 18 Fr), sarung tangan steril, berdiri di sisi kanan pasien (bila right-handed), asepsis povidon iodin sentrifugal, pasang duk bolong steril, pegang penis tegak lurus tangan kiri & instilasi jeli steril secukupnya tangan kanan, insersi kateter tangan kanan sampai percabangan Y hingga urin keluar, inflasi balon sesuai volume tertera (+/- 10 mL WFI, bukan NaCl), traksi lembut & sambung urine bag, serta fiksasi paha atas/inguinal.",
  anatomyRigKind: "catheter_foley",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkas Tindakan Kateterisasi (Opsional)",
  essayPlaceholder:
    "Opsional: catat ukuran kateter Foley, volume serta warna urin awal yang keluar, volume WFI/Aquabidest balon sesuai yang tertera di kateter, dan rencana pemantauan diuresis...",
  tilikItems: [
    {
      id: "kat_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi pasien (nama & tanggal lahir) & informed consent",
      criteria:
        "Menyapa dan memperkenalkan diri, memverifikasi nama lengkap serta tanggal lahir pasien, menjelaskan indikasi serta prosedur pemasangan kateter, dan meminta informed consent.",
      satisfiedByActions: ["salam_perkenalan", "verifikasi_identitas", "informed_consent"]
    },
    {
      id: "kat_02_posisi_paparan",
      stepNumber: 2,
      label: "Mempersilakan berbaring, izin melepas celana & posisi berdiri pemeriksa",
      criteria:
        "Mempersilakan pasien berbaring telentang (laki-laki) atau dorsal recumbent (perempuan), tetap meminta izin melepas celana/pakaian bawah, serta berdiri di sisi kanan pasien bila right-handed (atau sisi kiri bila kidal, sesuai koreksi penyamaan persepsi).",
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
      label: "Cuci tangan WHO & siapkan alat lengkap di nierbeken (termasuk spuit 10 cc isi WFI)",
      criteria:
        "Mencuci tangan 6 langkah WHO lalu menyiapkan alat di nierbeken: spuit 10 cc diisi WFI/Aquabidest steril, plester fiksasi ditempel di tepi nierbeken, jeli pelumas steril dibuka, klem & kasa, povidon iodin dituang ke kom, kateter Foley ukuran sesuai (dewasa perempuan 14 Fr, laki-laki 16 Fr, BPH >55 thn 18 Fr; anak 8-10 Fr), duk bolong, dan urine bag.",
      satisfiedByActions: ["cuci_tangan_awal", "siapkan_set_kateter"],
      requiresConsentBefore: true
    },
    {
      id: "kat_04_handscoen_steril",
      stepNumber: 4,
      label: "Memakai sarung tangan steril secara aseptik",
      criteria:
        "Mengenakan sarung tangan (handscoen) steril dengan teknik aseptik tanpa menyentuh sisi luar (bukan sarung tangan bersih non-steril).",
      satisfiedByActions: ["pakai_handscoen_steril"],
      requiresHandwashBefore: true,
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["kat_03_cuci_alat"]
    },
    {
      id: "kat_05_asepsis_duk",
      stepNumber: 5,
      label: "A dan antisepsis daerah penis/genitalia sekitarnya & pasang duk bolong steril",
      criteria:
        "Melakukan tindakan a dan antisepsis dari glans/meatus uretra, batang, hingga sekitar penis secara sentrifugal (atau vulva-meatus depan ke belakang pada perempuan) memakai klem dan kasa/kapas povidon iodin, lalu memasang duk bolong steril.",
      satisfiedByActions: ["asepsis_genitalia", "pasang_duk_bolong_kateter"],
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
      label: "Memegang penis dengan tangan kiri & memasukkan jeli steril secukupnya dengan tangan kanan",
      criteria:
        "Memegang penis tegak lurus 90 derajat dengan tangan kiri (atau membuka labia minora tangan kiri pada perempuan untuk mengidentifikasi OUE di atas introitus vagina) dan memasukkan/mengoleskan jeli pelumas-anestesi steril secukupnya ke uretra dengan tangan kanan menggunakan teknik steril.",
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
      label: "Memasukkan kateter dengan tangan kanan sampai percabangan & pastikan masuk kandung kemih",
      criteria:
        "Memasukkan kateter Foley secara steril dengan tangan kanan (sampai percabangan Y pada laki-laki) sambil meminta pasien menarik napas dalam, serta memastikan kateter masuk kandung kemih dari keluarnya aliran urin (atau aspirasi spuit via lumen kateter bila buli kosong; jangan kembangkan balon bila belum pasti di buli).",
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
      label: "Mengisi balon kateter sesuai volume tertera (+/- 10 mL WFI, bukan NaCl), traksi lembut & sambung urine bag",
      criteria:
        "Mengisi balon kateter menggunakan WFI/Aquabidest steril sesuai volume yang tertera pada port kateter (+/- 10 mL, tidak memakai NaCl 0,9%), menarik kateter perlahan hingga terasa tahanan leher kandung kemih, mengembalikan preputium bila perlu, dan menyambungkan ke urine bag di bawah tinggi buli.",
      satisfiedByActions: ["inflasi_balon_aquabidest", "tarik_lembut_sambung_urine_bag"],
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar", "dorsal_recumbent"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["kat_07_insersi_kateter"]
    },
    {
      id: "kat_09_fiksasi_paha",
      stepNumber: 9,
      label: "Melepas duk bolong & melakukan fiksasi kateter dengan plester",
      criteria:
        "Melepas duk bolong steril lalu memfiksasi selang kateter dengan plester ke regio paha atas/inguinal tanpa tarikan dan memastikan urine bag tergantung lebih rendah dari vesika urinaria.",
      satisfiedByActions: ["fiksasi_kateter_paha"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["kat_08_inflasi_balon"]
    },
    {
      id: "kat_10_penutup",
      stepNumber: 10,
      label: "Merapikan alat, lepas sarung tangan & buang sesuai tempatnya, cuci tangan akhir & edukasi",
      criteria:
        "Merapikan alat, membuang bahan habis pakai serta spuit/benda tajam ke tempatnya, melepas sarung tangan ke sampah medis, mencuci tangan akhir, dan mengedukasi pasien mengenai perawatan kateter serta posisi urine bag.",
      satisfiedByActions: ["lepas_handscoen", "cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["kat_09_fiksasi_paha"]
    }
  ],
  availableActions: [
    {
      id: "salam_perkenalan",
      label: "Sapa Pasien dengan Ramah & Perkenalkan Diri sebagai Dokter",
      shortLabel: "Salam & Perkenalan",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menjawab salam dengan baik; hubungan dokter-pasien terbina secara profesional."
    },
    {
      id: "verifikasi_identitas",
      label: "Verifikasi Identitas Pasien (Nama Lengkap & Tanggal Lahir)",
      shortLabel: "Verifikasi Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menyebutkan nama lengkap dan tanggal lahir sesuai data rekam medis."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Indikasi serta Prosedur Kateterisasi & Minta Informed Consent",
      shortLabel: "Informed Consent",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Tujuan pengaliran urin serta rasa sedikit tidak nyaman saat insersi dijelaskan; pasien menyatakan bersedia."
    },
    {
      id: "instruksi_posisi_supine",
      label: "Persilakan Pasien Berbaring Telentang Datar (Supine) & Berdiri di Sisi Kanan Pasien (Kiri Bila Kidal)",
      shortLabel: "Posisi Supine & Sisi Kanan",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang rileks di meja periksa; operator right-handed berdiri di sisi kanan pasien sesuai koreksi penyamaan persepsi (sisi kiri bila kidal)."
    },
    {
      id: "instruksi_posisi_dorsal_recumbent",
      label: "Persilakan Pasien Posisi Dorsal Recumbent (Lutut Fleksi & Abduksi) & Berdiri di Sisi Kanan Pasien",
      shortLabel: "Posisi Dorsal Recumbent",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "dorsal_recumbent",
      clinicalReadout:
        "Pasien berbaring pada posisi dorsal recumbent dengan lutut ditekuk dan sedikit dibuka; operator berdiri di sisi kanan pasien."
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
      label: "Minta Izin Pasien Melepas Celana / Pakaian Bawah & Pasang Tirai Privasi",
      shortLabel: "Izin Lepas Celana",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      setsExposure: true,
      clinicalReadout:
        "Tirai privasi ditutup dan pasien melepas pakaian bawah seperlunya dengan menjaga kenyamanan pasien."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah WHO Sebelum Menyiapkan Set Steril",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan aseptik 6 langkah WHO telah dilakukan hingga kering."
    },
    {
      id: "siapkan_set_kateter",
      label: "Siapkan Alat di Nierbeken: Spuit 10 cc Isi WFI Steril, Kateter Foley Ukuran Sesuai, Jeli, Klem-Kasa, Povidon Iodin, Plester, Duk Bolong & Urine Bag",
      shortLabel: "Siapkan Set & WFI 10 cc",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "catheter_set",
      clinicalReadout:
        "Seluruh alat tertata di nierbeken: spuit 10 cc terisi WFI (Aquabidest) steril, plester fiksasi ditempel di tepi nierbeken, jeli pelumas steril, klem dan kasa, povidon iodin di dalam kom, kateter Foley ukuran sesuai (perempuan 14 Fr, laki-laki 16 Fr / BPH 18 Fr), duk bolong, dan urine bag."
    },
    {
      id: "pakai_handscoen_steril",
      label: "Kenakan Sarung Tangan Steril Bedah (Teknik Aseptik Tanpa Sentuh Sisi Luar)",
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
      id: "asepsis_genitalia",
      label: "A dan Antisepsis Daerah Penis/Meatus atau Vulva Sekitarnya dengan Klem + Kasa Povidon Iodin",
      shortLabel: "Asepsis Genitalia Povidon",
      category: "pemeriksaan",
      sceneTarget: "urethral_meatus",
      toolUsed: "povidone_swab",
      clinicalReadout:
        "A dan antisepsis dilakukan dari glans/meatus uretra eksterna, batang, hingga sekitar penis secara sentrifugal (atau vulva-meatus satu arah depan ke belakang pada perempuan) menggunakan klem serta kasa povidon iodin."
    },
    {
      id: "pasang_duk_bolong_kateter",
      label: "Pasang Duk Bolong Steril di Atas Area Genitalia",
      shortLabel: "Pasang Duk Bolong Steril",
      category: "pemeriksaan",
      sceneTarget: "sterile_drape_zone",
      toolUsed: "sterile_drape",
      setsDrape: true,
      clinicalReadout:
        "Duk bolong steril terpasang rapi di atas area genitalia membatasi lapangan tindakan steril."
    },
    {
      id: "instilasi_jeli_uretra",
      label: "Pegang Penis 90 Derajat / Buka Labia dengan Tangan Kiri & Semprot/Oles Jeli Steril Secukupnya dengan Tangan Kanan",
      shortLabel: "Pegang Kiri & Jeli Kanan",
      category: "pemeriksaan",
      sceneTarget: "urethral_meatus",
      toolUsed: "lubricant_gel",
      clinicalReadout:
        "Tangan kiri mempertahankan eksposur anatomi meatus (tangan kiri kini non-steril untuk memegang kateter); tangan kanan menyemprotkan atau mengoleskan jeli pelumas-anestesi steril secukupnya ke lumen uretra."
    },
    {
      id: "insersi_kateter_foley",
      label: "Masukkan Kateter Foley dengan Tangan Kanan Steril Sampai Percabangan Y & Pastikan Urin Mengalir Keluar",
      shortLabel: "Insersi Kateter Tangan Kanan",
      category: "pemeriksaan",
      sceneTarget: "urethral_meatus",
      toolUsed: "catheter_set",
      addsVisualFlag: "catheter_inserted",
      clinicalReadout:
        "Kateter Foley dimasukkan mulus dengan tangan kanan steril saat pasien menarik napas dalam hingga mencapai percabangan Y; posisi di kandung kemih terkonfirmasi dari keluarnya aliran urin melalui lumen kateter."
    },
    {
      id: "inflasi_balon_aquabidest",
      label: "Isi Balon Kateter dengan +/- 10 mL WFI / Aquabidest Steril Sesuai Volume pada Port",
      shortLabel: "Inflasi Balon WFI (~10 mL)",
      category: "pemeriksaan",
      sceneTarget: "catheter_balloon_port",
      toolUsed: "syringe_aqua",
      clinicalReadout:
        "Balon kateter dikembangkan dengan WFI (Aquabidest) steril sesuai volume yang tertera pada port kateter (+/- 10 mL) tanpa tahanan maupun keluhan nyeri."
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
        "Larutan NaCl 0,9% berisiko mengkristal di dalam saluran/balon kateter sehingga menyumbat katup saat deflasi; wajib gunakan WFI / Aquabidest steril untuk mengembangkan balon.",
      clinicalReadout:
        "Cairan NaCl 0,9% disuntikkan ke dalam port balon kateter Foley."
    },
    {
      id: "tarik_lembut_sambung_urine_bag",
      label: "Tarik Kateter Lembut Hingga Tertahan Leher Buli, Kembalikan Preputium & Sambungkan ke Urine Bag di Bawah Tinggi Buli",
      shortLabel: "Traksi Lembut & Sambung Urine Bag",
      category: "pemeriksaan",
      sceneTarget: "catheter_balloon_port",
      toolUsed: "none",
      clinicalReadout:
        "Kateter ditarik lembut hingga balon tertahan di leher vesika urinaria, preputium dikembalikan ke posisi anatomis bila belum sirkumsisi, dan selang disambungkan ke urine bag tertutup di bawah tinggi kandung kemih."
    },
    {
      id: "fiksasi_kateter_paha",
      label: "Lepas Duk Bolong & Fiksasi Kateter dengan Plester ke Paha Atas / Regio Inguinal",
      shortLabel: "Lepas Duk & Fiksasi",
      category: "pemeriksaan",
      sceneTarget: "thigh_fixation",
      toolUsed: "none",
      setsDrape: false,
      clinicalReadout:
        "Duk bolong dilepas; kateter difiksasi longgar dengan plester ke paha atas/regio inguinal tanpa tarikan."
    },
    {
      id: "lepas_handscoen",
      label: "Rapikan Alat, Buang Limbah Medis/Spuit Sesuai Tempatnya & Lepas Sarung Tangan",
      shortLabel: "Rapikan Alat & Lepas Handscoen",
      category: "penutup",
      sceneTarget: "glove_pack_sterile",
      toolUsed: "none",
      setsGlove: "bare",
      clinicalReadout:
        "Alat dirapikan, limbah medis dan spuit dibuang sesuai tempatnya, serta sarung tangan dilepas ke tempat sampah infeksius."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Cuci Tangan Akhir 6 Langkah WHO Setelah Tindakan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan akhir 6 langkah WHO telah selesai dilakukan."
    },
    {
      id: "edukasi_penutup",
      label: "Persilakan Berpakaian, Laporkan Hasil Pemasangan & Edukasi Perawatan Kateter serta Posisi Urine Bag",
      shortLabel: "Edukasi & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      setsPosition: "duduk_konsultasi",
      setsExposure: false,
      clinicalReadout:
        "Pasien merapikan pakaian lalu mendapat laporan pemasangan serta edukasi agar tidak menarik selang, menjaga urine bag selalu lebih rendah dari kandung kemih dan tidak menyentuh lantai, serta melapor bila nyeri atau aliran macet."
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
        "Pasien laki-laki >55 tahun mengeluh pancaran kencing melemah dan nokturia sejak 1 tahun terakhir (suspek BPH). Tidak ada riwayat jatuh terduduk, kecelakaan, maupun darah menetes dari ujung kemaluan. Pada pemeriksaan suprapubik tampak dan teraba vesika urinaria penuh, nyeri tekan (+), tanpa tanda ruptur uretra.",
      doorInstruction:
        "Lakukan prosedur pemasangan kateter uretra menetap (Foley) secara steril sesuai daftar tilik FKUI serta sampaikan edukasi pasca-pemasangan kepada pasien.",
      findingsByAction: {
        salam_perkenalan:
          "Tn. Haryono menjawab salam dokter sambil meringis menahan rasa penuh di perut bawah.",
        verifikasi_identitas:
          "Pasien mengonfirmasi identitasnya sebagai Tn. Haryono, usia 66 tahun, tanggal lahir 14 Mei 1960.",
        informed_consent:
          "Tn. Haryono memahami indikasi pengosongan kandung kemih akibat retensi urin serta tahapan kateterisasi dan menyatakan bersedia.",
        instruksi_posisi_supine:
          "Tn. Haryono berbaring telentang datar rileks di meja periksa; operator berdiri di sisi kanan pasien.",
        izin_buka_pakaian:
          "Tirai privasi ditutup dan Tn. Haryono mengizinkan pakaian bawah dilepas seperlunya.",
        siapkan_set_kateter:
          "Spuit 10 cc diisi WFI steril ditaruh di nierbeken bersama jeli steril, klem-kasa, povidon iodin di kom, plester di tepi nierbeken, duk bolong, urine bag, serta kateter Foley 16-18 Fr (pada BPH usia >55 tahun ukuran 18 Fr yang lebih kaku dan lebar membantu melewati tahanan prostat).",
        asepsis_genitalia:
          "Glans penis, meatus uretra eksterna, batang, dan daerah sekitar penis tampak normal tanpa meatal bleeding; asepsis sentrifugal dengan klem dan kasa povidon iodin selesai dilakukan.",
        pasang_duk_bolong_kateter:
          "Duk bolong steril terpasang di atas regio pubis-genitalia sehingga hanya batang dan glans penis yang terpapar steril.",
        instilasi_jeli_uretra:
          "Penis dipegang tegak lurus 90 derajat dengan tangan kiri untuk meluruskan uretra; tangan kanan memasukkan jeli anestesi-lubrikan steril secukupnya secara intrauretra.",
        insersi_kateter_foley:
          "Kateter Foley 18 Fr dimasukkan dengan tangan kanan steril melewati tahanan ringan prostat hingga mencapai percabangan Y; keluar urin kuning jernih sebanyak 650 mL yang memastikan ujung kateter berada di kandung kemih.",
        inflasi_balon_aquabidest:
          "Balon kateter dikembangkan dengan 10 mL WFI (Aquabidest) steril sesuai volume yang tertera pada port kateter setelah percabangan Y mencapai meatus, tanpa keluhan nyeri.",
        tarik_lembut_sambung_urine_bag:
          "Kateter ditarik lembut hingga balon tertahan di leher buli, preputium dikembalikan ke posisi anatomis, dan selang disambungkan ke urine bag tertutup di bawah tinggi kandung kemih.",
        fiksasi_kateter_paha:
          "Duk bolong dilepas; kateter difiksasi plester ke arah kranial-lateral (paha atas/inguinal) untuk mencegah penekanan sudut penoskrotal.",
        edukasi_penutup:
          "Tn. Haryono merasa keluhan penuh di perut bawah sangat berkurang dan memahami edukasi perawatan kateter serta menjaga urine bag selalu di bawah tinggi kandung kemih."
      },
      expectedSummary:
        "Telah dipasang kateter Foley dewasa (16-18 Fr; 18 Fr dipilih untuk melewati tahanan prostat BPH usia >55 tahun) secara steril pada Tn. Haryono tanpa kontraindikasi trauma uretra. Setelah spuit WFI 10 cc disiapkan di nierbeken, asepsis sentrifugal, pemasangan duk bolong, dan instilasi jeli secukupnya, kateter diinsersikan tangan kanan sampai percabangan Y dengan keluarnya urin kuning jernih 650 mL, balon diisi WFI 10 mL sesuai volume tertera, traksi lembut dan sambung urine bag, serta fiksasi inguinal/paha atas.",
      vivaQuestion:
        "Berapa ukuran kateter Foley standar untuk anak, perempuan dewasa, laki-laki dewasa, dan pasien retensi urin usia >55 tahun dengan BPH, serta apa kontraindikasi mutlaknya?",
      vivaAnswerKey:
        "Ukuran kateter Foley: anak 8-10 Fr, perempuan dewasa 14 Fr, laki-laki dewasa 16 Fr (14-18 Fr), sedangkan pada laki-laki >55 tahun dengan BPH dapat dipilih 18 Fr karena lebih kaku dan lebar sehingga lebih mudah melewati prostat. Kontraindikasi mutlaknya adalah kecurigaan ruptur uretra (meatal bleeding, butterfly hematoma perineum, high-riding prostate pada colok dubur) yang harus ditatalaksana dengan sistostomi suprapubik."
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
        "Pasien sedang mendapatkan resusitasi cairan kristaloid intravena cepat di IGD. Dokter jaga menginstruksikan pemasangan kateter Foley menetap (ukuran perempuan dewasa 14 Fr) untuk memantau produksi urin per jam (target diuresis minimal 0,5 mL/kgBB/jam). Tidak ada kelainan maupun trauma urogenital.",
      doorInstruction:
        "Lakukan pemasangan kateter uretra menetap secara steril pada pasien perempuan ini untuk pemantauan diuresis ketat sesuai daftar tilik FKUI.",
      findingsByAction: {
        salam_perkenalan:
          "Ny. Ratna Sari tampak lemas namun sadar penuh dan membalas sapaan dokter.",
        verifikasi_identitas:
          "Pasien mengonfirmasi identitasnya sebagai Ny. Ratna Sari, usia 52 tahun, tanggal lahir 22 Agustus 1974.",
        informed_consent:
          "Ny. Ratna Sari memahami tujuan pemasangan kateter untuk memantau produksi urin ketat selama resusitasi cairan dan memberikan persetujuan.",
        instruksi_posisi_dorsal_recumbent:
          "Pasien diposisikan dorsal recumbent (kedua lutut fleksi dan sedikit abduksi); operator berdiri di sisi kanan pasien.",
        izin_buka_pakaian:
          "Tirai privasi ditutup dan pakaian bawah pasien dilepas seperlunya dengan tetap menjaga kenyamanan pasien.",
        siapkan_set_kateter:
          "Spuit 10 cc terisi WFI steril disiapkan di nierbeken bersama kateter Foley perempuan dewasa 14 Fr, jeli steril, klem-kasa, povidon iodin di kom, plester, duk bolong, dan urine bag berukur.",
        asepsis_genitalia:
          "Labia mayora, labia minora, dan meatus uretra eksterna dibersihkan menggunakan klem serta kasa povidon iodin satu arah dari depan ke belakang.",
        pasang_duk_bolong_kateter:
          "Duk bolong steril dipasang rapi membatasi lapangan steril pada area vulva dan perineum.",
        instilasi_jeli_uretra:
          "Tangan kiri membuka labia minora untuk mengidentifikasi ostium uretra eksternum (OUE) di sebelah atas/anterior dari introitus vagina; jeli lubrikan steril secukupnya diaplikasikan dengan tangan kanan.",
        insersi_kateter_foley:
          "Kateter Foley 14 Fr dimasukkan lembut dengan tangan kanan steril ke OUE sepanjang 6 cm hingga urin kuning pekat mengalir keluar 75 mL (memastikan kateter di kandung kemih), lalu didorong 2-3 cm lagi sebelum inflasi balon.",
        inflasi_balon_aquabidest:
          "Balon kateter dikembangkan dengan 10 mL WFI (Aquabidest) steril sesuai volume yang tertera pada port kateter tanpa keluhan nyeri.",
        tarik_lembut_sambung_urine_bag:
          "Kateter ditarik lembut hingga balon tertahan di leher vesika urinaria dan disambungkan ke urine bag berukur volume yang digantung lebih rendah dari tinggi buli.",
        fiksasi_kateter_paha:
          "Duk bolong dilepas dan selang kateter difiksasi longgar dengan plester pada paha atas bagian dalam.",
        edukasi_penutup:
          "Pemasangan kateter Foley 14 Fr dilaporkan (urin awal kuning pekat 75 mL) untuk pemantauan diuresis per jam (target >= 0,5 mL/kgBB/jam) dan pasien diedukasi menjaga posisi urine bag."
      },
      expectedSummary:
        "Telah dipasang kateter Foley 14 Fr secara steril pada posisi dorsal recumbent untuk pemantauan diuresis ketat syok hipovolemik. Setelah persiapan WFI 10 cc di nierbeken, asepsis vulva-meatus, pemasangan duk bolong steril, dan identifikasi OUE di anterior introitus vagina dengan tangan kiri, keluar urin awal kuning pekat 75 mL, balon diisi WFI steril 10 mL sesuai volume tertera, traksi lembut dan sambung urine bag, fiksasi di paha atas, serta pemantauan produksi urin dilanjutkan tiap jam (target >= 0,5 mL/kgBB/jam).",
      vivaQuestion:
        "Mengapa pengembangan balon kateter Foley wajib menggunakan WFI/Aquabidest steril (bukan NaCl 0,9%), dan apa yang harus dilakukan bila saat insersi belum tampak urin keluar karena kandung kemih sangat kosong?",
      vivaAnswerKey:
        "Larutan NaCl 0,9% dapat mengkristal di saluran inflasi maupun di dalam balon kateter sehingga menyumbat katup dan membuat balon gagal dikempiskan saat akan dilepas. Bila urin belum keluar spontan saat insersi, pastikan posisi ujung kateter di kandung kemih dengan mengaspirasi melalui lumen kateter memakai spuit (atau bilas sedikit cairan steril lewat lumen drainase dan pastikan dapat diaspirasi kembali); dilarang mengembangkan balon sebelum yakin ujung kateter di dalam buli karena berisiko merobek uretra."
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
    "Manajemen jalan napas lanjut sesuai daftar tilik Intubasi & Masker FKUI: identifikasi & informed consent tertulis pasien/keluarga, cuci tangan, APD (sarung tangan + masker & goggle), jalur IV & monitor, cek alat STATICS lengkap di awal (patensi balon ETT, lubrikasi stylet & balon-ujung ETT, bilah laringoskop lampu fokus putih), buka jalan napas + bantal tipis oksipital (bila bebas cedera spinal), preoksigenasi BVM O2 100% 2-3 menit C-E clamp, analgesia topikal Xylocaine spray di orofaring + sedasi/pelumpuh otot & Sellick maneuver asisten, laringoskop tangan kiri cross-finger singkirkan lidah ke kiri ke valekula/epiglotis, insersi ETT tangan kanan & cabut stylet-laringoskop sambil memegang ETT, kembangkan balon, auskultasi epigastrium lalu 4 titik paru simetris + cek pengembunan ETT, serta fiksasi plester pada batas cm bibir & pasang OPA.",
  anatomyRigKind: "airway_intubation",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkas Pasca-Intubasi (Opsional)",
  essayPlaceholder:
    "Opsional: catat ukuran ETT, kedalaman batas angka di bibir (cm, ~3x ukuran pipa), hasil auskultasi epigastrium & dada simetris, embun ekshalasi, dan pengaturan ventilasi...",
  tilikItems: [
    {
      id: "int_01_indikasi_consent",
      stepNumber: 1,
      label: "Cek kesadaran/indikasi, verifikasi identitas & persetujuan tertulis (pasien / keluarga)",
      criteria:
        "Menilai kesadaran serta indikasi jalan napas, memverifikasi identitas pasien, menjelaskan tindakan kepada pasien bila sadar atau kepada keluarga bila pasien tidak sadar, serta meminta persetujuan tindakan tertulis (informed consent).",
      satisfiedByActions: ["salam_perkenalan", "verifikasi_identitas", "informed_consent"]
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
      label: "APD (sarung tangan, masker & goggle), jalur IV, monitor & siapkan ETT + laringoskop (STATICS lengkap)",
      criteria:
        "Memakai sarung tangan pemeriksaan serta masker medis dan kacamata pelindung (goggle), memastikan jalur IV paten dan memasang monitor (EKG, pulse oximetry, NIBP), lalu menyiapkan seluruh alat STATICS di awal: tes patensi balon ETT, pasang & lubrikasi stylet serta balon-ujung ETT, dan cek blade laringoskop dengan lampu menyala fokus berwarna putih.",
      satisfiedByActions: [
        "pakai_handscoen_bersih",
        "pakai_masker_goggle",
        "pasang_iv_monitor",
        "cek_alat_statics"
      ],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["int_02_cuci_tangan"]
    },
    {
      id: "int_04_posisi_sniffing",
      stepNumber: 4,
      label: "Pastikan jalan napas terbuka, bantal tipis oksipital (bila tanpa cedera spinal) & operator di kepala bed datar",
      criteria:
        "Operator berdiri di bagian kepala tempat tidur pada posisi datar, menempatkan bantal tipis atau kain di bawah oksipital bila bebas cedera spinal (posisi sniffing), dan memastikan jalan napas terbuka (triple airway maneuver: head-tilt, chin-lift, open mouth; atau jaw-thrust bila curiga cedera servikal).",
      satisfiedByActions: ["instruksi_posisi_sniffing"],
      requiresConsentBefore: true,
      requiredPositions: ["sniffing_airway"],
      mustComeAfterTilikIds: ["int_03_apd_statics"]
    },
    {
      id: "int_05_preoksigenasi_bvm",
      stepNumber: 5,
      label: "Pastikan oksigenasi-ventilasi adekuat & preoksigenasi BVM O2 100% selama 2-3 menit (C-E clamp)",
      criteria:
        "Memastikan oksigenasi dan ventilasi adekuat memakai ambu bag / Bag-Valve-Mask teknik C-E clamp serta melakukan preoksigenasi oksigen 100% selama 2-3 menit bila waktu memungkinkan.",
      satisfiedByActions: ["preoksigenasi_bvm_ce"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredPositions: ["sniffing_airway"],
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_03_apd_statics", "int_04_posisi_sniffing"]
    },
    {
      id: "int_06_analgesia_xylocaine_sedasi",
      stepNumber: 6,
      label: "Spray analgesia topikal Xylocaine di orofaring, obat sedasi/pelumpuh otot & Sellick maneuver asisten",
      criteria:
        "Menyemprotkan analgesia topikal Xylocaine spray ke orofaring (1 puff = 10 mg sesuai dosis), memberikan obat sedasi/analgesia/pelumpuh otot sesuai indikasi, serta meminta asisten melakukan penekanan krikoid (Sellick maneuver) segera setelah pasien tidak sadar hingga ETT terpasang.",
      satisfiedByActions: ["anestesi_topikal_xylocaine", "sedasi_dan_sellick"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredPositions: ["sniffing_airway"],
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_05_preoksigenasi_bvm"]
    },
    {
      id: "int_07_laringoskopi_kiri",
      stepNumber: 7,
      label: "Laringoskop tangan KIRI, cross-finger, singkirkan lidah ke kiri, bilah di valekula/epiglotis & perlihatkan plika vokalis",
      criteria:
        "Memegang laringoskop pada tangan kiri, membuka mulut dengan cross-finger technique, memasukkan bilah dari sisi kanan mulut sampai pangkal lidah, menyingkirkan lidah ke arah kiri, menempatkan bilah lengkung di valekula (atau bilah lurus di bawah epiglotis) tanpa mengungkit gigi atas hingga plika vokalis dan rima glotis terlihat.",
      satisfiedByActions: ["laringoskopi_kiri_valekula"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredPositions: ["sniffing_airway"],
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_05_preoksigenasi_bvm"]
    },
    {
      id: "int_08_insersi_ett_cuff",
      stepNumber: 8,
      label: "Insersi lembut ETT tangan kanan melewati pita suara, cabut stylet & laringoskop sambil pegang ETT, lalu kembangkan balon",
      criteria:
        "Memasukkan pipa endotrakea secara lembut melewati pita suara menggunakan tangan kanan (kedalaman ~3x ukuran pipa), mencabut stylet dan laringoskop secara hati-hati sambil tetap memegang pipa ETT, kemudian mengembangkan balon (cuff) ETT dengan spuit udara.",
      satisfiedByActions: ["insersi_ett_cabut_stylet", "kembangkan_balon_ett"],
      requiresHandwashBefore: true,
      requiredPositions: ["sniffing_airway"],
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_07_laringoskopi_kiri"]
    },
    {
      id: "int_09_auskultasi_epigastrium",
      stepNumber: 9,
      label: "Pasang BVM (dibantu asisten) & auskultasi epigastrium terlebih dahulu (pastikan negatif)",
      criteria:
        "Menyambungkan BVM ke ETT dengan bantuan asisten memompa dan melakukan auskultasi regio epigastrium terlebih dahulu untuk memastikan negatif (menyingkirkan intubasi esofagus).",
      satisfiedByActions: ["auskultasi_epigastrium_dulu"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_08_insersi_ett_cuff"]
    },
    {
      id: "int_10_auskultasi_paru",
      stepNumber: 10,
      label: "Inspeksi gerak dada & auskultasi 4 titik paru simetris + amati pengembunan dinding ETT saat ekshalasi",
      criteria:
        "Melakukan inspeksi pengembangan dada dan auskultasi 4 titik paru bilateral (apeks & basal kanan-kiri) untuk memastikan suara napas simetris, serta mengamati pengembunan uap air pada dinding pipa ETT saat ekshalasi napas.",
      satisfiedByActions: ["auskultasi_paru_4titik", "cek_pengembunan_ett"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["int_09_auskultasi_epigastrium"]
    },
    {
      id: "int_11_fiksasi_opa",
      stepNumber: 11,
      label: "Fiksasi plester ETT pada batas angka cm setinggi bibir & pasang OPA/bite-block",
      criteria:
        "Memfiksasi posisi pipa endotrakea dengan plester pada batas angka cm yang tertera setinggi bibir (20-22 cm) serta memasang OPA/bite-block sebagai pencegah gigitan.",
      satisfiedByActions: ["fiksasi_opa_plester"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["int_10_auskultasi_paru"]
    },
    {
      id: "int_12_penutup",
      stepNumber: 12,
      label: "Dekontaminasi bilah laringoskop, melepas APD, cuci tangan akhir & laporan pasca-intubasi",
      criteria:
        "Mendekontaminasi bilah laringoskop serta merapikan alat, melepas sarung tangan dan pelindung wajah, mencuci tangan akhir, serta menyampaikan laporan kedalaman cm bibir, konfirmasi posisi, dan pemantauan pasca-intubasi.",
      satisfiedByActions: ["lepas_handscoen", "cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["int_11_fiksasi_opa"]
    }
  ],
  availableActions: [
    {
      id: "salam_perkenalan",
      label: "Perkenalkan Diri kepada Pasien/Keluarga, Cek Kesadaran & Nilai Indikasi Jalan Napas",
      shortLabel: "Salam, Kesadaran & Indikasi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Dokter memperkenalkan diri serta menilai cepat kesadaran dan ancaman gagal napas; pasien memenuhi indikasi intubasi endotrakeal."
    },
    {
      id: "verifikasi_identitas",
      label: "Verifikasi Identitas Pasien (Nama Lengkap & Tanggal Lahir / Gelang Identitas)",
      shortLabel: "Verifikasi Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Identitas lengkap pasien terverifikasi sesuai gelang identitas dan rekam medis."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Tindakan kepada Pasien/Keluarga & Minta Persetujuan Tindakan Tertulis",
      shortLabel: "Informed Consent Tertulis",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Keluarga/pasien memahami kondisi darurat serta prosedur pemasangan pipa endotrakeal dan memberikan persetujuan tindakan tertulis."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah WHO Sebelum Mengenakan APD",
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
      label: "Kenakan Sarung Tangan Pemeriksaan Bersih",
      shortLabel: "Pakai Handscoen Bersih",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      toolUsed: "none",
      setsGlove: "clean",
      clinicalReadout:
        "Sarung tangan pemeriksaan bersih telah terpasang pada kedua tangan."
    },
    {
      id: "pakai_masker_goggle",
      label: "Kenakan Masker Medis & Kacamata Pelindung (Goggle)",
      shortLabel: "Pakai Masker & Goggle",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      toolUsed: "none",
      clinicalReadout:
        "Masker medis dan kacamata pelindung (goggle) telah dikenakan untuk melindungi dari paparan droplet dan sekresi jalan napas."
    },
    {
      id: "pasang_iv_monitor",
      label: "Pastikan Jalur Intravena Paten & Pasang Monitor Tanda Vital (EKG, SpO2, NIBP)",
      shortLabel: "Jalur IV & Monitor Vital",
      category: "alat",
      sceneTarget: "ecg_monitor",
      toolUsed: "none",
      clinicalReadout:
        "Akses jalur intravena dipastikan paten dan monitor tanda vital (EKG, SpO2, NIBP) aktif memantau kondisi hemodinamik serta oksigenasi pasien."
    },
    {
      id: "cek_alat_statics",
      label: "Siapkan Alat STATICS: Tes Patensi Balon ETT, Pasang & Lubrikasi Stylet serta Balon-Ujung ETT, Cek Lampu Laringoskop Fokus Putih",
      shortLabel: "Persiapan Alat STATICS",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "ett_tube",
      clinicalReadout:
        "Seluruh instrumen STATICS siap: patensi balon ETT baik tanpa bocor, stylet diberi sedikit lubrikan dan dipasang di ETT, balon sampai ujung ETT diberi sedikit lubrikan, blade laringoskop sesuai dengan lampu menyala fokus berwarna putih, serta BVM, forsep Magill, OPA, plester, dan suction siap."
    },
    {
      id: "instruksi_posisi_sniffing",
      label: "Operator di Kepala Bed Datar, Pasang Bantal Tipis Oksipital (Bila Bebas Cedera Spinal) & Buka Jalan Napas (Sniffing / Triple Airway Maneuver)",
      shortLabel: "Posisi Sniffing & Buka Airway",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "sniffing_airway",
      clinicalReadout:
        "Operator berdiri di kepala tempat tidur datar; bantal tipis ditempatkan di bawah oksipital (bebas cedera spinal) dan jalan napas dibuka dengan posisi sniffing / triple airway maneuver (jaw-thrust bila curiga cedera servikal)."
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
      label: "Ventilasi & Preoksigenasi O2 100% Selama 2-3 Menit Menggunakan BVM Teknik C-E Clamp",
      shortLabel: "Preoksigenasi BVM O2 100%",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "ambu_bag",
      clinicalReadout:
        "Sungkup BVM menutup hidung-mulut rapat dengan teknik C-E clamp; ventilasi dan preoksigenasi O2 100% selama 2-3 menit menghasilkan pengembangan dada adekuat dan SpO2 meningkat optimal."
    },
    {
      id: "anestesi_topikal_xylocaine",
      label: "Semprot Analgesia Topikal Xylocaine Spray ke Orofaring (1 Puff = 10 mg Sesuai Dosis)",
      shortLabel: "Semprot Xylocaine Orofaring",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "none",
      clinicalReadout:
        "Analgesia topikal Xylocaine spray disemprotkan ke orofaring sesuai dosis (1 puff = 10 mg) untuk meredam refleks muntah dan respons simpatis laringoskopi."
    },
    {
      id: "sedasi_dan_sellick",
      label: "Berikan Obat Sedasi/Analgesia/Pelumpuh Otot Sesuai Indikasi & Minta Asisten Tekan Krikoid (Sellick Maneuver)",
      shortLabel: "Sedasi & Sellick Maneuver",
      category: "pemeriksaan",
      sceneTarget: "neck_trachea",
      toolUsed: "none",
      clinicalReadout:
        "Obat sedasi, analgesia, dan pelumpuh otot diberikan sesuai indikasi; segera saat pasien tidak sadar, asisten melakukan penekanan kartilago krikoid (Sellick maneuver) yang dipertahankan hingga posisi ETT teramankan."
    },
    {
      id: "laringoskopi_kiri_valekula",
      label: "Pegang Laringoskop Tangan KIRI, Cross-Finger, Singkirkan Lidah ke Kiri, Tempatkan Bilah di Valekula/Epiglotis & Perlihatkan Plika Vokalis Tanpa Mengungkit Gigi",
      shortLabel: "Laringoskopi Kiri & Visualisasi Glotis",
      category: "pemeriksaan",
      sceneTarget: "vocal_cords",
      toolUsed: "laryngoscope_left",
      clinicalReadout:
        "Mulut dibuka cross-finger (ibu jari kanan di gigi bawah mandibula, telunjuk di gigi atas maksila), bilah laringoskop di tangan kiri masuk dari sisi kanan mulut dan menyingkirkan lidah ke kiri; bilah lengkung ditempatkan di valekula (atau lurus di bawah epiglotis) lalu diangkat 45 derajat tanpa mengungkit gigi atas hingga plika vokalis terlihat jelas."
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
      id: "insersi_ett_cabut_stylet",
      label: "Insersi Lembut ETT dengan Tangan Kanan Melewati Pita Suara, Lalu Cabut Stylet & Laringoskop Sambil Tetap Memegang ETT",
      shortLabel: "Insersi ETT & Cabut Stylet",
      category: "pemeriksaan",
      sceneTarget: "neck_trachea",
      toolUsed: "ett_tube",
      addsVisualFlag: "ett_inserted",
      clinicalReadout:
        "Pipa ETT dimasukkan lembut melewati pita suara menggunakan tangan kanan (kedalaman ~3x ukuran pipa); stylet dan laringoskop dicabut hati-hati sambil tangan tetap memegang pipa ETT agar tidak bergeser."
    },
    {
      id: "kembangkan_balon_ett",
      label: "Kembangkan Balon / Cuff ETT Menggunakan Spuit Udara",
      shortLabel: "Kembangkan Balon ETT",
      category: "pemeriksaan",
      sceneTarget: "neck_trachea",
      toolUsed: "none",
      clinicalReadout:
        "Balon (cuff) pipa endotrakeal dikembangkan dengan spuit udara hingga menyekat dinding trakea secara adekuat dan tekanan krikoid asisten dapat dilepas setelah terkonfirmasi."
    },
    {
      id: "auskultasi_epigastrium_dulu",
      label: "Pasang BVM (Dibantu Asisten Memompa) & Auskultasi Epigastrium Terlebih Dahulu (Pastikan Negatif)",
      shortLabel: "BVM Asisten & Auskultasi Epigastrium",
      category: "pemeriksaan",
      sceneTarget: "epigastrium",
      toolUsed: "stethoscope",
      clinicalReadout:
        "BVM dipasang pada ETT dan dipompa dengan bantuan asisten; auskultasi epigastrium negatif (tidak terdengar bunyi gurgling udara masuk lambung)."
    },
    {
      id: "auskultasi_paru_4titik",
      label: "Inspeksi Gerak Dada & Auskultasi 4 Titik Paru Kanan-Kiri Simetris",
      shortLabel: "Inspeksi Dada & Auskultasi 4 Titik",
      category: "pemeriksaan",
      sceneTarget: "lungs_5point",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Dengan bantuan asisten memompa BVM, inspeksi gerak dinding dada kanan dan kiri tampak simetris serta auskultasi apeks dan basal paru kanan-kiri terdengar suara napas vesikuler sama kuat."
    },
    {
      id: "cek_pengembunan_ett",
      label: "Amati Pengembunan Uap Air pada Dinding Pipa ETT Saat Ekshalasi",
      shortLabel: "Cek Pengembunan ETT",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "none",
      clinicalReadout:
        "Tampak pengembunan uap air (kondensasi) pada dinding dalam pipa ETT saat ekshalasi napas yang menguatkan posisi pipa di dalam trakea."
    },
    {
      id: "fiksasi_opa_plester",
      label: "Fiksasi Plester ETT pada Batas Angka cm Setinggi Bibir & Pasang OPA / Bite-Block",
      shortLabel: "Fiksasi Plester Bibir & OPA",
      category: "pemeriksaan",
      sceneTarget: "head_mouth_airway",
      toolUsed: "none",
      clinicalReadout:
        "Pipa ETT difiksasi kuat dengan plester sambil mencatat batas angka kedalaman setinggi bibir (21 cm) dan OPA dipasang sebagai bite-block."
    },
    {
      id: "lepas_handscoen",
      label: "Dekontaminasi Bilah Laringoskop, Rapikan Alat & Lepas APD",
      shortLabel: "Dekontaminasi & Lepas APD",
      category: "penutup",
      sceneTarget: "instrument_tray",
      toolUsed: "none",
      setsGlove: "bare",
      clinicalReadout:
        "Bilah laringoskop ditempatkan di wadah dekontaminasi, alat habis pakai dirapikan, serta sarung tangan, masker, dan goggle dilepas."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Cuci Tangan Akhir 6 Langkah WHO Setelah Tindakan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan akhir 6 langkah WHO selesai dilakukan."
    },
    {
      id: "edukasi_penutup",
      label: "Laporkan Kedalaman cm Bibir, Konfirmasi Posisi ETT & Rencana Pemantauan Pasca-Intubasi",
      shortLabel: "Laporan Pasca-Intubasi",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Tim resusitasi dan keluarga mendapat laporan kedalaman ETT setinggi bibir, konfirmasi posisi intratrakeal simetris dan berembun saat ekshalasi, serta rencana pemantauan ventilasi pasca-intubasi."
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
        salam_perkenalan:
          "Kesadaran pasien somnolen (GCS E2V2M4 = 8) dengan frekuensi napas 36 x/menit dan SpO2 78% meskipun memakai NRM 15 L/menit; indikasi intubasi endotrakeal tegak.",
        verifikasi_identitas:
          "Identitas pasien terverifikasi melalui keluarga dan gelang identitas sebagai Tn. Darmawan, 58 tahun, lahir 09 Maret 1968.",
        informed_consent:
          "Keluarga Tn. Darmawan memahami kegawatan gagal napas hipoksemik akut dan menandatangani lembar persetujuan tindakan intubasi.",
        pasang_iv_monitor:
          "Jalur infus intravena dipastikan lancar dan monitor menampilkan HR 120 x/menit sinus takikardia, TD 106/68 mmHg, serta SpO2 awal 78%.",
        cek_alat_statics:
          "STATICS lengkap di awal: ETT 7,5 mm lulus tes patensi balon, stylet berlubrikan dimasukkan ke ETT dan balon hingga ujung ETT diberi sedikit lubrikan; laringoskop Macintosh no. 3 menyala fokus putih terang; BVM, OPA, plester, dan suction siap.",
        instruksi_posisi_sniffing:
          "Operator berdiri di kepala bed datar; bantal tipis ditempatkan di bawah oksipital (tanpa tanda cedera spinal) dan triple airway maneuver membuka jalan napas dalam posisi sniffing.",
        preoksigenasi_bvm_ce:
          "Ventilasi dan preoksigenasi BVM O2 100% selama 2-3 menit dengan pegangan C-E clamp menaikkan SpO2 dari 78% ke 94%.",
        anestesi_topikal_xylocaine:
          "Xylocaine spray topikal disemprotkan ke orofaring (1 puff = 10 mg sesuai dosis).",
        sedasi_dan_sellick:
          "Obat sedasi-analgesia dan pelumpuh otot diberikan sesuai indikasi; asisten melakukan Sellick maneuver pada kartilago krikoid segera saat pasien tidak sadar.",
        laringoskopi_kiri_valekula:
          "Laringoskop dipegang tangan kiri, mulut dibuka cross-finger, lidah disingkirkan ke kiri, dan bilah Macintosh no. 3 di valekula memperlihatkan plika vokalis tanpa mengungkit gigi seri atas.",
        insersi_ett_cabut_stylet:
          "ETT 7,5 mm dimasukkan lembut dengan tangan kanan melewati pita suara hingga kedalaman ~3x ukuran pipa (21-22 cm setinggi bibir); stylet dan laringoskop dicabut hati-hati sambil tetap memegang ETT.",
        kembangkan_balon_ett:
          "Balon (cuff) ETT 7,5 mm dikembangkan dengan spuit udara hingga pilot balloon terisi cukup tanpa kebocoran.",
        auskultasi_epigastrium_dulu:
          "Dengan bantuan asisten memompa BVM, auskultasi epigastrium negatif (tidak ada bunyi gurgling lambung).",
        auskultasi_paru_4titik:
          "Inspeksi dinding dada mengembang simetris, suara napas terdengar simetris pada 4 titik paru bilateral disertai ronkhi basah halus basal, dan SpO2 naik ke 97%.",
        cek_pengembunan_ett:
          "Tampak pengembunan uap air jelas pada dinding pipa ETT setiap ekshalasi dan tekanan krikoid asisten dilepas.",
        fiksasi_opa_plester:
          "ETT difiksasi plester pada batas angka 21 cm setinggi bibir dan OPA dipasang sebagai bite-block."
      },
      expectedSummary:
        "Telah dilakukan intubasi endotrakeal ETT 7,5 mm pada Tn. Darmawan atas indikasi gagal napas hipoksemik akut (GCS 8). Setelah persetujuan tertulis keluarga, cuci tangan, APD (sarung tangan + masker & goggle), jalur IV & monitor, cek STATICS lengkap di awal (patensi balon, lubrikasi stylet & balon-ujung ETT, lampu fokus putih laringoskop), bantal tipis oksipital, preoksigenasi BVM O2 100% 2-3 menit, Xylocaine spray orofaring, sedasi & Sellick maneuver asisten, serta laringoskopi tangan kiri ke valekula, ETT diinsersikan tangan kanan, stylet-laringoskop dicabut, balon dikembangkan, terkonfirmasi lewat BVM asisten (epigastrium negatif, dada & 4 titik paru simetris, pengembunan ekshalasi positif), dan difiksasi plester pada angka 21 cm setinggi bibir bersama OPA.",
      vivaQuestion:
        "Apa perbedaan penempatan ujung bilah laringoskop lengkung (Macintosh) dengan bilah lurus (Miller), serta apa yang terjadi bila ETT terdorong terlalu dalam (misal 26 cm di bibir)?",
      vivaAnswerKey:
        "Bilah lengkung (Macintosh) dimasukkan ke dalam valekula di atas epiglotis, sedangkan bilah lurus (Miller) diletakkan langsung di bawah epiglotis untuk mengangkatnya. Bila ETT terlalu dalam (melebihi ~3x ukuran pipa), terjadi intubasi endobronkial kanan sehingga suara napas paru kiri melemah/hilang dan gerak dada asimetris; koreksinya jangan panik: kempiskan balon, tarik ETT sedikit hingga batas 20-22 cm di bibir, kembangkan balon kembali, dan konfirmasi ulang auskultasi simetris."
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
        "Pasien dibawa keluarga ke IGD dalam kondisi koma (GCS E2V1M4 = 7), refleks muntah menurun, terdengar snoring akibat jatuhnya pangkal lidah, tanpa jejas trauma kepala maupun servikal. Jalur intravena dan monitor tanda vital tersedia di ruang resusitasi.",
      doorInstruction:
        "Lakukan pembebasan jalan napas, ventilasi masker (BVM), dan intubasi endotrakeal untuk proteksi jalan napas sesuai daftar tilik FKUI.",
      findingsByAction: {
        salam_perkenalan:
          "Pasien koma (GCS E2V1M4 = 7) dengan laju napas 7 x/menit, snoring, dan refleks proteksi jalan napas menurun; memenuhi indikasi intubasi endotrakeal.",
        verifikasi_identitas:
          "Identitas pasien dikonfirmasi melalui keluarga dan gelang identitas sebagai Nn. Karina Putri, 29 tahun, lahir 18 November 1997.",
        informed_consent:
          "Keluarga memahami risiko aspirasi serta hipoventilasi berat dan menandatangani persetujuan tindakan intubasi.",
        pasang_iv_monitor:
          "Jalur IV perifer dipastikan paten dan monitor tanda vital menampilkan HR 62 x/menit, TD 100/64 mmHg, dan SpO2 awal 81%.",
        cek_alat_statics:
          "STATICS lengkap di awal: ETT 7,0 mm lulus cek patensi balon, stylet berlubrikan terpasang di ETT dan balon sampai ujung ETT dilubrikasi tipis; blade Macintosh no. 3 lampu putih fokus; OPA, BVM, plester, dan suction siap.",
        instruksi_posisi_sniffing:
          "Bantal tipis ditempatkan di bawah oksipital pada bed datar; setelah posisi sniffing dan triple airway maneuver dilakukan, suara mengorok (snoring) berkurang karena pangkal lidah terangkat.",
        preoksigenasi_bvm_ce:
          "Ventilasi dan preoksigenasi BVM pegangan C-E clamp dengan O2 100% selama 2-3 menit menghasilkan ekspansi toraks adekuat dan SpO2 meningkat ke 98%.",
        anestesi_topikal_xylocaine:
          "Xylocaine spray topikal disemprotkan ke mukosa orofaring sesuai dosis.",
        sedasi_dan_sellick:
          "Fasilitasi obat intubasi diberikan sesuai indikasi; asisten melakukan penekanan krikoid (Sellick maneuver) hingga posisi ETT diamankan.",
        laringoskopi_kiri_valekula:
          "Laringoskop di tangan kiri menyisihkan lidah ke kiri setelah cross-finger, ujung bilah di valekula memperlihatkan plika vokalis jelas tanpa mengungkit gigi.",
        insersi_ett_cabut_stylet:
          "ETT ukuran 7,0 mm dimasukkan lembut dengan tangan kanan melewati pita suara hingga angka 21 cm (~3x ukuran pipa) setinggi bibir; stylet dan laringoskop dicabut hati-hati sambil tetap memegang ETT.",
        kembangkan_balon_ett:
          "Balon (cuff) ETT 7,0 mm dikembangkan menggunakan spuit udara secukupnya.",
        auskultasi_epigastrium_dulu:
          "Saat BVM dipompa asisten, auskultasi regio epigastrium negatif tanpa bunyi gurgling lambung.",
        auskultasi_paru_4titik:
          "Dengan bantuan asisten memompa BVM, gerak dada kanan-kiri tampak simetris dan suara napas vesikuler terdengar sama kuat di 4 titik paru.",
        cek_pengembunan_ett:
          "Tampak pengembunan uap air pada dinding pipa ETT saat ekshalasi napas dan tekanan krikoid asisten dilepas.",
        fiksasi_opa_plester:
          "ETT difiksasi plester pada nomor 21 cm setinggi bibir dan OPA dipasang sebagai bite-block."
      },
      expectedSummary:
        "Telah dilakukan pembebasan jalan napas (bantal tipis oksipital & posisi sniffing), preoksigenasi BVM O2 100% 2-3 menit, pemberian Xylocaine spray orofaring, sedasi & Sellick maneuver asisten, serta intubasi endotrakeal ETT 7,0 mm pada Nn. Karina (GCS 7, hipoventilasi berat) setelah persiapan APD (sarung tangan + masker & goggle), jalur IV, monitor, dan STATICS lengkap di awal. Setelah insersi ETT, pencabutan stylet, dan pengembangan balon, posisi ETT terkonfirmasi intratrakeal (epigastrium negatif, inspeksi & auskultasi 4 titik paru simetris, pengembunan ekshalasi positif) lalu difiksasi plester pada angka 21 cm setinggi bibir.",
      vivaQuestion:
        "Uraikan kepanjangan STATICS, tujuan pemberian Xylocaine spray dan Sellick maneuver pada daftar tilik intubasi FKUI!",
      vivaAnswerKey:
        "STATICS: Scope (laringoskop lampu fokus putih & stetoskop), Tube (ETT dengan tes patensi balon & lubrikasi), Airway (OPA/NPA & BVM), Tape (plester), Introducer (stylet berlubrikan & forsep Magill), Connector, dan Suction. Xylocaine spray (1 puff = 10 mg di orofaring) memberikan analgesia topikal untuk menekan refleks muntah/gejolak simpatis laringoskopi, sedangkan Sellick maneuver (penekanan kartilago krikoid oleh asisten saat pasien tidak sadar hingga ETT terpasang) menekan esofagus terhadap korpus vertebra servikal guna mencegah regurgitasi pasif dan aspirasi isi lambung."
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
    "Pengambilan sampel darah arteri untuk Analisis Gas Darah (AGD) sesuai daftar tilik FKUI: salam, verifikasi identitas & informed consent, cuci tangan, cek alat lengkap di nierbeken, pakai sarung tangan bersih, isi heparin spuit 1 cc lalu masukkan 0,1 cc ke spuit 3 cc (membasahi dinding spuit & jarum, tidak berlebih), pilih pulsasi arteri paling jelas (utamakan distal a. radialis) & Modified Allen Test, kain pengalas + ganjal gulungan handuk kecil di bawah pergelangan tangan, desinfeksi kapas alkohol 70% & regangkan kulit 2 jari tangan kiri, pungsi bak pensil sudut +/- 45 derajat bevel atas hingga darah naik pasif +/- 2 cc, kompresi kasa steril 5-10 menit sampai koagulasi lalu tutup kasa Betadine + plester, keluarkan gelembung & tutup jarum dengan karet/gabus lalu simpan di wadah es, buang jarum ke safety box, cek ulang perfusi distal, lepas sarung tangan, cuci tangan akhir & edukasi.",
  anatomyRigKind: "arterial_agd",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkas Pengambilan Sampel AGD (Opsional)",
  essayPlaceholder:
    "Opsional: catat hasil Modified Allen Test (detik reperfusi), lokasi & sudut pungsi arteri, volume darah arteri (+/- 2 cc), serta FiO2 dan suhu pasien untuk formulir laboratorium AGD...",
  tilikItems: [
    {
      id: "agd_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi pasien & penjelasan tindakan / informed consent",
      criteria:
        "Menyapa dan memperkenalkan diri, memverifikasi identitas pasien (nama lengkap dan tanggal lahir), memberi penjelasan mengenai tujuan serta prosedur pengambilan darah arteri (termasuk rasa nyeri singkat tusukan), dan meminta persetujuan.",
      satisfiedByActions: ["salam_perkenalan", "verifikasi_identitas", "informed_consent"]
    },
    {
      id: "agd_02_cuci_tangan",
      stepNumber: 2,
      label: "Mencuci tangan 6 langkah WHO sesuai prosedur",
      criteria:
        "Mencuci tangan sesuai prosedur sebelum memeriksa alat, memasang sarung tangan, dan menyiapkan spuit berheparin.",
      satisfiedByActions: ["cuci_tangan_awal"]
    },
    {
      id: "agd_03_apd_spuit",
      stepNumber: 3,
      label: "Cek alat di nierbeken, pasang sarung tangan bersih & siapkan spuit 3 cc berheparin 0,1 cc",
      criteria:
        "Memeriksa kelengkapan alat di nierbeken (spuit 1 cc & 3 cc, heparin, karet/gabus penutup jarum, kapas alkohol, kasa steril, kasa Betadine, plester, kain pengalas, handuk kecil, wadah es), memakai sarung tangan bersih, serta mengambil heparin dengan spuit 1 cc lalu memasukkan 0,1 cc ke spuit 3 cc membasahi dinding spuit & jarum tanpa berlebih.",
      satisfiedByActions: ["cek_alat_agd", "pakai_handscoen_bersih", "siapkan_spuit_heparin"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["agd_02_cuci_tangan"]
    },
    {
      id: "agd_04_allen_test",
      stepNumber: 4,
      label: "Pilih pulsasi arteri paling besar & jelas (utamakan distal) + Modified Allen Test",
      criteria:
        "Menentukan lokasi arteri dengan meraba pulsasi paling besar dan jelas (semakin distal seperti a. radialis semakin meminimalisir efek oklusi) serta melakukan Modified Allen Test (tekan a. radialis & a. ulnaris saat mengepal hingga pucat, lepas a. ulnaris saja, pastikan telapak merah kembali < 7-10 detik).",
      satisfiedByActions: ["modified_allen_test"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredGlove: "clean"
    },
    {
      id: "agd_05_ganjal_palpasi",
      stepNumber: 5,
      label: "Pasang kain pengalas, ganjal bawah pergelangan tangan dengan gulungan handuk kecil & raba a. radialis",
      criteria:
        "Memasang kain pengalas di bawah bagian tubuh yang akan ditusuk, mengganjal bawah pergelangan tangan dengan gulungan handuk kecil (dorsofleksi ringan) pada pungsi a. radialis, dan meraba pulsasi a. radialis.",
      satisfiedByActions: ["ganjal_dan_palpasi_radialis"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_04_allen_test"]
    },
    {
      id: "agd_06_asepsis_alkohol",
      stepNumber: 6,
      label: "Desinfeksi kapas alkohol 70% & raba-regangkan kulit dengan 2 jari tangan kiri",
      criteria:
        "Membersihkan permukaan kulit yang akan ditusuk dengan kapas alkohol 70%, lalu meraba kembali pulsasi arteri dengan jari telunjuk dan jari tengah tangan kiri (non-dominan) sambil meregangkan kulit di antaranya sebagai tempat penusukan.",
      satisfiedByActions: ["asepsis_alkohol_radialis"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_04_allen_test", "agd_05_ganjal_palpasi"]
    },
    {
      id: "agd_07_pungsi_arteri",
      stepNumber: 7,
      label: "Pegang spuit 3 cc bak pensil tangan kanan, tusuk sudut +/- 45 derajat bevel atas hingga darah naik pasif +/- 2 cc",
      criteria:
        "Memegang spuit 3 cc berheparin dengan tangan kanan seperti memegang pensil, menusukkan jarum pada daerah terfiksasi dengan sudut +/- 45 derajat bevel ke atas pada a. radialis (+/- 60 derajat pada a. brachialis; +/- 90 derajat pada a. femoralis) hingga tekanan arteri mendorong penghisap spuit secara pasif sampai terisi darah merah terang +/- 2 cc.",
      satisfiedByActions: ["pungsi_arteri_radialis"],
      requiresHandwashBefore: true,
      requiresConsentBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_03_apd_spuit", "agd_04_allen_test", "agd_06_asepsis_alkohol"]
    },
    {
      id: "agd_08_kompresi_5menit",
      stepNumber: 8,
      label: "Cabut jarum, tekan bekas tusukan kasa steril 5-10 menit hingga koagulasi -> tutup kasa Betadine & plester",
      criteria:
        "Mencabut jarum setelah terisi +/- 2 cc tanpa menghisap udara luar, menekan bekas tusukan dengan kasa steril selama 5-10 menit sampai terjadi koagulasi/hemostasis, kemudian menutup bekas pungsi dengan kasa Betadine dan plester.",
      satisfiedByActions: ["kompresi_arteri_5menit", "tutup_kasa_betadine_plester"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_07_pungsi_arteri"]
    },
    {
      id: "agd_09_sampel_es",
      stepNumber: 9,
      label: "Keluarkan gelembung udara, segera tutup ujung jarum dengan karet/gabus, gulung pelan & simpan di wadah es",
      criteria:
        "Mengeluarkan gelembung udara dari spuit bila ada, segera menusukkan ujung jarum ke karet/gabus kedap udara (tanpa recapping tutup plastik biasa), menggulung spuit pelan agar homogen dengan heparin, lalu menyimpan sampel di dalam wadah berisi es.",
      satisfiedByActions: ["buang_gelembung_tutup_karet", "simpan_sampel_wadah_es"],
      requiresHandwashBefore: true,
      requiredGlove: "clean",
      mustComeAfterTilikIds: ["agd_07_pungsi_arteri"]
    },
    {
      id: "agd_10_perfusi_tajam",
      stepNumber: 10,
      label: "Buang jarum ke safety box, sampah medis ke tempatnya & cek ulang perfusi distal jari",
      criteria:
        "Membuang jarum/benda tajam ke safety box dan sampah medis infeksius ke tempatnya, serta memeriksa ulang perfusi distal jari tangan pasien pasca-balutan.",
      satisfiedByActions: ["buang_jarum_safety_box", "cek_perfusi_distal"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["agd_08_kompresi_5menit"]
    },
    {
      id: "agd_11_penutup",
      stepNumber: 11,
      label: "Melepas sarung tangan, mencuci tangan akhir & edukasi pasien",
      criteria:
        "Melepas sarung tangan ke tempat sampah medis, mencuci tangan akhir 6 langkah WHO, dan mengedukasi pasien mengenai tanda bahaya hematoma, nyeri hebat, atau rasa kebas pada jari.",
      satisfiedByActions: ["lepas_handscoen", "cuci_tangan_akhir", "edukasi_penutup"],
      mustComeAfterTilikIds: ["agd_09_sampel_es", "agd_10_perfusi_tajam"]
    }
  ],
  availableActions: [
    {
      id: "salam_perkenalan",
      label: "Sapa Pasien dengan Ramah & Perkenalkan Diri sebagai Dokter",
      shortLabel: "Salam & Perkenalan",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menjawab salam dan memperhatikan penjelasan dokter."
    },
    {
      id: "verifikasi_identitas",
      label: "Verifikasi Identitas Pasien (Nama Lengkap & Tanggal Lahir)",
      shortLabel: "Verifikasi Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien mengonfirmasi nama lengkap dan tanggal lahir sesuai gelang identitas."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Tujuan serta Prosedur Pengambilan Darah Arteri (Peringatkan Nyeri Singkat) & Minta Informed Consent",
      shortLabel: "Informed Consent AGD",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami tujuan pengambilan darah arteri dan rasa nyeri singkat saat tusukan; persetujuan tindakan diberikan."
    },
    {
      id: "cuci_tangan_awal",
      label: "Cuci Tangan 6 Langkah WHO Sesuai Prosedur Sebelum Tindakan",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan 6 langkah WHO telah dilakukan dengan benar."
    },
    {
      id: "cek_alat_agd",
      label: "Periksa Kelengkapan Alat Pungsi Arteri di Nierbeken (Spuit 1 cc & 3 cc, Heparin, Karet/Gabus, Alkohol 70%, Kasa Steril, Kasa Betadine, Plester, Pengalas, Handuk Kecil & Wadah Es)",
      shortLabel: "Cek Kelengkapan Alat AGD",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "none",
      clinicalReadout:
        "Seluruh perlengkapan pungsi arteri di nierbeken beserta wadah es terverifikasi lengkap dan siap digunakan."
    },
    {
      id: "pakai_handscoen_bersih",
      label: "Kenakan Sarung Tangan Pemeriksaan Bersih",
      shortLabel: "Pakai Handscoen Bersih",
      category: "cuci_apd",
      sceneTarget: "glove_box_clean",
      toolUsed: "none",
      setsGlove: "clean",
      clinicalReadout:
        "Sarung tangan pemeriksaan bersih telah terpasang dengan benar pada kedua tangan."
    },
    {
      id: "siapkan_spuit_heparin",
      label: "Ambil Heparin dengan Spuit 1 cc -> Masukkan 0,1 cc ke Spuit 3 cc Membasahi Dinding Spuit & Jarum",
      shortLabel: "Spuit 3 cc Heparin 0,1 cc",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "agd_syringe",
      clinicalReadout:
        "Heparin diambil dengan spuit 1 cc lalu dimasukkan 0,1 cc ke spuit 3 cc hingga membasahi dinding spuit dan jarum tanpa kelebihan cairan yang dapat mengganggu hasil mesin AGD."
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
        "Sesuai daftar tilik FKUI, heparin cukup 0,1 cc di dalam spuit 3 cc; terlalu banyak heparin mengencerkan sampel darah dan mengganggu pembacaan pH serta PaCO2 pada mesin AGD.",
      clinicalReadout:
        "Spuit 3 mL terisi banyak cairan heparin berlebih."
    },
    {
      id: "modified_allen_test",
      label: "Raba Pulsasi a. Radialis Paling Jelas & Lakukan Modified Allen Test (Pastikan Telapak Merah Kembali < 7-10 Detik)",
      shortLabel: "Modified Allen Test",
      category: "pemeriksaan",
      sceneTarget: "wrist_allen_test",
      toolUsed: "none",
      clinicalReadout:
        "Pulsasi a. radialis distal teraba paling besar dan jelas; pada Modified Allen Test telapak memucat saat a. radialis dan a. ulnaris ditekan, lalu kembali merah merata dalam 4 detik (< 7-10 detik, kolateral a. ulnaris paten)."
    },
    {
      id: "ganjal_dan_palpasi_radialis",
      label: "Pasang Kain Pengalas & Ganjal Bawah Pergelangan Tangan dengan Gulungan Handuk Kecil",
      shortLabel: "Pengalas & Ganjal Handuk Kecil",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "none",
      clinicalReadout:
        "Kain pengalas dan gulungan handuk kecil terpasang di bawah pergelangan tangan (dorsofleksi ringan); pulsasi a. radialis teraba jelas di atas area pergelangan tangan."
    },
    {
      id: "asepsis_alkohol_radialis",
      label: "Desinfeksi Kulit dengan Kapas Alkohol 70% & Raba-Regangkan Kulit dengan 2 Jari Tangan Kiri (Telunjuk & Tengah)",
      shortLabel: "Alkohol 70% & Regang 2 Jari Kiri",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "alcohol_swab",
      clinicalReadout:
        "Permukaan kulit didesinfeksi dengan kapas alkohol 70%; jari telunjuk dan jari tengah tangan kiri meraba kembali pulsasi serta meregangkan kulit di antaranya sebagai titik penusukan."
    },
    {
      id: "pungsi_arteri_radialis",
      label: "Pegang Spuit 3 cc bak Pensil Tangan Kanan & Tusuk a. Radialis Sudut +/- 45 Derajat (Bevel Atas) Hingga Darah Merah Terang Naik Pasif +/- 2 cc",
      shortLabel: "Pungsi a. Radialis +/- 45 Derajat",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "agd_syringe",
      clinicalReadout:
        "Spuit 3 cc dipegang bak pensil dengan tangan kanan dan ditusukkan +/- 45 derajat (bevel ke atas) pada a. radialis yang terfiksasi; tekanan arteri mendorong penghisap spuit secara pasif tanpa ditarik hingga terisi +/- 2 cc darah merah terang."
    },
    {
      id: "kompresi_arteri_5menit",
      label: "Cabut Jarum Tanpa Menghisap Udara & Tekan Bekas Tusukan dengan Kasa Steril 5-10 Menit Sampai Koagulasi",
      shortLabel: "Tekan Kasa Steril 5-10 Menit",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "none",
      clinicalReadout:
        "Jarum dicabut tanpa menghisap udara luar; bekas tusukan ditekan kuat menggunakan kasa steril selama 5-10 menit penuh sampai koagulasi tercapai dan perdarahan berhenti."
    },
    {
      id: "tutup_kasa_betadine_plester",
      label: "Tutup Bekas Pungsi Arteri dengan Kasa Betadine & Plester Setelah Perdarahan Berhenti",
      shortLabel: "Tutup Kasa Betadine & Plester",
      category: "pemeriksaan",
      sceneTarget: "radial_artery_puncture",
      toolUsed: "povidone_swab",
      clinicalReadout:
        "Setelah koagulasi tercapai dan perdarahan berhenti, lokasi bekas pungsi ditutup dengan kasa Betadine dan direkatkan plester."
    },
    {
      id: "buang_gelembung_tutup_karet",
      label: "Keluarkan Gelembung Udara dari Spuit, Segera Tusukkan Ujung Jarum ke Karet/Gabus Kedap Udara & Gulung Pelan",
      shortLabel: "Buang Gelembung & Tutup Karet",
      category: "pemeriksaan",
      sceneTarget: "instrument_tray",
      toolUsed: "agd_syringe",
      clinicalReadout:
        "Gelembung udara dipastikan keluar dari spuit, ujung jarum segera ditusukkan ke karet/gabus penyumbat kedap udara (tanpa recapping plastik biasa), dan spuit digulung pelan agar bercampur homogen dengan heparin."
    },
    {
      id: "simpan_sampel_wadah_es",
      label: "Masukkan Spuit Sampel AGD ke Dalam Wadah Berisi Es",
      shortLabel: "Simpan Sampel di Wadah Es",
      category: "pemeriksaan",
      sceneTarget: "ice_container",
      toolUsed: "agd_syringe",
      addsVisualFlag: "agd_iced",
      clinicalReadout:
        "Spuit sampel AGD berlabel identitas dimasukkan ke dalam wadah pendingin berisi es (0-4 C) untuk segera dikirim ke laboratorium."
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
        "Spuit AGD masih menyisakan gelembung udara dan diletakkan terbuka di meja suhu ruang."
    },
    {
      id: "buang_jarum_safety_box",
      label: "Buang Jarum/Benda Tajam ke Safety Box & Sampah Medis ke Tempatnya",
      shortLabel: "Buang Jarum ke Safety Box",
      category: "penutup",
      sceneTarget: "instrument_tray",
      toolUsed: "none",
      clinicalReadout:
        "Jarum bekas pakai dibuang aman ke dalam safety box dan bahan kotor infeksius dibuang ke tempat sampah medis."
    },
    {
      id: "cek_perfusi_distal",
      label: "Periksa Ulang Perfusi Distal Jari Tangan Pasien Pasca-Balutan",
      shortLabel: "Cek Perfusi Distal Jari",
      category: "pemeriksaan",
      sceneTarget: "wrist_allen_test",
      toolUsed: "none",
      clinicalReadout:
        "Balutan kasa Betadine dan plester kering tanpa hematoma; ujung jari-jari tangan hangat dan merah muda dengan CRT < 2 detik."
    },
    {
      id: "lepas_handscoen",
      label: "Rapikan Alat & Lepas Sarung Tangan ke Sampah Medis",
      shortLabel: "Lepas Sarung Tangan",
      category: "penutup",
      sceneTarget: "glove_box_clean",
      toolUsed: "none",
      setsGlove: "bare",
      clinicalReadout:
        "Alat dirapikan dan sarung tangan dilepas ke dalam tempat sampah medis."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Cuci Tangan Akhir 6 Langkah WHO Setelah Tindakan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan akhir 6 langkah WHO selesai dilakukan."
    },
    {
      id: "edukasi_penutup",
      label: "Sampaikan Tindakan Selesai & Edukasi Tanda Bahaya Hematoma/Kebas Jari",
      shortLabel: "Edukasi & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien diedukasi untuk tidak mengangkat beban berat sementara waktu pada tangan tersebut dan segera melapor bila timbul bengkak, perdarahan rembes, nyeri hebat, atau rasa kebas di jari."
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
        "Pasien memiliki riwayat PPOK dan merokok 40 pack-years. Tampak bernapas dengan bibir mencucu (pursed-lip breathing) dan sela iga melebar. Dokter meminta pengambilan darah arteri untuk menilai fungsi paru, retensi CO2, derajat asidosis respiratorik, dan indikasi ventilasi mekanik.",
      doorInstruction:
        "Lakukan pengambilan sampel darah arteri radialis untuk pemeriksaan Analisis Gas Darah (AGD) secara aman dan sistematis sesuai daftar tilik FKUI.",
      findingsByAction: {
        salam_perkenalan:
          "Tn. Suryadi membalas sapaan dokter sambil bernapas dengan bibir mencucu (pursed-lip breathing).",
        verifikasi_identitas:
          "Pasien mengonfirmasi identitasnya sebagai Tn. Suryadi, usia 64 tahun, tanggal lahir 03 Juli 1962.",
        informed_consent:
          "Tn. Suryadi memahami tujuan pengambilan darah arteri untuk evaluasi gas darah serta nyeri singkat tusukan dan memberikan persetujuan.",
        cek_alat_agd:
          "Kelengkapan alat di nierbeken terverifikasi: spuit 1 cc dan 3 cc, heparin, gabus karet, kapas alkohol 70%, kasa steril, kasa Betadine, plester, pengalas, handuk kecil, dan wadah es.",
        siapkan_spuit_heparin:
          "Heparin diambil pada spuit 1 cc lalu dimasukkan 0,1 cc ke dalam spuit 3 cc sehingga membasahi dinding spuit dan jarum tanpa berlebih.",
        modified_allen_test:
          "Pulsasi a. radialis kanan paling besar dan jelas; Modified Allen Test paten dengan warna merah telapak tangan kembali merata dalam 4 detik (< 7-10 detik) setelah tekanan a. ulnaris dilepas.",
        ganjal_dan_palpasi_radialis:
          "Kain pengalas dan gulungan handuk kecil dipasang di bawah pergelangan tangan kanan; pulsasi a. radialis teraba kuat 106 x/menit.",
        asepsis_alkohol_radialis:
          "Kulit didesinfeksi kapas alkohol 70%; jari telunjuk dan jari tengah tangan kiri meraba ulang pulsasi sambil meregangkan kulit di antaranya.",
        pungsi_arteri_radialis:
          "Spuit 3 cc dipegang seperti pensil dengan tangan kanan dan ditusukkan sudut +/- 45 derajat bevel atas tepat ke lumen a. radialis; tekanan arteri mendorong penghisap spuit secara pasif tanpa ditarik hingga terisi 2 cc darah merah terang.",
        kompresi_arteri_5menit:
          "Jarum dicabut tanpa menghisap udara dan bekas tusukan ditekan kasa steril selama 5-10 menit sampai terjadi koagulasi sempurna.",
        tutup_kasa_betadine_plester:
          "Setelah perdarahan berhenti, bekas tusukan arteri ditutup kasa Betadine dan direkatkan dengan plester.",
        buang_gelembung_tutup_karet:
          "Gelembung udara dikeluarkan dari spuit, ujung jarum segera ditusukkan ke karet/gabus kedap udara, dan spuit digulung pelan.",
        simpan_sampel_wadah_es:
          "Spuit sampel AGD milik Tn. Suryadi (dicatat FiO2 udara ruang dan suhu 37,6 C) dimasukkan ke dalam wadah berisi es.",
        buang_jarum_safety_box:
          "Jarum bekas pakai dibuang ke safety box dan bahan kotor infeksius dibuang ke tempat sampah medis.",
        cek_perfusi_distal:
          "Tidak tampak hematoma pada pergelangan tangan kanan; akral jari-jari hangat dan merah muda dengan CRT < 2 detik."
      },
      expectedSummary:
        "Telah dilakukan pungsi a. radialis kanan pada Tn. Suryadi untuk pemeriksaan AGD atas indikasi eksaserbasi akut PPOK (SpO2 87% udara ruang). Setelah cek alat lengkap, sarung tangan bersih, dan spuit 3 cc diisi 0,1 cc heparin dari spuit 1 cc, Modified Allen Test paten (4 detik), dipasang kain pengalas & gulungan handuk kecil, desinfeksi alkohol 70% & regang 2 jari tangan kiri, pungsi bak pensil sudut +/- 45 derajat menghasilkan 2 cc darah merah terang naik pasif, bekas tusukan ditekan kasa steril 5-10 menit lalu ditutup kasa Betadine + plester, gelembung dibuang & ujung jarum ditutup gabus karet lalu disimpan di wadah es, jarum dibuang ke safety box, serta perfusi distal jari terkonfirmasi baik.",
      vivaQuestion:
        "Berapa sudut penusukan jarum sesuai daftar tilik FKUI untuk a. radialis, a. brachialis, dan a. femoralis, mengapa lokasi distal lebih dipilih, serta kapan pungsi a. radialis dikontraindikasikan?",
      vivaAnswerKey:
        "Sudut penusukan pada daftar tilik FKUI: a. radialis +/- 45 derajat (30-45 derajat), a. brachialis +/- 60 derajat, dan a. femoralis +/- 90 derajat (a. femoralis biasanya pada pasien hipotensi berat namun risiko infeksi/hematoma lebih besar). Semakin distal arteri (seperti a. radialis/dorsalis pedis) semakin baik karena meminimalisir dampak oklusi jaringan luas. Pungsi a. radialis dikontraindikasikan bila Modified Allen Test abnormal/negatif (reperfusi > 7-10 detik, menandakan kolateral a. ulnaris inadekuat) atau pernah dilakukan pungsi/cedera pada a. ulnaris ipsilateral."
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
        salam_perkenalan:
          "Nn. Nadia tampak bernapas cepat dan dalam (Kussmaul) namun sadar dan menjawab sapaan dokter.",
        verifikasi_identitas:
          "Pasien mengonfirmasi identitasnya sebagai Nn. Nadia Maharani, usia 24 tahun, tanggal lahir 27 Januari 2002.",
        informed_consent:
          "Nn. Nadia memahami tujuan pemeriksaan gas darah arteri untuk evaluasi KAD serta rasa nyeri singkat tusukan dan memberikan persetujuan.",
        cek_alat_agd:
          "Seluruh instrumen pungsi arteri di nierbeken beserta wadah es diperiksa dan dipastikan lengkap.",
        siapkan_spuit_heparin:
          "Heparin diambil memakai spuit 1 cc lalu dimasukkan 0,1 cc ke spuit 3 cc dan membasahi dinding dalam spuit serta jarum.",
        modified_allen_test:
          "Modified Allen Test tangan kanan paten: reperfusi kapiler telapak tangan kembali merah muda dalam 3 detik (< 7-10 detik).",
        ganjal_dan_palpasi_radialis:
          "Kain pengalas dan gulungan handuk kecil diletakkan di bawah pergelangan tangan kanan; pulsasi a. radialis teraba jelas.",
        asepsis_alkohol_radialis:
          "Desinfeksi kapas alkohol 70% selesai; telunjuk dan jari tengah tangan kiri meraba ulang pulsasi sambil meregangkan kulit tempat tusukan.",
        pungsi_arteri_radialis:
          "Spuit 3 cc dipegang bak pensil tangan kanan, menembus a. radialis sudut +/- 45 derajat bevel ke atas; darah merah cerah mendorong penghisap spuit secara pasif sebanyak 2 cc.",
        kompresi_arteri_5menit:
          "Jarum dicabut tanpa menghisap udara luar dan bekas tusukan ditekan kasa steril selama 5-10 menit hingga koagulasi sempurna.",
        tutup_kasa_betadine_plester:
          "Bekas pungsi arteri yang sudah berhenti berdarah ditutup rapi dengan kasa Betadine dan plester.",
        buang_gelembung_tutup_karet:
          "Gelembung udara dikeluarkan dari spuit, ujung jarum segera ditusukkan ke gabus karet kedap udara, lalu spuit digulung pelan.",
        simpan_sampel_wadah_es:
          "Spuit sampel AGD berlabel identitas Nn. Nadia dimasukkan ke dalam wadah berisi es untuk dikirim segera ke laboratorium.",
        buang_jarum_safety_box:
          "Jarum bekas pakai dibuang ke dalam safety box dan limbah medis dibuang ke tempat sampah infeksius.",
        cek_perfusi_distal:
          "Balutan pergelangan tangan kanan kering tanpa hematoma; perfusi distal jari baik dengan CRT < 2 detik."
      },
      expectedSummary:
        "Telah diambil sampel darah arteri radialis kanan 2 cc pada Nn. Nadia atas indikasi evaluasi asidosis metabolik Ketoasidosis Diabetikum. Setelah cek alat di nierbeken, pakai handscoen bersih, dan spuit 3 cc dibilas 0,1 cc heparin dari spuit 1 cc, Modified Allen Test paten (3 detik), kain pengalas & handuk kecil terpasang, desinfeksi alkohol 70%, regangan 2 jari tangan kiri, pungsi bak pensil sudut +/- 45 derajat naik pasif, tekan kasa steril 5-10 menit dilanjutkan kasa Betadine + plester, gelembung dibuang & ujung jarum ditutup gabus karet lalu disimpan di wadah es, limbah tajam dibuang ke safety box, dan perfusi distal jari terkonfirmasi normal.",
      vivaQuestion:
        "Mengapa heparin pada spuit 3 cc cukup 0,1 cc (tidak boleh terlalu banyak), mengapa ujung jarum segera ditutup karet/gabus bebas udara, dan mengapa disimpan di wadah es?",
      vivaAnswerKey:
        "Heparin > 0,1 cc bersifat asam dan mengencerkan sampel sehingga menurunkan PaCO2 serta mengganggu pembacaan pH pada mesin AGD. Penutupan segera dengan karet/gabus tanpa gelembung udara mencegah kontak darah dengan udara luar (PO2 udara ~150 mmHg dan PCO2 ~0 mmHg dapat membuat PaO2 naik palsu dan PaCO2 turun palsu). Wadah es menekan metabolisme sel darah agar tidak terus mengonsumsi O2 dan menghasilkan CO2 serta laktat."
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
    "Keterampilan dasar bedah (Basic Surgical Skills) sesuai daftar tilik FKUI: prinsip steril vs non-steril (cuci tangan WHO, siapkan instrumen steril, handscoen steril), memegang kasa antisepsis dengan klem & povidon iodin secukupnya dari tengah/tepi luka ke perifer sentrifugal + duk bolong steril, anestesi lokal infiltrasi teknik diamond (skin wheal) dengan aspirasi terlebih dahulu + uji anestesi dengan pinset sirurgis, menempatkan jarum pada needle holder 2/3 dari ujung tajam tanpa jari, tusukan tegak lurus 90 derajat & keluarkan dengan instrumen, simpul instrumen surgeon's knot 2-1-1 di sisi luka, potong benang sisakan 0,5-1 cm, wound dressing kasa steril nyata, buang jarum ke safety box, dekontaminasi & lepas handscoen, cuci tangan akhir, serta edukasi rawat luka kering & jadwal kontrol lepas benang.",
  anatomyRigKind: "suture_bss",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Ringkas Tindakan Bedah Minor (Opsional)",
  essayPlaceholder:
    "Opsional: catat jenis dan ukuran benang, jumlah jahitan simple interrupted, teknik anestesi lokal diamond + aspirasi + uji pinset, wound dressing, serta edukasi perawatan luka kering & jadwal kontrol lepas benang...",
  tilikItems: [
    {
      id: "bss_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi pasien & informed consent penjahitan luka",
      criteria:
        "Menyapa dan memperkenalkan diri, memverifikasi identitas pasien (nama lengkap dan tanggal lahir), menjelaskan prosedur pembersihan luka, pemberian anestesi lokal, serta penjahitan luka, dan meminta informed consent.",
      satisfiedByActions: ["salam_perkenalan", "verifikasi_identitas", "informed_consent"]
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
      label: "Cuci tangan WHO & siapkan instrumen bedah minor sesuai prinsip steril dan non-steril",
      criteria:
        "Mencuci tangan 6 langkah WHO lalu menyiapkan instrumen bedah minor dengan menjaga batas steril dan non-steril (needle holder, pinset sirurgis, pinset anatomis, klem lurus/bengkok, gunting benang/jaringan, jarum jahit + benang, kom cairan antiseptik povidon iodin, Lidokain 2%, dan kasa steril).",
      satisfiedByActions: ["cuci_tangan_awal", "siapkan_instrumen_bss"],
      requiresConsentBefore: true
    },
    {
      id: "bss_04_handscoen_steril",
      stepNumber: 4,
      label: "Memakai sarung tangan steril secara aseptik (prinsip steril & non-steril)",
      criteria:
        "Mengenakan handscoen steril bedah dengan benar tanpa menyentuh permukaan luar yang steril dengan tangan non-steril.",
      satisfiedByActions: ["pakai_handscoen_steril"],
      requiresHandwashBefore: true,
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_03_cuci_alat"]
    },
    {
      id: "bss_05_asepsis_duk",
      stepNumber: 5,
      label: "Pegang kasa antisepsis dengan klem, povidon iodin tengah/tepi ke perifer sentrifugal & pasang duk bolong steril",
      criteria:
        "Memegang kasa antisepsis menggunakan klem, memakai cairan antiseptik povidon iodin secukupnya dengan gerakan dari tengah/tepi luka ke perifer secara sentrifugal, lalu memasang duk bolong steril.",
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
      label: "Anestesi lokal infiltrasi Lidokain 2% diamond (skin wheal) dengan aspirasi lebih dulu & uji efek dengan pinset",
      criteria:
        "Melakukan anestesi lokal infiltrasi Lidokain 2% teknik diamond membentuk skin wheal sepanjang tepi luka dengan aspirasi spuit terlebih dahulu (pastikan tidak intravaskular), kemudian menguji efek anestesi lokal pada tepi luka menggunakan pinset sirurgis sebelum menjahit.",
      satisfiedByActions: ["infiltrasi_lidokain_aspirasi", "uji_anestesi_pinset"],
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
      label: "Pasang jarum 2/3 dari ujung tajam di needle holder dengan pinset tanpa jari, tusuk tegak lurus 90 derajat & keluarkan dengan instrumen",
      criteria:
        "Menempatkan jarum pada needle holder posisi 2/3 dari ujung tajam menggunakan pinset tanpa memegang langsung dengan jari, membuat tusukan tegak lurus (90 derajat) terhadap bidang kulit (+/- 0,5 cm dari tepi luka), serta mengarahkan dan mengeluarkan jarum mengikuti lengkung jarum dengan instrumen.",
      satisfiedByActions: ["tusukan_jarum_tegak_lurus"],
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_06_anestesi_lokal"]
    },
    {
      id: "bss_08_surgeons_knot",
      stepNumber: 8,
      label: "Buat simpul instrumen surgeon's knot (2-1-1) eversi rapi & geser simpul ke sisi luka",
      criteria:
        "Membuat simpul instrumen surgeon's knot (lilitan ganda pertama 2x diikuti lilitan pengunci berlawanan arah 1-1) hingga tepi luka aproksimasi eversi rata tanpa tegang berlebih, lalu menggeser simpul ke salah satu sisi luka.",
      satisfiedByActions: ["simpul_surgeons_knot"],
      requiresHandwashBefore: true,
      requiredPositions: ["telentang_datar"],
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_07_tusukan_jarum"]
    },
    {
      id: "bss_09_potong_benang",
      stepNumber: 9,
      label: "Potong benang sisakan 0,5-1 cm & lengkapi jahitan simple interrupted",
      criteria:
        "Memotong benang dari simpul memakai gunting benang tidak terlalu pendek (menyisakan ekor 0,5-1 cm agar memfasilitasi pencabutan benang nantinya) dan melengkapi jahitan simple interrupted secara proporsional.",
      satisfiedByActions: ["potong_benang_proporsional"],
      requiresHandwashBefore: true,
      requiredGlove: "sterile",
      mustComeAfterTilikIds: ["bss_08_surgeons_knot"]
    },
    {
      id: "bss_10_dressing_tajam",
      stepNumber: 10,
      label: "Lepas duk bolong, tutup luka dengan kasa steril nyata (wound dressing) & buang jarum ke safety box",
      criteria:
        "Melepas duk bolong, menutup luka jahitan dengan kasa steril nyata (wound dressing) dan plester, serta membuang jarum jahit dan spuit bekas pakai ke dalam safety box.",
      satisfiedByActions: ["pasang_wound_dressing", "buang_jarum_safety_box"],
      requiresHandwashBefore: true,
      mustComeAfterTilikIds: ["bss_09_potong_benang"]
    },
    {
      id: "bss_11_penutup",
      stepNumber: 11,
      label: "Dekontaminasi instrumen, lepas handscoen, cuci tangan akhir & edukasi perawatan luka kering serta jadwal lepas benang",
      criteria:
        "Memasukkan instrumen ke bak dekontaminasi dan melepas handscoen steril, mencuci tangan akhir, serta menyampaikan edukasi wajib: menjaga luka tetap bersih/kering & segera mengganti kasa bila basah, serta jadwal kontrol lepas benang setelah ~1 minggu (atau sesuai lokasi anatomi).",
      satisfiedByActions: [
        "lepas_handscoen",
        "cuci_tangan_akhir",
        "edukasi_rawat_luka_kering",
        "edukasi_kontrol_lepas_benang"
      ],
      mustComeAfterTilikIds: ["bss_10_dressing_tajam"]
    }
  ],
  availableActions: [
    {
      id: "salam_perkenalan",
      label: "Sapa Pasien dengan Ramah & Perkenalkan Diri sebagai Dokter",
      shortLabel: "Salam & Perkenalan",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menyapa balik dengan baik; hubungan dokter-pasien terbina."
    },
    {
      id: "verifikasi_identitas",
      label: "Verifikasi Identitas Pasien (Nama Lengkap & Tanggal Lahir)",
      shortLabel: "Verifikasi Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien mengonfirmasi nama lengkap serta tanggal lahirnya sesuai rekam medis."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Prosedur Pembersihan Luka, Anestesi Lokal serta Penjahitan Luka & Minta Informed Consent",
      shortLabel: "Informed Consent BSS",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami bahwa area luka akan dibersihkan dan diberi bius lokal terlebih dahulu sehingga hanya terasa tekanan/tarikan tanpa nyeri tajam; pasien setuju."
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
      label: "Cuci Tangan 6 Langkah WHO Sebelum Menyiapkan Set Bedah Minor Steril",
      shortLabel: "Cuci Tangan Awal",
      category: "cuci_apd",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan antiseptik 6 langkah WHO selesai dilakukan."
    },
    {
      id: "siapkan_instrumen_bss",
      label: "Siapkan Set Instrumen Bedah Minor Steril, Benang, Lidokain 2% & Povidon Iodin Sesuai Prinsip Steril dan Non-Steril",
      shortLabel: "Siapkan Instrumen Bedah Steril",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "suture_kit",
      clinicalReadout:
        "Needle holder, pinset sirurgis, pinset anatomis, klem lurus dan bengkok, gunting jaringan, gunting benang, jarum cutting + benang non-absorbable, kasa steril, kom povidon iodin, dan spuit Lidokain 2% siap sesuai prinsip steril."
    },
    {
      id: "pakai_handscoen_steril",
      label: "Kenakan Sarung Tangan Steril Bedah Secara Aseptik (Patuhi Prinsip Steril & Non-Steril)",
      shortLabel: "Pakai Handscoen Steril",
      category: "cuci_apd",
      sceneTarget: "glove_pack_sterile",
      toolUsed: "none",
      setsGlove: "sterile",
      clinicalReadout:
        "Handscoen steril bedah terpasang dengan menjaga batas tegas antara permukaan steril dan non-steril."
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
      id: "asepsis_sentrifugal_luka",
      label: "Pegang Kasa dengan Klem, Antisepsis Povidon Iodin dari Tengah/Tepi Luka ke Perifer Secara Sentrifugal",
      shortLabel: "Antisepsis Povidon Sentrifugal",
      category: "pemeriksaan",
      sceneTarget: "wound_center_asepsis",
      toolUsed: "povidone_swab",
      clinicalReadout:
        "Kasa dipegang dengan benar memakai klem, dibasahi cairan antiseptik povidon iodin secukupnya, lalu diusapkan dari tengah/tepi luka ke perifer secara sentrifugal tanpa kembali ke tengah."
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
      label: "Infiltrasi Anestesi Lokal Lidokain 2% Teknik Diamond / Skin Wheal dengan Aspirasi Terlebih Dahulu",
      shortLabel: "Infiltrasi Lidokain + Aspirasi",
      category: "pemeriksaan",
      sceneTarget: "wound_center_asepsis",
      toolUsed: "lidocaine_syringe",
      clinicalReadout:
        "Skin wheal dibuat dan aspirasi spuit dipastikan negatif darah (tidak intravaskular) sebelum menyuntikkan Lidokain 2% dengan pola infiltrasi diamond sepanjang kedua tepi luka."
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
      id: "uji_anestesi_pinset",
      label: "Uji Efek Anestesi Lokal pada Tepi Luka Menggunakan Pinset Sirurgis Sebelum Menjahit",
      shortLabel: "Uji Anestesi dengan Pinset",
      category: "pemeriksaan",
      sceneTarget: "wound_edges_suture",
      toolUsed: "suture_kit",
      clinicalReadout:
        "Setelah menunggu kerja obat bius lokal, uji jepit pada kedua tepi luka menggunakan pinset sirurgis tidak menimbulkan rasa nyeri tajam."
    },
    {
      id: "tusukan_jarum_tegak_lurus",
      label: "Pasang Jarum 2/3 dari Ujung Tajam pada Needle Holder dengan Pinset Tanpa Jari, Tusuk Tegak Lurus 90 Derajat & Keluarkan dengan Instrumen",
      shortLabel: "Jarum 2/3, Tusuk 90 Derajat & Instrumen",
      category: "pemeriksaan",
      sceneTarget: "wound_edges_suture",
      toolUsed: "suture_kit",
      clinicalReadout:
        "Jarum ditempatkan pada needle holder 2/3 dari ujung tajam memakai pinset tanpa jari; pinset sirurgis mengangkat tepi kulit, jarum ditusukkan tegak lurus 90 derajat 0,5 cm dari tepi luka lalu diarahkan dan dikeluarkan mengikuti lengkung jarum menggunakan instrumen."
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
      label: "Buat Simpul Instrumen Surgeon's Knot (2-1-1) Eversi Rapi & Geser Simpul ke Sisi Luka",
      shortLabel: "Simpul Surgeon's Knot Instrumen",
      category: "pemeriksaan",
      sceneTarget: "wound_edges_suture",
      toolUsed: "suture_kit",
      addsVisualFlag: "suture_knotted",
      clinicalReadout:
        "Simpul instrumen surgeon's knot (lilitan pertama ganda 2x diikuti lilitan pengunci berlawanan arah 1-1) menyatukan tepi luka secara eversi rata; simpul digeser rapi ke salah satu sisi tepi luka."
    },
    {
      id: "potong_benang_proporsional",
      label: "Potong Benang Sisakan 0,5-1 cm & Lengkapi Jahitan Simple Interrupted",
      shortLabel: "Potong Benang 0,5-1 cm & Lengkapi Jahitan",
      category: "pemeriksaan",
      sceneTarget: "wound_edges_suture",
      toolUsed: "suture_kit",
      clinicalReadout:
        "Benang dipotong memakai gunting benang tidak terlalu pendek (menyisakan ekor 0,7 cm agar memfasilitasi pencabutan benang saat kontrol); 3 jahitan simple interrupted terpasang rapi dan proporsional."
    },
    {
      id: "pasang_wound_dressing",
      label: "Lepas Duk Bolong & Tutup Luka Jahitan dengan Kasa Steril Nyata (Wound Dressing) serta Plester",
      shortLabel: "Lepas Duk & Wound Dressing",
      category: "pemeriksaan",
      sceneTarget: "wound_center_asepsis",
      toolUsed: "none",
      setsDrape: false,
      clinicalReadout:
        "Duk bolong dilepas dan luka jahitan ditutup wound dressing nyata menggunakan kasa steril kering yang direkatkan rapi dengan plester."
    },
    {
      id: "buang_jarum_safety_box",
      label: "Buang Jarum Jahit & Spuit Bekas Pakai ke Dalam Safety Box",
      shortLabel: "Buang Jarum ke Safety Box",
      category: "penutup",
      sceneTarget: "instrument_tray",
      toolUsed: "none",
      clinicalReadout:
        "Jarum jahit dan jarum spuit bekas pakai dibuang secara aman langsung ke dalam safety box."
    },
    {
      id: "lepas_handscoen",
      label: "Masukkan Instrumen ke Bak Dekontaminasi & Lepas Handscoen Steril",
      shortLabel: "Dekontaminasi & Lepas Handscoen",
      category: "penutup",
      sceneTarget: "glove_pack_sterile",
      toolUsed: "none",
      setsGlove: "bare",
      clinicalReadout:
        "Instrumen logam dimasukkan ke bak larutan dekontaminasi dan sarung tangan steril dilepas ke tempat sampah medis."
    },
    {
      id: "cuci_tangan_akhir",
      label: "Cuci Tangan Akhir 6 Langkah WHO Setelah Tindakan",
      shortLabel: "Cuci Tangan Akhir",
      category: "penutup",
      sceneTarget: "sink_faucet",
      toolUsed: "none",
      setsHandwash: true,
      clinicalReadout:
        "Cuci tangan akhir 6 langkah WHO selesai dilakukan."
    },
    {
      id: "edukasi_rawat_luka_kering",
      label: "Edukasi Menjaga Luka Tetap Bersih/Kering, Segera Mengganti Kasa Bila Basah & Tanda Infeksi",
      shortLabel: "Edukasi Rawat Luka Kering",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien diedukasi untuk menjaga luka dan balutan tetap bersih serta kering, segera mengganti kasa apabila basah atau rembes, dan mewaspadai tanda infeksi (kemerahan meluas, nyeri bertambah, bengkak, atau nanah)."
    },
    {
      id: "edukasi_kontrol_lepas_benang",
      label: "Edukasi Jadwal Kontrol Evaluasi & Lepas Benang Setelah ~1 Minggu (Sesuai Lokasi Anatomi)",
      shortLabel: "Edukasi Kontrol Lepas Benang",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien diedukasi mengenai jadwal kontrol evaluasi penyembuhan luka dan pelepasan/pencabutan benang jahitan setelah kurang lebih 1 minggu (7 hari, atau sesuai lokasi anatomi)."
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
        "Lakukan tindakan asepsis, infiltrasi anestesi lokal, penjahitan luka teknik simple interrupted suture, pembalutan luka (wound dressing), serta edukasi perawatan luka sesuai daftar tilik FKUI.",
      findingsByAction: {
        salam_perkenalan:
          "Sdr. Rizky menjawab salam dokter sambil menahan kasa bersih pada lengan bawah kanannya.",
        verifikasi_identitas:
          "Pasien mengonfirmasi identitasnya sebagai Sdr. Rizky Pratama, usia 23 tahun, tanggal lahir 11 April 2003.",
        informed_consent:
          "Sdr. Rizky memahami prosedur pembersihan luka, anestesi lokal, dan penjahitan luka serta menyatakan setuju.",
        asepsis_sentrifugal_luka:
          "Luka robek 3,5 cm di antebrakii dorsalis dextra bersih tanpa benda asing; kasa berantiseptik povidon iodin secukupnya diusapkan dengan klem dari tengah/tepi luka ke perifer secara sentrifugal.",
        pasang_duk_steril_bss:
          "Duk bolong steril terpasang membatasi area tindakan pada punggung lengan bawah kanan.",
        infiltrasi_lidokain_aspirasi:
          "Dibuat skin wheal dan aspirasi dipastikan negatif darah; Lidokain 2% tanpa epinefrin diinfiltrasikan dengan pola diamond sepanjang kedua tepi luka.",
        uji_anestesi_pinset:
          "Uji jepit tepi luka menggunakan pinset sirurgis tidak menimbulkan rasa nyeri tajam pada Sdr. Rizky.",
        tusukan_jarum_tegak_lurus:
          "Jarum dijepit pada needle holder 2/3 dari ujung tajam dengan pinset tanpa jari, ditusukkan tegak lurus 90 derajat 0,5 cm dari tepi luka, serta diarahkan dan dikeluarkan memakai instrumen.",
        simpul_surgeons_knot:
          "Tepi luka menyatu eversi rapi dengan simpul instrumen surgeon's knot (2-1-1) yang digeser ke sisi tepi luka.",
        potong_benang_proporsional:
          "Benang dipotong menyisakan ekor 0,7 cm (0,5-1 cm) untuk memfasilitasi pencabutan benang; 3 jahitan simple interrupted menutup luka dengan rapi.",
        pasang_wound_dressing:
          "Duk bolong dilepas dan wound dressing kasa steril beserta plester terpasang rapi menutup luka jahitan.",
        buang_jarum_safety_box:
          "Jarum jahit dan jarum spuit bekas anestesi lokal dibuang langsung ke dalam safety box.",
        edukasi_rawat_luka_kering:
          "Sdr. Rizky memahami instruksi menjaga luka tetap bersih dan kering, segera mengganti kasa apabila basah/rembes, serta mewaspadai tanda infeksi.",
        edukasi_kontrol_lepas_benang:
          "Sdr. Rizky memahami jadwal kontrol kembali untuk evaluasi luka dan pencabutan benang jahitan setelah 1 minggu (7 hari)."
      },
      expectedSummary:
        "Telah dilakukan penjahitan luka teknik simple interrupted suture sebanyak 3 jahitan benang monofilamen non-absorbable 4-0 pada vulnus laceratum bersih 3,5 cm regio antebrakii dextra sesuai prinsip steril, antisepsis povidon iodin sentrifugal, duk bolong steril, anestesi lokal infiltrasi diamond (skin wheal + aspirasi negatif) dan uji pinset negatif nyeri, jarum dijepit 2/3 dari ujung tajam tanpa jari, tusukan 90 derajat & keluar dengan instrumen, surgeon's knot instrumen di sisi luka, benang dipotong 0,5-1 cm, wound dressing kasa steril nyata, jarum dibuang ke safety box, serta edukasi rawat luka kering/ganti kasa bila basah dan jadwal kontrol lepas benang 1 minggu.",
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
        "Lakukan prosedur bedah dasar asepsis, anestesi lokal, penjahitan terputus sederhana (simple interrupted suture), pembalutan luka (wound dressing), dan edukasi perawatan luka sesuai daftar tilik FKUI.",
      findingsByAction: {
        salam_perkenalan:
          "Ny. Maya membalas sapaan dokter dengan tenang di ruang tindakan bedah minor.",
        verifikasi_identitas:
          "Pasien mengonfirmasi identitasnya sebagai Ny. Maya Kusuma, usia 31 tahun, tanggal lahir 30 September 1995.",
        informed_consent:
          "Ny. Maya memahami tahapan pembersihan luka, suntikan bius lokal, dan penjahitan luka serta memberikan persetujuan.",
        asepsis_sentrifugal_luka:
          "Kasa povidon iodin secukupnya dipegang dengan klem dan diusapkan dari tengah/tepi luka ke perifer secara sentrifugal.",
        pasang_duk_steril_bss:
          "Duk bolong steril dipasang membatasi lapangan tindakan pada tungkai bawah kiri.",
        infiltrasi_lidokain_aspirasi:
          "Infiltrasi Lidokain 2% teknik diamond membentuk skin wheal sepanjang tepi luka setelah aspirasi spuit dipastikan negatif darah.",
        uji_anestesi_pinset:
          "Uji efek anestesi lokal pada tepi luka menggunakan pinset sirurgis tidak menimbulkan rasa nyeri tajam.",
        tusukan_jarum_tegak_lurus:
          "Jarum cutting ditempatkan pada needle holder 2/3 dari ujung tajam dengan pinset tanpa jari, menembus kulit tegak lurus 90 derajat sejauh 0,5 cm dari tepi luka, dan dikeluarkan memakai instrumen bedah.",
        simpul_surgeons_knot:
          "Simpul instrumen surgeon's knot (2-1-1) menyatukan tepi luka secara eversi rapi tanpa regangan berlebih dan digeser ke sisi luka.",
        potong_benang_proporsional:
          "Tiga jahitan simple interrupted benang non-absorbable 3-0 menutup luka secara proporsional dengan ekor benang dipotong 0,8 cm (0,5-1 cm) guna memfasilitasi pencabutan benang.",
        pasang_wound_dressing:
          "Duk bolong dilepas lalu wound dressing nyata dengan kasa steril dan plester menutup luka jahitan secara rapi.",
        buang_jarum_safety_box:
          "Jarum jahit dan jarum suntik bekas pakai dibuang langsung ke dalam safety box.",
        edukasi_rawat_luka_kering:
          "Ny. Maya memahami instruksi menjaga balutan luka tetap bersih dan kering serta segera mengganti kasa apabila basah atau rembes.",
        edukasi_kontrol_lepas_benang:
          "Ny. Maya memahami jadwal kontrol evaluasi dan pelepasan benang jahitan setelah kurang lebih 1 minggu (7 hari; dapat disesuaikan 10-14 hari bila regangan kulit tungkai bawah masih tinggi)."
      },
      expectedSummary:
        "Telah dilakukan antisepsis povidon iodin sentrifugal dari tengah ke perifer, pemasangan duk bolong steril, anestesi lokal infiltrasi diamond (skin wheal + aspirasi negatif) beserta uji pinset, serta penjahitan 3 simpul simple interrupted suture (jarum 2/3 dari ujung tajam tanpa jari, tusukan 90 derajat keluar dengan instrumen, surgeon's knot instrumen di sisi luka, ekor benang disisakan 0,5-1 cm) pada vulnus laceratum bersih 3 cm regio kruris anterior sinistra, dilanjutkan wound dressing kasa steril nyata, pembuangan jarum ke safety box, serta edukasi rawat luka kering dan jadwal kontrol lepas benang.",
      vivaQuestion:
        "Mengapa jarum wajib ditusukkan tegak lurus (90 derajat) serta benang tidak dipotong terlalu pendek, dan bagaimana teknik pencabutan benang jahitan (angkat jahitan) yang aseptik?",
      vivaAnswerKey:
        "Tusukan 90 derajat menghasilkan eversi tepi luka sehingga dermis bertemu dermis dengan baik, sedangkan ekor benang disisakan 0,5-1 cm agar simpul tidak mudah terlepas dan mudah dijepit saat angkat jahitan. Saat pencabutan benang: lakukan antisepsis, jepit dan angkat sedikit simpul dengan pinset, gunting SATU sisi benang tepat di bawah simpul dekat permukaan kulit, lalu tarik benang ke arah garis luka agar bagian benang luar yang terpapar udara tidak ikut tertarik menembus jaringan bawah kulit."
    }
  ]
};
