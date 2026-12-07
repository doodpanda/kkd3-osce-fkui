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
    "Pemeriksaan fisik jantung sistematis dari sisi kanan pasien sesuai daftar tilik FKUI dan catatan penyamaan persepsi: posisi supine dan paparan toraks (tanpa perlu sarung tangan), inspeksi letak iktus kordis, habitus (atletikus/piknikus/astenikus), bentuk dada dan kelainan dinding toraks, palpasi iktus kordis dengan seluruh telapak tangan gentle (beserta manuver dekubitus lateral kiri bila belum teraba/piknikus lalu kembali supine), perkusi berurutan batas kiri, pinggang jantung (ICS III LPS kiri), dan batas kanan jantung (berapa jari dari corpus sternalis / LPS kanan), serta auskultasi 4 katup jantung sambil membandingkan pulsasi arteri karotis di medial m. sternokleidomastoideus.",
  anatomyRigKind: "thorax_precordial",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Pelaporan Pemeriksaan Prekordial (Opsional)",
  essayPlaceholder:
    "Opsional: tuliskan ringkasan hasil inspeksi (habitus, bentuk dada, iktus kordis), palpasi iktus kordis, perkusi batas jantung (kiri, pinggang, kanan), serta auskultasi S1-S2, murmur, dan S3/S4 gallop...",
  tilikItems: [
    {
      id: "prek_01_salam_consent",
      stepNumber: 1,
      label: "Salam, identifikasi nama & tanggal lahir, serta informed consent",
      criteria:
        "Memperkenalkan diri, melakukan identifikasi pasien dengan menanyakan nama dan tanggal lahir, memberi penjelasan tindakan pemeriksaan prekordial yang akan dilakukan, serta meminta informed consent.",
      satisfiedByActions: ["salam_perkenalan", "verifikasi_identitas", "informed_consent"]
    },
    {
      id: "prek_02_posisi_paparan",
      stepNumber: 2,
      label: "Instruksi berbaring supine di sisi kanan pasien & izin memaparkan toraks",
      criteria:
        "Meminta pasien mengangkat/membuka pakaian sehingga bagian toraks terpapar (cukup dada terbuka dengan menjaga privasi) dan berbaring posisi supine; pemeriksa berdiri di sisi kanan pasien tanpa perlu memakai handscoen.",
      satisfiedByActions: ["instruksi_posisi_supine", "izin_buka_pakaian"],
      requiresConsentBefore: true,
      mustComeAfterTilikIds: ["prek_01_salam_consent"]
    },
    {
      id: "prek_03_cuci_tangan",
      stepNumber: 3,
      label: "Mencuci tangan sebelum pemeriksaan",
      criteria:
        "Mencuci tangan 6 langkah sesuai panduan WHO sebelum menyentuh dinding dada pasien (dapat dilanjutkan menghangatkan telapak tangan dan stetoskop).",
      satisfiedByActions: ["cuci_tangan_awal"],
      requiresConsentBefore: true
    },
    {
      id: "prek_04_inspeksi",
      stepNumber: 4,
      label: "Inspeksi letak iktus kordis, habitus (wajib dijabarkan), bentuk dada & kelainan",
      criteria:
        "Menginspeksi dan menyebutkan letak iktus kordis (normal ICS V linea midklavikula sinistra, terlihat/tidak, denyut jelas/tidak), wajib menjabarkan habitus (atletikus/normal, piknikus/gemuk, atau astenikus/kurus), bentuk dada/tulang (simetris, barrel chest/cembung ke depan, pectus excavatum/carinatum, kifoskoliosis), serta ada tidaknya benjolan/massa, tanda radang, jaringan parut, atau venektasi.",
      satisfiedByActions: ["inspeksi_habitus", "inspeksi_dada_iktus"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_02_posisi_paparan", "prek_03_cuci_tangan"]
    },
    {
      id: "prek_05_palpasi_iktus",
      stepNumber: 5,
      label: "Palpasi iktus kordis (seluruh telapak tangan gentle, LLD bila perlu) & thrill/heaving/lifting/tapping",
      criteria:
        "Melekatkan seluruh telapak tangan secara gentle dan tekanan lembut pada lokasi iktus kordis serta wajib menyebutkan teraba/tidak beserta lokasinya (ICS dan linea, dextra/sinistra). Bila belum teraba saat supine (misalnya habitus piknikus), minta pasien angkat lengan kiri ke posisi lateral dekubitus kiri (LLD) lalu palpasi ulang secara gentle (bila atletikus dan sudah teraba cukup supine). Identifikasi pula thrill (pangkal jari), heaving/lifting (pangkal telapak/ulnar), atau tapping.",
      satisfiedByActions: ["palpasi_iktus_lokasi", "palpasi_karakter_getaran"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30", "miring_kiri_lld"],
      mustComeAfterTilikIds: ["prek_04_inspeksi"]
    },
    {
      id: "prek_06_perkusi_kiri_pinggang",
      stepNumber: 6,
      label: "Perkusi batas kiri jantung (LAAS -> naik 2 jari ke medial) & pinggang jantung (LPS kiri -> ICS III)",
      criteria:
        "Wajib dalam posisi supine (kembalikan supine bila sebelumnya LLD, minta pasien angkat lengan kiri; pada wanita dengan mammae besar singkirkan mammae dengan bantuan tangan pasien): perkusi linea aksilaris anterior kiri mencari batas paru (sonor) dengan lambung (timpani/redup), naik 2 jari lalu perkusi ke medial menentukan batas kiri jantung (redup, normal ICS V LMCS); lanjutkan perkusi linea parasternalis kiri (antara sternum dan iga) ke bawah menentukan pinggang jantung (redup, normal sela iga III LPS kiri).",
      satisfiedByActions: ["perkusi_batas_kiri", "perkusi_pinggang_jantung"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_05_palpasi_iktus"]
    },
    {
      id: "prek_07_perkusi_kanan",
      stepNumber: 7,
      label: "Perkusi batas kanan jantung (LMCD paru-hepar -> naik 2 jari ke medial / corpus sternalis)",
      criteria:
        "Pada posisi supine (berurutan sesudah batas kiri dan pinggang jantung): perkusi linea midklavikula kanan mencari perubahan sonor paru ke redup hepar/hati, lalu pada posisi 2 jari di atas batas paru-hati perkusi ke arah medial menentukan batas kanan jantung (redup; normal di linea parasternalis kanan dekat sternum ICS IV, laporkan berapa jari dari corpus sternalis).",
      satisfiedByActions: ["perkusi_batas_kanan"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_06_perkusi_kiri_pinggang"]
    },
    {
      id: "prek_08_palpasi_karotis",
      stepNumber: 8,
      label: "Meraba pulsasi arteri karotis (di medial m. sternokleidomastoideus) pembanding auskultasi",
      criteria:
        "Melakukan perabaan pulsasi arteri karotis di medial m. sternokleidomastoideus secara lembut (satu sisi) sambil memulai auskultasi untuk membandingkan dan memastikan fase sistolik (S1 bersamaan upstroke karotis) terhadap diastolik (S2).",
      satisfiedByActions: ["palpasi_karotis_banding"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_06_perkusi_kiri_pinggang", "prek_07_perkusi_kanan"]
    },
    {
      id: "prek_09_auskultasi_basis",
      stepNumber: 9,
      label: "Auskultasi katup aorta (ICS II LPS kanan) & katup pulmonal (ICS II LPS kiri)",
      criteria:
        "Melakukan auskultasi pada sela iga II linea parasternalis kanan untuk mendengarkan bunyi katup aorta (terdengar S2 lebih dominan) dan sela iga II linea parasternalis kiri untuk bunyi katup pulmonal (S2 dominan serta evaluasi splitting A2-P2 saat respirasi) sambil membandingkan pulsasi karotis.",
      satisfiedByActions: ["auskultasi_aorta_ics2r", "auskultasi_pulmonal_ics2l"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_06_perkusi_kiri_pinggang", "prek_07_perkusi_kanan"]
    },
    {
      id: "prek_10_auskultasi_trikuspid",
      stepNumber: 10,
      label: "Auskultasi katup trikuspid (ICS IV-V LPS kiri, bandingkan inspirasi vs ekspirasi)",
      criteria:
        "Melakukan auskultasi pada daerah sela iga IV-V linea parasternalis kiri untuk mendengarkan bunyi katup trikuspid dengan membandingkan intensitas bunyi/bising saat waktu inspirasi dan ekspirasi.",
      satisfiedByActions: ["auskultasi_trikuspid_ics4l"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30"],
      mustComeAfterTilikIds: ["prek_09_auskultasi_basis"]
    },
    {
      id: "prek_11_auskultasi_mitral",
      stepNumber: 11,
      label: "Auskultasi katup mitral di apeks (ICS IV-V LMCS)",
      criteria:
        "Melakukan auskultasi pada daerah sela iga IV-V linea midklavikula kiri untuk mendengarkan bunyi katup mitral (menilai S1, S2, ada tidaknya murmur sistolik/diastolik beserta karakteristiknya, serta ada tidaknya S3 atau S4 gallop).",
      satisfiedByActions: ["auskultasi_mitral_ics5"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar", "telentang_30", "miring_kiri_lld"],
      mustComeAfterTilikIds: ["prek_10_auskultasi_trikuspid"]
    },
    {
      id: "prek_12_penutup",
      stepNumber: 12,
      label: "Meminta pasien berpakaian kembali, melaporkan seluruh hasil sistematis & cuci tangan",
      criteria:
        "Melakukan pemeriksaan secara sistematis dan menyenangkan, meminta pasien memakai pakaian kembali, melaporkan seluruh hasil pemeriksaan prekordial (inspeksi, palpasi, perkusi, serta laporan bunyi jantung: S1-S2 normal/tidak, ada murmur/tidak, ada S3/S4 gallop/tidak), lalu mencuci tangan akhir.",
      satisfiedByActions: ["rapikan_pakaian_pasien", "edukasi_penutup", "cuci_tangan_akhir"],
      mustComeAfterTilikIds: ["prek_11_auskultasi_mitral"]
    }
  ],
  availableActions: [
    {
      id: "salam_perkenalan",
      label: "Salam & Perkenalan Diri kepada Pasien",
      shortLabel: "Salam & Perkenalan",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menyapa balik dengan ramah dan siap berkomunikasi."
    },
    {
      id: "verifikasi_identitas",
      label: "Verifikasi Identitas Pasien (Nama Lengkap & Tanggal Lahir)",
      shortLabel: "Verifikasi Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien mengonfirmasi nama lengkap serta tanggal lahir sesuai berkas rekam medis."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Prosedur Pemeriksaan Jantung & Minta Informed Consent",
      shortLabel: "Informed Consent",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami tujuan pemeriksaan fisik prekordial (inspeksi, palpasi, perkusi, dan auskultasi dinding dada) serta menyetujui tindakan."
    },
    {
      id: "instruksi_posisi_supine",
      label: "Instruksikan Pasien Berbaring Telentang Datar (Supine) & Pemeriksa Berdiri di Sisi Kanan",
      shortLabel: "Posisi Supine (Kanan Pasien)",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring nyaman dalam posisi telentang datar (supine); pemeriksa berdiri di sisi kanan tempat tidur pasien (tanpa perlu memakai handscoen)."
    },
    {
      id: "instruksi_posisi_lld",
      label: "Instruksikan Pasien Angkat Lengan Kiri ke Posisi Miring Kiri (Left Lateral Decubitus / LLD)",
      shortLabel: "Manuver Miring Kiri (LLD)",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "miring_kiri_lld",
      clinicalReadout:
        "Pasien mengangkat lengan kiri dan miring ke posisi lateral dekubitus kiri sehingga apeks jantung mendekat ke dinding toraks anterior (wajib kembalikan ke posisi supine sebelum melakukan perkusi batas jantung)."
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
      label: "Minta Izin Pasien Mengangkat / Membuka Pakaian hingga Bagian Toraks Terpapar",
      shortLabel: "Izin Buka Pakaian Toraks",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      setsExposure: true,
      clinicalReadout:
        "Pasien mengangkat/membuka pakaian atas sehingga bagian toraks terpapar jelas dengan tetap menjaga privasi dan kenyamanan ruangan yang tenang serta terang."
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
      label: "Hangatkan Telapak Tangan & Membran/Sungkup Stetoskop Sebelum Kontak Kulit",
      shortLabel: "Hangatkan Tangan & Stetoskop",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "stethoscope",
      setsHandsWarmed: true,
      clinicalReadout:
        "Telapak tangan digosok hangat dan diafragma serta sungkup (bell) stetoskop dihangatkan agar pasien nyaman."
    },
    {
      id: "inspeksi_habitus",
      label: "Inspeksi & Sebutkan Habitus Tubuh Pasien (Atletikus / Piknikus / Astenikus)",
      shortLabel: "Inspeksi Habitus Tubuh",
      category: "pemeriksaan",
      sceneTarget: "chest_inspect",
      toolUsed: "none",
      clinicalReadout:
        "Inspeksi perawakan tubuh umum pasien: habitus atletikus."
    },
    {
      id: "inspeksi_dada_iktus",
      label: "Inspeksi Bentuk/Simetrisitas Dinding Dada, Kelainan/Deformitas & Visibilitas Iktus Kordis",
      shortLabel: "Inspeksi Dada & Iktus",
      category: "pemeriksaan",
      sceneTarget: "chest_inspect",
      toolUsed: "none",
      clinicalReadout:
        "Bentuk dinding dada simetris tanpa deformitas tulang (tidak barrel chest, pectus excavatum/carinatum, atau kifoskoliosis), tidak ada benjolan/massa, tanda radang, jaringan parut, maupun venektasi; iktus kordis di ICS V linea midklavikula sinistra tidak terlihat."
    },
    {
      id: "palpasi_iktus_lokasi",
      label: "Palpasi Letak & Kuat Angkat Iktus Kordis dengan Seluruh Telapak Tangan Gentle Lalu Ujung Jari",
      shortLabel: "Palpasi Lokasi Iktus",
      category: "pemeriksaan",
      sceneTarget: "ictus_cordis_ics5",
      toolUsed: "none",
      clinicalReadout:
        "Seluruh telapak tangan dilekatkan gentle lalu dikonfirmasi ujung jari: iktus kordis teraba pada sela iga V linea midklavikula sinistra (sekitar 1 jari medial LMCS, diameter 1-2 cm, kuat angkat normal)."
    },
    {
      id: "palpasi_karakter_getaran",
      label: "Palpasi Prekordium untuk Identifikasi Thrill, Heaving, Lifting, atau Tapping",
      shortLabel: "Identifikasi Thrill/Heaving/Lifting",
      category: "pemeriksaan",
      sceneTarget: "ictus_cordis_ics5",
      toolUsed: "none",
      clinicalReadout:
        "Palpasi dengan pangkal jari dan pangkal telapak tangan/sisi ulnar pada prekordium: tidak teraba thrill, heaving, lifting, maupun tapping."
    },
    {
      id: "perkusi_batas_kiri",
      label: "Perkusi Supine (Angkat Lengan Kiri): Batas Kiri Jantung dari LAAS Sonor ke Timpani Lambung -> Naik 2 Jari ke Medial",
      shortLabel: "Perkusi Batas Kiri Jantung",
      category: "pemeriksaan",
      sceneTarget: "heart_percussion",
      toolUsed: "none",
      clinicalReadout:
        "Posisi supine dengan lengan kiri diangkat: perkusi LAAS kiri sonor paru ke timpani/redup lambung -> naik 2 jari perkusi ke medial didapatkan batas kiri jantung redup di ICS V linea midklavikula sinistra."
    },
    {
      id: "perkusi_pinggang_jantung",
      label: "Perkusi Supine: Pinggang Jantung di Linea Parasternalis Kiri dari Atas ke Bawah -> ICS III",
      shortLabel: "Perkusi Pinggang Jantung",
      category: "pemeriksaan",
      sceneTarget: "heart_percussion",
      toolUsed: "none",
      clinicalReadout:
        "Posisi supine: perkusi linea parasternalis kiri dari atas ke bawah didapatkan pinggang jantung redup di sela iga III linea parasternalis sinistra."
    },
    {
      id: "perkusi_batas_kanan",
      label: "Perkusi Supine: Batas Kanan Jantung di LMCD Sonor Paru ke Redup Hepar -> Naik 2 Jari ke Medial (Ukur Jari dari Korpus Sternalis)",
      shortLabel: "Perkusi Batas Kanan Jantung",
      category: "pemeriksaan",
      sceneTarget: "heart_percussion",
      toolUsed: "none",
      clinicalReadout:
        "Posisi supine: perkusi LMCD kanan sonor paru ke redup hepar di ICS VI -> naik 2 jari perkusi ke medial didapatkan batas kanan jantung redup pada ICS IV linea parasternalis dekstra (sekitar 1 jari lateral dari korpus sternalis)."
    },
    {
      id: "palpasi_karotis_banding",
      label: "Raba Pulsasi Arteri Karotis (di Medial M. Sternokleidomastoideus) Pembanding Fase S1 & S2",
      shortLabel: "Raba Karotis (Medial SCM)",
      category: "pemeriksaan",
      sceneTarget: "neck_trachea",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Pulsasi arteri karotis di medial m. sternokleidomastoideus teraba reguler, isi cukup, sinkron bersamaan bunyi jantung S1 (awal sistol) dan mendahului S2."
    },
    {
      id: "auskultasi_aorta_ics2r",
      label: "Auskultasi Katup Aorta (Sela Iga II Linea Parasternalis Kanan) Sambil Bandingkan Pulsasi Karotis",
      shortLabel: "Auskultasi Katup Aorta",
      category: "pemeriksaan",
      sceneTarget: "valve_aorta_ics2r",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Sela iga II linea parasternalis kanan (area katup aorta) dibandingkan pulsasi karotis: S1 dan S2 reguler normal (bunyi jantung 2 / S2 terdengar lebih dominan daripada S1), murmur (-), gallop (-)."
    },
    {
      id: "auskultasi_pulmonal_ics2l",
      label: "Auskultasi Katup Pulmonal (Sela Iga II Linea Parasternalis Kiri)",
      shortLabel: "Auskultasi Katup Pulmonal",
      category: "pemeriksaan",
      sceneTarget: "valve_pulmonal_ics2l",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Sela iga II linea parasternalis kiri (area katup pulmonal): S1 dan S2 reguler normal (bunyi jantung 2 / S2 dominan dengan splitting fisiologis sempit pada akhir inspirasi yang menghilang saat ekspirasi, A2 > P2), murmur (-)."
    },
    {
      id: "auskultasi_trikuspid_ics4l",
      label: "Auskultasi Katup Trikuspid (Sela Iga IV-V Linea Parasternalis Kiri, Bandingkan Inspirasi vs Ekspirasi)",
      shortLabel: "Auskultasi Katup Trikuspid",
      category: "pemeriksaan",
      sceneTarget: "valve_tricuspid_ics4l",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Sela iga IV-V linea parasternalis kiri (area katup trikuspid) dibandingkan waktu inspirasi dan ekspirasi: S1 dan S2 reguler normal, tidak ada bising sistolik/diastolik maupun S3/S4 gallop."
    },
    {
      id: "auskultasi_mitral_ics5",
      label: "Auskultasi Katup Mitral di Apeks (Sela Iga IV-V Linea Midklavikula Kiri)",
      shortLabel: "Auskultasi Katup Mitral",
      category: "pemeriksaan",
      sceneTarget: "valve_mitral_apex",
      toolUsed: "stethoscope",
      clinicalReadout:
        "Sela iga IV-V linea midklavikula kiri (area katup mitral/apeks): S1 dan S2 reguler normal (S1 > S2), tidak terdengar murmur sistolik/diastolik, tidak terdengar S3 maupun S4 gallop."
    },
    {
      id: "rapikan_pakaian_pasien",
      label: "Minta Pasien Memakai & Merapikan Pakaian Kembali",
      shortLabel: "Rapikan Pakaian Pasien",
      category: "penutup",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      setsExposure: false,
      clinicalReadout:
        "Pasien memakai dan merapikan pakaian atasnya kembali dengan nyaman."
    },
    {
      id: "edukasi_penutup",
      label: "Persilakan Duduk & Laporkan Hasil Prekordial Lengkap (Inspeksi, Palpasi, Perkusi, Auskultasi)",
      shortLabel: "Laporan Hasil & Edukasi",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      setsPosition: "duduk_konsultasi",
      clinicalReadout:
        "Pasien duduk kembali; seluruh hasil pemeriksaan prekordial (inspeksi habitus-dada-iktus, palpasi iktus & getaran, perkusi batas kiri-pinggang-kanan, serta auskultasi S1-S2, murmur, dan S3/S4 gallop) dilaporkan secara sistematis dan menyenangkan."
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
        "Lakukan pemeriksaan fisik prekordial secara sistematis dari sisi kanan pasien (persiapan, inspeksi, palpasi, perkusi batas jantung berurutan, dan auskultasi 4 katup jantung sambil meraba pulsasi karotis) serta laporkan hasilnya secara lengkap kepada penguji!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Raka Pradana, tanggal lahir 18-03-2002 (usia 23 tahun), nomor RM RM-2025-21014.",
        inspeksi_habitus:
          "Habitus atletikus (perawakan tubuh proporsional).",
        inspeksi_dada_iktus:
          "Dinding dada simetris statis dan dinamis, tidak ada barrel chest atau pectus excavatum/carinatum, tidak tampak benjolan/massa, tanda radang, jaringan parut, maupun venektasi; iktus kordis pada ICS V linea midklavikula sinistra tidak terlihat.",
        palpasi_iktus_lokasi:
          "Iktus kordis teraba lembut pada ICS V linea midklavikula sinistra (sekitar 1 jari medial LMCS, diameter 1,5 cm; sudah teraba jelas pada posisi supine sehingga tidak wajib dimiringkan LLD).",
        palpasi_karakter_getaran:
          "Palpasi dengan pangkal jari dan pangkal telapak tangan/sisi ulnar pada seluruh area prekordium: tidak teraba thrill, heaving, lifting, maupun tapping.",
        perkusi_batas_kiri:
          "Posisi supine dengan lengan kiri diangkat: perkusi dari LAAS sonor paru ke timpani lambung lalu naik 2 jari ke medial didapatkan batas kiri jantung redup pada ICS V linea midklavikula sinistra (tidak melebar).",
        perkusi_pinggang_jantung:
          "Posisi supine: perkusi linea parasternalis kiri dari atas ke bawah didapatkan pinggang jantung redup pada sela iga III linea parasternalis sinistra (tidak melebar/mendatar).",
        perkusi_batas_kanan:
          "Posisi supine: batas kanan jantung redup pada ICS IV linea parasternalis dekstra (dekat sternum, sekitar 1 jari lateral dari korpus sternalis; tidak melebar).",
        palpasi_karotis_banding:
          "Pulsasi arteri karotis di medial m. sternokleidomastoideus teraba reguler, isi cukup, sinkron bersamaan bunyi jantung S1.",
        auskultasi_aorta_ics2r:
          "Katup aorta (sela iga II linea parasternalis kanan) dibandingkan pulsasi karotis: bunyi jantung S1 dan S2 normal reguler (S2 > S1), murmur (-), S3/S4 gallop (-).",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (sela iga II linea parasternalis kiri): bunyi jantung S1 dan S2 normal reguler (S2 > S1) dengan splitting fisiologis sempit saat akhir inspirasi yang menghilang saat ekspirasi, murmur (-).",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (sela iga IV-V linea parasternalis kiri) dibandingkan waktu inspirasi dan ekspirasi: S1 dan S2 normal reguler, murmur (-), S3/S4 gallop (-).",
        auskultasi_mitral_ics5:
          "Katup mitral (sela iga V linea midklavikula kiri): S1 dan S2 normal reguler (S1 > S2), tidak ada murmur sistolik/diastolik, tidak ada S3 maupun S4 gallop."
      },
      expectedSummary:
        "Inspeksi: habitus atletikus, dada simetris, tidak ada benjolan/massa atau tanda radang, iktus kordis tidak terlihat. Palpasi: iktus kordis teraba di ICS V linea midklavikula sinistra tanpa thrill, heaving, lifting, atau tapping. Perkusi supine: batas kiri jantung di ICS V LMCS, pinggang jantung di ICS III linea parasternalis kiri, batas kanan jantung di ICS IV linea parasternalis kanan (dekat sternum, sekitar 1 jari dari corpus sternalis; kesan jantung tidak membesar). Auskultasi keempat katup dibandingkan pulsasi a. karotis: bunyi jantung S1 dan S2 normal reguler, murmur (-), S3/S4 gallop (-).",
      vivaQuestion:
        "Di mana letak anatomis perabaan arteri karotis saat auskultasi jantung, dan mengapa langkah tersebut wajib dilakukan?",
      vivaAnswerKey:
        "Arteri karotis diraba secara lembut pada satu sisi di sebelah medial m. sternokleidomastoideus. Perabaan ini wajib dilakukan untuk menyinkronkan siklus jantung: upstroke pulsasi karotis terjadi bersamaan/tepat sesudah S1 (awal sistol ventrikel) dan sebelum S2, sehingga pemeriksa dapat membedakan S1 dari S2 serta menentukan timing murmur sistolik vs diastolik secara akurat."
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
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Bambang Sutrisno, tanggal lahir 04-09-1973 (usia 52 tahun), nomor RM RM-2025-21058.",
        inspeksi_habitus:
          "Habitus atletikus (perawakan tubuh proporsional).",
        inspeksi_dada_iktus:
          "Dinding dada simetris tanpa deformitas, tanda radang, jaringan parut, atau massa; tampak denyut iktus kordis bergeser ke arah kaudolateral di sela iga VI kiri.",
        palpasi_iktus_lokasi:
          "Iktus kordis teraba bergeser ke lateral bawah pada ICS VI linea aksilaris anterior sinistra, melebar (> 2 cm) dengan kuat angkat meningkat.",
        palpasi_karakter_getaran:
          "Teraba angkatan kuat menetap pada pangkal telapak tangan di apeks (heaving) disertai getaran bising sistolik pada pangkal jari (thrill sistolik halus) di apeks; lifting parasternal (-), tapping (-).",
        perkusi_batas_kiri:
          "Posisi supine dengan lengan kiri diangkat: batas kiri jantung melebar ke kaudolateral, redup hingga ICS VI linea aksilaris anterior sinistra.",
        perkusi_pinggang_jantung:
          "Posisi supine: perkusi linea parasternalis kiri dari atas ke bawah didapatkan pinggang jantung redup mulai sela iga II-III linea parasternalis sinistra (mendatar/menonjol karena pembesaran atrium kiri).",
        perkusi_batas_kanan:
          "Posisi supine: batas kanan jantung redup pada ICS IV linea parasternalis dekstra (sekitar 1 jari dari korpus sternalis).",
        palpasi_karotis_banding:
          "Pulsasi arteri karotis di medial m. sternokleidomastoideus teraba reguler, sinkron dengan awal bising holosistolik di apeks.",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal kanan): S1-S2 reguler (S2 > S1), tidak terdengar bising ejeksi di basis kanan.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal kiri): komponen P2 pada S2 terdengar agak mengeras, murmur lokal (-).",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal kiri) dibandingkan inspirasi dan ekspirasi: terdengar penjalaran lemah bising dari apeks yang tidak mengeras saat inspirasi (tanda Carvallo negatif).",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks (ICS V-VI): S1 melemah tertutup bising holosistolik (pansistolik) bernada tinggi kualitas tiupan (blowing) derajat 4/6 sepanjang fase sistol (bersamaan pulsasi karotis) yang menjalar ke aksila kiri, diikuti bunyi tambahan diastolik awal S3 ventricular gallop."
      },
      expectedSummary:
        "Inspeksi: habitus atletikus, dada simetris, tidak ada benjolan/tanda radang, tampak pulsasi iktus kordis di ICS VI kiri. Palpasi: iktus kordis teraba bergeser ke ICS VI linea aksilaris anterior sinistra dengan karakter heaving dan thrill sistolik apeks (+). Perkusi supine: kardiomegali dengan batas kiri melebar ke ICS VI LAAS, pinggang jantung mendatar di ICS II-III LPS kiri, batas kanan di ICS IV LPS kanan (1 jari dari corpus sternalis). Auskultasi: S1 melemah, di apeks mitral terdengar murmur holosistolik blowing derajat 4/6 menjalar ke aksila kiri disertai S3 gallop (+), sesuai Regurgitasi Mitral kronis dengan pembesaran ventrikel dan atrium kiri.",
      vivaQuestion:
        "Apa perbedaan karakter palpasi jantung antara thrill, heaving, lifting, dan tapping beserta bagian telapak tangan yang paling peka merasakannya?",
      vivaAnswerKey:
        "Thrill adalah getaran halus bising jantung turbulen (murmur >= derajat 4/6) yang paling peka dirasakan dengan pangkal jari (base of fingers). Heaving adalah angkatan apeks yang kuat, lebar, dan menetap akibat hipertrofi/beban tekanan ventrikel kiri (LVH); lifting adalah angkatan di parasternal kiri bawah akibat pembesaran/beban ventrikel kanan (RVH), keduanya paling peka diraba dengan pangkal telapak tangan atau sisi ulnar. Tapping adalah ketukan tajam singkat di apeks (paling peka dengan ujung jari) yang mencerminkan bunyi S1 keras khas Stenosis Mitral."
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
        "Lakukan pemeriksaan fisik prekordial sistematis pada pasien lansia ini (perhatikan manuver posisi lateral dekubitus kiri bila iktus kordis belum teraba pada habitus piknikus lalu kembalikan supine sebelum perkusi), kemudian sampaikan laporan lengkapnya!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Herman Darmawan, tanggal lahir 21-11-1959 (usia 66 tahun), nomor RM RM-2025-21092.",
        inspeksi_habitus:
          "Habitus piknikus (perawakan gemuk dengan jaringan subkutan dinding dada tebal).",
        inspeksi_dada_iktus:
          "Dinding dada simetris, tidak ada barrel chest, benjolan/massa, jaringan parut, maupun tanda radang; iktus kordis tidak terlihat pada posisi supine.",
        instruksi_posisi_lld:
          "Pasien diminta mengangkat lengan kiri dan miring ke posisi lateral dekubitus kiri (LLD) sehingga apeks jantung terdorong mendekati dinding toraks anterior.",
        palpasi_iktus_lokasi:
          "Pada posisi supine iktus kordis sulit teridentifikasi karena dinding dada tebal; setelah pasien miring ke posisi lateral dekubitus kiri (LLD) dan dipalpasi ulang dengan seluruh telapak tangan secara gentle, iktus kordis teraba di ICS V sedikit lateral linea midklavikula sinistra dengan kuat angkat meningkat.",
        palpasi_karakter_getaran:
          "Teraba karakter angkatan kuat menetap di apeks (heaving akibat hipertrofi ventrikel kiri) serta teraba thrill sistolik kasar pada pangkal jari di ICS II parasternal kanan; lifting (-), tapping (-).",
        perkusi_batas_kiri:
          "Pasien dikembalikan ke posisi supine dengan lengan kiri diangkat: batas kiri jantung redup di ICS V sekitar 1 cm lateral linea midklavikula sinistra.",
        perkusi_pinggang_jantung:
          "Posisi supine: perkusi linea parasternalis kiri dari atas ke bawah didapatkan pinggang jantung normal di sela iga III linea parasternalis sinistra.",
        perkusi_batas_kanan:
          "Posisi supine: batas kanan jantung dalam batas normal pada ICS IV linea parasternalis dekstra (sekitar 1 jari dari korpus sternalis).",
        palpasi_karotis_banding:
          "Pulsasi arteri karotis di medial m. sternokleidomastoideus teraba naik lambat dan amplitudo kecil (pulsus parvus et tardus) disertai tekanan nadi sempit (30 mmHg) dan getaran bising ke leher (carotid shudder).",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal kanan): terdengar murmur ejeksi mid-sistolik kasar (harsh) berbentuk crescendo-decrescendo (diamond-shaped) derajat 4/6 (bersamaan pulsasi karotis) yang menjalar kuat ke kedua arteri karotis, dengan komponen A2 pada S2 melemah.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal kiri): terdengar penjalaran bising sistolik dari area aorta dengan intensitas lebih lemah.",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal kiri) dibandingkan inspirasi dan ekspirasi: S1-S2 reguler, tidak ada bising trikuspid yang mengeras saat inspirasi.",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks (ICS V LMCS): S1 normal, terdengar bunyi tambahan akhir diastolik/presistolik S4 atrial gallop akibat ventrikel kiri yang kaku mengalami hipertrofi konsentrik."
      },
      expectedSummary:
        "Inspeksi: habitus piknikus, dada simetris, tidak ada benjolan/tanda radang, iktus kordis tidak terlihat. Palpasi: pada posisi supine belum teraba, dengan manuver angkat lengan kiri lateral dekubitus kiri (LLD) iktus kordis teraba di ICS V sedikit lateral LMCS dengan heaving (+), disertai thrill sistolik di ICS II parasternal kanan dan pulsus parvus et tardus pada a. karotis. Perkusi (kembali posisi supine): batas kiri sedikit bergeser 1 cm lateral ICS V LMCS, pinggang jantung ICS III LPS kiri, batas kanan ICS IV LPS kanan (1 jari dari corpus sternalis). Auskultasi: S2 (A2) melemah, murmur ejeksi mid-sistolik crescendo-decrescendo kasar derajat 4/6 di area aorta (ICS II LPS kanan) menjalar ke karotis disertai S4 gallop (+) di apeks, sesuai Stenosis Aorta.",
      vivaQuestion:
        "Sesuai daftar tilik dan penyamaan persepsi FKUI, langkah apa yang harus dilakukan bila iktus kordis belum teraba pada posisi supine (misalnya habitus piknikus), dan apa syarat wajib sebelum melanjutkan ke perkusi jantung?",
      vivaAnswerKey:
        "Pasien diminta mengangkat lengan kiri dan miring ke posisi lateral dekubitus kiri (LLD), kemudian dilakukan palpasi kembali menggunakan seluruh telapak tangan dengan tekanan gentle dan lembut serta disebutkan letak terabanya. Sebelum lanjut ke perkusi batas jantung, pasien wajib dikembalikan ke posisi telentang datar (supine) dengan lengan kiri diangkat saat perkusi LAAS agar batas jantung tidak bergeser oleh gravitasi."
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
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Ny. Siti Rahmawati, tanggal lahir 12-06-1991 (usia 34 tahun), nomor RM RM-2025-21118.",
        inspeksi_habitus:
          "Habitus astenikus (perawakan tubuh ramping).",
        inspeksi_dada_iktus:
          "Dinding dada simetris, tidak ada benjolan/massa, jaringan parut, atau tanda radang; tampak pulsasi samar di sela iga V linea midklavikula sinistra.",
        instruksi_posisi_lld:
          "Pasien diposisikan miring ke kiri (LLD) dengan lengan kiri diangkat untuk memperjelas perabaan dan auskultasi bising diastolik apeks mitral.",
        palpasi_iktus_lokasi:
          "Iktus kordis teraba terlokalisir pada lokasi normal di ICS V linea midklavikula sinistra (diameter sekitar 1,5-2 cm) dengan ketukan singkat yang jelas.",
        palpasi_karakter_getaran:
          "Teraba ketukan tajam singkat di apeks menggunakan ujung jari (tapping apex, mencerminkan S1 keras) disertai thrill diastolik halus saat miring kiri dan angkatan parasternal kiri bawah ringan (lifting ventrikel kanan).",
        perkusi_batas_kiri:
          "Posisi supine (mammae kiri disingkirkan dengan bantuan tangan pasien dan lengan kiri diangkat): batas kiri jantung redup normal di ICS V linea midklavikula sinistra.",
        perkusi_pinggang_jantung:
          "Posisi supine: perkusi linea parasternalis kiri dari atas ke bawah didapatkan pinggang jantung mendatar/menonjol (redup mulai sela iga II-III linea parasternalis sinistra akibat dilatasi atrium kiri).",
        perkusi_batas_kanan:
          "Posisi supine: batas kanan jantung sedikit bergeser ke ICS IV sekitar 2 jari lateral dari korpus sternalis kanan.",
        palpasi_karotis_banding:
          "Pulsasi arteri karotis di medial m. sternokleidomastoideus teraba reguler; bising gemuruh apeks terdengar pada fase diastol (tidak bersamaan dengan upstroke pulsasi karotis).",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal kanan): S1-S2 reguler, tidak terdengar bising ejeksi maupun regurgitasi.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal kiri): komponen P2 pada S2 terdengar mengeras (P2 > A2) akibat hipertensi pulmonal sekunder.",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal kiri) dibandingkan inspirasi dan ekspirasi: S1-S2 reguler, bising holosistolik (-).",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks (ICS V LMCS, makin jelas saat miring kiri menggunakan sungkup/bell stetoskop): S1 mengeras tajam, diikuti S2, bunyi ekstra diastolik opening snap, lalu murmur mid-diastolik gemuruh nada rendah (low-pitched rumbling) derajat 3/4 terlokalisir di apeks dengan aksentuasi presistolik; S3/S4 gallop (-)."
      },
      expectedSummary:
        "Inspeksi: habitus astenikus, dada simetris, benjolan/tanda radang (-), pulsasi samar di ICS V LMCS. Palpasi: iktus kordis teraba di ICS V LMCS dengan karakter tapping disertai thrill diastolik halus dan lifting parasternal kiri ringan. Perkusi supine: batas kiri di ICS V LMCS, pinggang jantung menonjol/redup mulai ICS II-III LPS kiri (pembesaran atrium kiri), batas kanan sedikit melebar (~2 jari dari corpus sternalis). Auskultasi dibandingkan pulsasi karotis: S1 mengeras di apeks, P2 mengeras di pulmonal, terdengar opening snap diikuti murmur mid-diastolik rumbling derajat 3/4 terlokalisir di apeks (fase diastol, sesudah pulsasi karotis), gallop S3/S4 (-), sesuai Stenosis Mitral reumatik.",
      vivaQuestion:
        "Mengapa pada Stenosis Mitral bunyi S1 justru mengeras (tapping apex), mengapa bisingnya menggunakan skala derajat per 4 (bukan per 6), dan sisi stetoskop mana yang paling tepat digunakan?",
      vivaAnswerKey:
        "Gradien tekanan atrium kiri yang tetap tinggi menahan daun katup mitral terbuka lebar hingga akhir diastol sehingga saat sistol dimulai daun katup terbanting menutup keras (S1 mengeras / tapping apex). Sesuai pedoman FKUI, intensitas bising diastolik dilaporkan dalam skala derajat 1/4 sampai 4/4 (sedangkan bising sistolik 1/6 sampai 6/6). Karena aliran turbulen diastolik mitral memiliki gradien tekanan dan frekuensi rendah (low-pitched rumbling), bising ini paling jelas didengarkan memakai sisi sungkup (bell) stetoskop yang ditempel ringan pada apeks saat posisi miring kiri."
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
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Nn. Nadia Kusuma, tanggal lahir 09-04-2004 (usia 21 tahun), nomor RM RM-2025-21145.",
        inspeksi_habitus:
          "Habitus astenikus (perawakan tubuh ramping).",
        inspeksi_dada_iktus:
          "Dinding dada simetris tanpa deformitas, massa, atau tanda radang; tampak pulsasi halus di tepi parasternal kiri bawah, sedangkan iktus kordis di ICS V LMCS tidak menonjol.",
        palpasi_iktus_lokasi:
          "Iktus kordis teraba tenang pada lokasi normal di ICS V linea midklavikula sinistra dengan diameter normal.",
        palpasi_karakter_getaran:
          "Pada pangkal telapak tangan/sisi ulnar teraba angkatan di area parasternal kiri bawah (parasternal lifting) akibat beban volume ventrikel kanan; thrill (-), heaving apeks (-), tapping (-).",
        perkusi_batas_kiri:
          "Posisi supine dengan lengan kiri diangkat: batas kiri jantung redup normal di ICS V linea midklavikula sinistra.",
        perkusi_pinggang_jantung:
          "Posisi supine: perkusi linea parasternalis kiri dari atas ke bawah didapatkan pinggang jantung redup pada sela iga III linea parasternalis sinistra.",
        perkusi_batas_kanan:
          "Posisi supine: batas kanan jantung bergeser ke lateral pada ICS IV sekitar 2 jari lateral dari korpus sternalis kanan (pembesaran jantung kanan).",
        palpasi_karotis_banding:
          "Pulsasi arteri karotis di medial m. sternokleidomastoideus teraba reguler, isi cukup, sinkron dengan S1.",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal kanan): S1-S2 reguler, tidak ada bising.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal (ICS II parasternal kiri): S2 terbelah lebar dan MENETAP (wide fixed splitting A2-P2) baik saat inspirasi maupun saat ekspirasi, disertai murmur ejeksi mid-sistolik halus derajat 2/6 akibat derasnya aliran melewati katup pulmonal.",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal kiri) dibandingkan inspirasi dan ekspirasi: S1-S2 reguler, terdengar gemuruh aliran mid-diastolik sangat halus saat inspirasi dalam, gallop (-).",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks (ICS V LMCS): S1-S2 reguler, murmur (-), S3/S4 gallop (-)."
      },
      expectedSummary:
        "Inspeksi: habitus astenikus, dada simetris, tanda radang/benjolan (-). Palpasi: iktus kordis teraba di ICS V LMCS, parasternal lifting (+) akibat beban volume ventrikel kanan, thrill (-). Perkusi supine: batas kiri normal ICS V LMCS, pinggang jantung ICS III LPS kiri, batas kanan melebar ~2 jari lateral corpus sternalis kanan. Auskultasi: di ICS II parasternal kiri terdengar wide fixed splitting S2 yang menetap saat inspirasi maupun ekspirasi disertai murmur ejeksi aliran mid-sistolik derajat 2/6, S3/S4 gallop (-), sesuai Defek Septum Atrium (ASD).",
      vivaQuestion:
        "Bagaimana perbedaan splitting S2 fisiologis normal dibandingkan splitting S2 pada Defek Septum Atrium (ASD) saat pasien diminta bernapas inspirasi dan ekspirasi?",
      vivaAnswerKey:
        "Pada orang normal, splitting S2 sempit hanya terdengar pada akhir inspirasi (karena peningkatan aliran balik vena ke jantung kanan menunda penutupan P2) dan menghilang menjadi tunggal saat ekspirasi. Pada ASD, volume pengisian ventrikel kanan selalu tinggi baik saat inspirasi maupun ekspirasi akibat pirau atrium kiri ke kanan yang saling menyeimbangkan perubahan respirasi, sehingga terdengar wide fixed splitting S2 yang tetap terbelah lebar saat ekspirasi."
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
        "Lakukan pemeriksaan fisik prekordial sistematis pada pasien ini serta identifikasi karakter pulsasi karotis dan bising jantung khasnya!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Nn. Clara Wijaya, tanggal lahir 27-08-2006 (usia 19 tahun), nomor RM RM-2025-21179.",
        inspeksi_habitus:
          "Habitus astenikus (perawakan tubuh ramping).",
        inspeksi_dada_iktus:
          "Dinding dada simetris, benjolan/tanda radang (-); tampak pulsasi iktus kordis hiperdinamik di sela iga V sedikit lateral linea midklavikula sinistra.",
        palpasi_iktus_lokasi:
          "Iktus kordis teraba kuat angkat dan hiperdinamik di ICS V sekitar 1 cm lateral linea midklavikula sinistra.",
        palpasi_karakter_getaran:
          "Teraba karakter angkatan kuat di apeks (heaving hiperdinamik) serta teraba thrill kontinu halus pada pangkal jari di sela iga I-II bawah klavikula kiri; lifting (-), tapping (-).",
        palpasi_karotis_banding:
          "Pulsasi arteri karotis di medial m. sternokleidomastoideus teraba sangat kuat dan cepat naik-turun (water-hammer / Corrigan / bounding pulse) sesuai tekanan nadi lebar (80 mmHg).",
        perkusi_batas_kiri:
          "Posisi supine dengan lengan kiri diangkat: batas kiri jantung sedikit melebar, redup ke ICS V 1 cm lateral linea midklavikula sinistra (beban volume jantung kiri).",
        perkusi_pinggang_jantung:
          "Posisi supine: perkusi linea parasternalis kiri dari atas ke bawah didapatkan pinggang jantung redup di sela iga III linea parasternalis sinistra.",
        perkusi_batas_kanan:
          "Posisi supine: batas kanan jantung normal di ICS IV linea parasternalis dekstra (1 jari dari korpus sternalis).",
        auskultasi_aorta_ics2r:
          "Katup aorta (ICS II parasternal kanan): terdengar penjalaran lemah bising dari sisi kiri atas.",
        auskultasi_pulmonal_ics2l:
          "Katup pulmonal & infraklavikula kiri (ICS I-II parasternal kiri): terdengar continuous machinery murmur (bising kontinu Gibson) derajat 4/6 yang mulai sesudah S1, memuncak menyelimuti bunyi S2, dan terus berlanjut melewati S2 hingga fase diastol.",
        auskultasi_trikuspid_ics4l:
          "Katup trikuspid (ICS IV-V parasternal kiri) dibandingkan inspirasi dan ekspirasi: S1-S2 reguler, bising lokal (-).",
        auskultasi_mitral_ics5:
          "Katup mitral/apeks (ICS V 1 cm lateral LMCS): S1-S2 reguler hiperdinamik, bising regurgitasi mitral (-), S3/S4 gallop (-)."
      },
      expectedSummary:
        "Inspeksi: habitus astenikus, dada simetris, tampak iktus kordis hiperdinamik di ICS V sedikit lateral LMCS. Palpasi: iktus kordis teraba heaving hiperdinamik di ICS V 1 cm lateral LMCS, thrill kontinu (+) di ICS I-II infraklavikula kiri, pulsasi a. karotis bounding / water-hammer dengan tekanan nadi lebar. Perkusi supine: batas kiri sedikit melebar 1 cm lateral ICS V LMCS, pinggang ICS III LPS kiri, batas kanan ICS IV LPS kanan (1 jari dari corpus sternalis). Auskultasi: di ICS I-II parasternal/infraklavikula kiri terdengar continuous machinery murmur derajat 4/6 yang membungkus S2 tanpa jeda dari sistol ke diastol, S3/S4 gallop (-), sesuai Patent Ductus Arteriosus (PDA).",
      vivaQuestion:
        "Mengapa bising pada Patent Ductus Arteriosus (PDA) terdengar kontinu menembus bunyi S2 dan berbeda dari bising to-and-fro pada gabungan stenosis plus regurgitasi aorta?",
      vivaAnswerKey:
        "Pada PDA, duktus menghubungkan aorta bertekanan tinggi ke arteri pulmonalis bertekanan rendah; karena tekanan aorta selalu melampaui tekanan arteri pulmonalis sepanjang sistol maupun diastol, aliran pirau terus mengalir menembus dan membungkus bunyi S2 tanpa jeda. Sebaliknya pada bising to-and-fro (AS + AR), terdapat jeda singkat sesaat sebelum S2 ketika aliran ejeksi sistolik berhenti dan berbalik arah menjadi regurgitasi diastolik."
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
    "Persiapan pasien bebas aksesoris logam/besi dalam posisi telentang telanjang dada sesuai daftar tilik dan catatan tutorial FKUI: cuci tangan WHO, asepsis kapas alkohol pada permukaan datar dan kurang berambut (less hairy), pemberian gel elektrolit, pemasangan sadapan ekstremitas terlebih dahulu (elektroda kecil untuk tangan, besar untuk kaki; plat besi menempel di tempat datar/sisi medial kaki, konektor kabel vertikal; kode warna Merah-RA, Kuning-LA, Hijau-LL, Hitam-RL), pemasangan dan penyebutan lokasi V1-V6 prekordial presisi beserta kabel warna IEC (Merah-Kuning-Hijau-Coklat-Hitam-Ungu), kalibrasi kecepatan 25 mm/detik & 10 mm/mV, serta wajib membersihkan kembali dada dan ekstremitas pasien dengan rapi.",
  anatomyRigKind: "ecg_12lead",
  requiresEssayReport: false,
  essayPromptLabel: "Catatan Interpretasi Singkat Rekaman EKG (Opsional)",
  essayPlaceholder:
    "Opsional: catat kelayakan kalibrasi (25 mm/detik, 10 mm/mV), irama, frekuensi jantung, aksis, dan temuan utama gelombang EKG...",
  tilikItems: [
    {
      id: "ekg_01_salam_consent",
      stepNumber: 1,
      label: "Menyapa pasien, menjelaskan prosedur, minta lepas aksesoris besi/logam & persetujuan",
      criteria:
        "Menyapa pasien, membina hubungan, memverifikasi identitas, menjelaskan tujuan dan keamanan prosedur EKG (tidak menyetrum), meminta pasien melepas aksesoris besi/logam (jam tangan, sabuk, perhiasan, koin, HP), serta meminta persetujuan (informed consent).",
      satisfiedByActions: [
        "salam_perkenalan",
        "verifikasi_identitas",
        "informed_consent",
        "instruksi_lepas_logam"
      ]
    },
    {
      id: "ekg_02_posisi_paparan",
      stepNumber: 2,
      label: "Instruksi berbaring telentang datar & telanjang dada (paparan dada dan pergelangan)",
      criteria:
        "Menginstruksikan pasien berbaring telentang datar rileks di tempat tidur tanpa menyentuh besi ranjang serta membuka pakaian atas (telanjang dada dengan menjaga privasi) dan memaparkan kedua pergelangan tangan serta kaki.",
      satisfiedByActions: ["instruksi_posisi_supine", "izin_buka_pakaian"],
      requiresConsentBefore: true,
      mustComeAfterTilikIds: ["ekg_01_salam_consent"]
    },
    {
      id: "ekg_03_cuci_tangan",
      stepNumber: 3,
      label: "Cuci tangan sesuai panduan WHO",
      criteria:
        "Melakukan cuci tangan 6 langkah sesuai panduan WHO menggunakan cairan antiseptik/air mengalir sebelum membersihkan kulit dan memasang sadapan.",
      satisfiedByActions: ["cuci_tangan_awal"],
      requiresConsentBefore: true
    },
    {
      id: "ekg_04_asepsis_alkohol",
      stepNumber: 4,
      label: "Membersihkan kulit bagian datar & kurang berambut (tangan, kaki, dada) dengan kapas alkohol",
      criteria:
        "Membersihkan kulit menggunakan kapas alkohol 70% pada bagian yang datar dan kurang berambut (less hairy): kedua pergelangan tangan bagian datar (volar), kedua pergelangan kaki bagian datar (sisi medial), dan bagian dada tempat pemasangan elektroda prekordial.",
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
      label: "Membubuhkan gel elektrolit pada 6 elektroda isap & 4 elektroda lempeng (atau kulit)",
      criteria:
        "Membubuhkan gel elektrolit secukupnya pada keenam elektroda isap dan keempat elektroda lempeng ATAU langsung pada kulit dada serta kedua pergelangan tangan dan kaki yang telah dibersihkan (pastikan gel antar-sadapan prekordial tidak saling menyambung).",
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
      label: "Pasang elektroda lempeng (kecil-tangan, besar-kaki, plat besi di sisi datar/medial) & kabel ekstremitas",
      criteria:
        "Memasang sadapan ekstremitas terlebih dahulu pada area berjeli: lempeng kecil di pergelangan tangan dan besar di pergelangan kaki dengan plat besi menempel pada tempat datar/sisi medial kaki serta konektor kabel vertikal, lalu menghubungkan kabel sesuai kode warna IEC: Merah-lengan kanan (RA), Kuning-lengan kiri (LA), Hijau-tungkai kiri (LL), Hitam-tungkai kanan (RL/grounding).",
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
      label: "Tentukan & sebutkan lokasi sambil memasang elektroda isap V1-V6 beserta kabel prekordialnya",
      criteria:
        "Menentukan dan menyebutkan lokasi anatomis sambil memasang elektroda isap prekordial serta menghubungkan kabelnya (warna IEC: V1 Merah, V2 Kuning, V3 Hijau, V4 Coklat, V5 Hitam, V6 Ungu): V1 sela iga IV garis sternal kanan, V2 sela iga IV garis sternal kiri, V3 antara V2 dan V4, V4 sela iga V garis midklavikula kiri (di bawah papila mammae), V5 perpotongan garis horizontal melalui V4 (interkostal V) dengan garis aksila anterior, dan V6 perpotongan garis horizontal melalui V4 dengan garis aksila media.",
      satisfiedByActions: [
        "pasang_v1",
        "pasang_v2",
        "pasang_v4",
        "pasang_v3",
        "pasang_v5",
        "pasang_v6"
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
      label: "Setel kalibrasi standar (kecepatan 25 mm/detik, 10 mm/mV) & rekam EKG 12 sadapan",
      criteria:
        "Memastikan pengaturan mesin EKG pada kecepatan kertas standar 25 mm/detik dan kalibrasi voltase 10 mm/mV, meminta pasien bernapas tenang tanpa bergerak/berbicara, lalu merekam 12 sadapan rutin.",
      satisfiedByActions: ["set_kalibrasi_25mms", "rekam_ekg_12lead"],
      requiresConsentBefore: true,
      requiresHandwashBefore: true,
      requiresExposureBefore: true,
      requiredPositions: ["telentang_datar"],
      mustComeAfterTilikIds: ["ekg_06_sadapan_ekstremitas", "ekg_07_prekordial_v1_v6"]
    },
    {
      id: "ekg_09_bersihkan_gel",
      stepNumber: 9,
      label: "Melepas elektroda & membersihkan kembali dada serta pergelangan tangan/kaki pasien dengan rapi",
      criteria:
        "Wajib melepas seluruh elektroda isap dan lempeng setelah perekaman selesai serta membersihkan kembali sisa gel elektrolit pada dada dan kedua pergelangan tangan/kaki pasien/OP hingga bersih dan rapi.",
      satisfiedByActions: ["lepas_elektroda_ekg", "bersihkan_gel_dada"],
      mustComeAfterTilikIds: ["ekg_08_kalibrasi_rekam"]
    },
    {
      id: "ekg_10_penutup",
      stepNumber: 10,
      label: "Mempersilakan pasien berpakaian kembali, melabeli kertas EKG & cuci tangan akhir",
      criteria:
        "Mempersilakan pasien mengenakan pakaian dan aksesorisnya kembali, menuliskan identitas/waktu perekaman pada kertas EKG, menyampaikan penutup, serta mencuci tangan 6 langkah WHO.",
      satisfiedByActions: ["edukasi_penutup", "cuci_tangan_akhir"],
      mustComeAfterTilikIds: ["ekg_09_bersihkan_gel"]
    }
  ],
  availableActions: [
    {
      id: "salam_perkenalan",
      label: "Salam, Perkenalan Diri & Bina Hubungan dengan Pasien",
      shortLabel: "Salam & Perkenalan",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien menyapa balik dengan ramah dan siap mendengarkan penjelasan dokter."
    },
    {
      id: "verifikasi_identitas",
      label: "Verifikasi Identitas Pasien (Nama Lengkap & Tanggal Lahir)",
      shortLabel: "Verifikasi Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien mengonfirmasi nama lengkap serta tanggal lahir sesuai rekam medis."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Tujuan & Keamanan Prosedur EKG (Tidak Menyetrum) serta Minta Informed Consent",
      shortLabel: "Informed Consent EKG",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami bahwa alat EKG hanya merekam aktivitas listrik jantung (aman dan tidak menyetrum) serta menyetujui prosedur pemeriksaan."
    },
    {
      id: "instruksi_lepas_logam",
      label: "Minta Pasien Melepas Aksesoris Besi/Logam (Jam Tangan, Sabuk, Perhiasan, Koin, HP)",
      shortLabel: "Minta Lepas Logam",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      clinicalReadout:
        "Pasien melepaskan seluruh aksesoris logam/besi (jam tangan, ikat pinggang berkepala besi, perhiasan, koin, serta telepon genggam) untuk mencegah artefak listrik."
    },
    {
      id: "instruksi_posisi_supine",
      label: "Instruksikan Pasien Berbaring Telentang Datar Rileks Tanpa Menyentuh Besi Tempat Tidur",
      shortLabel: "Posisi Telentang Datar",
      category: "posisi_privasi",
      sceneTarget: "bed_position_control",
      toolUsed: "none",
      setsPosition: "telentang_datar",
      clinicalReadout:
        "Pasien berbaring telentang datar (supine) rileks di tengah ranjang tanpa menyentuh besi tempat tidur, kedua lengan di samping tubuh dan tungkai tidak bersilangan."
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
      label: "Minta Izin Pasien Membuka Pakaian Atas (Telanjang Dada) serta Memaparkan Pergelangan Tangan & Kaki",
      shortLabel: "Izin Buka Pakaian Dada",
      category: "posisi_privasi",
      sceneTarget: "patient_gown",
      toolUsed: "none",
      setsExposure: true,
      clinicalReadout:
        "Pakaian atas pasien dibuka dengan menjaga privasi sehingga dada prekordial serta bagian datar kedua pergelangan tangan dan pergelangan kaki terpapar."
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
        "Cuci tangan 6 langkah WHO menggunakan cairan antiseptik (hand rub) selesai dilakukan."
    },
    {
      id: "asepsis_alkohol_kulit",
      label: "Bersihkan Kulit Bagian Datar & Kurang Berambut (Pergelangan Tangan, Sisi Medial Kaki & Dada) dengan Kapas Alkohol",
      shortLabel: "Swab Alkohol (Less Hairy)",
      category: "alat",
      sceneTarget: "chest_v1_v6",
      toolUsed: "alcohol_swab",
      clinicalReadout:
        "Kulit pada bagian yang datar dan kurang berambut (less hairy) di kedua pergelangan tangan volar, kedua pergelangan kaki sisi medial, dan bagian dada lokasi V1-V6 dibersihkan dengan kapas alkohol 70%."
    },
    {
      id: "oles_gel_elektrolit",
      label: "Bubuhkan Gel Elektrolit pada 6 Elektroda Isap & 4 Elektroda Lempeng (atau pada Kulit yang Telah Dibersihkan)",
      shortLabel: "Bubuhkan Gel Elektrolit",
      category: "alat",
      sceneTarget: "instrument_tray",
      toolUsed: "lubricant_gel",
      clinicalReadout:
        "Gel elektrolit dibubuhkan secukupnya pada 6 elektroda isap prekordial dan 4 elektroda lempeng ekstremitas tanpa saling menyambung antarsadapan di dada."
    },
    {
      id: "pasang_ekstremitas_4lead",
      label: "Pasang Sadapan Ekstremitas Dahulu (Kecil-Tangan, Besar-Kaki, Plat Besi di Sisi Datar/Medial, Konektor Vertikal): Merah-RA, Kuning-LA, Hijau-LL, Hitam-RL",
      shortLabel: "Pasang 4 Sadapan Ekstremitas",
      category: "pemeriksaan",
      sceneTarget: "limbs_ecg",
      toolUsed: "ecg_leads",
      addsVisualFlag: "ecg_attached",
      clinicalReadout:
        "Elektroda lempeng dipasang terlebih dahulu (kecil di tangan, besar di kaki; plat besi menempel di tempat datar volar tangan dan sisi medial kaki, tempat kabel menghadap vertikal) lalu dihubungkan kabel: Merah lengan kanan (RA), Kuning lengan kiri (LA), Hijau tungkai kiri (LL), Hitam tungkai kanan (RL/grounding)."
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
      id: "pasang_v1",
      label: "Tentukan & Sebutkan Lokasi Sambil Pasang V1 (Sela Iga IV Garis Sternal Kanan - Kabel Merah)",
      shortLabel: "Pasang Sadapan V1",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      clinicalReadout:
        "Sela iga dihitung dari angulus sterni Ludovici (ICS II) turun ke sela iga IV: elektroda isap V1 terpasang di sela iga IV garis sternal kanan dan dihubungkan kabel warna merah."
    },
    {
      id: "pasang_v2",
      label: "Tentukan & Sebutkan Lokasi Sambil Pasang V2 (Sela Iga IV Garis Sternal Kiri - Kabel Kuning)",
      shortLabel: "Pasang Sadapan V2",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      clinicalReadout:
        "Elektroda isap V2 terpasang tepat di sela iga IV garis sternal kiri (berhadapan dengan V1) dan dihubungkan kabel warna kuning."
    },
    {
      id: "pasang_v4",
      label: "Tentukan & Sebutkan Lokasi Sambil Pasang V4 (Sela Iga V Garis Midklavikula Kiri di Bawah Puting/Lipatan Payudara - Kabel Coklat)",
      shortLabel: "Pasang Sadapan V4",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      clinicalReadout:
        "Elektroda isap V4 terpasang tepat di sela iga V garis midklavikula kiri (di bawah papila mammae / lipatan inframamaria) dan dihubungkan kabel warna coklat."
    },
    {
      id: "pasang_v3",
      label: "Tentukan & Sebutkan Lokasi Sambil Pasang V3 (Di Pertengahan Antara V2 dan V4 - Kabel Hijau)",
      shortLabel: "Pasang Sadapan V3",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      clinicalReadout:
        "Elektroda isap V3 terpasang tepat di garis lurus pertengahan antara sadapan V2 dan V4 serta dihubungkan kabel warna hijau."
    },
    {
      id: "pasang_v5",
      label: "Tentukan & Sebutkan Lokasi Sambil Pasang V5 (Horizontal V4 pada Garis Aksila Anterior Kiri - Kabel Hitam)",
      shortLabel: "Pasang Sadapan V5",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      clinicalReadout:
        "Elektroda isap V5 terpasang pada perpotongan garis horizontal sejajar V4 (bidang interkostal V) dengan garis aksila anterior kiri dan dihubungkan kabel warna hitam."
    },
    {
      id: "pasang_v6",
      label: "Tentukan & Sebutkan Lokasi Sambil Pasang V6 (Horizontal V4 pada Garis Aksila Media Kiri - Kabel Ungu)",
      shortLabel: "Pasang Sadapan V6",
      category: "pemeriksaan",
      sceneTarget: "chest_v1_v6",
      toolUsed: "ecg_leads",
      clinicalReadout:
        "Elektroda isap V6 terpasang pada perpotongan garis horizontal sejajar V4 dengan garis aksila media kiri dan dihubungkan kabel warna ungu."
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
      id: "set_kalibrasi_25mms",
      label: "Atur Kalibrasi Mesin EKG Standar: Kecepatan Kertas 25 mm/detik & Voltase 10 mm/mV",
      shortLabel: "Setel Kalibrasi 25 mm/s",
      category: "pemeriksaan",
      sceneTarget: "ecg_monitor",
      toolUsed: "none",
      clinicalReadout:
        "Pengaturan mesin EKG telah disetel dan terverifikasi pada kecepatan standar 25 mm/detik dengan sensitivitas voltase 10 mm/mV."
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
        "Perekaman pada kecepatan 50 mm/detik tanpa verifikasi kalibrasi standar 25 mm/detik membuat laju jantung tampak separuh aslinya (pseudobradikardia) dan kompleks QRS tampak melebar dua kali lipat.",
      clinicalReadout:
        "Kertas termal EKG keluar mencetak gelombang dengan kecepatan kertas tinggi."
    },
    {
      id: "rekam_ekg_12lead",
      label: "Minta Pasien Tenang Tidak Bergerak/Bicara & Rekam/Cetak EKG 12 Sadapan",
      shortLabel: "Rekam & Cetak EKG 12 Lead",
      category: "pemeriksaan",
      sceneTarget: "ecg_monitor",
      toolUsed: "none",
      addsVisualFlag: "ecg_recorded",
      clinicalReadout:
        "Pasien bernapas tenang tanpa bergerak maupun berbicara; rekaman EKG 12 sadapan beserta strip irama sadapan II tercetak tajam bebas artefak."
    },
    {
      id: "lepas_elektroda_ekg",
      label: "Lepas Seluruh Elektroda Isap Prekordial & Elektroda Lempeng Ekstremitas dari Tubuh Pasien",
      shortLabel: "Lepas Seluruh Elektroda",
      category: "penutup",
      sceneTarget: "chest_v1_v6",
      toolUsed: "none",
      clinicalReadout:
        "Seluruh 6 elektroda isap prekordial dan 4 elektroda lempeng ekstremitas telah dilepaskan perlahan dari tubuh pasien (masih terdapat sisa gel elektrolit pada kulit)."
    },
    {
      id: "bersihkan_gel_dada",
      label: "Bersihkan Sisa Gel Elektrolit pada Dada serta Kedua Pergelangan Tangan & Kaki dengan Tisu hingga Rapi",
      shortLabel: "Bersihkan Sisa Gel",
      category: "penutup",
      sceneTarget: "chest_v1_v6",
      toolUsed: "none",
      clinicalReadout:
        "Sisa gel elektrolit pada dada serta kedua pergelangan tangan dan kaki pasien/OP dibersihkan dengan tisu hingga kering, bersih, dan rapi (poin wajib daftar tilik)."
    },
    {
      id: "edukasi_penutup",
      label: "Persilakan Pasien Berpakaian & Memakai Aksesoris Kembali, Labeli Kertas EKG (Nama, Usia, Jam) & Penutup",
      shortLabel: "Labeli EKG & Penutup",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      setsPosition: "duduk_konsultasi",
      setsExposure: false,
      clinicalReadout:
        "Pasien duduk kembali, mengenakan pakaian serta aksesoris pribadinya; kertas EKG dilabeli lengkap dengan identitas pasien serta tanggal/jam perekaman, lalu disampaikan penutup."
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
        "Tidak memiliki riwayat penyakit jantung, sinkop, maupun penggunaan obat rutin. Pasien mengenakan jam tangan logam di pergelangan kiri dan sabuk berkepala besi.",
      doorInstruction:
        "Siapkan pasien dan lakukan pemasangan serta perekaman 12 sadapan EKG rutin secara benar sambil menyebutkan lokasi anatomis setiap sadapan sesuai daftar tilik FKUI hingga tahap pembersihan kembali dada pasien!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Dimas Prakoso, tanggal lahir 10-06-1999 (usia 26 tahun), nomor RM RM-2025-31004.",
        instruksi_lepas_logam:
          "Pasien melepaskan jam tangan logam di pergelangan kiri, sabuk berkepala besi, serta koin dan telepon genggam dari saku.",
        rekam_ekg_12lead:
          "Rekaman EKG 12 sadapan tercetak bersih (25 mm/detik, 10 mm/mV): terekam irama sinus reguler 72 x/menit, aksis normoaksis, interval PR 0,16 detik, durasi QRS 0,08 detik, progresi gelombang R di V1-V6 baik tanpa deviasi segmen ST."
      },
      expectedSummary:
        "Pasien diminta melepas aksesoris logam dan berbaring telentang telanjang dada; setelah cuci tangan WHO, asepsis kapas alkohol pada permukaan datar kurang berambut (less hairy), dan pemberian gel elektrolit, dipasang elektroda lempeng ekstremitas terlebih dahulu (kecil di tangan, besar di kaki, plat besi di tempat datar/sisi medial kaki; Merah RA, Kuning LA, Hijau LL, Hitam RL) lalu V1-V6 prekordial presisi (kabel Merah-Kuning-Hijau-Coklat-Hitam-Ungu) dengan kalibrasi 25 mm/detik 10 mm/mV menghasilkan irama sinus normal 72 x/menit; sisa gel di dada dan ekstremitas telah dibersihkan rapi.",
      vivaQuestion:
        "Sebutkan detail pemasangan elektroda lempeng ekstremitas (ukuran, posisi plat besi, dan kode warna kabel) serta kode warna kabel prekordial V1-V6 sesuai standar IEC pada modul KKD FKUI!",
      vivaAnswerKey:
        "Elektroda lempeng ukuran kecil dipasang pada pergelangan tangan dan ukuran besar pada pergelangan kaki, dengan plat besi menempel pada permukaan kulit yang datar dan kurang berambut (aspek volar pergelangan tangan dan sisi medial pergelangan kaki) serta konektor kabel menghadap vertikal. Kode warna ekstremitas: Merah lengan kanan (RA), Kuning lengan kiri (LA), Hijau tungkai kiri (LL), Hitam tungkai kanan (RL/grounding). Kode warna prekordial IEC: V1 Merah, V2 Kuning, V3 Hijau, V4 Coklat, V5 Hitam, V6 Ungu."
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
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Agus Salim, tanggal lahir 15-02-1970 (usia 55 tahun), nomor RM RM-2025-31049.",
        instruksi_lepas_logam:
          "Pasien dibantu melepaskan jam tangan logam, ikat pinggang berkepala besi, serta benda logam di saku.",
        rekam_ekg_12lead:
          "Rekaman EKG 12 sadapan tercetak jelas (25 mm/detik, 10 mm/mV): irama sinus 94 x/menit, tampak elevasi segmen ST konveks > 3 mm pada sadapan V1, V2, V3, dan V4 (tombstoning) disertai depresi ST resiprokal di sadapan II, III, dan aVF sesuai STEMI Anterior Akut."
      },
      expectedSummary:
        "Pemasangan 12 sadapan EKG dengan asepsis area datar less hairy, pemasangan sadapan ekstremitas terlebih dahulu dilanjutkan ketepatan letak sela iga V1-V6 (V4 di ICS V LMCS bawah papila mammae, V5-V6 horizontal sejajar V4) serta kecepatan standar 25 mm/detik 10 mm/mV menunjukkan irama sinus 94 x/menit disertai elevasi segmen ST signifikan pada sadapan V1-V4 sesuai STEMI Anterior Akut; dada dan ekstremitas telah dibersihkan rapi.",
      vivaQuestion:
        "Bagaimana cara anatomis menemukan sela iga IV untuk V1-V2 dan sela iga V untuk V4, serta mengapa V5 dan V6 harus mengikuti garis horizontal melalui V4?",
      vivaAnswerKey:
        "Raba takik suprasternal lalu turun ke tonjolan melintang Angulus Sterni (sudut Ludovici) yang sejajar iga ke-2; tepat di bawahnya adalah sela iga II, lalu hitung turun ke sela iga IV untuk V1 (garis sternal kanan) dan V2 (garis sternal kiri). Turun satu sela lagi ke sela iga V pada garis midklavikula kiri (tepat di bawah papila mammae pada pria) untuk V4, lalu pasang V3 di pertengahan V2-V4. V5 dan V6 dipasang mengikuti perpotongan garis horizontal melalui V4 (setinggi bidang interkostal V) pada garis aksila anterior dan aksila media agar bidang sadapan horizontal ventrikel kiri tidak miring ke kranial mengikuti lengkung iga."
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
        "Lakukan persiapan pasien dengan menjaga privasi, pasang 12 sadapan EKG secara presisi sambil menyebutkan lokasinya, rekam dengan kalibrasi standar 25 mm/detik, dan tuntaskan prosedur hingga penutup sesuai daftar tilik FKUI!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Ny. Ratna Kusuma, tanggal lahir 29-08-1961 (usia 64 tahun), nomor RM RM-2025-31087.",
        instruksi_lepas_logam:
          "Pasien melepaskan perhiasan logam, jam tangan, serta telepon genggam sebelum berbaring di ranjang periksa.",
        pasang_v4:
          "Dengan menjaga privasi dan mengangkat lembut jaringan payudara kiri memakai punggung tangan, elektroda isap V4 ditempelkan langsung pada dinding dada di sela iga V garis midklavikula kiri tepat di bawah lipatan inframamaria (kabel coklat).",
        pasang_v5:
          "Elektroda isap V5 ditempelkan langsung pada dinding dada di bawah lipatan payudara mengikuti garis horizontal sejajar V4 pada garis aksila anterior kiri (kabel hitam).",
        rekam_ekg_12lead:
          "Rekaman EKG 12 sadapan tercetak tajam (25 mm/detik, 10 mm/mV): irama ireguler absolut (interval R-R tidak teratur, rata-rata 126 x/menit), gelombang P sinus tidak tampak digantikan getaran fibrilasi halus pada garis dasar, kompleks QRS sempit; sesuai Fibrilasi Atrium respon ventrikel cepat (AF RVR)."
      },
      expectedSummary:
        "Prosedur pemasangan EKG 12 sadapan dilakukan dengan melepas aksesoris logam, menjaga privasi pasien perempuan (elektroda V4-V5 diletakkan langsung di dinding dada pada ICS V di bawah lipatan payudara, bukan di atas jaringan mammae), pemasangan ekstremitas lalu prekordial V1-V6, dan kalibrasi 25 mm/detik 10 mm/mV yang memperlihatkan Fibrilasi Atrium respon ventrikel cepat; dada serta pergelangan tangan/kaki pasien telah dibersihkan kembali dengan rapi.",
      vivaQuestion:
        "Pada pasien perempuan dengan jaringan payudara yang menutupi sela iga V, di mana elektroda V4-V5 harus ditempatkan, dan poin penutup apa di daftar tilik EKG FKUI yang wajib dikerjakan secara rapi?",
      vivaAnswerKey:
        "Setelah meminta izin dengan sopan, jaringan payudara kiri diangkat perlahan menggunakan punggung tangan sehingga elektroda V4 dan V5 terpasang langsung menempel pada dinding dada tepat di sela iga V di bawah lipatan inframamaria (bukan di atas jaringan payudara yang meredam voltase listrik jantung). Poin penutup yang masih masuk penilaian daftar tilik FKUI dan sering terlupa adalah melepas seluruh sadapan lalu membersihkan kembali sisa gel elektrolit pada dada serta pergelangan tangan/kaki pasien/OP hingga bersih dan rapi."
    }
  ]
};

export const RESEP_STATION: StationDefinition = {
  id: "resep",
  number: 12,
  title: "Penulisan Resep Rasional & Edukasi Terapi Farmakologis (Kurikulum 2024)",
  shortTitle: "Penulisan Resep",
  track: "Interpretasi & Tertulis",
  category: "Interpretasi & Resep",
  durationSec: 420,
  summary:
    "Skrining keselamatan pasien (alergi obat, interaksi, kontraindikasi, berat badan aktual, kehamilan, komorbiditas), penyusunan resep dokter rasional, lengkap, dan terbaca sesuai 8 butir Daftar Tilik Penulisan Resep FKUI Kurikulum 2024 TA 2026/2027 (pemilihan bentuk sediaan, pemilihan obat sesuai indikasi kausal vs simtomatik, perhitungan dosis mg/kgBB atau FTU, perhitungan jumlah obat sesuai lama terapi, cara pemberian spesifik OTM/OTT/OTH/topikal/oral, waktu pemberian, kelengkapan 7 unsur administratif dokter-pasien), serta edukasi obat 5 poin.",
  anatomyRigKind: "prescription_desk",
  requiresEssayReport: true,
  essayPromptLabel: "Blanko Penulisan Resep Dokter Lengkap (Kurikulum 2024 FKUI)",
  essayPlaceholder:
    "Tuliskan resep lengkap dan dapat dibaca mencakup:\n1. Inscriptio: Nama Dokter, SIP Dokter, Nama Tempat Praktik, Alamat Tempat Praktik, Kota & Tanggal\n2. Invocatio & Praescriptio: R/ Bentuk sediaan + Nama obat + Kekuatan dosis + Kemasan + Jumlah (Numero Romawi)\n3. Signatura & Subscriptio: S (frekuensi, jumlah sekali pakai, cara/lokasi spesifik mis. auric. sin. / ODS / u.e. applic part. dol., waktu pemberian p.c./a.n./p.r.n. atau habiskan) + Garis penutup & Paraf\n4. Pro: Nama Pasien, Umur Pasien, serta Keterangan lain yang perlu (BB wajib pada anak, alergi, kehamilan/komorbiditas, alamat)",
  tilikItems: [
    {
      id: "rx_01_salam_skrining",
      stepNumber: 1,
      label: "Salam, identifikasi pasien & skrining patient safety (alergi, BB, interaksi, kontraindikasi)",
      criteria:
        "Menyapa pasien, memverifikasi nama dan umur, serta melakukan skrining keselamatan pasien: riwayat alergi obat, berat badan aktual (wajib pada anak), kehamilan/menyusui, komorbiditas, dan potensi interaksi/kontraindikasi obat.",
      satisfiedByActions: [
        "salam_perkenalan",
        "verifikasi_identitas",
        "skrining_alergi_obat",
        "skrining_bb_komorbid_hamil"
      ]
    },
    {
      id: "rx_02_bentuk_sediaan",
      stepNumber: 2,
      label: "Memilih bentuk sediaan obat (BSO) yang tepat [Tilik #1 - Resep]",
      criteria:
        "Memilih bentuk sediaan obat yang paling sesuai dengan organ target dan kondisi pasien (tablet, sirup kering anak, guttae auriculares/OTT, eyedrop/guttae ophthalmicae & salep mata/OTM, atau krim topikal).",
      evaluatedFromEssay: true,
      essayKeywords: [
        "tab",
        "tablet",
        "caps",
        "kapsul",
        "syr",
        "sirup",
        "fl",
        "fls",
        "tube",
        "strip",
        "gtt",
        "guttae",
        "eyedrop",
        "tetes",
        "salep",
        "ung",
        "ointment",
        "oculenta",
        "krim",
        "cream"
      ]
    },
    {
      id: "rx_03_pemilihan_obat",
      stepNumber: 3,
      label: "Memilih obat yang tepat sesuai indikasi (kausal & simtomatik) [Tilik #2 - Resep]",
      criteria:
        "Memilih terapi kausal dan/atau simtomatik lini pertama yang rasional sesuai indikasi klinis serta bebas alergi, interaksi merugikan, dan kontraindikasi.",
      evaluatedFromEssay: true,
      essayKeywords: [
        "r/",
        "ofloxacin",
        "ofloksasin",
        "chloramphenicol",
        "kloramfenikol",
        "polymyxin",
        "atropine",
        "atropin",
        "cyclopentolate",
        "siklopentolat",
        "tropicamide",
        "tropikamid",
        "miconazole",
        "mikonazol",
        "ketoconazole",
        "ketokonazol",
        "clotrimazole",
        "klotrimazol",
        "terbinafine",
        "terbinafin",
        "cetirizine",
        "setirizin",
        "loratadine",
        "ferrous",
        "ferosus",
        "sulfas",
        "fumarate",
        "tambah darah",
        "folic",
        "folat",
        "amoxicillin",
        "amoksisilin",
        "paracetamol",
        "parasetamol",
        "amlodipine",
        "amlodipin",
        "ambroxol",
        "acetylcysteine",
        "asetilsistein"
      ]
    },
    {
      id: "rx_04_perhitungan_dosis",
      stepNumber: 4,
      label: "Menghitung dosis obat & menuliskan kekuatan sediaan dengan benar [Tilik #3 - Resep]",
      criteria:
        "Menghitung takaran dosis per kali dan per hari secara benar (termasuk 25-50 mg/kgBB/hari untuk Amoksisilin anak, konsentrasi % atau mg/mL sediaan tetes/salep/krim, serta 60 mg besi elemental + 400 mcg asam folat ibu hamil).",
      evaluatedFromEssay: true,
      essayKeywords: [
        "mg",
        "ml",
        "mcg",
        "%",
        "0,3%",
        "0.3%",
        "0,5%",
        "0.5%",
        "1%",
        "2%",
        "3,5",
        "3.5",
        "500",
        "300",
        "200",
        "250",
        "180",
        "125",
        "0,4",
        "0.4",
        "400",
        "10 g",
        "5 g",
        "10 mg",
        "5 mg",
        "30 mg",
        "60 ml"
      ]
    },
    {
      id: "rx_05_jumlah_lama_terapi",
      stepNumber: 5,
      label: "Menghitung jumlah obat sesuai lama pemberian obat (Numero Romawi) [Tilik #4 - Resep]",
      criteria:
        "Menentukan jumlah total obat dalam angka Romawi sesuai durasi terapi: obat kausatif minimal 5-10 hari harus habis, obat simtomatik minimal ~3 hari bila perlu (1 strip = 10 tab), krim topikal dihitung via FTU (1 FTU = 0,5 g), tetes mata 1 tetes = 0,05 mL, suplemen ANC 30 hari (No. XXX).",
      evaluatedFromEssay: true,
      essayKeywords: [
        "no.",
        "no ",
        "numero",
        "i",
        "ii",
        "iii",
        "v",
        "vi",
        "x",
        "xv",
        "xx",
        "xxx",
        "strip",
        "fl",
        "fls",
        "tube"
      ]
    },
    {
      id: "rx_06_cara_pemberian",
      stepNumber: 6,
      label: "Menentukan cara & lokasi pemberian obat yang tepat pada Signatura [Tilik #5 - Resep]",
      criteria:
        "Menuliskan cara pakai dan lokasi anatomis secara lengkap pada Signatura: oral (tab / Corig 5 mL / cth), OTT (gtt ... auric. sin. / AS / AD / ADS), OTM tetes & salep mata ditulis lengkap sisi matanya (gtt / applic OD / OS / ODS), krim kulit (S u.e. ... applic part. dol. / loc. dol.).",
      evaluatedFromEssay: true,
      essayKeywords: [
        "s ",
        "s.",
        "signa",
        "tab",
        "caps",
        "gtt",
        "applic",
        "auric",
        "sin",
        "ad",
        "as",
        "ads",
        "od",
        "os",
        "ods",
        "u.e",
        "ue",
        "u.c",
        "uc",
        "part",
        "loc",
        "corig",
        "cth"
      ]
    },
    {
      id: "rx_07_waktu_pemberian",
      stepNumber: 7,
      label: "Menentukan frekuensi & waktu pemberian obat yang tepat [Tilik #6 - Resep]",
      criteria:
        "Menuliskan frekuensi harian sesuai waktu paruh obat (1 dd / 2 dd / 3 dd / 4 dd) serta waktu pemberian spesifik (p.c. / a.c. / a.n. malam sebelum tidur untuk salep mata atau tablet besi / mane / p.r.n. jika demam, nyeri, atau gatal / keterangan harus dihabiskan untuk antibiotik).",
      evaluatedFromEssay: true,
      essayKeywords: [
        "dd",
        "1 dd",
        "2 dd",
        "3 dd",
        "4 dd",
        "pc",
        "p.c",
        "ac",
        "a.c",
        "an",
        "a.n",
        "prn",
        "p.r.n",
        "mane",
        "vesp",
        "habiskan",
        "dihabiskan",
        "malam",
        "demam",
        "nyeri",
        "gatal"
      ]
    },
    {
      id: "rx_08_kelengkapan_resep",
      stepNumber: 8,
      label: "Menulis resep lengkap & terbaca (7 unsur administratif dokter-pasien + R/ & paraf) [Tilik #7 - Resep]",
      criteria:
        "Mencantumkan lengkap 7 komponen administratif Daftar Tilik Kurikulum 2024: (1) nama dokter, (2) SIP dokter, (3) nama tempat praktik, (4) alamat tempat praktik beserta kota/tanggal, tanda R/ dan garis penutup + paraf, serta Pro mencakup (5) nama pasien, (6) umur pasien, dan (7) keterangan lain yang perlu (BB pada anak, alergi, kehamilan/komorbiditas).",
      evaluatedFromEssay: true,
      essayKeywords: [
        "dr.",
        "sip",
        "klinik",
        "praktik",
        "praktek",
        "puskesmas",
        "jl.",
        "jalan",
        "jakarta",
        "depok",
        "pro",
        "umur",
        "usia",
        "tahun",
        "bb",
        "kg",
        "alergi",
        "hamil",
        "paraf"
      ]
    },
    {
      id: "rx_09_edukasi_cara_durasi",
      stepNumber: 9,
      label: "Edukasi obat (1): nama obat, dosis, cara penggunaan, waktu & durasi terapi [Tilik #8a]",
      criteria:
        "Menjelaskan kepada pasien mengenai nama obat dan dosisnya, teknik penggunaan spesifik (cara tetes telinga/tetes-salep mata, batas oles krim antijamur, kocok sirup kering, atau cara minum Fe), waktu pemberian, serta durasi/lama terapi (antibiotik kausal harus habis vs simtomatik bila perlu).",
      satisfiedByActions: ["edukasi_cara_pakai_durasi"],
      mustComeAfterTilikIds: ["rx_01_salam_skrining"]
    },
    {
      id: "rx_10_edukasi_efek_samping",
      stepNumber: 10,
      label: "Edukasi obat (2): efek samping umum & langkah antisipasi bila obat terlewat [Tilik #8b]",
      criteria:
        "Menjelaskan efek samping umum yang mungkin timbul (mis. pandangan kabur/silau pada siklopegik + salep mata, tinja hitam pada zat besi, iritasi lokal, atau alergi) serta langkah antisipasi yang benar apabila jadwal pemberian obat terlewat tanpa menggandakan dosis.",
      satisfiedByActions: ["edukasi_efek_samping_penutup"],
      mustComeAfterTilikIds: ["rx_09_edukasi_cara_durasi"]
    }
  ],
  availableActions: [
    {
      id: "salam_perkenalan",
      label: "Salam & Perkenalan Diri kepada Pasien/Keluarga",
      shortLabel: "Salam & Perkenalan",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien/keluarga menyapa balik dengan ramah dan siap berkonsultasi."
    },
    {
      id: "verifikasi_identitas",
      label: "Konfirmasi Identitas Nama Lengkap, Umur & Alamat Pasien",
      shortLabel: "Verifikasi Identitas",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien/keluarga mengonfirmasi nama lengkap, umur, dan alamat tempat tinggal untuk kelengkapan administrasi resep."
    },
    {
      id: "skrining_alergi_obat",
      label: "Skrining Keselamatan Pasien: Tanyakan Riwayat Alergi Obat",
      shortLabel: "Skrining Alergi Obat",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Riwayat alergi obat pasien telah ditanyakan dan dikonfirmasi sebelum penyusunan resep."
    },
    {
      id: "skrining_bb_komorbid_hamil",
      label: "Skrining Berat Badan Aktual, Status Kehamilan/Menyusui, Komorbiditas & Obat Rutin",
      shortLabel: "Skrining BB, Hamil & Komorbid",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Data berat badan aktual, status kehamilan/menyusui, komorbiditas, serta obat rutin untuk mencegah interaksi/kontraindikasi telah dikonfirmasi."
    },
    {
      id: "informed_consent",
      label: "Jelaskan Diagnosis Kerja & Rencana Pemberian Terapi Farmakologis (Kausal & Simtomatik)",
      shortLabel: "Jelaskan Rencana Terapi",
      category: "komunikasi",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami diagnosis kerja serta rasional pemilihan obat kausal maupun simtomatik yang akan diresepkan."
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
        "Blanko resep dokter siap diisi lengkap mencakup 7 komponen administratif dokter-pasien, R/ Praescriptio, Signatura, garis penutup, dan paraf."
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
        "Pelanggaran keselamatan pasien (patient safety Kurikulum 2024): meresepkan obat tanpa skrining riwayat alergi, interaksi obat, kontraindikasi, dan berat badan aktual berisiko memicu reaksi hipersensitivitas fatal atau kesalahan dosis.",
      clinicalReadout:
        "Blanko resep langsung ditulis tanpa konfirmasi riwayat alergi maupun berat badan pasien."
    },
    {
      id: "edukasi_cara_pakai_durasi",
      label: "Edukasi Pasien (1): Nama Obat, Dosis, Cara Penggunaan Spesifik, Waktu Pemberian & Durasi Terapi",
      shortLabel: "Edukasi Cara Pakai & Durasi",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami nama setiap obat dan dosisnya, teknik pemakaian yang tepat, waktu pemberian, serta durasi terapi yang wajib dijalani."
    },
    {
      id: "edukasi_efek_samping_penutup",
      label: "Edukasi Pasien (2): Efek Samping Umum, Langkah Antisipasi Bila Obat Terlewat & Cek Pemahaman",
      shortLabel: "Edukasi Efek Samping & Terlewat",
      category: "penutup",
      sceneTarget: "chair_dialog",
      toolUsed: "none",
      clinicalReadout:
        "Pasien memahami efek samping umum yang mungkin timbul, langkah antisipasi bila pemberian obat terlewat tanpa menggandakan dosis, serta mampu mengulang kembali aturan pakai dengan benar."
    }
  ],
  cases: [
    {
      id: "rx-01",
      stationId: "resep",
      title: "Kasus KKD #1 - Otitis Eksterna Akut Telinga Kiri (Ny. Geely, 30 Tahun)",
      blindTitle: "Kasus #01: Nyeri Liang Telinga Kiri Pasca Berenang (Dewasa 30 Tahun)",
      patientName: "Ny. Geely",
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
        "Kasus Resmi KKD Penulisan Resep 1 TA 2026/2027 (Kasus 1): Ny. Geely, 30 tahun dengan otitis eksterna pada telinga kiri. Otoskopi aurikula sinistra: nyeri tarik aurikula (+), nyeri tekan tragus (+), kanalis akustikus eksternus sinistra hiperemis dan edematosa difus dengan sedikit sekret seromukopurulen, membran timpani intak. Aurikula dekstra normal. Alamat: Jl. Kimia No. 14, Jakarta Pusat.",
      doorInstruction:
        "Lakukan skrining keselamatan peresepan, tulis resep lengkap dan rasional untuk Ny. Geely (30 tahun) dengan otitis eksterna pada telinga kiri sesuai Daftar Tilik Kurikulum 2024 FKUI, lalu berikan edukasi 5 poin!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Ny. Geely, umur 30 tahun, alamat Jl. Kimia No. 14, Jakarta Pusat.",
        skrining_alergi_obat:
          "Pasien menyangkal adanya riwayat alergi obat, termasuk terhadap antibiotik kuinolon, kloramfenikol, maupun parasetamol.",
        skrining_bb_komorbid_hamil:
          "Berat badan aktual 56 kg, tidak sedang hamil atau menyusui, membran timpani kiri terkonfirmasi intak, tidak ada komorbiditas maupun obat rutin.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan nama dan dosis obat: tetes telinga antibiotik Ofloxacin 0,3% diteteskan pada telinga kiri (AS) 2 kali sehari 5 tetes selama 7 hari penuh (obat kausatif harus tuntas). Cara pakai OTT: cuci tangan, hangatkan botol di genggaman 1-2 menit agar tidak pusing/vertigo, miringkan kepala ke kanan (telinga kiri menghadap atas), tarik daun telinga ke belakang-atas (posterosuperior), teteskan tanpa ujung botol menyentuh kulit liang telinga, tahan posisi miring 3-5 menit, dan jaga telinga tetap kering. Tablet Paracetamol 500 mg diminum 3 kali sehari 1 tablet sesudah makan hanya bila nyeri (simtomatik, tidak harus habis).",
        edukasi_efek_samping_penutup:
          "Dijelaskan efek samping umum: rasa gatal ringan, perih sesaat, atau sensasi penuh di liang telinga setelah penetesan (segera kontrol bila bengkak meluas ke belakang telinga atau demam tinggi). Bila jadwal tetes terlewat, segera teteskan begitu ingat; bila sudah mendekati jadwal berikutnya, lewati dosis yang terlupa dan jangan menggandakan jumlah tetesan."
      },
      prescription: {
        weightKg: "56 kg",
        allergyHistory: "Tidak ada riwayat alergi obat; membran timpani kiri intak; tidak sedang hamil.",
        diagnosis: "Otitis Eksterna Difusa Akut Aurikula Sinistra (Telinga Kiri)",
        expectedDrugsSummary:
          "1. Antibiotik topikal obat tetes telinga (OTT / guttae auriculares): Ofloxacin 0,3% guttae auriculares fl. 5 mL No. I -> S 2 dd gtt V auric. sin. (atau AS, kausatif minimal 5-7 hari; alternatif Polymyxin B/Neomycin/Fludrocortisone atau Chloramphenicol tetes telinga karena MT intak).\n2. Analgesik oral simtomatik: Tablet Paracetamol 500 mg strip No. I (atau tab No. X, cukup ~3 hari) -> S 3 dd tab I p.c. p.r.n. nyeri (tidak harus habis).",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Ofloxacin 0,3% guttae auriculares fl. 5 mL No. I",
          "   S 2 dd gtt V auric. sin.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Tablet Paracetamol 500 mg strip No. I",
          "   S 3 dd tab I p.c. p.r.n. nyeri",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : Ny. Geely",
          "Umur  : 30 tahun (BB: 56 kg | Alergi: tidak ada)",
          "Alamat: Jl. Kimia No. 14, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional Otitis Eksterna Telinga Kiri untuk Ny. Geely (30 tahun) mencakup OTT antibiotik lokal Ofloxacin 0,3% guttae auriculares fl. 5 mL No. I (S 2 dd gtt V auric. sin. / AS selama 7 hari) dan analgesik simtomatik Tablet Paracetamol 500 mg strip No. I / tab No. X (S 3 dd tab I p.c. p.r.n. nyeri), dilengkapi 7 komponen administratif serta edukasi teknik penetesan telinga kiri.",
      vivaQuestion:
        "Jelaskan perbedaan prinsip durasi pemberian obat kausatif dibandingkan obat simtomatik serta mengapa Signatura obat tetes telinga wajib mencantumkan kode sisi telinga (AS / AD / ADS, bukan sekadar S u.e.)!",
      vivaAnswerKey:
        "Sesuai panduan KKD Farmasi FKUI, obat kausatif (seperti antibiotik) wajib diresepkan untuk durasi terapi penuh (minimal 5-7 hari) dan harus dihabiskan guna mengeradikasi kuman serta mencegah resistensi, sedangkan obat simtomatik (seperti parasetamol) diresepkan sekitar minimal 3 hari (1 strip = 10 tablet) dengan aturan p.r.n. (bila gejala muncul saja, tidak harus habis). Pada obat tetes telinga (OTT), menuliskan 'S u.e.' saja tidak menjelaskan organ maupun sisi telinga yang sakit; menuliskan 'auric. sin.' atau 'AS' (auricula sinistra) menjamin obat diteteskan tepat ke liang telinga kiri."
    },
    {
      id: "rx-02",
      stationId: "resep",
      title: "Kasus KKD #2 - Terapi Mata Pasca-Operasi: Tetes Mata + Salep Mata Antibiotik & Siklopegik (Tn. Tiguan, 65 Tahun)",
      blindTitle: "Kasus #02: Peresepan Antibiotik Topikal Ganda & Siklopegik Pasca-Operasi Mata Lansia",
      patientName: "Tn. Tiguan",
      age: 65,
      sex: "Laki-laki",
      dob: "08-03-1961",
      mrn: "RM-2026-41002",
      chiefComplaint:
        "Kontrol perawatan pasca-operasi mata bilateral membutuhkan resep antibiotik topikal (tetes mata untuk siang hari dan salep mata untuk malam sebelum tidur) serta tetes mata siklopegik.",
      vitals: {
        bp: "128/80 mmHg",
        hr: "74 x/menit",
        rr: "16 x/menit",
        temp: "36,6 C"
      },
      historyBrief:
        "Kasus Resmi KKD Penulisan Resep 1 TA 2026/2027 (Kasus 2): Tn. Tiguan, 65 tahun, membutuhkan antibiotik (tetes mata dan salep mata) serta siklopegik setelah operasi pada matanya. Pemeriksaan segmen anterior pasca-operasi tenang, kornea jernih, luka operasi tertutup baik; terapi topikal ditujukan mencegah infeksi sekunder, mengistirahatkan spasme badan siliar, dan mencegah sinekia posterior. Alamat: Jl. Raden Saleh No. 18, Jakarta Pusat.",
      doorInstruction:
        "Lakukan skrining alergi dan komorbiditas, susun resep lengkap untuk Tn. Tiguan (65 tahun) mencakup antibiotik tetes mata, antibiotik salep mata, dan siklopegik sesuai kaidah KKD FKUI, lalu edukasi urutan dan cara pemakaiannya!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Tiguan, umur 65 tahun, alamat Jl. Raden Saleh No. 18, Jakarta Pusat.",
        skrining_alergi_obat:
          "Pasien menyangkal adanya riwayat alergi obat, termasuk terhadap kloramfenikol, antibiotik kuinolon, maupun tetes mata atropin/siklopegik.",
        skrining_bb_komorbid_hamil:
          "Berat badan aktual 64 kg, tekanan intraokular pasca-operasi terpantau normal, tidak ada riwayat glaukoma sudut tertutup maupun retensi urin berat, dan tidak memakai obat mata lain.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan nama, dosis, dan urutan pemakaian 3 sediaan mata: (1) Tetes mata antibiotik Chloramphenicol 0,5% (5 mg/mL) diteteskan 4 kali sehari 1 tetes pada mata (ODS) di siang-sore hari; (2) Tetes mata siklopegik Atropine sulfate 1% diteteskan 2 kali sehari 1 tetes (ODS); (3) Salep mata antibiotik Chloramphenicol 1% dioleskan 1 kali sehari malam sebelum tidur (ante noctem / a.n.) sepanjang ~1 cm di sakus konjungtiva inferior agar bekerja semalaman tanpa mengaburkan penglihatan siang hari. Wajib cuci tangan, jangan sentuhkan ujung botol/tube ke bulu mata/kornea, beri jeda minimal 5 menit antar-dua tetes mata, dan tetes mata selalu diberikan lebih dulu sebelum salep mata; tekan sudut dalam mata (oklusi pungtum lakrimalis) 1 menit sesudah tetes Atropin.",
        edukasi_efek_samping_penutup:
          "Dijelaskan efek samping umum: siklopegik (Atropine 1%) melebarkan pupil sehingga mata terasa silau terhadap cahaya terang dan pandangan baca jarak dekat kabur sementara (disarankan memakai kacamata hitam di luar ruangan dan tidak mengemudi), sedangkan salep mata membuat pandangan buram sesaat sebelum tidur. Bila jadwal tetes mata terlewat, teteskan segera saat ingat tanpa meneteskan 2 tetes sekaligus."
      },
      prescription: {
        weightKg: "64 kg",
        allergyHistory: "Tidak ada riwayat alergi antibiotik topikal mata maupun siklopegik.",
        diagnosis: "Status Pasca-Operasi Mata (Profilaksis Infeksi & Sikloplegia Pasca-Bedah Okular)",
        expectedDrugsSummary:
          "1. Salep mata antibiotik: Chloramphenicol 1% salep mata (eye ointment / ung. ophth.) tube 3,5 g No. I -> S 1 dd applic ODS a.n. (malam sebelum tidur, tulis lengkap sisi mata OD/OS/ODS, jangan hanya S u.e.).\n2. Tetes mata antibiotik (OTM): Chloramphenicol 0,5% (5 mg/mL) eyedrop (guttae ophthalmicae) fl. 10 mL No. I -> S 4 dd gtt I ODS (1 tetes mata = 0,05 mL, 10 mL = 200 tetes).\n3. Tetes mata siklopegik: Atropine sulfate 1% eyedrop (guttae ophthalmicae) fl. 5 mL No. I (alternatif Cyclopentolate 1% atau Tropicamide 1%) -> S 2 dd gtt I ODS.",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Salep mata Chloramphenicol 1% tube 3,5 g No. I",
          "   S 1 dd applic ODS a.n.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Eyedrop Chloramphenicol 5 mg/mL fl. 10 mL No. I",
          "   S 4 dd gtt I ODS",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Eyedrop Atropine sulfate 1% fl. 5 mL No. I",
          "   S 2 dd gtt I ODS",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : Tn. Tiguan",
          "Umur  : 65 tahun (Alergi: tidak ada)",
          "Alamat: Jl. Raden Saleh No. 18, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional pasca-operasi mata Tn. Tiguan (65 tahun) sesuai panduan KKD FKUI: Salep mata Chloramphenicol 1% tube 3,5 g No. I (S 1 dd applic ODS a.n.), Eyedrop Chloramphenicol 5 mg/mL (0,5%) fl. 10 mL No. I (S 4 dd gtt I ODS), dan siklopegik Eyedrop Atropine sulfate 1% fl. 5 mL No. I (S 2 dd gtt I ODS), disertai edukasi jeda 5 menit antar-tetes mata, salep dipakai malam sebelum tidur, serta efek silau/kabur siklopegik.",
      vivaQuestion:
        "Mengapa pada pasien pasca-operasi mata dikombinasikan tetes mata antibiotik siang hari dengan salep mata antibiotik malam hari (a.n.), apa fungsi siklopegik, dan berapa volume standar 1 tetes mata?",
      vivaAnswerKey:
        "Tetes mata antibiotik nyaman digunakan berulang pada siang hari tanpa mengaburkan penglihatan, sedangkan salep mata memiliki waktu kontak kornea-konjungtiva yang jauh lebih panjang sehingga dioleskan malam sebelum tidur (ante noctem / a.n.) agar proteksi antibiotik bertahan sepanjang malam tanpa mengganggu aktivitas visual siang hari. Siklopegik (Atropine sulfate 1% / Cyclopentolate 1%) melumpuhkan sementara m. ciliaris dan melebarkan pupil (midriasis) untuk meredakan nyeri spasme siliar serta mencegah perlekatan iris ke lensa/IOL (sinekia posterior). Volume standar 1 tetes mata adalah 0,05 mL (1 mL sekitar 20 tetes)."
    },
    {
      id: "rx-03",
      stationId: "resep",
      title: "Kasus KKD #3 - Tinea Kruris Dewasa & Perhitungan Finger Tip Unit / FTU (Tn. Suzuki, 35 Tahun)",
      blindTitle: "Kasus #03: Ruam Merah Bersisik Gatal di Lipat Paha pada Pria Dewasa 35 Tahun",
      patientName: "Tn. Suzuki",
      age: 35,
      sex: "Laki-laki",
      dob: "14-07-1991",
      mrn: "RM-2026-41003",
      chiefComplaint:
        "Bercak kemerahan berbatas tegas yang sangat gatal di kedua lipat paha terutama saat berkeringat sejak 2 minggu lalu.",
      vitals: {
        bp: "120/78 mmHg",
        hr: "76 x/menit",
        rr: "16 x/menit",
        temp: "36,6 C"
      },
      historyBrief:
        "Kasus Resmi KKD Penulisan Resep 1 TA 2026/2027 (Kasus 3): Tn. Suzuki, 35 tahun dengan tinea kruris. Status dermatologis regio inguinalis bilateral: plak eritematosa berbatas tegas dengan tepi aktif papulovesikuler polisiklik, skuama halus, dan central healing (luas lesi total sekitar 2 FTU sekali oles). Pemeriksaan KOH 10% kerokan tepi lesi: hifa panjang bersekat (+). Alamat: Jl. Matraman Raya No. 45, Jakarta Timur.",
      doorInstruction:
        "Lakukan skrining alergi dan komorbiditas, hitung kebutuhan jumlah tube krim antijamur topikal menggunakan metode Finger Tip Unit (FTU), tuliskan resep lengkap untuk Tn. Suzuki (35 tahun), dan berikan edukasi!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Suzuki, umur 35 tahun, alamat Jl. Matraman Raya No. 45, Jakarta Timur.",
        skrining_alergi_obat:
          "Pasien menyangkal adanya riwayat alergi obat, baik terhadap antijamur golongan azol maupun antihistamin oral.",
        skrining_bb_komorbid_hamil:
          "Berat badan aktual 70 kg, tidak ada riwayat diabetes melitus maupun gangguan fungsi hati, tidak sedang mengonsumsi obat rutin, dan sering memakai celana ketat saat bekerja lapangan.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan nama, dosis, dan cara pakai: Krim Miconazole nitrate 2% dioleskan tipis merata 2 kali sehari (pagi dan malam sesudah mandi setelah lipat paha dikeringkan dengan handuk bersih tersendiri) mulai dari tengah lesi hingga 1-2 cm melampaui batas tepi lesi yang tampak sehat. Terapi antijamur kausal wajib dilanjutkan rutin minimal 2 minggu (14 hari, tetap dioleskan beberapa hari setelah bercak tampak sembuh agar spora jamur tuntas dan tidak kambuh). Tablet Cetirizine 10 mg diminum 1 kali sehari malam hari hanya bila gatal mengganggu. Gunakan pakaian dalam katun longgar dan jangan bertukar handuk.",
        edukasi_efek_samping_penutup:
          "Dijelaskan efek samping umum: krim Miconazole kadang menimbulkan rasa hangat/perih ringan lokal di awal pemakaian, sedangkan Cetirizine dapat menimbulkan kantuk ringan pada sebagian pasien. Bila jadwal oles krim terlewat, segera oleskan saat ingat tanpa mengoleskan berlapis tebal pada jadwal berikutnya."
      },
      prescription: {
        weightKg: "70 kg",
        allergyHistory: "Tidak ada riwayat alergi obat; tidak ada DM. Hindari krim kortikosteroid tunggal/kombinasi karena memperberat jamur (tinea incognito).",
        diagnosis: "Tinea Kruris Regio Inguinalis Bilateral",
        expectedDrugsSummary:
          "1. Antijamur topikal kausal (DOEN/Fornas/PPK): Krim Miconazole nitrate 2% tube 10 g No. III (atau No. II-III; alternatif Krim Ketoconazole 2% tube 10 g No. II-III / Clotrimazole 1% / Terbinafine 1%) -> S u.e. 2 dd applic part. dol. (atau loc. dol.). Perhitungan FTU: 1 FTU = 0,5 g; luas lesi ~2 FTU = 1 g per kali oles x 2 kali/hari x 14 hari = 28 g -> tube 10 g No. III (atau 1 FTU = 0,5 g x 2 x 14 hari = 14 g -> tube 10 g No. II).\n2. Antihistamin oral simtomatik bila sangat gatal (opsional rasional): Tablet Cetirizine 10 mg strip No. I (tab No. X) -> S 1 dd tab I p.c. p.r.n. gatal.",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Krim Miconazole nitrate 2% tube 10 g No. III",
          "   S u.e. 2 dd applic part. dol.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Tablet Cetirizine 10 mg strip No. I",
          "   S 1 dd tab I p.c. p.r.n. gatal",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : Tn. Suzuki",
          "Umur  : 35 tahun (BB: 70 kg | Alergi: tidak ada)",
          "Alamat: Jl. Matraman Raya No. 45, Jakarta Timur"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional Tinea Kruris untuk Tn. Suzuki (35 tahun): antijamur topikal Krim Miconazole nitrate 2% tube 10 g No. III (S u.e. 2 dd applic part. dol. selama 14 hari berdasarkan perhitungan Finger Tip Unit 1 FTU = 0,5 g) disertai antipruritus simtomatik Tablet Cetirizine 10 mg strip No. I (S 1 dd tab I p.c. p.r.n. gatal), tanpa kortikosteroid topikal.",
      vivaQuestion:
        "Bagaimana cara menghitung jumlah tube krim topikal menggunakan metode Finger Tip Unit (FTU) dan Rule of Nine sesuai catatan tutorial KKD Penulisan Resep FKUI?",
      vivaAnswerKey:
        "Ada dua cara menghitung kebutuhan gram sediaan semisolid topikal (krim/salep): (1) Metode Finger Tip Unit (FTU), di mana 1 FTU (krim sepanjang ruas ujung jari telunjuk dewasa dari lipatan distal ke ujung jari) setara 0,5 gram dan menutup area kulit seluas ~2 telapak tangan dewasa; misalnya lesi membutuhkan 2 FTU sekali oles = 1 gram, dipakai 2 kali sehari selama 14 hari = 28 gram, sehingga dibutuhkan 3 tube kemasan 10 gram (tube 10 g No. III). (2) Metode Rule of Nine untuk lesi luas, di mana tiap sekitar 3% luas permukaan tubuh membutuhkan ~1 gram krim sekali oles."
    },
    {
      id: "rx-04",
      stationId: "resep",
      title: "Kasus KKD #4 - Suplementasi Zat Besi & Asam Folat pada Kehamilan (Nn. Marry, 28 Tahun)",
      blindTitle: "Kasus #04: Kunjungan Antenatal Rutin Suplementasi Besi & Folat Ibu Hamil 28 Tahun",
      patientName: "Nn. Marry",
      age: 28,
      sex: "Perempuan",
      dob: "22-05-1998",
      mrn: "RM-2026-41004",
      chiefComplaint:
        "Kunjungan pemeriksaan kehamilan rutin untuk mendapatkan resep suplementasi zat besi dan asam folat bulanan (30 hari).",
      vitals: {
        bp: "112/72 mmHg",
        hr: "80 x/menit",
        rr: "18 x/menit",
        temp: "36,6 C"
      },
      historyBrief:
        "Kasus Resmi KKD Penulisan Resep 1 TA 2026/2027 (Kasus 4): Nn. Marry, 28 tahun membutuhkan suplementasi zat besi dan asam folat untuk kehamilannya. Kehamilan G1P0A0 usia gestasi 14 minggu, konjungtiva merah muda, Hb 11,6 g/dL (profilaksis anemia defisiensi besi dan defek tuba neuralis selama 1 bulan / 30 hari hingga jadwal kontrol ANC berikutnya). Alamat: Jl. Diponegoro No. 31, Jakarta Pusat.",
      doorInstruction:
        "Lakukan skrining alergi, usia kehamilan, dan obat/minuman rutin, susun resep lengkap suplementasi zat besi dan asam folat 30 hari untuk Nn. Marry (28 tahun) sesuai DOEN/Fornas & Kurikulum 2024 FKUI, serta berikan edukasi lengkap!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Nn. Marry, umur 28 tahun, alamat Jl. Diponegoro No. 31, Jakarta Pusat.",
        skrining_alergi_obat:
          "Pasien menyangkal adanya riwayat alergi obat, termasuk terhadap sediaan zat besi, asam folat, maupun suplemen vitamin lainnya.",
        skrining_bb_komorbid_hamil:
          "Berat badan aktual 55 kg, sedang hamil G1P0A0 usia gestasi 14 minggu, tidak ada riwayat talasemia/hemokromatosis; pasien biasa minum teh manis pagi hari dan belum mengonsumsi obat rutin lain.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan nama, dosis, waktu, dan cara minum selama 30 hari penuh hingga kontrol ANC bulan depan: Tablet Ferrous sulfate (Sulfas ferosus) 300 mg (setara 60 mg besi elemental) diminum 1 kali sehari 1 tablet pada malam hari menjelang tidur (ante noctem) dengan air putih atau air jeruk (vitamin C membantu penyerapan besi) serta mengurangi rasa mual; JANGAN diminum bersamaan dengan teh, kopi, susu, atau tablet kalsium/antasida (beri jarak minimal 2 jam karena menghambat absorpsi besi). Tablet Folic acid (Asam folat) 0,4 mg (400 mcg) diminum 1 kali sehari 1 tablet sesudah makan.",
        edukasi_efek_samping_penutup:
          "Dijelaskan efek samping umum zat besi yang wajar agar pasien tidak panik: warna tinja (BAB) akan berubah menjadi hitam kehijauan gelap yang normal dan tidak berbahaya, serta kadang muncul mual ringan atau sembelit/konstipasi (atasi dengan perbanyak air putih, sayur, dan buah). Bila lupa minum pada malam hari, segera minum keesokan paginya saat ingat; bila baru ingat mendekati jadwal malam berikutnya, lewati dosis yang terlupa dan jangan minum 2 tablet besi sekaligus."
      },
      prescription: {
        weightKg: "55 kg",
        allergyHistory: "Tidak ada alergi obat; hamil G1P0A0 14 minggu. Hindari interaksi zat besi dengan tanin (teh/kopi), susu, dan kalsium.",
        diagnosis: "Kehamilan Normal G1P0A0 Hamil 14 Minggu (Suplementasi Antenatal Zat Besi & Asam Folat)",
        expectedDrugsSummary:
          "1. Suplemen zat besi (DOEN/Fornas): Tablet Ferrous sulfate (Sulfas ferosus) 300 mg (setara ~60 mg besi elemental; atau 200 mg) No. XXX -> S 1 dd tab I a.n. (malam sebelum tidur untuk meminimalkan mual).\n2. Suplemen asam folat (DOEN/Fornas): Tablet Folic acid (Asam folat) 0,4 mg (400 mcg; atau sediaan Fornas 1 mg) No. XXX -> S 1 dd tab I p.c.\n(Alternatif DOEN program nasional yang juga valid: Tablet Tambah Darah kombinasi Ferrous fumarate 180 mg [setara 60 mg Fe elemental] + Folic acid 0,4 mg tab No. XXX -> S 1 dd tab I a.n.).",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Tablet Ferrous sulfate 300 mg No. XXX",
          "   S 1 dd tab I a.n.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Tablet Folic acid 0,4 mg No. XXX",
          "   S 1 dd tab I p.c.",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : Nn. Marry",
          "Umur  : 28 tahun (Hamil 14 minggu, BB: 55 kg)",
          "Alamat: Jl. Diponegoro No. 31, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional suplementasi kehamilan 30 hari untuk Nn. Marry (28 tahun): Tablet Ferrous sulfate (Sulfas ferosus) 300 mg No. XXX (S 1 dd tab I a.n.) dan Tablet Folic acid (Asam folat) 0,4 mg No. XXX (S 1 dd tab I p.c.) atau sediaan kombinasi Tablet Tambah Darah No. XXX, disertai edukasi larangan minum bersama teh/kopi/susu serta informasi perubahan warna feses menjadi hitam yang normal.",
      vivaQuestion:
        "Mengapa tablet zat besi (Sulfas ferosus) pada ibu hamil dianjurkan diminum malam hari menjelang tidur dengan air putih/jeruk, interaksi makanan apa yang harus dihindari, dan efek samping apa yang wajib diedukasikan di awal?",
      vivaAnswerKey:
        "Minum tablet besi pada malam hari menjelang tidur (ante noctem) menekan keluhan mual epigastrik yang sering dialami ibu hamil; air jeruk (asam askorbat/vitamin C) mereduksi Fe3+ menjadi Fe2+ yang lebih mudah diserap duodenum. Sebaliknya tanin/polifenol dalam teh dan kopi serta kalsium dalam susu/antasida membentuk kompleks kelat tak larut yang menurunkan absorpsi besi secara drastis. Pasien wajib diedukasi bahwa feses berwarna hitam gelap akibat sisa besi tak terserap adalah hal normal agar pasien tidak menghentikan suplemen."
    },
    {
      id: "rx-05",
      stationId: "resep",
      title: "Kasus KKD #5 - Faringitis Bakteri Dewasa: Terapi Kausatif vs Simtomatik (Tn. Berry, 27 Tahun)",
      blindTitle: "Kasus #05: Nyeri Tenggorokan & Demam 4 Hari pada Pria Dewasa 27 Tahun",
      patientName: "Tn. Berry",
      age: 27,
      sex: "Laki-laki",
      dob: "19-10-1999",
      mrn: "RM-2026-41005",
      chiefComplaint:
        "Nyeri tenggorokan terutama saat menelan disertai demam selama 4 hari sebelum datang ke klinik, tanpa batuk maupun pilek.",
      vitals: {
        bp: "118/76 mmHg",
        hr: "88 x/menit",
        rr: "18 x/menit",
        temp: "38,4 C"
      },
      historyBrief:
        "Kasus Resmi KKD Penulisan Resep 1 TA 2026/2027 (Kasus 5): Setelah pemeriksaan, Tn. Berry, 27 tahun didiagnosis faringitis bakteri. Pasien mengeluh nyeri tenggorokan dan demam selama 4 hari sebelum datang ke klinik. Pemeriksaan orofaring: dinding faring posterior dan tonsil hiperemis dengan eksudat putih kekuningan, pembesaran KGB servikal anterior nyeri tekan (+), batuk (-) [Skor Centor = 4]. Alamat: Jl. Percetakan Negara No. 12, Jakarta Pusat.",
      doorInstruction:
        "Lakukan skrining alergi antibiotik dan komorbiditas, tuliskan resep lengkap terapi kausatif dan simtomatik untuk Tn. Berry (27 tahun) dengan faringitis bakteri sesuai Daftar Tilik Kurikulum 2024 FKUI, serta berikan edukasi 5 poin!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Berry, umur 27 tahun, alamat Jl. Percetakan Negara No. 12, Jakarta Pusat.",
        skrining_alergi_obat:
          "Pasien menegaskan TIDAK ADA riwayat alergi obat, termasuk terhadap antibiotik golongan Penisilin/Amoksisilin maupun Parasetamol.",
        skrining_bb_komorbid_hamil:
          "Berat badan aktual 65 kg, fungsi hati dan ginjal baik, tidak ada komorbiditas kronis maupun konsumsi obat rutin.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan nama, dosis, waktu, dan durasi kedua obat: (1) Obat kausatif antibiotik Tablet Amoxicillin 500 mg diminum 3 kali sehari 1 tablet tiap 8 jam sesudah makan dan WAJIB DIHABISKAN seluruhnya (10 hari untuk eradikasi tuntas bakteri Streptococcus serta mencegah komplikasi demam reumatik dan resistensi kuman) meskipun demam atau nyeri tenggorok sudah membaik dalam 2-3 hari; (2) Obat simtomatik Tablet Paracetamol 500 mg diminum 3 kali sehari 1 tablet sesudah makan HANYA bila demam atau nyeri tenggorokan (tidak harus dihabiskan bila gejala sudah hilang).",
        edukasi_efek_samping_penutup:
          "Dijelaskan efek samping umum Amoxicillin seperti mual ringan atau BAB agak lembek, serta tanda bahaya reaksi alergi obat (ruam gatal kemerahan di kulit atau bengkak bibir/kelopak mata -> segera hentikan obat dan kembali ke fasilitas kesehatan). Bila jadwal antibiotik terlewat, segera minum begitu ingat; namun bila sudah hampir tiba waktu minum berikutnya, lewati dosis yang terlupa dan jangan menggandakan menjadi 2 tablet sekaligus."
      },
      prescription: {
        weightKg: "65 kg",
        allergyHistory: "Tidak ada riwayat alergi golongan Penisilin/Beta-laktam maupun Parasetamol.",
        diagnosis: "Faringitis Bakterial Akut (Suspek Streptococcus beta-hemolyticus Grup A)",
        expectedDrugsSummary:
          "1. Antibiotik kausal lini pertama (PPK Kemenkes/DOEN/Fornas): Tablet Amoxicillin 500 mg No. XXX (3 x 500 mg/hari selama 10 hari penuh untuk eradikasi GAS; atau minimal 5-10 hari No. XV - XXX, wajib keterangan dihabiskan) -> S 3 dd tab I p.c. habiskan.\n2. Antipiretik-analgesik simtomatik: Tablet Paracetamol 500 mg strip No. I (tab No. X, untuk ~3 hari bila perlu) -> S 3 dd tab I p.c. p.r.n. demam / nyeri tenggorokan.",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Tablet Amoxicillin 500 mg No. XXX",
          "   S 3 dd tab I p.c. (habiskan)",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Tablet Paracetamol 500 mg strip No. I",
          "   S 3 dd tab I p.c. p.r.n. demam / nyeri",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : Tn. Berry",
          "Umur  : 27 tahun (BB: 65 kg | Alergi: tidak ada)",
          "Alamat: Jl. Percetakan Negara No. 12, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional Faringitis Bakteri untuk Tn. Berry (27 tahun): terapi kausatif Tablet Amoxicillin 500 mg No. XXX (S 3 dd tab I p.c. habiskan selama 10 hari) dan terapi simtomatik Tablet Paracetamol 500 mg strip No. I / tab No. X (S 3 dd tab I p.c. p.r.n. demam/nyeri, tidak harus habis), disertai skrining alergi penisilin dan edukasi 5 poin.",
      vivaQuestion:
        "Mengapa frekuensi pemberian Amoksisilin ditetapkan 3 kali sehari (3 dd) dan bagaimana penulisan aturan pakai serta jumlah tablet yang membedakan Amoksisilin (kausatif) dari Parasetamol (simtomatik) pada kasus ini?",
      vivaAnswerKey:
        "Amoksisilin memiliki waktu paruh eliminasi pendek sehingga bekerja optimal menjaga kadar di atas MIC (time-dependent killing) bila dibagi setiap 8 jam (24 jam dibagi interval 8 jam = 3 kali sehari / S 3 dd). Sebagai obat kausatif faringitis Streptococcus Grup A, Amoksisilin diresepkan cukup untuk durasi terapi penuh (5-10 hari, standar eradikasi GAS 10 hari = No. XXX) dan diberi keterangan 'habiskan'. Sebaliknya Parasetamol sebagai obat simtomatik cukup diresepkan minimal ~3 hari (1 strip = 10 tablet, strip No. I / tab No. X) dengan penanda 'p.r.n. demam/nyeri' dan dihentikan bila gejala sudah hilang."
    },
    {
      id: "rx-06",
      stationId: "resep",
      title: "Pengayaan Pediatrik - Faringotonsilitis Bakterial Anak BB 20 kg (Perhitungan mg/kgBB & Sendok Takar Corig)",
      blindTitle: "Kasus #06: Demam Tinggi & Nyeri Menelan 4 Hari pada Anak Usia 5 Tahun",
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
        "Pemeriksaan orofaring: tonsil T2-T2 hiperemis terang disertai eksudat detritus putih kekuningan di kripta tonsil, petekie palatum (+), limfadenopati servikal anterior bilateral nyeri tekan (+), batuk (-), paru vesikuler bersih (Skor McIsaac = 4, Faringotonsilitis Bakterial Grup A Streptococcus). Anak belum bisa menelan tablet. Alamat: Jl. Kramat Sentiong No. 22, Jakarta Pusat.",
      doorInstruction:
        "Tanyakan berat badan aktual dan riwayat alergi anak kepada ibunya, hitung dosis obat berbasis berat badan (25-50 mg/kgBB/hari) beserta jumlah botol yang tepat, cantumkan BB pada Pro, tuliskan resep lengkap, dan edukasi ibu pasien!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi oleh ibunya: An. Bima Pratama, umur 5 tahun, alamat Jl. Kramat Sentiong No. 22, Jakarta Pusat.",
        skrining_alergi_obat:
          "Ibu pasien menyatakan An. Bima tidak memiliki riwayat alergi obat, baik terhadap antibiotik golongan Penisilin/Amoksisilin maupun Parasetamol.",
        skrining_bb_komorbid_hamil:
          "Berat badan aktual An. Bima ditimbang hari ini = 20 kg (wajib dicantumkan pada bagian Pro resep anak!). Anak belum dapat menelan tablet/kapsul sehingga membutuhkan sediaan sirup, tanpa komorbiditas lain.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan kepada Ibu pasien bahwa sirup kering Amoxicillin 250 mg/5 mL (atau 125 mg/5 mL 2 sendok takar) yang telah direkonstitusi air matang di apotek wajib DIKOCOK DAHULU setiap sebelum diminum, diberikan menggunakan sendok takar asli bawaan obat 5 mL (Corig) tiap 8 jam (3 kali sehari) sesudah makan dan WAJIB DIHABISKAN sesuai durasi terapi meskipun demam sudah turun. Sirup Paracetamol 250 mg/5 mL diberikan 1 sendok takar obat (5 mL) tiap 6-8 jam hanya bila demam >= 38 C atau anak kesakitan menelan.",
        edukasi_efek_samping_penutup:
          "Dijelaskan efek samping ringan Amoxicillin seperti BAB agak lembek/mual ringan, serta tanda bahaya alergi (ruam gatal seluruh tubuh atau bengkak bibir -> hentikan obat dan segera ke IGD); batas simpan suspensi rekonstitusi Amoxicillin maksimal 7-14 hari di tempat sejuk; bila dosis terlewat segera berikan saat ingat tanpa menggandakan takaran."
      },
      prescription: {
        weightKg: "20 kg",
        allergyHistory: "Tidak ada riwayat alergi obat golongan Penisilin/Beta-laktam maupun Parasetamol.",
        diagnosis: "Faringotonsilitis Bakterial Akut pada Anak Usia 5 Tahun (BB 20 kg)",
        expectedDrugsSummary:
          "1. Antibiotik kausal sirup kering anak: Amoxicillin dosis 25-50 mg/kgBB/hari dibagi 3x -> untuk BB 20 kg = 500-1000 mg/hari -> dipilih bulat 3 x 250 mg/hari (750 mg/hari = 37,5 mg/kgBB/hari). Dengan sediaan sirup kering 250 mg/5 mL fl. 60 mL = 1 sendok takar asli 5 mL (Corig I / cth I) x 3/hari = 15 mL/hari (untuk 10 hari = 150 mL -> fl. 60 mL No. III; atau bila sirup kering 125 mg/5 mL diberikan S 3 dd Corig II).\n2. Antipiretik/analgesik simtomatik: Sirup Paracetamol 250 mg/5 mL fl. 60 mL No. I (dosis 10-15 mg/kgBB/kali = 200-300 mg/kali -> 250 mg = 5 mL / Corig I) -> S 3 dd Corig I (5 mL) p.c. p.r.n. demam.",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Sirup kering Amoxicillin 250 mg/5 mL fl. 60 mL No. III",
          "   S 3 dd Corig I (5 mL) p.c. harus dihabiskan (kocok dahulu)",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Sirup Paracetamol 250 mg/5 mL fl. 60 mL No. I",
          "   S 3 dd Corig I (5 mL) p.c. p.r.n. demam / nyeri",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : An. Bima Pratama",
          "Umur  : 5 tahun (BB: 20 kg)",
          "Alamat: Jl. Kramat Sentiong No. 22, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional pediatrik (BB 20 kg wajib dicantumkan di Pro): Sirup kering Amoxicillin 250 mg/5 mL fl. 60 mL No. III dengan S 3 dd Corig I (5 mL) p.c. harus dihabiskan 10 hari (37,5 mg/kgBB/hari; 150 mL -> 3 botol @ 60 mL) serta Sirup Paracetamol 250 mg/5 mL fl. 60 mL No. I dengan S 3 dd Corig I (5 mL) p.c. p.r.n. demam, disertai edukasi kocok dahulu dan sendok takar bawaan obat.",
      vivaQuestion:
        "Apa arti singkatan 'Corig' pada penulisan resep sirup anak di modul KKD FKUI, mengapa lebih dianjurkan daripada sendok teh rumah tangga, dan berapa rentang dosis Amoksisilin anak?",
      vivaAnswerKey:
        "Corig (cochlear originale) adalah sendok takar obat asli bawaan kemasan pabrik yang terkalibrasi tepat 5 mL (berbeda dengan sendok teh makan rumah tangga yang volumenya bervariasi 2-4 mL sehingga berisiko underdose; cth = 5 mL, C = 15 mL). Rentang dosis Amoksisilin anak adalah 25-50 mg/kgBB/hari dibagi dalam 3 kali pemberian, kemudian dibulatkan ke takaran sendok 5 mL yang berada aman di dalam rentang dosis tersebut."
    },
    {
      id: "rx-07",
      stationId: "resep",
      title: "Pengayaan Patient Safety Lansia - Hipertensi Derajat I + ISPA Viral dengan Alergi NSAID (Tn. Hendra, 67 Tahun)",
      blindTitle: "Kasus #07: Batuk Berdahak, Pilek Ringan & Tekanan Darah Tinggi pada Pasien Lansia",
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
        "Lakukan skrining alergi, interaksi, dan kontraindikasi secara cermat, lalu susun resep lengkap yang aman dan rasional untuk pasien lansia dengan Hipertensi Derajat I dan ISPA viral akut ini beserta edukasinya!",
      findingsByAction: {
        verifikasi_identitas:
          "Identitas pasien terkonfirmasi: Tn. Hendra Wijaya, umur 67 tahun, alamat Jl. Cikini IV No. 9, Jakarta Pusat.",
        skrining_alergi_obat:
          "PENTING: Pasien memiliki riwayat alergi obat golongan NSAID (angioedema kelopak mata pasca minum Ibuprofen/Natrium Diklofenak)! Tidak ada alergi terhadap Parasetamol, Amlodipin, maupun Ambroksol.",
        skrining_bb_komorbid_hamil:
          "Berat badan aktual 68 kg, komorbiditas Hipertensi Derajat I belum minum obat rutin, fungsi ginjal baik, dan tidak ada riwayat asma bronkial.",
        edukasi_cara_pakai_durasi:
          "Dijelaskan Tablet Amlodipine 5 mg diminum rutin 1 kali sehari setiap pagi sesudah makan selama 30 hari tanpa putus walau tengkuk sudah tidak pegal; Tablet Ambroxol 30 mg diminum 3 kali sehari sesudah makan disertai banyak minum air hangat untuk mengencerkan dahak; Tablet Paracetamol 500 mg diminum hanya bila demam/nyeri kepala. Dijelaskan tidak perlu antibiotik karena ISPA virus serta wajib menghindari obat flu bebas berdekongestan (pseudoefedrin) dan obat nyeri golongan NSAID.",
        edukasi_efek_samping_penutup:
          "Dijelaskan kemungkinan efek samping umum Amlodipine berupa pusing ringan di awal atau bengkak ringan pergelangan kaki, serta Ambroxol berupa mual ringan. Bila lupa minum obat hipertensi pada hari yang sama segera minum saat ingat, namun bila baru ingat keesokan harinya lewati dosis yang terlupa dan jangan menggandakan menjadi 2 tablet."
      },
      prescription: {
        weightKg: "68 kg",
        allergyHistory: "Alergi golongan NSAID (angioedema palpebra terhadap Ibuprofen). Kontraindikasi relatif dekongestan simpatomimetik oral (pseudoefedrin/fenilpropanolamin) karena menaikkan tekanan darah.",
        diagnosis: "Hipertensi Esensial Derajat I + Rinofaringitis / ISPA Viral Akut pada Lansia",
        expectedDrugsSummary:
          "1. Antihipertensi lini pertama lansia CCB dihidropiridin: Tablet Amlodipine 5 mg No. XXX -> S 1 dd tab I mane p.c. (tidak memicu batuk kering seperti ACE-inhibitor saat evaluasi batuk).\n2. Mukolitik simtomatik: Tablet Ambroxol 30 mg No. XV (atau Kapsul N-Acetylcysteine 200 mg No. XV) -> S 3 dd tab I p.c.\n3. Analgesik/antipiretik aman non-NSAID: Tablet Paracetamol 500 mg strip No. I (tab No. X) -> S 3 dd tab I p.c. p.r.n. demam/nyeri. Tanpa antibiotik, tanpa NSAID, dan tanpa dekongestan simpatomimetik oral.",
        samplePrescription: [
          "dr. Pratama Wijaya",
          "SIP: 446/0182/SIP-DOK/DKI/2026",
          "Klinik Pratama Salemba Sehat",
          "Jl. Salemba Raya No. 6, Jakarta Pusat",
          "Jakarta, 7 Desember 2026",
          "",
          "R/ Tablet Amlodipine 5 mg No. XXX",
          "   S 1 dd tab I mane p.c.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Tablet Ambroxol 30 mg No. XV",
          "   S 3 dd tab I p.c.",
          "------------------------------------------------- (paraf)",
          "",
          "R/ Tablet Paracetamol 500 mg strip No. I",
          "   S 3 dd tab I p.c. p.r.n. demam / nyeri kepala",
          "------------------------------------------------- (paraf)",
          "",
          "Pro   : Tn. Hendra Wijaya",
          "Umur  : 67 tahun (BB: 68 kg | Alergi: Ibuprofen/NSAID)",
          "Alamat: Jl. Cikini IV No. 9, Jakarta Pusat"
        ].join("\n")
      },
      expectedSummary:
        "Resep rasional lansia dengan Hipertensi Derajat I, ISPA viral akut, dan alergi NSAID: Tablet Amlodipine 5 mg No. XXX (S 1 dd tab I mane p.c.), Tablet Ambroxol 30 mg No. XV (S 3 dd tab I p.c.), dan Tablet Paracetamol 500 mg strip No. I (S 3 dd tab I p.c. p.r.n.), sambil menghindari NSAID, dekongestan simpatomimetik oral, dan antibiotik.",
      vivaQuestion:
        "Mengapa pada pasien lansia hipertensi yang datang dengan ISPA ini Anda wajib mencantumkan riwayat alergi pada Pro resep, menghindari kombinasi obat flu berdekongestan, serta memilih Amlodipine dibandingkan Captopril?",
      vivaAnswerKey:
        "Sesuai butir ke-7 Daftar Tilik Kurikulum 2024, keterangan penting pasien seperti riwayat alergi obat dan komorbiditas dicantumkan pada resep sebagai lapis pengaman skrining farmasis (patient safety). Dekongestan simpatomimetik oral (pseudoefedrin/fenilpropanolamin) memicu vasokonstriksi alfa-adrenergik yang dapat melonjakkan tekanan darah pada hipertensi. CCB (Amlodipine 1x/hari) dipilih karena efektif pada lansia, meningkatkan kepatuhan, dan bebas efek samping batuk kering bradikinin yang dimiliki ACE-inhibitor (Captopril)."
    }
  ]
};
