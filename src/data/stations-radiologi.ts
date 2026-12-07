import type { StationDefinition } from "@/types/osce";

export const RADIOLOGI_STATION: StationDefinition = {
  "id": "radiologi",
  "number": 1,
  "title": "Interpretasi & Pelaporan Radiologi (Toraks & Muskuloskeletal)",
  "shortTitle": "Radiologi Sinar-X",
  "track": "Interpretasi & Tertulis",
  "category": "Interpretasi & Resep",
  "durationSec": 420,
  "summary": "Skrining indikasi/kontraindikasi sinar-X, verifikasi 6 komponen surat permintaan radiologi, pemasangan film sesuai orientasi marker R/L di iluminator PACS, serta pelaporan esai sistematis Syair Final FKUI pada 26 kasus foto polos toraks, muskuloskeletal, dan abdomen.",
  "anatomyRigKind": "radiology_lightbox",
  "requiresEssayReport": true,
  "essayPromptLabel": "Lembar Esai Pelaporan Radiologi (Sesuai Syair Final & Daftar Tilik FKUI)",
  "essayPlaceholder": "Tulis ringkas sesuai Syair Final & tilik FKUI: (1) Identitas, modalitas X-ray, proyeksi PA/AP/Lateral & posisi; (2) Kelayakan baca PIRA (Penetrasi, Inspirasi, Rotasi, Angulasi klavikula) / Rule of Twos & validitas CTR; (3) Evaluasi anatomis sistematis (Toraks: Jantung-CTR, Aorta, Trakea, Mediastinum, Hilus, Corakan vaskular, Paru, Diafragma, Sinus kostofrenikus, Tulang & jaringan lunak | Tulang: Alignment, Densitas, Celah sendi, Kelainan tulang/intak, Jaringan lunak); (4) Kesan Akhir & DDx singkat...",
  "tilikItems": [
    {
      "id": "rad_01_salam_identitas",
      "stepNumber": 1,
      "label": "Salam, identifikasi pasien, skrining sinar-X & cek 6 komponen surat permintaan",
      "criteria": "Menyapa, memperkenalkan diri, memverifikasi nama & tanggal lahir pasien, mengecek 6 komponen surat permintaan radiologi (nama, umur, alamat/telepon pasien, klinis/indikasi, nama/telepon dokter, jenis & posisi foto), menjelaskan indikasi/kontraindikasi sinar-X (kehamilan), serta meminta informed consent.",
      "satisfiedByActions": [
        "salam_perkenalan",
        "verifikasi_identitas",
        "cek_formulir_permintaan",
        "informed_consent"
      ]
    },
    {
      "id": "rad_02_pasang_film",
      "stepNumber": 2,
      "label": "Cuci tangan & pasang film di iluminator sesuai marker R/L",
      "criteria": "Mencuci tangan 6 langkah WHO lalu memasang film di iluminator sesuai orientasi anatomis marker R/L (kanan pasien di kiri pemeriksa, tidak terbalik) dengan memahami densitas udara (radiolusen) hingga cairan/jaringan lunak dan tulang (radioopak).",
      "satisfiedByActions": [
        "cuci_tangan_awal",
        "pasang_film_lightbox"
      ],
      "requiresHandwashBefore": true,
      "requiresConsentBefore": true,
      "mustComeAfterTilikIds": [
        "rad_01_salam_identitas"
      ]
    },
    {
      "id": "rad_03_pembuka_proyeksi",
      "stepNumber": 3,
      "label": "Identitas, Modalitas & Proyeksi Foto (PA/AP/Lateral) [Esai]",
      "criteria": "Menyebutkan identitas pasien/tanggal pemeriksaan (Syair Final), modalitas X-ray foto polos & regio anatomis, proyeksi/lapang pandang (PA/AP/Lateral), serta posisi pemeriksaan (erect/berdiri atau supine/telentang).",
      "evaluatedFromEssay": true,
      "essayKeywords": [
        "identitas",
        "pasien",
        "tanggal",
        "foto",
        "polos",
        "x-ray",
        "sinar-x",
        "toraks",
        "rontgen",
        "proyeksi",
        "pa",
        "ap",
        "lateral",
        "erect",
        "berdiri",
        "tegak",
        "supine",
        "telentang",
        "bno",
        "abdomen",
        "muskuloskeletal"
      ]
    },
    {
      "id": "rad_04_kelayakan_ctr",
      "stepNumber": 4,
      "label": "Kelayakan Baca PIRA (Penetrasi, Inspirasi, Rotasi, Angulasi Klavikula) / Rule of Twos [Esai]",
      "criteria": "Toraks: menilai PIRA (Penetrasi cukup, Inspirasi cukup VTh 8-10 / iga posterior 9-10, Rotasi normal & posisi skapula di luar vs menutupi lapang paru, Angulasi klavikula di vertebra torakal T3-T4 mendatar pada PA vs bentuk huruf V pada AP) serta validitas CTR. Tulang: Rule of Twos (2 proyeksi, 2 sendi) & eksposi.",
      "evaluatedFromEssay": true,
      "essayKeywords": [
        "layak",
        "penetrasi",
        "inspirasi",
        "rotasi",
        "angulasi",
        "pira",
        "ctr",
        "skapula",
        "klavikula",
        "clavicula",
        "mendatar",
        "huruf v",
        "vertebra",
        "torakal",
        "iga",
        "kosta",
        "eksposi",
        "proyeksi",
        "sendi",
        "magnifikasi",
        "termagnifikasi",
        "tidak valid",
        "tidak dapat dievaluasi"
      ]
    },
    {
      "id": "rad_05_jantung_mediastinum_alignment",
      "stepNumber": 5,
      "label": "Jantung & CTR + Aorta, Trakea & Mediastinum / Alignment & Densitas Tulang [Esai]",
      "criteria": "Toraks: menilai Jantung & CTR (kardiomegali atau tidak, CTR di atas/bawah 50% pada PA; pada AP supine jantung termagnifikasi sehingga CTR tidak valid dievaluasi), Aorta (elongasi/pelebaran/kalsifikasi), Trakea (di tengah/deviasi), dan Mediastinum (melebar/tidak). Tulang/Abdomen: Alignment (kesegarisan) & Densitas tulang, atau preperitoneal fat & psoas line.",
      "evaluatedFromEssay": true,
      "essayKeywords": [
        "jantung",
        "ctr",
        "kardiomegali",
        "termagnifikasi",
        "magnifikasi",
        "aorta",
        "elongasi",
        "trakea",
        "mediastinum",
        "alignment",
        "kesegarisan",
        "densitas",
        "trabekula",
        "sklerosis",
        "osteopenia",
        "usus",
        "psoas",
        "preperitoneal"
      ]
    },
    {
      "id": "rad_06_hilus_parenkim_korteks",
      "stepNumber": 6,
      "label": "Hilus, Corakan Vaskular & Parenkim Paru / Korteks & Kelainan Tulang [Esai]",
      "criteria": "Toraks: menilai kedua Hilus (penebalan/retraksi), Corakan vaskular/bronkovaskular (baik/meningkat/avaskular), dan Parenkim Paru (bersih atau lokasi & lesi: konsolidasi, atelektasis, nodul < 3 cm, massa > 3 cm, kavitas, atau pola interstisial/milier). Tulang/Abdomen: Kelainan tulang & korteks (kesan intak atau jenis & lokasi fraktur/lesi), air-fluid level, atau batu radioopak.",
      "evaluatedFromEssay": true,
      "essayKeywords": [
        "hilus",
        "corakan",
        "vaskular",
        "vaskuler",
        "bronkovaskular",
        "bronkovaskuler",
        "parenkim",
        "paru",
        "bersih",
        "infiltrat",
        "konsolidasi",
        "atelektasis",
        "nodul",
        "massa",
        "interstisial",
        "interstitial",
        "mikronoduler",
        "kavitas",
        "perselubungan",
        "hiperlusen",
        "avaskular",
        "korteks",
        "fraktur",
        "intak",
        "dislokasi",
        "radioopak",
        "air-fluid"
      ]
    },
    {
      "id": "rad_07_diafragma_pleura_sendi",
      "stepNumber": 7,
      "label": "Diafragma, Sinus Kostofrenikus, Tulang & Jaringan Lunak / Celah Sendi & Soft Tissue [Esai]",
      "criteria": "Toraks: menilai lengkungan & kelicinan kedua Diafragma, Sinus/sudut kostofrenikus (normal/lancip atau tumpul/meniscus) & pleura, serta Tulang dan Jaringan Lunak dinding toraks (kesan baik/intak atau lokasi fraktur, sela iga, alat medis). Tulang: menilai Celah sendi dan Jaringan lunak (soft tissue).",
      "evaluatedFromEssay": true,
      "essayKeywords": [
        "diafragma",
        "hemidiafragma",
        "licin",
        "sinus",
        "sudut",
        "kostofrenikus",
        "pleura",
        "lancip",
        "tumpul",
        "meniscus",
        "tulang",
        "intak",
        "sela iga",
        "celah sendi",
        "kongruen",
        "osteofit",
        "jaringan lunak",
        "soft tissue",
        "subdiafragma"
      ]
    },
    {
      "id": "rad_08_kesan_ddx",
      "stepNumber": 8,
      "label": "Kesan Akhir (Kesan Overall / Suspek Diagnosis) & DDx Singkat [Esai]",
      "criteria": "Menyimpulkan Kesan Akhir (Kesan Overall) radiologis utama atau suspek diagnosis secara tepat (pada foto normal/tulang normal wajib menyebut dalam batas normal / kesan intak) disertai diagnosis banding singkat yang relevan.",
      "evaluatedFromEssay": true,
      "essayKeywords": [
        "kesan",
        "suspek",
        "dd",
        "banding",
        "normal",
        "intak",
        "tb",
        "tuberkulosis",
        "pneumonia",
        "bronkopneumonia",
        "abses",
        "massa",
        "atelektasis",
        "efusi",
        "pneumotoraks",
        "tension",
        "kardiomegali",
        "edema",
        "hidropneumotoraks",
        "milier",
        "pneumoperitoneum",
        "ileus",
        "nefrolitiasis",
        "fraktur",
        "colles",
        "osteoartritis",
        "dislokasi"
      ]
    },
    {
      "id": "rad_09_penutup",
      "stepNumber": 9,
      "label": "Merapikan film, edukasi ringkas & penutup",
      "criteria": "Merapikan film pada iluminator, menyampaikan ringkasan hasil dan saran tindak lanjut kepada pasien/penguji, serta mencuci tangan penutup.",
      "satisfiedByActions": [
        "rapikan_iluminator",
        "edukasi_penutup",
        "cuci_tangan_akhir"
      ],
      "mustComeAfterTilikIds": [
        "rad_02_pasang_film"
      ]
    }
  ],
  "availableActions": [
    {
      "id": "salam_perkenalan",
      "label": "Salam & Perkenalan Diri kepada Pasien/Penguji",
      "shortLabel": "Salam & Perkenalan",
      "category": "komunikasi",
      "sceneTarget": "chair_dialog",
      "toolUsed": "none",
      "clinicalReadout": "Pasien dan penguji menyapa balik dengan ramah serta mempersilakan dokter melanjutkan."
    },
    {
      "id": "verifikasi_identitas",
      "label": "Verifikasi Identitas Pasien (Nama Lengkap, Tanggal Lahir/Usia & Nomor RM)",
      "shortLabel": "Verifikasi Identitas",
      "category": "komunikasi",
      "sceneTarget": "chair_dialog",
      "toolUsed": "none",
      "clinicalReadout": "Identitas pasien (nama lengkap, tanggal lahir/usia, dan nomor rekam medis) telah diverifikasi."
    },
    {
      "id": "cek_formulir_permintaan",
      "label": "Periksa Kelengkapan 6 Komponen Surat Permintaan Radiologi",
      "shortLabel": "Cek 6 Komponen Formulir",
      "category": "komunikasi",
      "sceneTarget": "chair_dialog",
      "toolUsed": "none",
      "clinicalReadout": "Enam komponen surat permintaan radiologi (nama pasien, umur, alamat & no. telepon pasien, klinis/indikasi, nama & no. telepon dokter pengirim, serta jenis & posisi pemeriksaan) telah diverifikasi lengkap."
    },
    {
      "id": "jelaskan_indikasi_kontraindikasi_xray",
      "label": "Jelaskan Indikasi & Kontraindikasi Pemeriksaan Sinar-X (Termasuk Skrining Kehamilan)",
      "shortLabel": "Indikasi & Kontraindikasi Sinar-X",
      "category": "komunikasi",
      "sceneTarget": "chair_dialog",
      "toolUsed": "none",
      "clinicalReadout": "Indikasi dan kontraindikasi pemeriksaan sinar-X (termasuk skrining kehamilan pada perempuan usia subur) telah dijelaskan."
    },
    {
      "id": "informed_consent",
      "label": "Jelaskan Tujuan Pembacaan Foto Rontgen & Minta Informed Consent",
      "shortLabel": "Informed Consent",
      "category": "komunikasi",
      "sceneTarget": "chair_dialog",
      "toolUsed": "none",
      "clinicalReadout": "Tujuan pembacaan foto rontgen telah dijelaskan; pasien memahami dan memberikan persetujuan (informed consent)."
    },
    {
      "id": "cuci_tangan_awal",
      "label": "Cuci Tangan 6 Langkah WHO Sebelum Menyentuh Film",
      "shortLabel": "Cuci Tangan Awal",
      "category": "cuci_apd",
      "sceneTarget": "sink_faucet",
      "toolUsed": "none",
      "setsHandwash": true,
      "clinicalReadout": "Cuci tangan 6 langkah WHO menggunakan handrub antiseptik selesai dilakukan."
    },
    {
      "id": "pasang_film_lightbox",
      "label": "Nyalakan Iluminator & Pasang Film Sesuai Orientasi Marker R/L",
      "shortLabel": "Pasang Film Sesuai Marker",
      "category": "alat",
      "sceneTarget": "lightbox_frame",
      "toolUsed": "xray_film",
      "addsVisualFlag": "xray_mounted",
      "clinicalReadout": "Iluminator menyala dan film rontgen terpasang dengan orientasi anatomis tepat (sisi kanan pasien berada di sisi kiri pemeriksa)."
    },
    {
      "id": "pasang_film_terbalik_trap",
      "label": "Pasang Film Tanpa Mengecek Orientasi Marker (Terbalik Kanan-Kiri)",
      "shortLabel": "Pasang Film Terbalik",
      "category": "alat",
      "sceneTarget": "lightbox_frame",
      "toolUsed": "xray_film",
      "addsVisualFlag": "xray_mounted_inverted",
      "isTrapAction": true,
      "trapWarningNote": "Film dipasang terbalik kiri-kanan terhadap marker R/L sehingga orientasi hemitoraks atau ekstremitas tertukar dan berisiko salah sisi diagnosis.",
      "clinicalReadout": "Iluminator menyala dan film rontgen ditempatkan pada bidang iluminator."
    },
    {
      "id": "rapikan_iluminator",
      "label": "Matikan Iluminator & Rapikan Kembali Film Rontgen",
      "shortLabel": "Rapikan Iluminator & Film",
      "category": "penutup",
      "sceneTarget": "lightbox_frame",
      "toolUsed": "none",
      "clinicalReadout": "Iluminator dimatikan dan film rontgen dirapikan kembali dengan baik."
    },
    {
      "id": "edukasi_penutup",
      "label": "Sampaikan Ringkasan Kesan Radiologis & Rencana Tindak Lanjut kepada Pasien",
      "shortLabel": "Edukasi & Tindak Lanjut",
      "category": "penutup",
      "sceneTarget": "chair_dialog",
      "toolUsed": "none",
      "clinicalReadout": "Ringkasan kesan radiologis dan rencana tindak lanjut disampaikan secara jelas dan empatik kepada pasien."
    },
    {
      "id": "cuci_tangan_akhir",
      "label": "Cuci Tangan 6 Langkah WHO Sesudah Pemeriksaan",
      "shortLabel": "Cuci Tangan Akhir",
      "category": "penutup",
      "sceneTarget": "sink_faucet",
      "toolUsed": "none",
      "setsHandwash": true,
      "clinicalReadout": "Cuci tangan 6 langkah WHO penutup selesai dilakukan."
    }
  ],
  "cases": [
    {
      "id": "cxr-01",
      "stationId": "radiologi",
      "title": "Foto Toraks PA Normal Dewasa",
      "blindTitle": "Kasus #01: Foto Polos Toraks - Evaluasi Nyeri Dada Ringan Pasca Benturan",
      "patientName": "Nn. Nadia Putri Maharani",
      "age": 21,
      "sex": "Perempuan",
      "dob": "14-05-2004",
      "mrn": "RM-2025-10481",
      "chiefComplaint": "Medical check-up pra-kepaniteraan klinik serta evaluasi pasca benturan ringan dinding dada kiri saat olahraga 2 hari lalu tanpa sesak.",
      "vitals": {
        "bp": "115/75 mmHg",
        "hr": "74 x/menit",
        "rr": "16 x/menit",
        "temp": "36,6 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Tidak ada batuk, demam, maupun sesak napas. Nyeri tekan lokal ringan dinding dada mereda dengan istirahat. Pasien menyangkal kemungkinan hamil (HPHT 5 hari lalu). Pemeriksaan fisik: Keadaan umum baik, kompos mentis. Gerak dada simetris, vesikuler kedua lapang paru tanpa ronki maupun mengi, krepitasi dinding dada negatif, BJ I-II reguler tanpa murmur.",
      "doorInstruction": "Pasien perempuan berusia 21 tahun datang dengan keluhan: Medical check-up pra-kepaniteraan klinik serta evaluasi pasca benturan ringan dinding dada kiri saat olahraga 2 hari lalu tanpa sesak. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Nn. Nadia Putri Maharani, tanggal lahir 14-05-2004 (usia 21 tahun, Perempuan), nomor RM RM-2025-10481.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Pratama Adi, Sp.KP (0811-9021-331), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Skrining kesehatan paru-jantung & eksklusi fraktur iga / pneumotoraks traumatik ringan.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan sinar-X telah dijelaskan; pasien menyangkal kemungkinan sedang hamil.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect) terpasang benar pada iluminator. Dx (Dextra/kanan pasien di kiri atas layar) dan Sin (Sinistra/kiri pasien di kanan atas layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-01-normal-pa.jpg",
        "width": 1267,
        "height": 1450,
        "markerText": "Dx (Dextra/kanan pasien di kiri atas layar) dan Sin (Sinistra/kiri pasien di kanan atas layar)",
        "ctrValid": true,
        "ctrPercent": 47.4,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Proyeksi PA berdiri: penetrasi cukup, inspirasi cukup (diafragma setinggi V. Thorakal 9-10 / iga anterior ke-6 dan kosta belakang jelas terlihat), rotasi normal/simetris dengan kedua skapula tidak menutupi lapangan paru, serta angulasi klavikula mendatar setinggi T3. Foto layak baca dan pengukuran CTR valid.",
          "temuanInti": "Jantung tidak membesar dengan CTR sekitar 47% (< 50%), aorta tidak ada elongasi dan tidak melebar, trakea relatif di tengah, serta mediastinum tidak melebar. Kedua hilus tidak ada penebalan, corakan vaskular baik, dan parenkim kedua paru bersih tanpa konsolidasi, atelektasis, nodul (< 3 cm), massa (> 3 cm), maupun pola interstisial. Kedua hemidiafragma lengkungan normal dan licin, kedua sinus kostofrenikus lancip, serta tulang dan jaringan lunak dinding toraks kesan baik dan intak tanpa fraktur.",
          "kesanDiagnosis": "Foto Toraks PA Normal (Cor dan Pulmo Tidak Tampak Kelainan Radiologis, Tulang Kesan Intak). DD: Kontusio dinding dada jaringan lunak ringan tanpa kelainan radiologis intratorakal (klinis); Fraktur iga okulta nondislokasi (bila nyeri fokal menetap berat secara klinis)"
        },
        "sampleEssay": "Foto polos toraks (X-ray) atas nama Nn. Nadia Putri Maharani (14-05-2004) proyeksi PA posisi berdiri (erect). Kelayakan PIRA baik: penetrasi cukup, inspirasi cukup setinggi V. Thorakal 10 / iga anterior ke-6 (kosta belakang tampak jelas), rotasi normal/simetris dengan kedua skapula tidak menutupi lapangan paru, dan angulasi klavikula mendatar setinggi T3; foto layak baca serta nilai CTR valid. Jantung tidak membesar (CTR sekitar 47%, di bawah 50%), aorta tidak ada elongasi dan tidak melebar, trakea relatif di tengah, serta mediastinum tidak melebar. Kedua hilus tidak ada penebalan, corakan vaskular sudah baik, dan parenkim kedua paru dari apeks hingga basal bersih tanpa infiltrat, konsolidasi, atelektasis, nodul (< 3 cm), massa (> 3 cm), maupun kavitas. Kedua hemidiafragma lengkungan normal dan licin dengan gastric bubble fisiologis di kiri bawah, kedua sinus kostofrenikus lancip, serta tulang dan jaringan lunak dinding toraks kesan baik dan intak. Kesan: Cor dan pulmo dalam batas normal, tulang dinding toraks kesan intak (DD: kontusio jaringan lunak dinding dada tanpa kelainan radiologis intratorakal).",
        "rois": [
          {
            "id": "roi_marker_dx",
            "label": "Marker Dx (Dextra / Kanan)",
            "x": 9,
            "y": 5,
            "r": 6,
            "finding": "Penanda sisi kanan pasien (Dx = Dextra) berada di sisi kiri pemeriksa; Sin (Sinistra) di sisi kanan pemeriksa."
          },
          {
            "id": "roi_clavicle_rot",
            "label": "Simetrisitas Klavikula & Prosesus Spinosus",
            "x": 50,
            "y": 14,
            "r": 9,
            "finding": "Ujung medial kedua klavikula berjarak seimbang terhadap prosesus spinosus T3; tidak ada rotasi."
          },
          {
            "id": "roi_trachea",
            "label": "Kolom Udara Trakea Midline",
            "x": 49,
            "y": 24,
            "r": 7,
            "finding": "Kolom radiolusen trakea lurus di garis tengah menuju karina."
          },
          {
            "id": "roi_aortic_knob",
            "label": "Aortic Knob (Arkus Aorta) Normal",
            "x": 55,
            "y": 34,
            "r": 6,
            "finding": "Tonjolan arkus aorta berukuran wajar di paratrakeal kiri tanpa kalsifikasi maupun elongasi."
          },
          {
            "id": "roi_hila_normal",
            "label": "Hilus Kiri Sedikit Lebih Tinggi dari Hilus Kanan",
            "x": 64,
            "y": 43,
            "r": 8,
            "finding": "Bayangan vaskular hilus kiri tampak tajam dan fisiologis berada 1-2 cm lebih tinggi daripada hilus kanan (x=35, y=48)."
          },
          {
            "id": "roi_cp_angle_r",
            "label": "Sinus Kostofrenikus Kanan Lancip",
            "x": 12,
            "y": 83,
            "r": 7,
            "finding": "Sudut pertemuan dinding dada kanan dan kubah hemidiafragma kanan tampak lancip/tajam."
          },
          {
            "id": "roi_gastric_bubble",
            "label": "Gelembung Udara Fundus Gaster (Gastric Bubble)",
            "x": 70,
            "y": 88,
            "r": 10,
            "finding": "Lusensi udara fisiologis di dalam fundus lambung tepat di bawah kubah hemidiafragma kiri."
          }
        ]
      },
      "expectedSummary": "Kesan: Cor dan pulmo dalam batas normal; tulang-tulang dinding toraks kesan intak (tidak tampak kardiomegali, kelainan parenkim paru aktif, pneumotoraks, maupun fraktur iga pada foto toraks ini). DD: Kontusio dinding dada jaringan lunak ringan tanpa kelainan radiologis intratorakal (klinis); Fraktur iga okulta nondislokasi (bila nyeri fokal menetap berat secara klinis)",
      "vivaQuestion": "Sebutkan alasan objektif mengapa Anda menyimpulkan foto ini diambil dengan proyeksi PA berdiri, bukan AP telentang!",
      "vivaAnswerKey": "Kedua skapula terputar keluar sehingga tidak menutupi lapangan paru, klavikula mendatar setinggi T3 (bukan berbentuk huruf V seperti pada AP), jantung besarnya mendekati ukuran normal sehingga CTR valid dievaluasi, kubah diafragma letak normal setinggi V. Thorakal 8-10 dengan kosta belakang terlihat jelas, corakan bronkovaskular normal, serta tampak udara fundus gaster di bawah hemidiafragma kiri."
    },
    {
      "id": "cxr-02",
      "stationId": "radiologi",
      "title": "Foto Toraks Kurang Layak Baca (Proyeksi AP Supine, Inspirasi Kurang & Lipatan Kulit)",
      "blindTitle": "Kasus #02: Foto Polos Toraks - Lemas Umum Hari ke-2 Perawatan Bangsal",
      "patientName": "Tn. Haryanto Wibowo",
      "age": 72,
      "sex": "Laki-laki",
      "dob": "03-08-1953",
      "mrn": "RM-2025-21904",
      "chiefComplaint": "Lemas umum pasca perawatan dehidrasi ringan hari ke-2 di bangsal; dilakukan foto toraks portable di tempat tidur karena pasien belum kuat berdiri lama.",
      "vitals": {
        "bp": "126/78 mmHg",
        "hr": "78 x/menit",
        "rr": "18 x/menit",
        "temp": "36,7 C",
        "spo2": "97% udara ruang"
      },
      "historyBrief": "Tidak ada sesak napas akut, nyeri dada, maupun batuk berdahak. Riwayat tekanan darah terkontrol baik, tidak ada riwayat gagal jantung. Pemeriksaan fisik: Pasien berbaring telentang tenang, tidak takipnea. Bunyi napas vesikuler simetris tanpa ronki basah halus maupun wheezing; ictus cordis tidak bergeser, JVP 5-2 cmH2O normal.",
      "doorInstruction": "Pasien laki-laki berusia 72 tahun datang dengan keluhan: Lemas umum pasca perawatan dehidrasi ringan hari ke-2 di bangsal; dilakukan foto toraks portable di tempat tidur karena pasien belum kuat berdiri lama. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Haryanto Wibowo, tanggal lahir 03-08-1953 (usia 72 tahun, Laki-laki), nomor RM RM-2025-21904.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Sinta Maharani, Sp.PD (0812-3004-882), permintaan Foto Polos Toraks Proyeksi AP Portable Posisi Telentang (Supine) dengan indikasi: Evaluasi foto toraks bedside pada pasien usia lanjut dengan imobilisasi di tempat tidur.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (AP Supine) terpasang benar pada iluminator. Tampak label posisi 'liegend' (telentang/supine) di sudut kanan bawah; orientasi anatomis standar (apeks gaster & arkus aorta di sisi kiri pasien / kanan layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "AP Supine",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-02-ap-poor-inspiration.jpg",
        "width": 1004,
        "height": 1084,
        "markerText": "Tampak label posisi 'liegend' (telentang/supine) di sudut kanan bawah; orientasi anatomis standar (apeks gaster & arkus aorta di sisi kiri pasien / kanan layar)",
        "ctrValid": false,
        "ctrInvalidReason": "Proyeksi AP supine (klavikula berbentuk huruf V/agak naik, kedua skapula menutupi lapang paru, diafragma letak tinggi dengan inspirasi kurang < 8 iga posterior) menyebabkan jantung termagnifikasi (pseudo-kardiomegali ~57%) sehingga ukuran jantung/CTR tidak valid dievaluasi untuk kardiomegali.",
        "ctrPercent": 57.1,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto diambil dengan proyeksi AP posisi telentang (supine): klavikula berbentuk huruf V dan agak naik mendekati apeks (berbeda dari proyeksi PA yang klavikulanya mendatar), kedua skapula menutupi lapangan paru, kosta depan lebih terlihat, penetrasi cukup, rotasi ringan, serta diafragma letak tinggi akibat inspirasi kurang (iga anterior ke-5 / posterior ke-7-8). Pada proyeksi AP supine bayangan jantung termagnifikasi sehingga nilai CTR membesar semu dan tidak valid dievaluasi untuk kardiomegali.",
          "temuanInti": "Jantung tampak termagnifikasi akibat proyeksi AP supine dan hipoinspirasi (pseudo-kardiomegali) sehingga ukuran jantung / CTR tidak valid dievaluasi; aorta menonjol sesuai usia, trakea di tengah, dan mediastinum tidak melebar. Kedua hilus tidak menebal, corakan bronkovaskular tampak lebih meningkat/ramai khas foto AP kurang inspirasi, dan parenkim paru bersih tanpa konsolidasi maupun nodul/massa. Kedua hemidiafragma licin letak tinggi, kedua sinus kostofrenikus lancip, tulang dinding toraks kesan intak, serta tampak artefak lipatan kulit punggung.",
          "kesanDiagnosis": "Foto Toraks AP Supine dengan Keterbatasan Teknis (Klavikula Huruf V, Skapula Menutupi Lapang Paru, Inspirasi Kurang, Jantung Termagnifikasi / CTR Tidak Valid & Artefak Lipatan Kulit) - Tanpa Kelainan Paru Akut. DD: Kardiomegali sejati (hanya dapat dikonfirmasi bila dilakukan foto ulang proyeksi PA berdiri inspirasi cukup atau ekokardiografi); Atelektasis subsegmental basal minimal akibat hipoinspirasi (crowding vaskular)"
        },
        "sampleEssay": "Foto polos toraks atas nama Tn. Haryanto Wibowo proyeksi AP posisi telentang (supine). Ciri proyeksi AP tampak dari klavikula berbentuk huruf V dan letak agak naik, kedua skapula menutupi lapangan paru, kosta depan terlihat jelas, penetrasi cukup, rotasi ringan, serta diafragma letak tinggi karena inspirasi kurang (iga posterior ke-7-8); foto kurang layak ideal dan pada proyeksi AP supine jantung termagnifikasi sehingga ukuran jantung / CTR tidak valid dievaluasi untuk kardiomegali. Ukuran jantung tidak dapat dinilai dengan CTR akibat magnifikasi AP supine dan hipoinspirasi (pseudokardiomegali); aorta tampak menonjol sesuai usia, trakea relatif di tengah, dan mediastinum tidak melebar. Kedua hilus tidak menebal, corakan bronkovaskular tampak lebih meningkat/ramai di basal karena proyeksi AP dan hipoinspirasi, sedangkan parenkim paru bersih tanpa konsolidasi, nodul, maupun kavitas. Kedua hemidiafragma licin letak tinggi, kedua sinus kostofrenikus lancip, tulang dinding toraks kesan intak, dan jaringan lunak memperlihatkan artefak lipatan kulit punggung. Kesan: Tidak tampak kelainan parenkim paru aktif maupun efusi/pneumotoraks; ukuran jantung (CTR) tidak valid dievaluasi karena jantung termagnifikasi pada proyeksi AP supine kurang inspirasi (DD: kardiomegali sejati perlu konfirmasi foto PA berdiri, crowding vaskular basal).",
        "rois": [
          {
            "id": "roi_scapula_r",
            "label": "Tepi Medial Skapula Kanan Menutupi Lapang Paru",
            "x": 25,
            "y": 42,
            "r": 10,
            "finding": "Bayangan pita radioopak vertikal-miring tepi medial skapula kanan memotong lapang tengah paru kanan."
          },
          {
            "id": "roi_scapula_l",
            "label": "Skapula & Lipatan Kulit (Skin Fold) Kiri",
            "x": 88,
            "y": 42,
            "r": 10,
            "finding": "Bayangan skapula kiri overlap dengan garis lipatan kulit punggung (skin fold) pada pasien telentang."
          },
          {
            "id": "roi_high_diaphragm",
            "label": "Hemidiafragma Kanan Letak Tinggi (Inspirasi Kurang)",
            "x": 24,
            "y": 68,
            "r": 11,
            "finding": "Kubah diafragma kanan terdorong ke kranial, hanya ~5 iga anterior / ~7-8 iga posterior yang tampak di atasnya."
          },
          {
            "id": "roi_pseudo_cardio",
            "label": "Magnifikasi Siluet Jantung (Pseudo-Kardiomegali)",
            "x": 66,
            "y": 58,
            "r": 16,
            "finding": "Bayangan jantung tampak melebar >50% semata-mata karena posisi jantung di anterior jauh dari kaset AP dan diafragma tinggi."
          },
          {
            "id": "roi_aortic_unfolding",
            "label": "Magnifikasi & Unfolding Arkus Aorta",
            "x": 63,
            "y": 24,
            "r": 9,
            "finding": "Aortic knob tampak besar dan menonjol ke kiri atas karena magnifikasi AP dan usia lanjut."
          },
          {
            "id": "roi_clavicle_rot2",
            "label": "Klavikula Berbentuk Huruf V (Letak Tinggi) & Rotasi Ringan",
            "x": 49,
            "y": 11,
            "r": 9,
            "finding": "Khas proyeksi AP supine: klavikula berbentuk huruf V dan agak naik mendekati apeks (berbeda dari foto PA yang mendatar di T3-T4), dengan jarak ujung medial ke prosesus spinosus sedikit asimetris."
          }
        ]
      },
      "expectedSummary": "Kesan: Tidak tampak konsolidasi paru aktif, efusi pleura, maupun pneumotoraks pada foto toraks proyeksi AP supine ini (klavikula berbentuk huruf V, skapula menutupi lapang paru, diafragma letak tinggi); ukuran jantung (CTR) tidak valid dievaluasi karena jantung termagnifikasi pada proyeksi AP supine dan inspirasi kurang (pseudo-kardiomegali). Tulang dinding toraks kesan intak. DD: Kardiomegali sejati (hanya dapat dikonfirmasi bila dilakukan foto ulang proyeksi PA berdiri inspirasi cukup atau ekokardiografi); Atelektasis subsegmental basal minimal akibat hipoinspirasi (crowding vaskular)",
      "vivaQuestion": "Sebutkan minimal 5 perbedaan gambaran radiologis antara foto toraks proyeksi PA berdiri dan proyeksi AP telentang!",
      "vivaAnswerKey": "(1) Skapula: pada PA tidak menutupi lapangan paru vs pada AP menutupi lapangan paru; (2) Klavikula: pada PA mendatar setinggi T3-T4 vs pada AP berbentuk huruf V dan agak naik/tinggi; (3) Jantung & CTR: pada PA besarnya mendekati normal sehingga CTR valid dievaluasi vs pada AP supine jantung termagnifikasi sehingga CTR tidak valid dievaluasi untuk kardiomegali; (4) Diafragma: pada PA letak normal (V. Thorakal 8-10) vs pada AP letak tinggi; (5) Corakan bronkovaskular & kosta: pada PA corakan normal dan kosta belakang terlihat jelas vs pada AP corakan bronkovaskular tampak lebih meningkat dan kosta depan yang lebih terlihat."
    },
    {
      "id": "cxr-03",
      "stationId": "radiologi",
      "title": "Tuberkulosis (TB) Paru Aktif Lesi Luas Berkavitas",
      "blindTitle": "Kasus #03: Foto Polos Toraks - Batuk Berdahak & Bercak Darah 6 Minggu",
      "patientName": "Tn. Rizky Ramadhan",
      "age": 27,
      "sex": "Laki-laki",
      "dob": "19-02-1998",
      "mrn": "RM-2025-30812",
      "chiefComplaint": "Batuk berdahak kuning kehijauan bercampur bercak darah sejak 6 minggu yang lalu disertai demam sumeng malam hari dan penurunan berat badan 7 kg.",
      "vitals": {
        "bp": "110/70 mmHg",
        "hr": "96 x/menit",
        "rr": "22 x/menit",
        "temp": "37,9 C",
        "spo2": "96% udara ruang"
      },
      "historyBrief": "Pasien mengeluh keringat malam tanpa aktivitas fisik dan nafsu makan menurun. Tinggal serumah dengan paman yang pernah putus obat paru. Belum pernah mendapat OAT sebelumnya. Pemeriksaan fisik: Tampak kurus (IMT 17,4 kg/m2), konjungtiva agak pucat. Auskultasi paru: suara napas bronkial/amforik dan ronki basah kasar nyaring di apeks-lapang atas paru kanan serta lapang atas-tengah paru kiri.",
      "doorInstruction": "Pasien laki-laki berusia 27 tahun datang dengan keluhan: Batuk berdahak kuning kehijauan bercampur bercak darah sejak 6 minggu yang lalu disertai demam sumeng malam hari dan penurunan berat badan 7 kg. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Rizky Ramadhan, tanggal lahir 19-02-1998 (usia 27 tahun, Laki-laki), nomor RM RM-2025-30812.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Aulia Rahman, Sp.P (0812-8890-114), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Batuk kronis > 2 minggu + hemoptisis ringan + penurunan BB; kecurigaan TB paru aktif.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect) terpasang benar pada iluminator. Orientasi standar PA digital (arkus aorta, apeks jantung, dan gelembung udara gaster di sisi kiri pasien / kanan layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-03-tb-paru-aktif.jpg",
        "width": 991,
        "height": 1085,
        "markerText": "Orientasi standar PA digital (arkus aorta, apeks jantung, dan gelembung udara gaster di sisi kiri pasien / kanan layar)",
        "ctrValid": true,
        "ctrPercent": 44,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Proyeksi PA posisi berdiri, penetrasi cukup, inspirasi cukup setinggi iga posterior ke-10, posisi simetris tanpa rotasi dengan skapula di luar lapang paru, dan angulasi normal di T3. Foto layak baca.",
          "temuanInti": "Hilus kanan tampak menebal dan sedikit tertarik ke kranial; hilus kiri relatif baik. Corakan bronkovaskular tampak kasar terutama di kedua lapang atas dan tengah paru. Pada parenkim paru tampak bercak infiltrat fibroeksudatif inhomogen luas di apeks hingga lapang tengah paru kanan disertai lesi kavitas berdinding tebal ukuran sekitar 3,5 cm di subklavikula kanan tanpa air-fluid level, serta bercak infiltrat retikulonodular disertai kavitas kecil di lapang atas-tengah paru kiri.",
          "kesanDiagnosis": "Tuberkulosis (TB) Paru Aktif Lesi Luas Berkavitas. DD: Infeksi jamur paru kronis / Aspergillosis pulmonal kronis berkavitas; Pneumonia nekrotikans / Abses paru multipel"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Kelayakan PIRA terpenuhi: penetrasi cukup, inspirasi cukup setinggi iga posterior ke-10, simetris dengan skapula di luar lapang paru, angulasi di T3; foto layak baca dan CTR valid. Jantung tidak membesar (CTR sekitar 44%), aorta normal, trakea di tengah, dan mediastinum tidak melebar. Hilus kanan menebal, corakan bronkovaskular lapang atas kasar, dan pada parenkim tampak kavitas berdinding tebal di subklavikula kanan disertai bercak infiltrat fibroeksudatif inhomogen bilateral di kedua lapang atas-tengah paru. Kedua hemidiafragma licin, kedua sinus kostofrenikus lancip, tulang dinding toraks kesan intak, dan jaringan lunak baik. Kesan: Kavitas lapang atas kanan disertai infiltrat fibroeksudatif apikal-tengah bilateral mengarah ke Tuberkulosis (TB) Paru Aktif Lesi Luas (DD: aspergillosis pulmonal kronis berkavitas, pneumonia nekrotikans).",
        "rois": [
          {
            "id": "roi_tb_cavity_rul",
            "label": "Kavitas TB Aktif di Subklavikula / Lapang Atas Kanan",
            "x": 28,
            "y": 25,
            "r": 10,
            "finding": "Ruang radiolusen bulat-oval (~3,5 cm) berdinding cukup tebal dengan tepi dalam relatif rata, tanpa air-fluid level, dikelilingi konsolidasi fibroeksudatif."
          },
          {
            "id": "roi_tb_infiltrate_r",
            "label": "Infiltrat Fibroeksudatif & Nodul Satelit Paru Kanan",
            "x": 25,
            "y": 41,
            "r": 14,
            "finding": "Bercak konsolidasi patchy inhomogen dan retikulonodular meluas dari apeks hingga zona tengah-parahiler kanan."
          },
          {
            "id": "roi_tb_spread_l",
            "label": "Penyebaran Bronkogenik & Kavitas Kecil Lapang Atas-Tengah Kiri",
            "x": 74,
            "y": 34,
            "r": 13,
            "finding": "Bercak infiltrat patchy dan area lusen kavitas multipel di zona atas-tengah paru kiri."
          },
          {
            "id": "roi_tb_hilum_r",
            "label": "Penebalan & Retraksi Ringan Hilus Kanan",
            "x": 36,
            "y": 48,
            "r": 9,
            "finding": "Hilus kanan tampak padat dan sedikit terangkat ke arah lobus atas kanan."
          },
          {
            "id": "roi_tb_cp_sharp",
            "label": "Sinus Kostofrenikus Kanan & Kiri Tetap Lancip",
            "x": 8,
            "y": 76,
            "r": 6,
            "finding": "Sudut kostofrenikus kanan (dan kiri di x=93, y=81) tetap tajam, menyingkirkan efusi pleura penyerta."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran kavitas berdinding tebal di lapang atas/subklavikula paru kanan disertai bercak infiltrat fibroeksudatif inhomogen bilateral di kedua lapang atas-tengah paru, mengarah ke Tuberkulosis (TB) Paru Aktif Lesi Luas. DD: Infeksi jamur paru kronis / Aspergillosis pulmonal kronis berkavitas; Pneumonia nekrotikans / Abses paru multipel",
      "vivaQuestion": "Bagaimana cara Anda membedakan gambaran radiologis TB Paru Aktif dengan Bekas TB / TB Paru Lama pada foto toraks?",
      "vivaAnswerKey": "TB Paru Aktif ditandai oleh bercak infiltrat eksudatif berbatas kabur ('berawan/fluffy'), konsolidasi patchy, nodul satelit/tree-in-bud, dan/atau kavitas terbuka (terutama di apeks/lapang atas). Sebaliknya, TB Lama (inaktif) ditandai oleh garis-garis fibrotik tajam kaku, bintik kalsifikasi berdensitas sangat putih tegas, penebalan/kalsifikasi pleura (schwarte), serta tanda kehilangan volume kronis (penarikan trakea, elevasi hilus, tenting diafragma) tanpa bercak infiltrat lunak baru."
    },
    {
      "id": "cxr-04",
      "stationId": "radiologi",
      "title": "Bekas TB / Sekuele TB Paru Lama (Fibrokalsifikasi, Schwarte Pleura Kalsifikasi & Penarikan Trakea)",
      "blindTitle": "Kasus #04: Foto Polos Toraks - Skrining Pra-Operasi Elektif Hernia Inguinalis",
      "patientName": "Tn. Slamet Rahardjo",
      "age": 61,
      "sex": "Laki-laki",
      "dob": "22-04-1964",
      "mrn": "RM-2025-41209",
      "chiefComplaint": "Evaluasi rontgen toraks pra-operasi elektif hernia inguinalis; pasien memiliki riwayat pengobatan TB paru dan cairan pleura kanan tuntas 18 tahun silam.",
      "vitals": {
        "bp": "130/80 mmHg",
        "hr": "76 x/menit",
        "rr": "18 x/menit",
        "temp": "36,5 C",
        "spo2": "96% udara ruang"
      },
      "historyBrief": "Saat ini tidak ada demam, tidak ada batuk berdahak maupun batuk darah, berat badan stabil. Hanya merasa napas sedikit terbatas bila naik tangga cepat sejak belasan tahun lalu. Pemeriksaan fisik: Inspeksi dada asimetris: hemitoraks kanan tampak lebih pipih dan tertinggal saat inspirasi dengan sela iga kanan menyempit. Trakea teraba agak bergeser ke kanan. Perkusi redup di hemitoraks kanan lateral-bawah, suara napas melemah tanpa ronki basah.",
      "doorInstruction": "Pasien laki-laki berusia 61 tahun datang dengan keluhan: Evaluasi rontgen toraks pra-operasi elektif hernia inguinalis; pasien memiliki riwayat pengobatan TB paru dan cairan pleura kanan tuntas 18 tahun silam. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Slamet Rahardjo, tanggal lahir 22-04-1964 (usia 61 tahun, Laki-laki), nomor RM RM-2025-41209.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Hendri Kusuma, Sp.An (0811-8432-090), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Evaluasi pra-anestesi pada pasien dengan riwayat TB paru dan pleuritis TB tuntas pengobatan 18 tahun lalu.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect) terpasang benar pada iluminator. Orientasi standar PA digital (arkus aorta, apeks jantung, dan udara kolon fleksura lienalis/gaster di sisi kiri pasien / kanan layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-04-tb-paru-lama.jpg",
        "width": 1007,
        "height": 1109,
        "markerText": "Orientasi standar PA digital (arkus aorta, apeks jantung, dan udara kolon fleksura lienalis/gaster di sisi kiri pasien / kanan layar)",
        "ctrValid": false,
        "ctrInvalidReason": "Deformitas retraksi fibrotoraks kanan menarik jantung/mediastinum ke kanan serta batas pleura-mediastinum kanan mengalami kalsifikasi tebal",
        "ctrPercent": 53.9,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Proyeksi PA berdiri, penetrasi cukup, inspirasi paru sehat cukup setinggi iga posterior ke-10, skapula di luar lapang paru, tidak tampak rotasi teknis; foto layak baca.",
          "temuanInti": "Jantung tampak sedikit tertarik ke arah kanan mengikuti penciutan volume hemitoraks kanan, kesan tidak tampak pembesaran ruang jantung. Trakea tampak mengalami deviasi tertarik ke arah kanan. Hilus kanan tertarik ke arah ipsilateral, sedangkan hilus kiri normal.",
          "kesanDiagnosis": "Bekas TB Paru & Fibrotoraks Kalsifikasi Kanan (Pleurosis Calcarea Post-TB). DD: Fibrotoraks kalsifikasi pasca empiema bakterial non-TB atau hemotoraks traumatik lama; Plak pleura kalsifikasi luas terkait pajanan asbes (asbestosis pleura - biasanya bilateral diaphragmatic)"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Penetrasi cukup, inspirasi paru kiri cukup setinggi iga posterior ke-10, skapula di luar lapang paru; foto layak baca, namun CTR kurang valid karena penarikan jantung ke kanan oleh penyusutan volume hemitoraks kanan. Jantung dan trakea tampak tertarik ke arah kanan (ipsilateral), aorta sedikit elongasi, mediastinum superior tidak melebar. Hilus kanan tertarik ke kranial; parenkim paru kanan menyusut dengan garis-garis fibrotik kronis tanpa infiltrat eksudatif aktif maupun kavitas, sedangkan paru kiri hiperinflasi kompensatoar. Hemidiafragma kanan terangkat, pleura kanan menebal luas disertai kalsifikasi padat (schwarte kalsifikasi) yang menumpulkan sinus kostofrenikus kanan, sinus kiri lancip, dan sela iga kanan menyempit dengan tulang kesan intak. Kesan: Sekuele TB Paru dan Pleuritis TB Lama (fibrotoraks kalsifikasi / schwarte pleura kanan) dengan tanda kehilangan volume kronis (DD: fibrotoraks pasca empiema non-TB, plak pleura kalsifikasi).",
        "rois": [
          {
            "id": "roi_calcified_pleura",
            "label": "Schwarte & Kalsifikasi Pleura Tebal Kanan (Pleurosis Calcarea)",
            "x": 16,
            "y": 48,
            "r": 16,
            "finding": "Lapisan radioopak seputih tulang/kalsium yang membungkus pleura lateral hingga basal paru kanan."
          },
          {
            "id": "roi_apical_cap",
            "label": "Apical Pleural Cap Kalsifikasi & Fibrosis Apeks Kanan",
            "x": 31,
            "y": 20,
            "r": 11,
            "finding": "Tudung kalsifikasi tegas di apeks paru kanan disertai garis-garis fibrotik dan penyusutan apeks."
          },
          {
            "id": "roi_trachea_pull_r",
            "label": "Penarikan Trakea ke Kanan (Ipsilateral Retraction)",
            "x": 46,
            "y": 20,
            "r": 7,
            "finding": "Kolom udara trakea melengkung tertarik ke sisi kanan mendekati lesi fibrotik."
          },
          {
            "id": "roi_elevated_diaph_r",
            "label": "Elevasi/Perlengketan Diafragma & Tumpulnya Sinus Kanan",
            "x": 24,
            "y": 78,
            "r": 12,
            "finding": "Hemidiafragma kanan terangkat rata/kaku dan sudut kostofrenikus kanan tertutup schwarte kalsifikasi."
          },
          {
            "id": "roi_hyperinflation_l",
            "label": "Hiperinflasi Kompensatoar Paru Kiri Sehat",
            "x": 70,
            "y": 42,
            "r": 16,
            "finding": "Hemitoraks kiri tampak lebih lebar dan radiolusen bersih dengan sela iga normal-lebar untuk mengompensasi restriksi paru kanan."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran penebalan dan kalsifikasi pleura luas (pleurosis calcarea / fibrotoraks kalsifikasi) di hemitoraks kanan disertai garis fibrotik dan tanda kehilangan volume kronis (penarikan trakea ke kanan, penyempitan sela iga kanan, elevasi diafragma kanan) tanpa infiltrat eksudatif aktif, sesuai dengan Sekuele TB Paru & Pleuritis TB Lama (Bekas TB). DD: Fibrotoraks kalsifikasi pasca empiema bakterial non-TB atau hemotoraks traumatik lama; Plak pleura kalsifikasi luas terkait pajanan asbes (asbestosis pleura - biasanya bilateral diaphragmatic)",
      "vivaQuestion": "Mengapa pada pasien ini sudut kostofrenikus kanan tampak tumpul namun Anda tidak mendiagnosisnya sebagai efusi pleura akut?",
      "vivaAnswerKey": "Karena opasitas di tepi pleura berdensitas kalsium sangat tinggi (kalsifikasi tegas), disertai tanda penciutan volume kronis hemitoraks kanan berupa penyempitan sela iga dan penarikan trakea ke kanan (ipsilateral), serta anamnesis riwayat TB 18 tahun lalu tanpa keluhan akut - khas schwarte / fibrotoraks kalsifikasi."
    },
    {
      "id": "cxr-05",
      "stationId": "radiologi",
      "title": "Pneumonia Lobaris Lobus Superior Paru Kanan (Air Bronchogram & Batas Fisura Tegas)",
      "blindTitle": "Kasus #05: Foto Polos Toraks - Demam Tinggi Menggigil & Batuk Produktif 4 Hari",
      "patientName": "Ny. Sumiyati Kartono",
      "age": 78,
      "sex": "Perempuan",
      "dob": "08-09-1947",
      "mrn": "RM-2025-50922",
      "chiefComplaint": "Demam tinggi menggigil mendadak sejak 4 hari yang lalu disertai batuk produktif dahak berwarna karat (rusty sputum) dan nyeri dada kanan saat menarik napas dalam.",
      "vitals": {
        "bp": "142/84 mmHg",
        "hr": "104 x/menit",
        "rr": "26 x/menit",
        "temp": "39,1 C",
        "spo2": "93% udara ruang"
      },
      "historyBrief": "Keluhan diawali ISPA ringan seminggu lalu kemudian memburuk cepat disertai sesak napas saat berjalan ke kamar mandi. Riwayat hipertensi lama. Pemeriksaan fisik: Tampak sakit sedang, takipnea ringan. Fremitus taktil meningkat di dada kanan atas, perkusi redup di dada kanan atas sampai sela iga IV, auskultasi terdengar suara napas bronkial dan ronki basah halus krepitasi inspirasi akhir di lapang atas kanan.",
      "doorInstruction": "Pasien perempuan berusia 78 tahun datang dengan keluhan: Demam tinggi menggigil mendadak sejak 4 hari yang lalu disertai batuk produktif dahak berwarna karat (rusty sputum) dan nyeri dada kanan saat menarik napas dalam. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Ny. Sumiyati Kartono, tanggal lahir 08-09-1947 (usia 78 tahun, Perempuan), nomor RM RM-2025-50922.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Rina Permatasari, Sp.PD-KP (0816-7731-405), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Demam akut + batuk produktif + ronki/suara bronkial lobus atas kanan; suspek pneumonia komunitas (CAP).",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect) terpasang benar pada iluminator. Orientasi standar PA digital (arkus aorta berkalsifikasi di sisi kiri pasien / kanan layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-05-pneumonia-lobaris.jpg",
        "width": 1438,
        "height": 1403,
        "markerText": "Orientasi standar PA digital (arkus aorta berkalsifikasi di sisi kiri pasien / kanan layar)",
        "ctrValid": true,
        "ctrPercent": 58.2,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Proyeksi PA posisi berdiri, penetrasi cukup, inspirasi cukup setinggi iga posterior ke-9, rotasi simetris dengan skapula di luar lapang paru, angulasi normal. Foto layak baca.",
          "temuanInti": "Jantung tampak kardiomegali ringan-sedang dengan CTR sekitar 58%. Aorta tampak elongasi disertai kalsifikasi pada dinding arkus aorta. Pada parenkim lobus atas paru kanan tampak konsolidasi radioopak homogen berbatas tegas di bagian inferior oleh fisura horizontalis, disertai gambaran air bronchogram positif tanpa tanda penarikan volume. Paru kanan bawah dan paru kiri bersih.",
          "kesanDiagnosis": "Pneumonia Lobaris (Lobus Superior Paru Kanan) + Aortosklerosis & Kardiomegali Komorbid. DD: Pneumonia tuberkulosis lobaris akut (bila tidak membaik dengan antibiotik empiris CAP); Karsinoma bronkogenik sentral dengan konsolidasi/pneumonitis pasca-obstruktif (Golden S sign bila disertai kolaps)"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Kelayakan PIRA baik: penetrasi cukup, inspirasi cukup setinggi iga posterior ke-9, simetris dengan skapula di luar lapang paru; foto layak baca dan CTR valid. Jantung tampak kardiomegali ringan-sedang (CTR sekitar 58%), aorta elongasi dan kalsifikasi, trakea tetap di tengah, mediastinum tidak melebar. Kedua hilus normal; pada parenkim lobus superior paru kanan tampak konsolidasi radioopak homogen berbatas tegas di inferior oleh fisura horizontalis disertai air bronchogram positif, sedangkan paru kiri bersih. Kedua hemidiafragma licin, kedua sinus kostofrenikus lancip, tulang dinding toraks kesan intak, dan jaringan lunak baik. Kesan: Pneumonia Lobaris Lobus Superior Paru Kanan disertai kardiomegali dan aortosklerosis (DD: pneumonia tuberkulosis lobaris, konsolidasi pasca-obstruktif karsinoma bronkogenik).",
        "rois": [
          {
            "id": "roi_rul_consolidation",
            "label": "Konsolidasi Homogen Lobus Superior Paru Kanan",
            "x": 24,
            "y": 33,
            "r": 14,
            "finding": "Opasitas homogen mengisi ruang alveolar lobus atas kanan tanpa merusak volume lobus."
          },
          {
            "id": "roi_horizontal_fissure",
            "label": "Batas Inferior Tegas Fisura Horizontalis (Minor)",
            "x": 21,
            "y": 47,
            "r": 11,
            "finding": "Garis batas mendatar sangat tajam setinggi iga anterior ke-4 yang memisahkan konsolidasi lobus atas kanan dari lobus medius/inferior yang masih berudara."
          },
          {
            "id": "roi_air_bronchogram",
            "label": "Air Bronchogram Sign Positif",
            "x": 34,
            "y": 34,
            "r": 8,
            "finding": "Percabangan silinder radiolusen gelap bronkus berisi udara yang dikelilingi alveolus putih berisi eksudat."
          },
          {
            "id": "roi_aortic_calc_05",
            "label": "Elongasi & Kalsifikasi Arkus Aorta (Cek Terakhir!)",
            "x": 58,
            "y": 29,
            "r": 9,
            "finding": "Tonjolan arkus aorta membesar dengan garis kalsifikasi tipis melengkung di tepinya."
          },
          {
            "id": "roi_midline_trachea_05",
            "label": "Trakea Tetap di Tengah (Tanpa Pergeseran Volume)",
            "x": 48,
            "y": 17,
            "r": 6,
            "finding": "Kolom udara trakea tetap lurus di garis tengah."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran konsolidasi homogen di lobus superior paru kanan berbatas tegas fisura horizontalis disertai air bronchogram positif, mengarah ke Pneumonia Lobaris Lobus Superior Paru Kanan; disertai kardiomegali ringan-sedang (CTR +/-58%) dan elongasi serta kalsifikasi arkus aorta. DD: Pneumonia tuberkulosis lobaris akut (bila tidak membaik dengan antibiotik empiris CAP); Karsinoma bronkogenik sentral dengan konsolidasi/pneumonitis pasca-obstruktif (Golden S sign bila disertai kolaps)",
      "vivaQuestion": "Apa arti temuan Air Bronchogram Sign dan mengapa tanda ini penting untuk membedakan konsolidasi paru dari efusi pleura?",
      "vivaAnswerKey": "Air bronchogram adalah tampaknya lumen bronkus yang masih terisi udara (radiolusen) kontras di tengah alveolus sekitarnya yang terisi cairan/eksudat radang (radioopak). Tanda ini membuktikan kelainan berada di dalam parenkim paru (intrapulmonal) dengan jalan napas proksimal terbuka, bukan cairan bebas di rongga pleura."
    },
    {
      "id": "cxr-06",
      "stationId": "radiologi",
      "title": "Bronkopneumonia Bilateral (Bercak Infiltrat Patchy Inhomogen Parakardial & Basal)",
      "blindTitle": "Kasus #06: Foto Polos Toraks - Batuk Berdahak Kental & Sesak Napas 5 Hari",
      "patientName": "Tn. Dedi Kurniawan",
      "age": 54,
      "sex": "Laki-laki",
      "dob": "17-01-1971",
      "mrn": "RM-2025-60344",
      "chiefComplaint": "Batuk berdahak kental kekuningan disertai demam dan sesak napas memberat sejak 5 hari yang lalu.",
      "vitals": {
        "bp": "128/82 mmHg",
        "hr": "102 x/menit",
        "rr": "25 x/menit",
        "temp": "38,6 C",
        "spo2": "94% udara ruang"
      },
      "historyBrief": "Pasien perokok lama dengan riwayat diabetes melitus tipe 2 kurang terkontrol. Batuk makin sering terutama malam hari disertai nyeri otot dan napas terasa berat. Pemeriksaan fisik: Tampak sakit sedang, frekuensi napas meningkat. Pada auskultasi kedua paru terdengar ronki basah halus hingga sedang tersebar di lapang tengah-bawah dan parakardial kanan maupun kiri, tanpa mengi.",
      "doorInstruction": "Pasien laki-laki berusia 54 tahun datang dengan keluhan: Batuk berdahak kental kekuningan disertai demam dan sesak napas memberat sejak 5 hari yang lalu. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Dedi Kurniawan, tanggal lahir 17-01-1971 (usia 54 tahun, Laki-laki), nomor RM RM-2025-60344.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Fajar Nugroho, Sp.P (0812-1945-772), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Demam + batuk purulen + ronki basah bilateral basal/parakardial; kecurigaan bronkopneumonia.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect) terpasang benar pada iluminator. Orientasi standar PA (arkus aorta, apeks jantung, dan udara fundus gaster di sisi kiri pasien / kanan layar; huruf kecil 'a' adalah label panel jurnal asli)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-06-bronkopneumonia.jpg",
        "width": 1022,
        "height": 938,
        "markerText": "Orientasi standar PA (arkus aorta, apeks jantung, dan udara fundus gaster di sisi kiri pasien / kanan layar; huruf kecil 'a' adalah label panel jurnal asli)",
        "ctrValid": true,
        "ctrPercent": 46,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Proyeksi PA berdiri, penetrasi cukup, inspirasi cukup setinggi iga posterior ke-10, rotasi simetris dengan skapula di luar lapang paru, angulasi normal. Foto layak baca.",
          "temuanInti": "Kedua hilus tampak agak kasar disertai peningkatan corakan peribronkial. Corakan bronkovaskular kedua paru tampak meningkat dan kasar. Pada parenkim zona tengah, parakardial, dan basal kedua paru tampak bercak-bercak infiltrat patchy inhomogen berbatas tidak tegas secara bilateral, tanpa kavitas maupun massa.",
          "kesanDiagnosis": "Bronkopneumonia Bilateral. DD: Pneumonia viral / atipikal berat bilateral; Edema paru non-kardiogenik (ARDS awal - korelasikan rasio PaO2/FiO2 klinis)"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Kelayakan PIRA baik: penetrasi cukup, inspirasi cukup setinggi iga posterior ke-10, simetris dengan skapula di luar lapang paru; foto layak baca dan CTR valid. Jantung tidak membesar (CTR sekitar 46%), aorta baik, trakea di tengah, dan mediastinum superior tidak melebar. Kedua hilus tampak kasar, corakan bronkovaskular meningkat bilateral, dan pada parenkim zona tengah, parakardial, serta basal kedua paru tampak bercak infiltrat patchy inhomogen berbatas tidak tegas tanpa kavitas. Kedua hemidiafragma licin, kedua sinus kostofrenikus lancip, tulang dinding toraks kesan intak, dan jaringan lunak baik. Kesan: Bronkopneumonia Bilateral dengan ukuran jantung normal (DD: pneumonia viral/atipikal bilateral, ARDS fase awal).",
        "rois": [
          {
            "id": "roi_bp_right",
            "label": "Bercak Infiltrat Patchy Inhomogen Tengah-Basal Kanan",
            "x": 24,
            "y": 55,
            "r": 16,
            "finding": "Opasitas bercak-bercak multifokal berbatas kabur (fluffy) tersebar di zona tengah hingga basal paru kanan."
          },
          {
            "id": "roi_bp_left",
            "label": "Bercak Infiltrat Patchy Parakardial & Basal Kiri",
            "x": 79,
            "y": 62,
            "r": 16,
            "finding": "Konsolidasi bercak inhomogen konfluens di lapang tengah-bawah dan parakardial paru kiri."
          },
          {
            "id": "roi_bp_spared_apex",
            "label": "Apeks Paru Kiri Relatif Bersih",
            "x": 73,
            "y": 23,
            "r": 10,
            "finding": "Zona apikal-subklavikula kiri masih tampak radiolusen bersih tanpa kavitas."
          },
          {
            "id": "roi_bp_trachea",
            "label": "Trakea di Garis Tengah",
            "x": 52,
            "y": 16,
            "r": 6,
            "finding": "Kolom udara trakea lurus di garis tengah tanpa pendorongan maupun penarikan."
          },
          {
            "id": "roi_bp_cp_r",
            "label": "Sinus Kostofrenikus Kanan Lancip",
            "x": 10,
            "y": 86,
            "r": 7,
            "finding": "Sudut kostofrenikus kanan masih tajam, belum tampak efusi parapneumonik bebas."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran bercak-bercak infiltrat patchy inhomogen bilateral di lapang tengah, parakardial, dan basal kedua paru dengan ukuran jantung normal (CTR +/-46%), mengarah ke Bronkopneumonia Bilateral. DD: Pneumonia viral / atipikal berat bilateral; Edema paru non-kardiogenik (ARDS awal - korelasikan rasio PaO2/FiO2 klinis)",
      "vivaQuestion": "Apa perbedaan utama antara Pneumonia Lobaris dan Bronkopneumonia pada foto polos toraks?",
      "vivaAnswerKey": "Pneumonia lobaris tampak sebagai konsolidasi radioopak homogen yang mengisi satu lobus/segmen secara konfluens, sering berbatas tegas pada fisura interlobaris dengan air bronchogram jelas. Bronkopneumonia tampak sebagai bercak-bercak (patchy) infiltrat inhomogen berbatas kabur mengikuti percabangan peribronkial, umumnya multifokal dan bilateral di parakardial/basal."
    },
    {
      "id": "cxr-07",
      "stationId": "radiologi",
      "title": "Abses Paru Kanan (Kavitas Soliter Berdinding Tebal dengan Air-Fluid Level Tegas)",
      "blindTitle": "Kasus #07: Foto Polos Toraks - Demam Naik-Turun 2 Minggu & Dahak Berbau",
      "patientName": "Tn. Agus Setiawan",
      "age": 49,
      "sex": "Laki-laki",
      "dob": "11-06-1976",
      "mrn": "RM-2025-70118",
      "chiefComplaint": "Demam naik-turun sejak 2 minggu disertai batuk produktif dahak purulen banyak berbau busuk (fetid sputum) dan nyeri dada kanan.",
      "vitals": {
        "bp": "118/74 mmHg",
        "hr": "106 x/menit",
        "rr": "24 x/menit",
        "temp": "38,8 C",
        "spo2": "95% udara ruang"
      },
      "historyBrief": "Tiga minggu lalu pasien sempat mengalami penurunan kesadaran dan muntah akibat intoksikasi alkohol; karies gigi multipel tidak terawat. Sejak 4 hari terakhir batuk mengeluarkan dahak kental kuning kecokelatan berbau menyengat. Pemeriksaan fisik: Higiene oral buruk (periodontitis & karies multipel). Auskultasi paru kanan tengah-bawah terdengar suara napas amforik/bronkial dan ronki basah kasar; paru kiri vesikuler normal. Terpasang elektroda monitor EKG.",
      "doorInstruction": "Pasien laki-laki berusia 49 tahun datang dengan keluhan: Demam naik-turun sejak 2 minggu disertai batuk produktif dahak purulen banyak berbau busuk (fetid sputum) dan nyeri dada kanan. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Agus Setiawan, tanggal lahir 11-06-1976 (usia 49 tahun, Laki-laki), nomor RM RM-2025-70118.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Bima Sakti, Sp.P (0811-2208-901), permintaan Foto Polos Toraks Posisi Tegak (Erect) dengan indikasi: Demam subakut + dahak purulen berbau busuk pasca riwayat aspirasi; suspek abses paru.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA / Erect) terpasang benar pada iluminator. Marker 'L' tampak jelas di sudut kiri atas pasien (kanan atas layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA / Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-07-abses-paru.jpg",
        "width": 873,
        "height": 804,
        "markerText": "Marker 'L' tampak jelas di sudut kiri atas pasien (kanan atas layar)",
        "ctrValid": true,
        "ctrPercent": 49.7,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Marker L terpasang sesuai di sisi kiri pasien, posisi tegak (erect), penetrasi cukup, inspirasi cukup setinggi iga posterior ke-10, simetris dengan skapula di luar lapang paru. Foto layak baca.",
          "temuanInti": "Hilus kanan tampak menebal reaktif, hilus kiri normal. Pada zona tengah-bawah paru kanan tampak kavitas soliter ukuran sekitar 5,5 cm berdinding tebal dengan tepi dalam agak ireguler dan tampak gambaran air-fluid level horizontal tegas di dalamnya, dikelilingi konsolidasi perifokal. Paru kiri bersih.",
          "kesanDiagnosis": "Abses Paru Kanan (ec. Suspek Pneumonia Aspirasi Anaerob). DD: Karsinoma paru sel skuamosa dengan nekrosis/kavitasi sentral (terutama pada perokok usia paruh baya/lanjut); Tuberkulosis paru berkavitas dengan infeksi sekunder bakterial"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Marker L sesuai, penetrasi dan inspirasi cukup setinggi iga posterior ke-10, simetris dengan skapula di luar lapang paru; foto layak baca dan CTR valid. Jantung tidak membesar (CTR sekitar 49%), aorta normal, trakea di tengah, dan mediastinum tidak melebar. Hilus kanan menebal reaktif; pada parenkim zona tengah-bawah paru kanan tampak lesi kavitas soliter berdinding tebal disertai air-fluid level horizontal tegas di dalamnya dan konsolidasi perifokal, sedangkan paru kiri bersih. Kedua hemidiafragma licin, kedua sinus kostofrenikus lancip, tulang dinding toraks kesan intak, dan tampak sadapan EKG eksternal. Kesan: Abses Paru Kanan pada zona tengah-bawah (DD: karsinoma paru sel skuamosa berkavitas, TB paru berkavitas dengan infeksi sekunder).",
        "rois": [
          {
            "id": "roi_abscess_cavity",
            "label": "Kavitas Abses Paru Berdinding Tebal",
            "x": 29,
            "y": 64,
            "r": 13,
            "finding": "Lesi kavitas soliter besar (+/-5,5 cm) di zona tengah-bawah kanan dengan dinding radioopak tebal."
          },
          {
            "id": "roi_abscess_afl",
            "label": "Air-Fluid Level Horizontal Tegas Intrakavitas",
            "x": 28,
            "y": 64,
            "r": 8,
            "finding": "Garis batas mendatar lurus antara udara hitam di superior kavitas dan cairan pus radioopak di inferior kavitas."
          },
          {
            "id": "roi_perifocal_consol",
            "label": "Konsolidasi Pneumonik Perifokal Sekitar Abses",
            "x": 21,
            "y": 59,
            "r": 11,
            "finding": "Perselubungan inflamasi pneumonik di sekeliling kavitas abses dengan batas kranial tegas pada fisura."
          },
          {
            "id": "roi_marker_l_07",
            "label": "Marker L (Sinistra) Kiri Atas Pasien",
            "x": 92,
            "y": 5,
            "r": 6,
            "finding": "Penanda logam L di sudut kanan atas layar memastikan lesi kavitas di sebelah kiri layar berada di paru KANAN (dextra)."
          },
          {
            "id": "roi_ecg_leads_07",
            "label": "Elektroda & Kabel Sadapan EKG (Cek Terakhir!)",
            "x": 54,
            "y": 57,
            "r": 6,
            "finding": "Kancing logam radioopak elektroda EKG proyeksi di atas garis tengah dada."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran kavitas soliter berdinding tebal disertai air-fluid level horizontal tegas di dalamnya dan konsolidasi perifokal pada zona tengah-bawah paru kanan, mengarah ke Abses Paru Kanan. DD: Karsinoma paru sel skuamosa dengan nekrosis/kavitasi sentral (terutama pada perokok usia paruh baya/lanjut); Tuberkulosis paru berkavitas dengan infeksi sekunder bakterial",
      "vivaQuestion": "Bagaimana cara membedakan Abses Paru dengan Empiema Lokulata / Hidropneumotoraks pada pemeriksaan radiologi?",
      "vivaAnswerKey": "Abses paru berbentuk bulat/sferis di dalam parenkim paru, membentuk sudut lancip (acute angle) bila bersinggungan dengan dinding dada, panjang air-fluid level relatif sama pada proyeksi PA dan Lateral, serta dikelilingi konsolidasi paru. Empiema/hidropneumotoraks berada di rongga pleura, berbentuk lentikular/bikonveks yang menekan paru, membentuk sudut tumpul (obtuse angle) dengan dinding dada, dan panjang air-fluid level berbeda antara proyeksi PA dan Lateral."
    },
    {
      "id": "cxr-08",
      "stationId": "radiologi",
      "title": "Massa / Tumor Ganas Paru Kanan (Opasitas Lobulated Berbatas Tegas > 3 cm)",
      "blindTitle": "Kasus #08: Foto Polos Toraks - Batuk Kering 3 Bulan & Penurunan Berat Badan",
      "patientName": "Tn. Bambang Suryono",
      "age": 63,
      "sex": "Laki-laki",
      "dob": "25-10-1962",
      "mrn": "RM-2025-80415",
      "chiefComplaint": "Batuk kering menetap sejak 3 bulan yang lalu disertai batuk bercak darah berulang (hemoptisis) dan penurunan berat badan 9 kg tanpa diet.",
      "vitals": {
        "bp": "134/82 mmHg",
        "hr": "88 x/menit",
        "rr": "20 x/menit",
        "temp": "36,7 C",
        "spo2": "95% udara ruang"
      },
      "historyBrief": "Riwayat merokok kretek 2 bungkus per hari selama 40 tahun (Indeks Brinkman berat / 80 pack-years). Mengeluh nyeri tumpul menetap di dada kanan atas dan mudah lelah, tanpa demam. Pemeriksaan fisik: Tampak kurus, jari tabuh (clubbing finger) positif pada kedua tangan, teraba pembesaran KGB supraklavikula kanan keras terfiksir ukuran 1,5 cm. Suara napas melemah fokal di lapang atas-lateral kanan.",
      "doorInstruction": "Pasien laki-laki berusia 63 tahun datang dengan keluhan: Batuk kering menetap sejak 3 bulan yang lalu disertai batuk bercak darah berulang (hemoptisis) dan penurunan berat badan 9 kg tanpa diet. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Bambang Suryono, tanggal lahir 25-10-1962 (usia 63 tahun, Laki-laki), nomor RM RM-2025-80415.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Ratih Kusumawati, Sp.P(K)-Onk (0811-7720-412), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Hemoptisis kronis + penurunan BB + perokok berat; kecurigaan keganasan paru primer.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect) terpasang benar pada iluminator. Orientasi standar PA digital (arkus aorta, apeks jantung, dan udara kolon/gaster di sisi kiri pasien / kanan layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-08-massa-paru.jpg",
        "width": 887,
        "height": 817,
        "markerText": "Orientasi standar PA digital (arkus aorta, apeks jantung, dan udara kolon/gaster di sisi kiri pasien / kanan layar)",
        "ctrValid": true,
        "ctrPercent": 52.5,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Proyeksi PA berdiri, penetrasi cukup, inspirasi cukup setinggi iga posterior ke-9-10, simetris dengan skapula di luar lapang paru, angulasi normal. Foto layak baca.",
          "temuanInti": "Hilus kanan tampak menebal mencurigakan pembesaran KGB hilus ipsilateral; hilus kiri normal. Pada lapang atas-tengah perifer paru kanan tampak opasitas homogen soliter berbentuk bulat-lobulated berdiameter sekitar 6 cm atau lebih dari 3 cm sehingga dikategorikan sebagai Massa Paru, tanpa air bronchogram. Paru kiri bersih. Hemidiafragma kanan tampak sedikit terangkat dibanding normal; hemidiafragma kiri licin normal.",
          "kesanDiagnosis": "Suspek Karsinoma Paru Primer Kanan (Massa Paru Kanan > 3 cm + Limfadenopati Hilus Kanan). DD: Tuberkuloma besar / Round pneumonia (jarang sebesar 6 cm pada usia lanjut perokok berat); Metastasis paru soliter besar dari keganasan ekstrapulmonal (mis. karsinoma sel ginjal / kolon / sarkoma)"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Kelayakan PIRA baik: penetrasi dan inspirasi cukup setinggi iga posterior ke-9-10, simetris dengan skapula di luar lapang paru; foto layak baca dan CTR valid. Jantung ukuran sekitar CTR 52%, aorta elongasi ringan, trakea di tengah, dan mediastinum tidak melebar. Hilus kanan menebal mencurigakan limfadenopati hilus; pada parenkim lapang atas-tengah perifer paru kanan tampak opasitas homogen soliter bulat-lobulated berdiameter sekitar 6 cm (> 3 cm, kategori massa paru) tanpa air bronchogram, paru kiri bersih. Hemidiafragma kanan sedikit terangkat, sinus kostofrenikus kanan tampak agak tumpul, sinus kiri lancip, dan tulang dinding toraks kesan masih intak pada foto polos. Kesan: Massa Paru Kanan (> 3 cm) disertai limfadenopati hilus kanan suspek keganasan paru primer / karsinoma bronkogenik (DD: metastasis paru soliter besar, tuberkuloma besar).",
        "rois": [
          {
            "id": "roi_lung_mass",
            "label": "Massa Paru Perifer Kanan (> 3 cm, Lobulated)",
            "x": 22,
            "y": 28,
            "r": 13,
            "finding": "Opasitas padat bulat-lobulated berdiameter +/- 6 cm di zona atas-tengah perifer paru kanan."
          },
          {
            "id": "roi_right_hilar_ln",
            "label": "Penebalan Hilus Kanan (Suspek Limfadenopati N1)",
            "x": 35,
            "y": 51,
            "r": 9,
            "finding": "Bayangan hilus kanan tampak padat membesar dibandingkan hilus kiri."
          },
          {
            "id": "roi_right_base_react",
            "label": "Elevasi Ringan Diafragma & Penumpulan Minimal Sinus Kanan",
            "x": 24,
            "y": 77,
            "r": 11,
            "finding": "Hemidiafragma kanan sedikit terangkat dengan sudut kostofrenikus kanan agak tumpul."
          },
          {
            "id": "roi_adjacent_ribs",
            "label": "Evaluasi Iga ke-2 & ke-3 Lateral Kanan Dekat Massa",
            "x": 14,
            "y": 27,
            "r": 8,
            "finding": "Massa menempel langsung ke dinding dada lateral kanan atas; wajib amati keutuhan korteks iga di sekitarnya."
          },
          {
            "id": "roi_left_lung_clean",
            "label": "Paru Kontralateral Bersih Tanpa Nodul Metastasis",
            "x": 73,
            "y": 42,
            "r": 15,
            "finding": "Parenkim paru kiri bersih tanpa nodul multipel (cannonball metastasis)."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran massa radioopak soliter bulat-lobulated berdiameter +/- 6 cm (> 3 cm) di lapang atas-tengah perifer paru kanan disertai penebalan hilus kanan dan penumpulan minimal sudut kostofrenikus kanan, sangat mengarah ke Tumor Ganas Paru Primer (Suspek Karsinoma Bronkogenik Kanan). DD: Tuberkuloma besar / Round pneumonia (jarang sebesar 6 cm pada usia lanjut perokok berat); Metastasis paru soliter besar dari keganasan ekstrapulmonal (mis. karsinoma sel ginjal / kolon / sarkoma)",
      "vivaQuestion": "Berapa batas ukuran diameter pada foto toraks yang membedakan istilah 'Nodul Paru' dan 'Massa Paru', dan apa implikasi diagnosisnya?",
      "vivaAnswerKey": "Batas ukurannya adalah 3 cm: lesi fokal bulat < 3 cm disebut nodul paru (bisa granuloma TB, hamartoma jinak, atau kanker stadium awal), sedangkan lesi >= 3 cm disebut massa paru yang memiliki probabilitas keganasan (karsinoma bronkogenik) sangat tinggi."
    },
    {
      "id": "cxr-09",
      "stationId": "radiologi",
      "title": "Atelektasis Masif / Subtotal Paru Kiri (Perselubungan Homogen + Penarikan Trakea & Jantung Ipsilateral)",
      "blindTitle": "Kasus #09: Foto Polos Toraks - Desaturasi Mendadak Pasca Intubasi di ICU",
      "patientName": "Tn. Wahyu Hidayat",
      "age": 66,
      "sex": "Laki-laki",
      "dob": "04-03-1959",
      "mrn": "RM-2025-90751",
      "chiefComplaint": "Penurunan saturasi oksigen mendadak (SpO2 turun ke 86%) dan peningkatan tekanan puncak jalan napas pada pasien terintubasi di ICU akibat sumbatan sekret kental (mucus plug).",
      "vitals": {
        "bp": "108/68 mmHg",
        "hr": "116 x/menit",
        "rr": "28 x/menit (ventilator/takipnea)",
        "temp": "37,4 C",
        "spo2": "88% dengan FiO2 60%"
      },
      "historyBrief": "Pasien dirawat hari ke-3 pasca operasi laparotomi dengan ventilasi mekanik. Satu jam lalu produksi slym sangat kental diikuti desaturasi akut. Pemeriksaan fisik: Inspeksi dada: gerak dinding dada kiri sangat tertinggal dan tampak lebih cekung dengan sela iga kiri menyempit. Trakea teraba bergeser ke kiri di suprasternal notch. Perkusi pekak di seluruh hemitoraks kiri, suara napas menghilang di paru kiri, paru kanan vesikuler keras.",
      "doorInstruction": "Pasien laki-laki berusia 66 tahun datang dengan keluhan: Penurunan saturasi oksigen mendadak (SpO2 turun ke 86%) dan peningkatan tekanan puncak jalan napas pada pasien terintubasi di ICU akibat sumbatan sekret kental (mucus plug). Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Wahyu Hidayat, tanggal lahir 04-03-1959 (usia 66 tahun, Laki-laki), nomor RM RM-2025-90751.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Kevin Pratama, Sp.An-TI (0811-9981-204), permintaan Foto Polos Toraks Proyeksi AP Portable Cito di ICU dengan indikasi: Desaturasi akut + hilangnya suara napas paru kiri pada pasien terintubasi; evaluasi posisi ETT dan kecurigaan atelektasis masif vs pneumotoraks/efusi.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (AP Supine / ICU Portable) terpasang benar pada iluminator. Penanda PACS kotak hitam-putih kecil di tepi kanan atas pasien (kiri atas layar); orientasi anatomis standar AP ICU (gelembung gaster & NGT di kiri bawah pasien / kanan bawah layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "AP Supine / ICU Portable",
        "isEnrichment": false,
        "isEmergency": true,
        "imagePath": "/cases/cxr-09-atelektasis.jpg",
        "width": 1420,
        "height": 1334,
        "markerText": "Penanda PACS kotak hitam-putih kecil di tepi kanan atas pasien (kiri atas layar); orientasi anatomis standar AP ICU (gelembung gaster & NGT di kiri bawah pasien / kanan bawah layar)",
        "ctrValid": false,
        "ctrInvalidReason": "Proyeksi AP supine portable (klavikula berbentuk huruf V, skapula menutupi lapang paru, jantung termagnifikasi) ditambah batas kiri jantung tertutup perselubungan atelektasis masif kiri sehingga CTR tidak valid dievaluasi.",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos toraks proyeksi AP portable posisi telentang (supine) di ICU: penetrasi cukup memperlihatkan trakea dan selang medis, klavikula berbentuk huruf V dan skapula menutupi lapang paru sesuai proyeksi AP; ukuran jantung / CTR tidak valid dievaluasi karena jantung termagnifikasi pada AP supine dan batas kiri tertutup perselubungan. Foto layak dibaca untuk evaluasi akut.",
          "temuanInti": "Ukuran jantung tidak dapat dievaluasi dengan CTR karena proyeksi AP dan batas kiri tertutup perselubungan, namun tampak jelas bayangan jantung tertarik bergeser jauh ke arah kiri. Trakea dan pipa ETT tampak tertarik mengalami deviasi ke sisi kiri (ipsilateral lesi). Mediastinum tertarik bergeser ke arah hemitoraks kiri.",
          "kesanDiagnosis": "Atelektasis Masif / Subtotal Paru Kiri (ec. Suspek Mucus Plug Bronkus Utama Kiri). DD: Obstruksi bronkus utama kiri oleh massa tumor endobronkial atau benda asing; Agenesia / pasca pneumonektomi kiri (disingkirkan dari anamnesis akut)"
        },
        "sampleEssay": "Foto polos toraks proyeksi AP portable posisi telentang (supine) di ICU. Penetrasi cukup memperlihatkan trakea dan selang medis, skapula overlap sesuai proyeksi AP; foto layak baca untuk evaluasi akut, namun nilai CTR tidak valid karena proyeksi AP dan batas kiri jantung tertutup perselubungan. Jantung, trakea, dan pipa ETT tampak tertarik jauh ke arah kiri (ipsilateral lesi). Hilus kiri tertutup; tampak perselubungan radioopak homogen di hampir seluruh hemitoraks kiri disertai kehilangan volume, sedangkan paru kanan bersih dan hiperinflasi kompensatoar. Hemidiafragma kiri terangkat (gastric bubble naik), sinus kostofrenikus kiri tertutup, sinus kanan lancip, sela iga kiri menyempit dengan tulang kesan intak, serta tampak ujung ETT di atas karina dan NGT di gaster. Kesan: Atelektasis Masif / Subtotal Paru Kiri dengan penarikan trakea dan mediastinum ke ipsilateral, suspek ec. sumbatan mukus (DD: obstruksi bronkus utama kiri oleh massa atau benda asing).",
        "rois": [
          {
            "id": "roi_collapsed_left_lung",
            "label": "Perselubungan Homogen Atelektasis Subtotal Paru Kiri",
            "x": 70,
            "y": 52,
            "r": 20,
            "finding": "Opasitas homogen memenuhi hampir seluruh hemitoraks kiri akibat resorpsi udara distal dari sumbatan bronkus utama kiri."
          },
          {
            "id": "roi_trachea_ett_pull",
            "label": "Penarikan Trakea & Pipa ETT ke Kiri (Ipsilateral Shift!)",
            "x": 53,
            "y": 14,
            "r": 8,
            "finding": "Trakea dan pipa ETT tertarik miring ke arah kiri mendekati paru yang kolaps; ujung ETT berada di atas karina."
          },
          {
            "id": "roi_spine_bare",
            "label": "Korpus Vertebra Terbuka ('Bare Spine') karena Jantung Tertarik ke Kiri",
            "x": 45,
            "y": 58,
            "r": 11,
            "finding": "Batas kanan jantung yang normalnya di sebelah kanan tulang belakang telah tertarik seluruhnya ke sebelah kiri tulang belakang!"
          },
          {
            "id": "roi_comp_hyper_r",
            "label": "Hiperinflasi Kompensatoar Paru Kanan Melintasi Midline",
            "x": 28,
            "y": 46,
            "r": 18,
            "finding": "Paru kanan mengembang sangat besar dan radiolusen hingga herniasi melewati garis tengah vertebra ke kiri atas."
          },
          {
            "id": "roi_elev_stomach_ngt",
            "label": "Elevasi Udara Gaster & Ujung Selang NGT di Bawah Diafragma Kiri",
            "x": 76,
            "y": 84,
            "r": 11,
            "finding": "Gelembung gaster beserta gulungan selang lambung terangkat tinggi mengikuti tarikan hemidiafragma kiri."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran perselubungan radioopak homogen di hampir seluruh hemitoraks kiri disertai tanda kehilangan volume masif (penarikan trakea dan jantung jauh ke kiri/ipsilateral, penyempitan sela iga kiri, elevasi udara gaster/diafragma kiri, serta hiperinflasi kompensatoar paru kanan), sesuai dengan Atelektasis Subtotal / Masif Paru Kiri (suspek ec. mucus plug bronkus utama kiri). Terpasang ETT di trakea di atas karina dan NGT di gaster. DD: Obstruksi bronkus utama kiri oleh massa tumor endobronkial atau benda asing; Agenesia / pasca pneumonektomi kiri (disingkirkan dari anamnesis akut)",
      "vivaQuestion": "Bandingkan 3 penyebab 'Hemitoraks Putih' (Efusi Pleura Masif, Atelektasis Masif, dan Pneumonia Lobaris Besar) berdasarkan posisi trakea dan sela iga!",
      "vivaAnswerKey": "(1) Efusi Pleura Masif: MENDORONG trakea/mediastinum ke kontralateral dan melebarkan sela iga; (2) Atelektasis Masif: MENARIK trakea/mediastinum ke ipsilateral dan menyempitkan sela iga; (3) Pneumonia Lobaris Besar: trakea/mediastinum TETAP DI TENGAH, sela iga simetris, dan tampak air bronchogram positif."
    },
    {
      "id": "cxr-10",
      "stationId": "radiologi",
      "title": "Efusi Pleura Kiri Masif (Perselubungan Homogen, Meniscus Sign, Batas Jantung Tak Terevaluasi & Pendorongan Mediastinum Kontralateral)",
      "blindTitle": "Kasus #10: Foto Polos Toraks - Sesak Napas Memberat Progresif 2 Minggu",
      "patientName": "Ny. Sri Wahyuni",
      "age": 56,
      "sex": "Perempuan",
      "dob": "12-07-1969",
      "mrn": "RM-2025-10028",
      "chiefComplaint": "Sesak napas memberat progresif sejak 2 minggu dan makin berat dalam 2 hari terakhir, lebih nyaman bila berbaring miring ke sisi kiri.",
      "vitals": {
        "bp": "112/72 mmHg",
        "hr": "112 x/menit",
        "rr": "30 x/menit",
        "temp": "36,8 C",
        "spo2": "90% udara ruang"
      },
      "historyBrief": "Disertai batuk kering dan penurunan berat badan 6 kg dalam 2 bulan. Tidak ada demam tinggi menggigil. Pemeriksaan fisik: Tampak sesak sedang-berat, menggunakan otot bantu napas. Hemitoraks kiri tampak lebih cembung dan tertinggal saat bernapas dengan sela iga kiri melebar. Trakea teraba terdorong ke kanan. Fremitus taktil kiri menghilang, perkusi pekak absolut (stony dullness) dari basal hingga subapikal kiri, suara napas kiri menghilang.",
      "doorInstruction": "Pasien perempuan berusia 56 tahun datang dengan keluhan: Sesak napas memberat progresif sejak 2 minggu dan makin berat dalam 2 hari terakhir, lebih nyaman bila berbaring miring ke sisi kiri. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Ny. Sri Wahyuni, tanggal lahir 12-07-1969 (usia 56 tahun, Perempuan), nomor RM RM-2025-10028.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Nadia Larasati, Sp.P (0811-6002-519), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Sesak napas progresif + pekak absolut hemitoraks kiri + deviasi trakea ke kanan; suspek efusi pleura kiri masif.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA / Erect) terpasang benar pada iluminator. Marker 'L' melingkar putih tegas di bahu kiri pasien (kanan atas layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA / Erect",
        "isEnrichment": false,
        "isEmergency": true,
        "imagePath": "/cases/cxr-10-efusi-pleura.jpg",
        "companionImagePath": "/cases/cxr-10b-efusi-ap-supine.jpg",
        "companionLabel": "Pembanding Kritis ICU (cxr-10b): Proyeksi AP Supine + CVC (Klavikula V, Skapula Menutupi Paru, CTR Tidak Valid)",
        "width": 1450,
        "height": 1188,
        "markerText": "Marker 'L' melingkar putih tegas di bahu kiri pasien (kanan atas layar)",
        "ctrValid": false,
        "ctrInvalidReason": "Batas kiri jantung tertutup seluruhnya oleh perselubungan efusi pleura kiri masif (silhouette sign), dan pada film pembanding AP supine (cxr-10b) jantung juga termagnifikasi sehingga ukuran jantung/CTR tidak valid dievaluasi (namun batas kanan jantung tampak jelas terdorong jauh ke hemitoraks kanan).",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Film utama proyeksi PA berdiri (marker L sesuai, penetrasi cukup, inspirasi paru kanan cukup VTh 9-10, klavikula mendatar, skapula tidak menutupi lapang paru). Pada film pembanding AP supine ICU (cxr-10b, terpasang CVC jugularis kanan), tampak ciri khas proyeksi AP yaitu klavikula berbentuk huruf V / agak naik, kedua skapula menutupi lapangan paru, diafragma letak tinggi, dan jantung termagnifikasi. Pada kedua film, ukuran jantung / CTR tidak valid dievaluasi karena batas kiri tertutup perselubungan cairan serta magnifikasi pada proyeksi AP supine.",
          "temuanInti": "Ukuran jantung dan CTR tidak dapat dievaluasi (tertutup perselubungan efusi kiri masif dan termagnifikasi pada film pembanding AP supine), namun batas kanan jantung, trakea, dan mediastinum tampak terdorong tegas ke arah kanan (kontralateral); kontur aorta sebagian tertutup opasitas kiri. Hilus dan parenkim paru kiri tertutup perselubungan radioopak homogen masif hingga subapikal; paru kanan bersih. Pada foto PA berdiri tampak meniscus sign tegas di batas atas cairan dan sela iga kiri melebar, sedangkan pada film pembanding AP supine (cxr-10b) cairan mengalir merata ke posterior menghasilkan perselubungan homogen difus hemitoraks kiri tanpa garis meniscus klasik.",
          "kesanDiagnosis": "Efusi Pleura Kiri Masif dengan Pergeseran Mediastinum ke Kontralateral. DD: Efusi pleura maligna kiri (ec. adenokarsinoma paru / metastasis pleura - kausa tersering efusi masif dewasa/lansia); Pleuritis eksudativa tuberkulosis masif / Empiema toraks kiri"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect) dengan film pembanding proyeksi AP supine ICU (cxr-10b). Pada film utama PA berdiri: marker L sesuai, penetrasi dan inspirasi paru kanan cukup, klavikula mendatar, dan skapula tidak menutupi lapang paru (sedangkan pada film pembanding AP supine tampak klavikula berbentuk huruf V / agak naik, skapula menutupi lapang paru, serta CVC kanan); foto layak baca, namun ukuran jantung (CTR) tidak valid dievaluasi karena batas kiri jantung tertutup perselubungan cairan (silhouette sign) dan pada AP supine jantung juga termagnifikasi. Batas kanan jantung, trakea, dan mediastinum tampak terdorong tegas ke arah kanan (kontralateral). Hilus dan parenkim paru kiri tertutup opasitas kecuali sedikit di apeks; paru kanan bersih. Pada rongga pleura kiri tampak perselubungan radioopak homogen masif yang menutupi sinus kostofrenikus serta hemidiafragma kiri dengan meniscus sign positif pada foto PA berdiri (dan perselubungan homogen difus posterior tanpa meniscus klasik pada foto AP supine), sedangkan sinus kanan lancip dan tulang kesan intak dengan sela iga kiri melebar. Kesan: Efusi Pleura Kiri Masif dengan pendorongan trakea dan mediastinum ke kontralateral (DD: efusi pleura maligna, pleuritis eksudativa TB / empiema).",
        "rois": [
          {
            "id": "roi_massive_eff_l",
            "label": "Perselubungan Homogen Efusi Pleura Kiri Masif",
            "x": 62,
            "y": 66,
            "r": 22,
            "finding": "Opasitas berdensitas cairan homogen tanpa air bronchogram memenuhi lebih dari 2/3 hemitoraks kiri."
          },
          {
            "id": "roi_meniscus_sign",
            "label": "Meniscus Sign / Garis Ellis-Damoiseau",
            "x": 60,
            "y": 38,
            "r": 10,
            "finding": "Batas atas cairan tampak melengkung cekung (konkaf) ke arah kranial dan merambat lebih tinggi di tepi lateral aksila kiri."
          },
          {
            "id": "roi_trachea_push_r",
            "label": "Pendorongan Trakea & Bronkus ke Kanan (Contralateral Shift!)",
            "x": 32,
            "y": 27,
            "r": 8,
            "finding": "Kolom udara trakea terdorong melengkung jauh ke sisi kanan menjauhi perselubungan kiri."
          },
          {
            "id": "roi_heart_push_r",
            "label": "Batas Kanan Jantung Terdorong Jauh ke Hemitoraks Kanan",
            "x": 20,
            "y": 68,
            "r": 11,
            "finding": "Kontur atrium kanan bergeser jauh ke lateral kanan akibat dorongan cairan pleura kiri masif."
          },
          {
            "id": "roi_marker_l_10",
            "label": "Marker L (Sinistra) Melingkar Tegas",
            "x": 80,
            "y": 20,
            "r": 5,
            "finding": "Penanda L memastikan sisi opasitas masif adalah hemitoraks KIRI (sinistra)."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran perselubungan radioopak homogen masif di hemitoraks kiri yang menutupi sinus kostofrenikus serta hemidiafragma kiri disertai meniscus sign dan pendorongan tegas trakea serta jantung ke arah kanan (kontralateral), sesuai dengan Efusi Pleura Kiri Masif. DD: Efusi pleura maligna kiri (ec. adenokarsinoma paru / metastasis pleura - kausa tersering efusi masif dewasa/lansia); Pleuritis eksudativa tuberkulosis masif / Empiema toraks kiri",
      "vivaQuestion": "Apa yang berubah pada gambaran radiologis efusi pleura masif ini seandainya pasien dalam kondisi syok septik sehingga hanya bisa difoto proyeksi AP Supine di tempat tidur (seperti pada film pembanding cxr-10b)?",
      "vivaAnswerKey": "Pada proyeksi AP Supine (cxr-10b): (1) Tampak ciri proyeksi AP berupa klavikula berbentuk huruf V / agak naik (bukan mendatar seperti PA), kedua skapula menutupi lapangan paru, kosta depan terlihat, dan diafragma letak tinggi; (2) Ukuran jantung / CTR tidak valid dievaluasi karena pada AP supine jantung termagnifikasi sekaligus batas kirinya tertutup perselubungan cairan; (3) Cairan efusi mengalir merata ke bagian posterior kavum pleura sehingga tampak kesuraman/perselubungan radioopak homogen difus tanpa garis meniscus klasik, namun pendorongan trakea dan jantung ke kontralateral tetap terlihat jelas."
    },
    {
      "id": "cxr-11",
      "stationId": "radiologi",
      "title": "Pneumotoraks Simpleks Kanan (Area Hiperlusen Avaskular & Garis Pleura Viseralis Tanpa Tanda Tension)",
      "blindTitle": "Kasus #11: Foto Polos Toraks - Nyeri Dada Kanan Tajam Mendadak Saat Inspirasi",
      "patientName": "Nn. Clara Kusuma",
      "age": 30,
      "sex": "Perempuan",
      "dob": "29-05-1995",
      "mrn": "RM-2025-11083",
      "chiefComplaint": "Nyeri dada kanan tajam mendadak yang bertambah saat menarik napas dalam disertai sesak napas ringan sejak 3 jam yang lalu.",
      "vitals": {
        "bp": "118/76 mmHg",
        "hr": "92 x/menit",
        "rr": "22 x/menit",
        "temp": "36,6 C",
        "spo2": "96% udara ruang"
      },
      "historyBrief": "Keluhan muncul setelah terjatuh ringan mengenai sisi kanan tubuh tanpa luka terbuka. Pasien berpostur tinggi kurus, tidak ada demam maupun batuk sebelumnya. Pemeriksaan fisik: Keadaan umum sadar penuh, hemodinamik stabil, JVP tidak meningkat. Trakea teraba di tengah. Gerak dada kanan sedikit tertinggal, perkusi hipersonor di hemitoraks kanan lateral-atas, suara napas vesikuler kanan melemah dibanding kiri, tidak teraba krepitasi subkutis.",
      "doorInstruction": "Pasien perempuan berusia 30 tahun datang dengan keluhan: Nyeri dada kanan tajam mendadak yang bertambah saat menarik napas dalam disertai sesak napas ringan sejak 3 jam yang lalu. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Nn. Clara Kusuma, tanggal lahir 29-05-1995 (usia 30 tahun, Perempuan), nomor RM RM-2025-11083.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Yoga Pratama, Sp.BTKV (0812-7741-553), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Nyeri dada pleuritik akut + hipersonor & penurunan suara napas kanan; suspek pneumotoraks kanan.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan sinar-X telah dijelaskan; pasien menyangkal kemungkinan sedang hamil.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect) terpasang benar pada iluminator. Orientasi standar PA digital (arkus aorta dan apeks jantung di sisi kiri pasien / kanan layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-11-pneumotoraks-simpleks.jpg",
        "width": 1150,
        "height": 1425,
        "markerText": "Orientasi standar PA digital (arkus aorta dan apeks jantung di sisi kiri pasien / kanan layar)",
        "ctrValid": true,
        "ctrPercent": 41.9,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Proyeksi PA berdiri, penetrasi sangat baik, inspirasi cukup setinggi iga posterior ke-10, simetris dengan skapula di luar lapang paru. Foto layak baca.",
          "temuanInti": "Corakan bronkovaskular menghilang (avaskular) pada bagian perifer hemitoraks kanan di sebelah luar garis pleura; corakan paru kiri baik. Paru kanan mengalami kolaps parsial ke arah medial tanpa infiltrat fokal; parenkim paru kiri bersih. Pada pleura kanan tampak area hiperlusen avaskular perifer dari apeks hingga lateral bawah dengan garis pleura viseralis yang tegas; sudut kostofrenikus kanan dan kiri lancip tanpa cairan.",
          "kesanDiagnosis": "Pneumotoraks Simpleks Kanan (Tanpa Tanda Tension). DD: Pneumotoraks traumatik tertutup sederhana vs Pneumotoraks spontan primer; Bula subpleura raksasa (giant emphysematous bulla - dinding bula cekung menghadap dinding dada, bukan sejajar cembung seperti visceral pleural line)"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Kelayakan PIRA baik: penetrasi dan inspirasi cukup setinggi iga posterior ke-10, simetris dengan skapula di luar lapang paru; foto layak baca dan CTR valid. Jantung tidak membesar (CTR sekitar 42%) dan tidak terdorong, aorta normal, trakea tetap di tengah, serta mediastinum tidak bergeser. Kedua hilus posisi normal; pada hemitoraks kanan perifer tampak area hiperlusen avaskular dibatasi garis pleura viseralis (visceral pleural line) tegas disertai kolaps parsial paru kanan ke medial, sedangkan paru kiri bersih. Kedua hemidiafragma melengkung licin tanpa pendataran, kedua sinus kostofrenikus lancip tanpa cairan, tulang dinding toraks kesan intak, dan jaringan lunak tanpa emfisema subkutis. Kesan: Pneumotoraks Simpleks Kanan tanpa tanda pendorongan mediastinum (DD: pneumotoraks spontan primer vs traumatik tertutup, bula subpleura besar).",
        "rois": [
          {
            "id": "roi_pleural_line_upper",
            "label": "Garis Pleura Viseralis Kanan Tegas (Visceral Pleural Line)",
            "x": 20,
            "y": 48,
            "r": 10,
            "finding": "Garis putih setipis pensil yang memisahkan tepi luar paru kanan yang kolaps dari udara bebas di kavum pleura."
          },
          {
            "id": "roi_avascular_zone",
            "label": "Area Hiperlusen Avaskular Perifer Kanan",
            "x": 13,
            "y": 36,
            "r": 11,
            "finding": "Zona hitam pekat di perifer hemitoraks kanan tanpa satu pun cabang pembuluh darah paru."
          },
          {
            "id": "roi_collapsed_lung_edge",
            "label": "Parenkim Paru Kanan Kolaps Parsial",
            "x": 30,
            "y": 50,
            "r": 12,
            "finding": "Paru kanan mengempis parsial ke arah hilus namun masih berudara."
          },
          {
            "id": "roi_no_tension_trachea",
            "label": "Trakea Tetap di Tengah (Eksklusi Tanda Tension!)",
            "x": 52,
            "y": 20,
            "r": 6,
            "finding": "Trakea tetap lurus di tengah dan hemidiafragma kanan tetap melengkung kubah."
          },
          {
            "id": "roi_sharp_sulcus_11",
            "label": "Sinus Kostofrenikus Kanan Tajam Tanpa Cairan",
            "x": 10,
            "y": 88,
            "r": 7,
            "finding": "Tidak tampak batas cairan horizontal di dasar kavum pleura kanan."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran area hiperlusen avaskular di perifer hemitoraks kanan disertai garis pleura viseralis tegas dan kolaps parsial paru kanan tanpa pergeseran trakea/mediastinum maupun depresi diafragma, sesuai dengan Pneumotoraks Simpleks Kanan. DD: Pneumotoraks traumatik tertutup sederhana vs Pneumotoraks spontan primer; Bula subpleura raksasa (giant emphysematous bulla - dinding bula cekung menghadap dinding dada, bukan sejajar cembung seperti visceral pleural line)",
      "vivaQuestion": "Apa perbedaan mekanisme dan gambaran radiologis antara Pneumotoraks Simpleks dan Tension Pneumothorax?",
      "vivaAnswerKey": "Pada pneumotoraks simpleks tidak terbentuk mekanisme katup satu arah (one-way valve) sehingga tekanan intrapleura tidak melebihi tekanan atmosfer secara progresif: trakea dan mediastinum tetap di tengah serta kubah diafragma normal. Pada tension pneumothorax, mekanisme pentil/katup satu arah menjebak udara setiap inspirasi sehingga tekanan positif tinggi mengolapskan paru total, mendorong trakea dan jantung jauh ke kontralateral, menekan diafragma mendatar/terbalik, dan menghambat venous return jantung (syok obstruktif)."
    },
    {
      "id": "cxr-12",
      "stationId": "radiologi",
      "title": "Tension Pneumothorax Kiri (Kegawatdaruratan: Kolaps Paru Total, Pendorongan Trakea/Jantung Jauh ke Kanan & Depresi Diafragma)",
      "blindTitle": "Kasus #12: Foto Polos Toraks - Sesak Napas Sangat Berat & Hipotensi di IGD",
      "patientName": "Ny. Kartini Susilo",
      "age": 76,
      "sex": "Perempuan",
      "dob": "02-01-1949",
      "mrn": "RM-2025-12009",
      "chiefComplaint": "Sesak napas sangat berat mendadak disertai gelisah, keringat dingin, dan penurunan tekanan darah di ruang resusitasi IGD!",
      "vitals": {
        "bp": "82/50 mmHg",
        "hr": "134 x/menit",
        "rr": "36 x/menit",
        "temp": "36,4 C",
        "spo2": "81% dengan NRM 15 L/menit"
      },
      "historyBrief": "Pasien riwayat PPOK emfisematosa bullosa berat mengalami serangan batuk keras diikuti nyeri dada kiri hebat dan sesak progresif cepat dalam 30 menit. (Foto diambil sesaat di ranjang resusitasi; ingat secara klinis tension pneumothorax seharusnya didekompresi tanpa menunggu rontgen!). Pemeriksaan fisik: Tampak sianosis perifer, distensi vena jugularis (JVP meningkat nyata), takikardia & hipotensi (syok obstruktif). Trakea teraba terdorong jauh ke kanan. Hemitoraks kiri mengembang kaku tertinggal, perkusi hipersonor timpani di kiri, suara napas kiri hilang total.",
      "doorInstruction": "Pasien perempuan berusia 76 tahun datang dengan keluhan: Sesak napas sangat berat mendadak disertai gelisah, keringat dingin, dan penurunan tekanan darah di ruang resusitasi IGD! Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Ny. Kartini Susilo, tanggal lahir 02-01-1949 (usia 76 tahun, Perempuan), nomor RM RM-2025-12009.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Reza Mahendra, Sp.EM (0812-9983-112), permintaan Foto Polos Toraks Proyeksi AP Portable Cito Resusitasi dengan indikasi: Gagal napas akut + syok obstruktif + hilangnya suara napas kiri; konfirmasi kegawatdaruratan toraks.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (AP Supine / Semi-Erect Emergency) terpasang benar pada iluminator. Orientasi standar AP IGD/ICU dengan klip sadapan EKG bilateral (kolaps paru & hiperlusensi masif berada di hemitoraks kiri pasien / sisi kanan layar)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "AP Supine / Semi-Erect Emergency",
        "isEnrichment": false,
        "isEmergency": true,
        "imagePath": "/cases/cxr-12-tension-pneumothorax.jpg",
        "width": 1450,
        "height": 1445,
        "markerText": "Orientasi standar AP IGD/ICU dengan klip sadapan EKG bilateral (kolaps paru & hiperlusensi masif berada di hemitoraks kiri pasien / sisi kanan layar)",
        "ctrValid": false,
        "ctrInvalidReason": "Pergeseran kompresif ekstrem mediastinum dan jantung ke hemitoraks kanan akibat tension pneumothorax kiri pada foto AP resusitasi",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos toraks proyeksi AP portable resusitasi; penetrasi cukup, lapang pandang adekuat, tampak alat sadapan EKG; foto layak dibaca dan menunjukkan tanda kegawatdaruratan mengancam nyawa!",
          "temuanInti": "Jantung tampak terdorong ekstrem ke sisi kanan masuk ke hemitoraks kanan. Arkus aorta ikut terdorong ke arah kanan. Trakea tampak terdorong deviasi jauh ke arah kanan (kontralateral).",
          "kesanDiagnosis": "Tension Pneumothorax Sinistra (Pneumotoraks Ventil Kiri). DD: Bula emfisematosa raksasa yang tertekan (giant bullous disease - namun pada bula raksasa tidak menyebabkan kolaps paru bulat di hilus dengan syok akut mendadak; hati-hati klinis!); Hernia diafragmatika traumatika dengan distensi lambung intratorakal masif"
        },
        "sampleEssay": "Foto polos toraks proyeksi AP portable emergensi. Penetrasi dan lapang pandang cukup; foto layak baca untuk evaluasi gawat darurat, namun CTR tidak dievaluasi karena pergeseran mediastinum ekstrem dan proyeksi AP. Jantung, arkus aorta, trakea, dan seluruh mediastinum tampak terdorong jauh ke sisi kanan (kontralateral). Seluruh hemitoraks kiri tampak hiperlusen avaskular masif dengan kolaps total paru kiri menggumpal di regio hilus kiri, disertai kompresi sekunder paru kanan. Hemidiafragma kiri tertekan mendatar ke kaudal (depresi diafragma), sela-sela iga kiri melebar nyata dengan tulang kesan intak, dan tampak sadapan EKG eksternal. Kesan: Tension Pneumothorax Sinistra - kegawatdaruratan medis mengancam nyawa yang memerlukan dekompresi jarum segera (DD: bula emfisematosa raksasa tertekan, hernia diafragmatika traumatika).",
        "rois": [
          {
            "id": "roi_tension_air_l",
            "label": "Hiperlusen Avaskular Masif Bertekanan Tinggi Kiri",
            "x": 67,
            "y": 26,
            "r": 15,
            "finding": "Rongga pleura kiri mengembang penuh udara hitam pekat tanpa corakan pembuluh darah paru."
          },
          {
            "id": "roi_collapsed_stump_l",
            "label": "Kolaps Total Paru Kiri Menggumpal di Hilus",
            "x": 68,
            "y": 52,
            "r": 13,
            "finding": "Seluruh lobus paru kiri mengempis menjadi massa berbatas garis pleura viseralis di dekat hilus kiri."
          },
          {
            "id": "roi_tension_trachea_r",
            "label": "Deviasi Berat Trakea Terdorong ke Kanan",
            "x": 40,
            "y": 17,
            "r": 8,
            "finding": "Trakea terdesak melengkung jauh ke sebelah kanan garis tengah vertebra."
          },
          {
            "id": "roi_tension_heart_r",
            "label": "Pendorongan Jantung & Mediastinum ke Hemitoraks Kanan",
            "x": 36,
            "y": 62,
            "r": 14,
            "finding": "Bayangan jantung terdorong masuk ke dada kanan sehingga menekuk vena kava superior/inferior."
          },
          {
            "id": "roi_depressed_diaph_l",
            "label": "Depresi / Pendataran Berat Hemidiafragma Kiri",
            "x": 79,
            "y": 89,
            "r": 12,
            "finding": "Kubah hemidiafragma kiri tertekan jauh ke bawah dengan sudut kostofrenikus dalam (deep sulcus) dan sela iga kiri melebar."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran hiperlusen avaskular masif di seluruh hemitoraks kiri dengan kolaps paru kiri total ke arah hilus, disertai pendorongan berat trakea, jantung, dan mediastinum ke sisi kanan (kontralateral), depresi hemidiafragma kiri, serta pelebaran sela iga kiri - sesuai dengan TENSION PNEUMOTHORAX SINISTRA (Kegawatdaruratan Medis Mengancam Nyawa!). DD: Bula emfisematosa raksasa yang tertekan (giant bullous disease - namun pada bula raksasa tidak menyebabkan kolaps paru bulat di hilus dengan syok akut mendadak; hati-hati klinis!); Hernia diafragmatika traumatika dengan distensi lambung intratorakal masif",
      "vivaQuestion": "Di lokasi anatomis manakah Anda melakukan penusukan dekompresi jarum (needle decompression) pada kasus ini dan mengapa di tepi atas iga bawahnya?",
      "vivaAnswerKey": "Pada dewasa sesuai ATLS edisi terbaru: Sela Iga ke-4 atau ke-5 di garis aksilaris anterior sisi yang sakit (alternatif klasik/anak: Sela Iga ke-2 garis midklavikula). Jarum ditusukkan tepat di TEPI ATAS iga di bawahnya untuk menghindari cedera bundel neurovaskular interkostalis (VAN) yang berjalan di tepi bawah iga!"
    },
    {
      "id": "cxr-13",
      "stationId": "radiologi",
      "title": "Kardiomegali Konfigurasi LVH & Elongatio-Kalsifikasi Aorta (Penyakit Jantung Hipertensi / HHD)",
      "blindTitle": "Kasus #13: Foto Polos Toraks - Cepat Lelah Saat Naik Tangga & Riwayat Hipertensi",
      "patientName": "Ny. Ratna Sari Dewi",
      "age": 64,
      "sex": "Perempuan",
      "dob": "18-11-1961",
      "mrn": "RM-2025-13054",
      "chiefComplaint": "Cepat lelah dan napas terasa pendek saat naik tangga atau berjalan jauh (dyspnea on effort) sejak 4 bulan terakhir, tanpa sesak saat istirahat telentang.",
      "vitals": {
        "bp": "176/102 mmHg",
        "hr": "82 x/menit",
        "rr": "18 x/menit",
        "temp": "36,6 C",
        "spo2": "98% udara ruang"
      },
      "historyBrief": "Riwayat hipertensi sejak 15 tahun yang lalu namun tidak rutin minum obat antihipertensi (tekanan darah harian sering 170-180 mmHg). Tidak ada demam maupun batuk. Pemeriksaan fisik: Keadaan umum kompos mentis, tidak takipnea saat istirahat. Ictus cordis teraba kuat angkat (heaving) bergeser ke sela iga VI, 2 cm lateral garis midklavikula kiri; terdengar bunyi S4 di apeks. Auskultasi kedua paru vesikuler bersih, tidak terdengar ronki basah basal, tidak ada edema pretibial.",
      "doorInstruction": "Pasien perempuan berusia 64 tahun datang dengan keluhan: Cepat lelah dan napas terasa pendek saat naik tangga atau berjalan jauh (dyspnea on effort) sejak 4 bulan terakhir, tanpa sesak saat istirahat telentang. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Ny. Ratna Sari Dewi, tanggal lahir 18-11-1961 (usia 64 tahun, Perempuan), nomor RM RM-2025-13054.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Lukman Hakim, Sp.JP (0811-5520-318), permintaan Foto Polos Toraks Proyeksi PA Posisi Berdiri (Erect) dengan indikasi: Hipertensi kronis tidak terkontrol + pergeseran ictus cordis + dyspnea on effort; evaluasi kardiomegali & status bendungan paru.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect) terpasang benar pada iluminator. Marker 'D' melingkar tegas di sudut kanan atas pasien (kiri atas layar; D = Derecha/Dextra = Kanan)"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/cxr-13-kardiomegali.jpg",
        "width": 1158,
        "height": 1450,
        "markerText": "Marker 'D' melingkar tegas di sudut kanan atas pasien (kiri atas layar; D = Derecha/Dextra = Kanan)",
        "ctrValid": true,
        "ctrPercent": 65.7,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Marker D (Dextra) sesuai di kanan atas pasien, proyeksi PA berdiri, penetrasi cukup, inspirasi cukup setinggi iga anterior ke-6 / posterior ke-9, rotasi simetris dengan skapula di luar lapang paru; proyeksi PA sehingga pengukuran CTR valid. Foto layak baca.",
          "temuanInti": "Jantung tampak membesar (kardiomegali) dengan nilai CTR sekitar 65% (> 50%), batas kiri melebar dengan apeks jantung bergeser ke laterokaudal tertanam di diafragma kiri sesuai konfigurasi LVH, sedangkan pinggang jantung masih cekung. Aorta tampak mengalami elongasi (elongatio aortae) disertai kalsifikasi melingkar tegas pada arkus aorta.",
          "kesanDiagnosis": "Kardiomegali (LVH) + Elongatio & Kalsifikasi Aorta (Suspek Penyakit Jantung Hipertensi / HHD). DD: Kardiomiopati dilatasi / Penyakit jantung koroner iskemik kronis; Penyakit katup aorta (stenosis/regurgitasi aorta degeneratif kalsifikasi)"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Marker D sesuai, penetrasi dan inspirasi cukup setinggi iga posterior ke-9, simetris dengan skapula di luar lapang paru; foto layak baca dan pengukuran CTR valid. Jantung tampak membesar (kardiomegali) dengan CTR sekitar 65% (> 50%), batas kiri melebar dengan apeks tertanam ke laterokaudal sesuai konfigurasi LVH, disertai elongasi dan kalsifikasi arkus aorta; trakea di tengah dan mediastinum superior tidak melebar. Kedua hilus baik, corakan bronkovaskular normal tanpa sefalisasi, dan parenkim kedua paru bersih tanpa edema alveolar maupun infiltrat. Kedua hemidiafragma licin, kedua sinus kostofrenikus lancip, tulang dinding toraks kesan intak, dan jaringan lunak baik. Kesan: Kardiomegali konfigurasi LVH (CTR sekitar 65%) disertai elongatio dan kalsifikasi aorta mengarah ke Penyakit Jantung Hipertensi (HHD) kompensata (DD: kardiomiopati dilatasi, penyakit katup aorta degeneratif).",
        "rois": [
          {
            "id": "roi_lvh_apex",
            "label": "Apeks Jantung Melebar & Tertanam ke Laterokaudal (LVH)",
            "x": 81,
            "y": 64,
            "r": 12,
            "finding": "Kontur ventrikel kiri membulat melebar ke kiri bawah dengan apeks tertanam pada hemidiafragma kiri."
          },
          {
            "id": "roi_aortic_knob_calc",
            "label": "Elongatio & Kalsifikasi Cincin Arkus Aorta",
            "x": 51,
            "y": 26,
            "r": 8,
            "finding": "Aortic knob menonjol tinggi mendekati klavikula dengan cincin kalsifikasi radioopak tegas di tepinya."
          },
          {
            "id": "roi_cardiac_waist",
            "label": "Pinggang Jantung Tetap Cekung (Bukan Mitral/LAE)",
            "x": 63,
            "y": 43,
            "r": 8,
            "finding": "Lekukan di antara aortic knob dan ventrikel kiri masih cekung (konfigurasi aortik/hipertensif)."
          },
          {
            "id": "roi_clear_lungs_13",
            "label": "Lapang Paru & Sinus Kostofrenikus Bersih (Kompensata)",
            "x": 22,
            "y": 48,
            "r": 14,
            "finding": "Parenkim paru bersih tanpa bat-wing dan sudut kostofrenikus kanan (x=10, y=74) lancip."
          },
          {
            "id": "roi_marker_d_13",
            "label": "Marker D (Dextra / Kanan)",
            "x": 5,
            "y": 10,
            "r": 5,
            "finding": "Penanda D (Dextra/Derecha) menunjukkan sisi kanan pasien."
          }
        ]
      },
      "expectedSummary": "Kesan: Kardiomegali (CTR +/- 65%) dengan konfigurasi pembesaran ventrikel kiri (LVH - apeks tertanam) disertai elongatio dan kalsifikasi arkus aorta tanpa tanda bendungan paru akut, mengarah ke Penyakit Jantung Hipertensi (Hypertensive Heart Disease / HHD) kompensata dengan aortosklerosis. DD: Kardiomiopati dilatasi / Penyakit jantung koroner iskemik kronis; Penyakit katup aorta (stenosis/regurgitasi aorta degeneratif kalsifikasi)",
      "vivaQuestion": "Jelaskan rumus perhitungan Cardiothoracic Ratio (CTR) dan syarat teknis agar CTR tersebut sah digunakan!",
      "vivaAnswerKey": "CTR = (A + B) / C x 100%, di mana A adalah jarak terjauh garis tengah prosesus spinosus ke batas kanan jantung, B adalah jarak terjauh garis tengah ke batas kiri jantung, dan C adalah diameter transversal terdalam rongga toraks terlebar di atas diafragma. Syarat sahnya: proyeksi PA berdiri (erect), inspirasi cukup (iga posterior 9-10), posisi simetris tanpa rotasi, dan tidak ada deformitas dinding dada/efusi yang menutup batas jantung. Normal dewasa <= 50%."
    },
    {
      "id": "cxr-14",
      "stationId": "radiologi",
      "title": "Edema Paru Akut Kardiogenik (Kardiomegali, Sefalisasi Vaskular, Bat-Wing Perihiler & Garis Kerley B)",
      "blindTitle": "Kasus #14: Foto Polos Toraks - Sesak Napas Hebat Mendadak & Ortopnea 2 Jam",
      "patientName": "Tn. Hendra Wijaya",
      "age": 68,
      "sex": "Laki-laki",
      "dob": "09-12-1956",
      "mrn": "RM-2025-14099",
      "chiefComplaint": "Sesak napas hebat mendadak sejak 2 jam yang lalu, tidak sanggup berbaring datar sama sekali (ortopnea berat), disertai batuk berbusa kemerahan (pink frothy sputum).",
      "vitals": {
        "bp": "168/100 mmHg",
        "hr": "122 x/menit",
        "rr": "34 x/menit",
        "temp": "36,7 C",
        "spo2": "87% udara ruang (94% dengan NRM)"
      },
      "historyBrief": "Riwayat infark miokard lama dan gagal jantung kronis; 3 hari terakhir pasien kehabisan obat rutin (furosemid dan lisinopril). Datang ke IGD pukul 17.00 dalam posisi duduk membungkuk. Pemeriksaan fisik: Tampak gelisah, diaphoresis, duduk tegak bertumpu tangan. JVP meningkat 5+4 cmH2O, terdengar gallop S3 di apeks jantung, auskultasi paru terdengar ronki basah halus nyaring di kedua basal hingga lebih dari setengah lapang kedua paru, akral hangat-lembab dengan edema pitting minimal tungkai.",
      "doorInstruction": "Pasien laki-laki berusia 68 tahun datang dengan keluhan: Sesak napas hebat mendadak sejak 2 jam yang lalu, tidak sanggup berbaring datar sama sekali (ortopnea berat), disertai batuk berbusa kemerahan (pink frothy sputum). Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Hendra Wijaya, tanggal lahir 09-12-1956 (usia 68 tahun, Laki-laki), nomor RM RM-2025-14099.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Ardiansyah Putra, Sp.JP-FIHA (0812-8001-449), permintaan Foto Polos Toraks Proyeksi AP Portable Setengah Duduk (Semi-Erect) di IGD dengan indikasi: Sesak napas akut + ortopnea + ronki basah halus bilateral + gallop S3; suspek edema paru akut kardiogenik (ADHF).",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (AP Portable Semi-Erect) terpasang benar pada iluminator. Tampak cap waktu '@17.00HRS' di kanan atas pasien (kiri atas layar) dan kabel sadapan EKG; orientasi standar AP portable"
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "AP Portable Semi-Erect",
        "isEnrichment": false,
        "isEmergency": true,
        "imagePath": "/cases/cxr-14-edema-paru-akut.jpg",
        "width": 1450,
        "height": 1450,
        "markerText": "Tampak cap waktu '@17.00HRS' di kanan atas pasien (kiri atas layar) dan kabel sadapan EKG; orientasi standar AP portable",
        "ctrValid": false,
        "ctrInvalidReason": "Proyeksi AP portable menyebabkan magnifikasi geometris meskipun secara visual tampak kardiomegali jelas disertai gagal jantung kiri akut",
        "ctrPercent": 63.5,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos toraks proyeksi AP portable posisi setengah duduk pukul 17.00; penetrasi dan inspirasi cukup setinggi iga posterior ke-9, posisi simetris; proyeksi AP menyebabkan magnifikasi sehingga angka CTR memiliki keterbatasan, namun foto layak dibaca untuk evaluasi akut.",
          "temuanInti": "Siluet jantung tampak membesar (kardiomegali, dengan catatan faktor magnifikasi proyeksi AP portable). Kedua hilus tampak melebar dan berbatas kabur (perihilar haze). Corakan bronkovaskular meningkat disertai pelebaran pembuluh darah ke lapang atas kedua paru (sefalisasi vaskular).",
          "kesanDiagnosis": "Edema Paru Akut Kardiogenik (Acute Decompensated Heart Failure / ADHF). DD: Edema paru non-kardiogenik / ARDS (biasanya ukuran jantung normal, tanpa sefalisasi/Kerley B, opasitas lebih merata hingga ke perifer); Bronkopneumonia bilateral berat / Pneumonia viral difus"
        },
        "sampleEssay": "Foto polos toraks proyeksi AP portable posisi setengah duduk (semi-erect). Penetrasi dan inspirasi cukup setinggi iga posterior ke-9, simetris; foto layak baca dengan catatan faktor magnifikasi proyeksi AP pada nilai CTR. Siluet jantung tampak membesar (kardiomegali), aorta normal, trakea di tengah, dan mediastinum superior tidak melebar. Kedua hilus melebar kabur (perihilar haze), corakan bronkovaskular meningkat dengan sefalisasi vaskular ke apeks, dan pada parenkim tampak perselubungan alveolar perihiler bilateral simetris (bat-wing appearance) disertai garis Kerley B di basal kanan. Hemidiafragma kanan licin, sudut kostofrenikus kiri agak tumpul suspek efusi pleura minimal reaktif, tulang dinding toraks kesan intak, dan tampak kabel EKG. Kesan: Edema Paru Akut Kardiogenik (ADHF) disertai kardiomegali (DD: edema paru non-kardiogenik / ARDS, bronkopneumonia bilateral difus).",
        "rois": [
          {
            "id": "roi_batwing_l",
            "label": "Opasitas Alveolar Perihiler Kiri (Bat-Wing Appearance)",
            "x": 72,
            "y": 48,
            "r": 15,
            "finding": "Perselubungan berawan konfluens menyebar dari hilus kiri ke zona tengah dengan apeks relatif bersih."
          },
          {
            "id": "roi_batwing_r",
            "label": "Opasitas Alveolar Perihiler & Parakardial Kanan",
            "x": 28,
            "y": 53,
            "r": 14,
            "finding": "Perselubungan alveolar simetris di perihiler hingga zona tengah-bawah kanan."
          },
          {
            "id": "roi_cephalization",
            "label": "Sefalisasi Vaskular (Upper-Lobe Venous Diversion)",
            "x": 34,
            "y": 27,
            "r": 10,
            "finding": "Pembuluh darah vena pulmonalis menuju lobus atas tampak melebar menonjol (sama atau lebih lebar dari pembuluh basal)."
          },
          {
            "id": "roi_kerley_b",
            "label": "Garis Kerley B di Perifer Basal Kanan",
            "x": 14,
            "y": 66,
            "r": 8,
            "finding": "Garis-garis radioopak horizontal halus sepanjang 1-2 cm tegak lurus permukaan pleura lateral basal kanan."
          },
          {
            "id": "roi_cardiomegaly_14",
            "label": "Siluet Kardiomegali & Tumpulnya Sinus Kiri Minimal",
            "x": 75,
            "y": 69,
            "r": 14,
            "finding": "Pembesaran siluet ventrikel kiri disertai penumpulan sudut kostofrenikus kiri oleh efusi transudatif minimal."
          },
          {
            "id": "roi_ecg_wire_14",
            "label": "Kabel Sadapan Monitor EKG (Cek Terakhir #6)",
            "x": 25,
            "y": 36,
            "r": 7,
            "finding": "Garis radioopak lurus kabel monitor EKG melintas diagonal dari bahu kanan ke abdomen kiri."
          }
        ]
      },
      "expectedSummary": "Kesan: Gambaran kardiomegali disertai sefalisasi vaskular, kekaburan perihiler, garis Kerley B basal kanan, perselubungan alveolar perihiler bilateral (bat-wing appearance), dan penumpulan minimal sudut kostofrenikus kiri - sesuai dengan Edema Paru Akut Kardiogenik (Gagal Jantung Kiri Akut Dekompensata / ADHF). DD: Edema paru non-kardiogenik / ARDS (biasanya ukuran jantung normal, tanpa sefalisasi/Kerley B, opasitas lebih merata hingga ke perifer); Bronkopneumonia bilateral berat / Pneumonia viral difus",
      "vivaQuestion": "Sebutkan tahapan perubahan foto toraks sesuai peningkatan tekanan baji kapiler paru (PCWP) pada gagal jantung kiri akut!",
      "vivaAnswerKey": "(1) Tahap 1 - Redistribusi Vaskular (PCWP 13-18 mmHg): Sefalisasi / kranialisasi pembuluh darah lobus atas; (2) Tahap 2 - Edema Interstisial (PCWP 18-25 mmHg): Garis Kerley B di perifer basal, peribronchial cuffing, dan kekaburan hilus (perihilar haze); (3) Tahap 3 - Edema Alveolar (> 25 mmHg): Konsolidasi perihiler bilateral menyerupai sayap kelelawar (bat-wing appearance) disertai efusi pleura."
    },
    {
      "id": "multi-15",
      "stationId": "radiologi",
      "title": "Hidropneumotoraks Dextra",
      "blindTitle": "Kasus #15: Foto Polos Toraks - Sesak Napas Mendadak Pasca Batuk Keras",
      "patientName": "Tn. Hendra Wijaya",
      "age": 42,
      "sex": "Laki-laki",
      "dob": "14-05-1984",
      "mrn": "RM-03-884120",
      "chiefComplaint": "Sesak napas memberat mendadak sejak 6 jam lalu disertai batuk kronik 2 bulan.",
      "vitals": {
        "bp": "118/76 mmHg",
        "hr": "108 x/menit",
        "rr": "28 x/menit",
        "temp": "37,6 C",
        "spo2": "92% udara ruang"
      },
      "historyBrief": "Pasien memiliki riwayat batuk berdahak dan keringat malam 2 bulan terakhir yang belum diobati tuntas. Enam jam sebelum masuk IGD, setelah batuk keras, pasien mengeluh nyeri dada kanan tajam disusul sesak napas. Pemeriksaan fisik: Gerak dada kanan tertinggal; hemitoraks kanan atas hipersonor sedangkan kanan bawah redup; suara napas menurun drastis di seluruh dada kanan disertai succussion splash (+).",
      "doorInstruction": "Pasien laki-laki berusia 42 tahun datang dengan keluhan: Sesak napas memberat mendadak sejak 6 jam lalu disertai batuk kronik 2 bulan. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Hendra Wijaya, tanggal lahir 14-05-1984 (usia 42 tahun, Laki-laki), nomor RM RM-03-884120.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Pratama, Sp.P (0812-8000-1122), permintaan Foto Polos Toraks - Proyeksi PA Erect (Posisi Berdiri/Tegak) dengan indikasi: Evaluasi radiologis atas keluhan: Sesak napas memberat mendadak sejak 6 jam lalu disertai batuk kronik 2 bulan.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect (Posisi Berdiri/Tegak)) terpasang benar pada iluminator. Tidak tampak huruf R/L cetak (dipasang sesuai konvensi anatomis PA erect: arkus aorta dan apeks jantung di sisi kiri pasien)."
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect (Posisi Berdiri/Tegak)",
        "isEnrichment": false,
        "isEmergency": true,
        "imagePath": "/cases/multi-15-hydropneumothorax.jpg",
        "width": 641,
        "height": 716,
        "markerText": "Tidak tampak huruf R/L cetak (dipasang sesuai konvensi anatomis PA erect: arkus aorta dan apeks jantung di sisi kiri pasien).",
        "ctrValid": false,
        "ctrInvalidReason": "Meskipun proyeksi PA tegak, batas kanan jantung tertutup perselubungan cairan basal kanan (silhouette sign) dan mediastinum terdorong ke kiri sehingga perhitungan CTR tidak akurat.",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Secara teknis foto diambil pada proyeksi PA tegak dan layak baca untuk evaluasi patologi pleura-parenkim, namun ukuran jantung tidak dinilai dengan CTR karena batas kanan jantung tertutup perselubungan cairan.",
          "temuanInti": "Jantung: batas kanan jantung tertutup perselubungan cairan di hemitoraks kanan bawah sehingga nilai CTR tidak dapat dievaluasi akurat; batas kiri jantung tampak sedikit terdorong ke kiri. Trakea tampak sedikit terdorong ringan ke arah kiri (kontralateral). Mediastinum superior tidak melebar, tampak sedikit bergeser ke arah kiri.",
          "kesanDiagnosis": "Hidropneumotoraks Dextra. DD: Piopneumotoraks dextra (mengingat riwayat batuk kronik/suspek fistel bronkopleural TB); Hemopneumotoraks dextra (bila terdapat riwayat trauma/ruptur adhesi vaskular)"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Penetrasi dan inspirasi cukup, simetris dengan skapula di luar lapang paru; foto layak baca, namun CTR tidak dapat dievaluasi akurat karena batas kanan jantung tertutup perselubungan cairan. Trakea dan batas kiri jantung tampak sedikit terdorong ke kiri; aorta dalam batas normal. Pada hemitoraks kanan superolateral tampak area hiperlusen avaskular dengan garis pleura viseralis tegas dan kolaps paru kanan ke medial, sedangkan paru kiri bersih. Di basal hemitoraks kanan tampak perselubungan radioopak homogen menutupi hemidiafragma serta sinus kostofrenikus kanan dengan batas udara-cairan (air-fluid level) lurus horizontal tegas tanpa meniscus sign; sinus kiri lancip dan tulang dinding toraks kesan intak. Kesan: Hidropneumotoraks Dextra (DD: piopneumotoraks ec. fistel bronkopleural TB, hemopneumotoraks).",
        "rois": [
          {
            "id": "roi-m15-air-fluid-level",
            "label": "Batas Udara-Cairan Horizontal Tegas (Tanpa Meniscus)",
            "x": 23,
            "y": 62,
            "r": 16,
            "finding": "Garis batas horizontal lurus sejajar lantai antara udara bebas intrapleura di atas dan cairan pleura di bawah pada foto tegak."
          },
          {
            "id": "roi-m15-avascular-air",
            "label": "Area Hiperlusen Avaskular Kavum Pleura Kanan",
            "x": 16,
            "y": 41,
            "r": 13,
            "finding": "Rongga pleura kanan bagian atas-lateral tampak hitam pekat tanpa corakan pembuluh darah paru."
          },
          {
            "id": "roi-m15-visceral-pleural-line",
            "label": "Visceral Pleural Line & Paru Kanan Kolaps",
            "x": 33,
            "y": 43,
            "r": 11,
            "finding": "Tepi pleura viseralis membatasi lobus paru kanan yang kolaps ke arah medial/hilus."
          },
          {
            "id": "roi-m15-basal-fluid",
            "label": "Perselubungan Cairan Homogen Basal Kanan",
            "x": 24,
            "y": 78,
            "r": 15,
            "finding": "Opasitas homogen cairan menutupi hemidiafragma kanan, sinus kostofrenikus kanan, dan batas kanan jantung."
          },
          {
            "id": "roi-m15-left-cpa",
            "label": "Sinus Kostofrenikus Kiri Lancip (Pembanding Normal)",
            "x": 90,
            "y": 87,
            "r": 7,
            "finding": "Sudut kostofrenikus kiri tetap tajam/lancip sebagai pembanding sisi sehat."
          }
        ]
      },
      "expectedSummary": "Gambaran area hiperlusen avaskular disertai kolaps paru kanan dan perselubungan homogen basal kanan dengan batas udara-cairan horizontal tegas di hemitoraks kanan, sesuai dengan Hidropneumotoraks Dextra. DD: Piopneumotoraks dextra (mengingat riwayat batuk kronik/suspek fistel bronkopleural TB); Hemopneumotoraks dextra (bila terdapat riwayat trauma/ruptur adhesi vaskular)",
      "vivaQuestion": "Mengapa batas atas cairan pada hidropneumotoraks berbentuk garis lurus mendatar, sedangkan pada efusi pleura murni melengkung cekung (meniscus sign)?",
      "vivaAnswerKey": "Pada efusi pleura murni, tekanan negatif intrapleura dan gaya kapilaritas menarik cairan tipis lebih tinggi di sepanjang tepi pleura lateral sehingga proyeksi sinar-X menghasilkan garis cekung meniscus. Ketika udara masuk ke rongga pleura (hidropneumotoraks), tekanan negatif hilang dan terbentuk antarmuka bebas udara-cairan yang mengikuti gravitasi menjadi garis horizontal datar."
    },
    {
      "id": "multi-16",
      "stationId": "radiologi",
      "title": "Tuberkulosis (TB) Milier",
      "blindTitle": "Kasus #16: Foto Polos Toraks - Demam Lama 1 Bulan & Keringat Malam",
      "patientName": "Tn. Rian Saputra",
      "age": 37,
      "sex": "Laki-laki",
      "dob": "22-08-1989",
      "mrn": "RM-03-771904",
      "chiefComplaint": "Demam hilang timbul sejak 1 bulan, penurunan berat badan 8 kg, keringat malam, dan sesak napas ringan.",
      "vitals": {
        "bp": "110/70 mmHg",
        "hr": "102 x/menit",
        "rr": "24 x/menit",
        "temp": "38,3 C",
        "spo2": "95% udara ruang"
      },
      "historyBrief": "Pasien laki-laki 37 tahun dengan riwayat imunokompromais (HIV dalam evaluasi ARV) datang dengan demam subfebris berkepanjangan, lemas, batuk kering, dan nafsu makan turun. Pemeriksaan fisik: Konjungtiva anemis ringan, limfadenopati servikal multipel kecil kenyal, auskultasi paru vesikuler kasar dengan ronki halus minimal bilateral, hepatosplenomegali ringan.",
      "doorInstruction": "Pasien laki-laki berusia 37 tahun datang dengan keluhan: Demam hilang timbul sejak 1 bulan, penurunan berat badan 8 kg, keringat malam, dan sesak napas ringan. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Rian Saputra, tanggal lahir 22-08-1989 (usia 37 tahun, Laki-laki), nomor RM RM-03-771904.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Nabila, Sp.PD-KPTI (0811-9022-3344), permintaan Foto Polos Toraks - Proyeksi PA Erect (Posisi Berdiri/Tegak) dengan indikasi: Evaluasi radiologis atas keluhan: Demam hilang timbul sejak 1 bulan, penurunan berat badan 8 kg, keringat malam, dan sesak napas ringan.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Toraks sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Toraks; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Toraks (PA Erect (Posisi Berdiri/Tegak)) terpasang benar pada iluminator. Penanda orientasi digital lateral (dipasang sesuai konvensi PA: arkus aorta & apeks jantung di sisi kiri pasien)."
      },
      "radiology": {
        "organCategory": "toraks",
        "modality": "Foto Polos Toraks",
        "projection": "PA Erect (Posisi Berdiri/Tegak)",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/multi-16-miliary-tb.jpg",
        "width": 876,
        "height": 792,
        "markerText": "Penanda orientasi digital lateral (dipasang sesuai konvensi PA: arkus aorta & apeks jantung di sisi kiri pasien).",
        "ctrValid": true,
        "ctrPercent": 60.5,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Proyeksi PA posisi berdiri (erect): klavikula mendatar setinggi T3-T4, kedua skapula tidak menutupi lapangan paru, penetrasi cukup, inspirasi cukup (diafragma setinggi V. Thorakal 9-10 dengan kosta belakang terlihat jelas), dan tanpa rotasi sehingga foto layak baca serta pengukuran CTR valid (berbeda dari proyeksi AP yang jantungnya termagnifikasi sehingga CTR tidak valid).",
          "temuanInti": "Jantung tampak membesar dengan nilai CTR di atas 50% (sekitar 58%, valid karena foto PA berdiri), apeks jantung di atas diafragma kiri. Aorta tampak menonjol (elongasi aorta) disertai kalsifikasi tipis arkus aorta; trakea di tengah dan mediastinum tidak melebar. Corakan bronkovaskular sebagian tertutup oleh pola infiltrat interstisial berupa bintik mikronoduler halus 1-3 mm tersebar difus merata dari apeks hingga basal dan perifer kedua paru (bukan potongan melintang pembuluh darah / vaskuler ortograd yang hanya berada di sentral perihiler).",
          "kesanDiagnosis": "Tuberkulosis (TB) Paru Milier disertai Kardiomegali Ringan & Elongasi/Kalsifikasi Arkus Aorta. DD: Metastasis paru tipe milier (mis. karsinoma tiroid, ginjal, atau koriokarsinoma); Pneumokoniosis (silikosis / antrakosis) atau infeksi jamur diseminata (histoplasmosis)"
        },
        "sampleEssay": "Foto polos toraks proyeksi PA posisi berdiri (erect). Kelayakan PIRA terpenuhi: penetrasi dan inspirasi cukup, simetris dengan skapula di luar lapang paru; foto layak baca dan CTR valid. Jantung tampak sedikit membesar (CTR sekitar 58-60%) disertai elongasi dan kalsifikasi tipis arkus aorta; trakea di tengah dan mediastinum tidak melebar. Kedua hilus tidak tampak limfadenopati besar; pada seluruh parenkim kedua paru dari apeks hingga basal tampak bercak mikronoduler interstisial halus berukuran seragam 1-3 mm tersebar difus merata (snowstorm / miliary appearance) tanpa kavitas. Kedua hemidiafragma licin, kedua sinus kostofrenikus lancip, tulang dinding toraks kesan intak, dan jaringan lunak baik. Kesan: Tuberkulosis (TB) Paru Milier disertai kardiomegali ringan dan aortosklerosis (DD: metastasis paru tipe milier, pneumokoniosis atau infeksi jamur diseminata).",
        "rois": [
          {
            "id": "roi-m16-right-miliary",
            "label": "Bercak Mikronoduler 1-3 mm Difus Paru Kanan ('Snowstorm')",
            "x": 27,
            "y": 42,
            "r": 16,
            "finding": "Ratusan titik mikronoduler diskret ukuran seragam 1-3 mm memenuhi interstisial paru kanan dari apeks hingga perifer."
          },
          {
            "id": "roi-m16-left-miliary",
            "label": "Bercak Mikronoduler 1-3 mm Difus Paru Kiri",
            "x": 75,
            "y": 46,
            "r": 15,
            "finding": "Distribusi mikronodul simetris merata pada seluruh zona paru kiri."
          },
          {
            "id": "roi-m16-basal-right",
            "label": "Penyebaran Mikronodul hingga Basal & Perifer Kanan",
            "x": 23,
            "y": 68,
            "r": 12,
            "finding": "Mikronodul tetap tampak sampai zona bawah dan 1/3 perifer (membedakan dari vaskuler ortograd sentral)."
          },
          {
            "id": "roi-m16-aortic-knob",
            "label": "Elongasi & Kalsifikasi Tipis Knob Aorta",
            "x": 62,
            "y": 33,
            "r": 8,
            "finding": "Knob aorta menonjol disertai garis kalsifikasi kurvilinier tipis pada dindingnya."
          },
          {
            "id": "roi-m16-perihilar-vessels",
            "label": "Area Perihiler (Lokasi Pembanding Vaskuler Ortograd)",
            "x": 36,
            "y": 55,
            "r": 8,
            "finding": "Di zona perihiler sentral, pembuluh darah potongan melintang tampak bulat lebih putih tegas dekat cabang vaskular."
          }
        ]
      },
      "expectedSummary": "Gambaran bercak mikronoduler interstisial halus (1-3 mm) tersebar difus merata pada seluruh lapang kedua paru, mengarah ke Tuberkulosis Paru Milier, disertai kardiomegali ringan dan kalsifikasi arkus aorta. DD: Metastasis paru tipe milier (mis. karsinoma tiroid, ginjal, atau koriokarsinoma); Pneumokoniosis (silikosis / antrakosis) atau infeksi jamur diseminata (histoplasmosis)",
      "vivaQuestion": "Bagaimana cara membedakan bercak mikronodul TB milier dengan potongan melintang pembuluh darah paru normal (vaskuler ortograd) pada foto toraks?",
      "vivaAnswerKey": "Vaskuler ortograd tampak sebagai titik bulat yang sangat putih (radioopak padat), berbatas tajam, hanya terletak di area perihiler/sentral, dan selalu berdekatan dengan cabang pembuluh darah longitudinal seukuran atau bronkus pasangannya (end-on bronchus). Sebaliknya, mikronodul TB milier tampak lebih samar di jaringan interstisial dengan ukuran seragam 1-3 mm dan menyebar merata hingga ke apeks serta 1/3 perifer paru tempat pembuluh darah besar sudah tidak ada."
    },
    {
      "id": "multi-17",
      "stationId": "radiologi",
      "title": "Pneumoperitoneum ec. Suspek Perforasi Organ Berongga",
      "blindTitle": "Kasus #17: Foto Polos Torakoabdominal - Nyeri Ulu Hati Hebat Mendadak",
      "patientName": "Tn. Suryadi",
      "age": 54,
      "sex": "Laki-laki",
      "dob": "09-11-1972",
      "mrn": "RM-03-652019",
      "chiefComplaint": "Nyeri seluruh perut mendadak seperti ditusuk sejak 5 jam lalu.",
      "vitals": {
        "bp": "96/64 mmHg",
        "hr": "118 x/menit",
        "rr": "26 x/menit",
        "temp": "38,1 C",
        "spo2": "96% udara ruang"
      },
      "historyBrief": "Pasien memiliki riwayat nyeri ulu hati kronik dan konsumsi rutin obat pereda nyeri lutut (NSAID) beli bebas selama 3 tahun. Lima jam lalu muncul nyeri epigastrium hebat mendadak yang menyebar ke seluruh perut. Pemeriksaan fisik: Pasien tampak kesakitan, berbaring diam menekuk lutut; abdomen tegang seperti papan (defans muskular + / board-like rigidity di seluruh kuadran), nyeri tekan dan nyeri lepas (+), pekak hati menghilang pada perkusi, bising usus menurun.",
      "doorInstruction": "Pasien laki-laki berusia 54 tahun datang dengan keluhan: Nyeri seluruh perut mendadak seperti ditusuk sejak 5 jam lalu. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Suryadi, tanggal lahir 09-11-1972 (usia 54 tahun, Laki-laki), nomor RM RM-03-652019.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Ardiansyah, Sp.B-KBD (0812-3311-4455), permintaan Foto Toraks Tegak / Abdomen Atas Erect - Proyeksi PA / AP Erect (Tegak Mencakup Kedua Kubah Diafragma) dengan indikasi: Evaluasi radiologis atas keluhan: Nyeri seluruh perut mendadak seperti ditusuk sejak 5 jam lalu.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Toraks Tegak / Abdomen Atas Erect sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Toraks Tegak / Abdomen Atas Erect; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Toraks Tegak / Abdomen Atas Erect (PA / AP Erect (Tegak Mencakup Kedua Kubah Diafragma)) terpasang benar pada iluminator. L (Tampak jelas di sudut kanan atas film - orientasi anatomis benar)."
      },
      "radiology": {
        "organCategory": "abdomen",
        "modality": "Foto Toraks Tegak / Abdomen Atas Erect",
        "projection": "PA / AP Erect (Tegak Mencakup Kedua Kubah Diafragma)",
        "isEnrichment": true,
        "isEmergency": true,
        "imagePath": "/cases/multi-17-pneumoperitoneum.jpg",
        "width": 1400,
        "height": 1159,
        "markerText": "L (Tampak jelas di sudut kanan atas film - orientasi anatomis benar).",
        "ctrValid": false,
        "ctrInvalidReason": "Fokus pemotretan berpusat pada torakoabdominal tegak (kubah diafragma) dengan apeks paru terpotong di atas dan pasien akut kesakitan.",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos torakoabdominal posisi tegak dengan marker L sesuai; kubah hemidiafragma tercakup jelas sehingga layak baca untuk evaluasi udara bebas subdiafragma.",
          "temuanInti": "Pada area subdiafragma kanan, tampak bayangan radiolusen berbentuk bulan sabit (crescent sign) tepat di antara kubah hemidiafragma kanan dan permukaan atas hepar, sesuai gambaran udara bebas intraperitoneal (pneumoperitoneum). Kubah hemidiafragma kanan tervisualisasi sebagai garis melengkung tipis tegas karena dikelilingi udara di kedua sisinya; basal paru kanan-kiri tidak tampak konsolidasi maupun efusi pleura. Jaringan lunak dinding torakoabdominal yang tervisualisasi baik tanpa emfisema subkutis (evaluasi lengkap abdomen bawah idealnya dilengkapi seri BNO 3 posisi).",
          "kesanDiagnosis": "Pneumoperitoneum ec. Suspek Perforasi Organ Berongga (Hollow Viscus Perforation). DD: Perforasi ulkus gaster / duodenum (sangat sesuai riwayat konsumsi NSAID kronik + pekak hati menghilang); Perforasi apendiks / divertikulum / ileum tifoid"
        },
        "sampleEssay": "Foto polos torakoabdominal proyeksi tegak (erect) mencakup kedua kubah diafragma. Marker L sesuai dan eksposi cukup; foto layak baca untuk evaluasi udara bebas subdiafragma (bukan fokus evaluasi CTR). Pada subdiafragma kanan tampak bayangan radiolusen berbentuk bulan sabit (crescent sign) tegas di antara kubah hemidiafragma kanan dan permukaan superior hepar sesuai udara bebas intraperitoneal, sedangkan di bawah hemidiafragma kiri tampak udara gaster. Basal kedua paru bersih tanpa konsolidasi atau efusi pleura, dan lengkung usus atas yang tervisualisasi tidak tampak step-ladder air-fluid level maupun batu radioopak. Tulang kostae dan vertebra yang tervisualisasi kesan intak serta jaringan lunak baik. Kesan: Pneumoperitoneum (udara bebas subdiafragma kanan) ec. suspek perforasi organ berongga / perforasi ulkus peptikum (DD: perforasi apendiks atau viskus berongga lainnya).",
        "rois": [
          {
            "id": "roi-m17-crescent-sign",
            "label": "Crescent Sign - Udara Bebas Subdiafragma Kanan",
            "x": 38,
            "y": 40,
            "r": 12,
            "finding": "Bayangan radiolusen bulan sabit tegas tepat di bawah kubah hemidiafragma kanan dan di atas hepar - tanda patognomonik pneumoperitoneum."
          },
          {
            "id": "roi-m17-liver-dome",
            "label": "Bayangan Homogen Hepar di Bawah Udara Bebas",
            "x": 37,
            "y": 56,
            "r": 14,
            "finding": "Permukaan superior hepar terpisah dari diafragma oleh pengumpulan udara bebas intraperitoneal."
          },
          {
            "id": "roi-m17-marker-l",
            "label": "Marker Anatomis L (Sinistra)",
            "x": 91,
            "y": 8,
            "r": 5,
            "finding": "Marker L memastikan orientasi film benar: sisi kiri gambar adalah sisi kanan pasien (lokasi hepar)."
          },
          {
            "id": "roi-m17-left-hemidiaphragm",
            "label": "Area Hemidiafragma Kiri & Jantung",
            "x": 69,
            "y": 45,
            "r": 12,
            "finding": "Batas kubah diafragma kiri dan siluet jantung bagian bawah."
          }
        ]
      },
      "expectedSummary": "Gambaran udara bebas subdiafragma berbentuk bulan sabit (crescent sign) di bawah hemidiafragma kanan, sesuai dengan Pneumoperitoneum ec. suspek perforasi organ berongga (ulkus peptikum perforasi). DD: Perforasi ulkus gaster / duodenum (sangat sesuai riwayat konsumsi NSAID kronik + pekak hati menghilang); Perforasi apendiks / divertikulum / ileum tifoid",
      "vivaQuestion": "Jika pasien peritonitis sangat lemah dan tidak mampu berdiri maupun duduk untuk foto Erect, posisi rontgen apa yang harus diminta untuk mendeteksi pneumoperitoneum?",
      "vivaAnswerKey": "Posisi Left Lateral Decubitus (LLD) - pasien berbaring miring ke sisi KIRI selama 5-10 menit sebelum difoto dengan sinar horizontal, sehingga udara bebas naik ke sisi KANAN atas berkumpul di antara tepi lateral hepar dan dinding abdomen kanan (tidak terkecoh udara gaster)."
    },
    {
      "id": "multi-18",
      "stationId": "radiologi",
      "title": "Ileus Obstruktif Letak Tinggi (Small Bowel Obstruction)",
      "blindTitle": "Kasus #18: Foto Polos Abdomen - Nyeri Perut Kolik, Muntah & Tidak Bisa Flatus",
      "patientName": "Ny. Ratna Sari",
      "age": 48,
      "sex": "Perempuan",
      "dob": "03-04-1978",
      "mrn": "RM-03-540982",
      "chiefComplaint": "Muntah-muntah hijau menyemprot, nyeri perut hilang timbul (kolik), perut kembung, dan tidak bisa buang angin (flatus) maupun BAB sejak 2 hari lalu.",
      "vitals": {
        "bp": "104/70 mmHg",
        "hr": "110 x/menit",
        "rr": "22 x/menit",
        "temp": "37,2 C",
        "spo2": "98% udara ruang"
      },
      "historyBrief": "Pasien memiliki riwayat operasi laparotomi apendektomi 4 tahun silam. Sejak 2 hari lalu perut terasa melilit periodik diikuti muntah berulang dan konstipasi absolut. Pemeriksaan fisik: Tampak jaringan parut laparotomi mediana lama; abdomen distensi sentral, timpani, auskultasi bising usus meningkat (hiperperistaltik disertai borborygmi & metallic sound), defans muskular (-), colok dubur ampula rekti kolaps.",
      "doorInstruction": "Pasien perempuan berusia 48 tahun datang dengan keluhan: Muntah-muntah hijau menyemprot, nyeri perut hilang timbul (kolik), perut kembung, dan tidak bisa buang angin (flatus) maupun BAB sejak 2 hari lalu. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Ny. Ratna Sari, tanggal lahir 03-04-1978 (usia 48 tahun, Perempuan), nomor RM RM-03-540982.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Hendro, Sp.B (0811-2200-7788), permintaan Foto Polos Abdomen / BNO Akut - Proyeksi AP Erect (Posisi Berdiri/Tegak - Bagian Seri Abdomen 3 Posisi) dengan indikasi: Evaluasi radiologis atas keluhan: Muntah-muntah hijau menyemprot, nyeri perut hilang timbul (kolik), perut kembung, dan tidak bisa buang angin (flatus) maupun BAB sejak 2 hari lalu.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Abdomen / BNO Akut sesuai keluhan klinis serta kontraindikasi relatif pajanan sinar-X telah dijelaskan; pasien menyangkal kemungkinan sedang hamil.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Abdomen / BNO Akut; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Abdomen / BNO Akut (AP Erect (Posisi Berdiri/Tegak - Bagian Seri Abdomen 3 Posisi)) terpasang benar pada iluminator. R (Tampak di sudut kanan atas monitor; perhatikan konfirmasi orientasi kiri-kanan film saat pemasangan)."
      },
      "radiology": {
        "organCategory": "abdomen",
        "modality": "Foto Polos Abdomen / BNO Akut",
        "projection": "AP Erect (Posisi Berdiri/Tegak - Bagian Seri Abdomen 3 Posisi)",
        "isEnrichment": true,
        "isEmergency": true,
        "imagePath": "/cases/multi-18-small-bowel-obstruction.jpg",
        "width": 1187,
        "height": 1400,
        "markerText": "R (Tampak di sudut kanan atas monitor; perhatikan konfirmasi orientasi kiri-kanan film saat pemasangan).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks.",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos abdomen posisi tegak (bagian dari pemeriksaan abdomen akut), eksposi cukup, layak baca dengan catatan perlu melengkapi evaluasi kubah diafragma dan kavum pelvis bawah pada seri 3 posisi.",
          "temuanInti": "Preperitoneal fat line kanan dan kiri sulit dievaluasi penuh karena desakan dilatasi lengkung usus hingga ke lateral. Garis psoas kanan dan kiri tertutup oleh bayangan dilatasi lengkung-lengkung usus. Kontur kedua ginjal tertutup bayangan udara dan cairan usus.",
          "kesanDiagnosis": "Ileus Obstruktif Letak Tinggi (Small Bowel Obstruction). DD: Ileus obstruktif mekanik usus halus ec. adhesi peritoneal pasca apendektomi (etiologi tersering); Ileus obstruktif mekanik ec. hernia inkarserata interna/eksterna atau volvulus usus halus"
        },
        "sampleEssay": "Foto polos abdomen akut proyeksi AP posisi tegak (erect). Eksposi cukup memperlihatkan distribusi udara dan batas cairan usus; foto layak baca sebagai bagian seri abdomen 3 posisi (CTR tidak relevan pada foto abdomen). Preperitoneal fat line, psoas line, dan kontur kedua ginjal tertutup desakan dilatasi usus. Tampak dilatasi multipel lengkung usus halus sentral berdiameter > 3 cm dengan gambaran plika sirkularis (coiled-spring) serta multipel air-fluid level bertingkat-tingkat (step-ladder appearance), disertai menghilangnya udara di kolon distal dan kavum pelvis. Tidak tampak udara bebas ekstraluminer maupun batu radioopak; tulang lumbosakral dan pelvis kesan intak. Kesan: Ileus Obstruktif Letak Tinggi / Small Bowel Obstruction (DD: ileus obstruktif mekanik ec. adhesi pasca operasi, hernia inkarserata).",
        "rois": [
          {
            "id": "roi-m18-upper-afl",
            "label": "Air-Fluid Level Lebar di Lengkung Usus Halus Atas",
            "x": 69,
            "y": 17,
            "r": 14,
            "finding": "Lengkung usus halus atas sangat berdilatasi (>3 cm) dengan batas permukaan udara-cairan horizontal tegas."
          },
          {
            "id": "roi-m18-stepladder-center",
            "label": "Susunan Step-Ladder Air-Fluid Levels Sentral",
            "x": 42,
            "y": 62,
            "r": 16,
            "finding": "Multipel batas udara-cairan pendek bertingkat-tingkat menyerupai anak tangga di regio sentral abdomen."
          },
          {
            "id": "roi-m18-stepladder-left",
            "label": "Air-Fluid Level Bertingkat Sisi Lateral Kiri Gambar",
            "x": 14,
            "y": 53,
            "r": 13,
            "finding": "Beberapa tingkat batas udara-cairan berbeda ketinggian pada segmen jejunum/ileum."
          },
          {
            "id": "roi-m18-coiled-spring",
            "label": "Dilatasi Usus Halus dengan Lipatan Valvulae Conniventes",
            "x": 22,
            "y": 29,
            "r": 13,
            "finding": "Dinding mukosa memperlihatkan lipatan melintang penuh khas usus halus."
          },
          {
            "id": "roi-m18-pelvic-paucity",
            "label": "Area Bawah / Pintu Pelvis Minim Udara Distal",
            "x": 51,
            "y": 90,
            "r": 12,
            "finding": "Opasitas cairan/jaringan di bagian bawah dengan menghilangnya gas kolon distal/rektum."
          }
        ]
      },
      "expectedSummary": "Gambaran dilatasi multipel lengkung usus halus sentral (>3 cm) disertai multipel step-ladder air-fluid level dan minimalnya udara distal, sesuai dengan Ileus Obstruktif Letak Tinggi (Small Bowel Obstruction). DD: Ileus obstruktif mekanik usus halus ec. adhesi peritoneal pasca apendektomi (etiologi tersering); Ileus obstruktif mekanik ec. hernia inkarserata interna/eksterna atau volvulus usus halus",
      "vivaQuestion": "Sebutkan 'Aturan 3-6-9' pada batas diameter normal kaliber lumen usus pada foto polos abdomen!",
      "vivaAnswerKey": "Diameter lumen usus normal maksimal adalah: Usus halus < 3 cm, Kolon (usus besar) < 6 cm, dan Sekum (caecum) < 9 cm. Melebihi batas tersebut menunjukkan dilatasi patologis."
    },
    {
      "id": "multi-19",
      "stationId": "radiologi",
      "title": "Nefrolitiasis Bilateral (Staghorn Calculus Sinistra & Multipel Kaliks Dextra)",
      "blindTitle": "Kasus #19: Foto Polos Abdomen / BNO - Nyeri Pinggang Kiri & Anyang-anyangan",
      "patientName": "Ny. Murniati",
      "age": 51,
      "sex": "Perempuan",
      "dob": "18-09-1975",
      "mrn": "RM-03-419305",
      "chiefComplaint": "Nyeri pinggang kiri dan kanan pegal kambuhan sejak 4 bulan disertai riwayat infeksi saluran kemih berulang dan BAK kadang keruh/berpasir.",
      "vitals": {
        "bp": "132/84 mmHg",
        "hr": "86 x/menit",
        "rr": "18 x/menit",
        "temp": "37,4 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Pasien beberapa kali berobat karena anyang-anyangan dan demam ringan. Satu minggu terakhir nyeri tumpul di pinggang kiri terasa makin berat. Pemeriksaan fisik: Abdomen datar lemas, defans muskular (-); pemeriksaan uronefrologi: nyeri ketok CVA (costovertebral angle) kiri (+) dan kanan (+ ringan), balotemen ginjal kiri teraba membesar ringan, buli suprasimfisis tidak distensi.",
      "doorInstruction": "Pasien perempuan berusia 51 tahun datang dengan keluhan: Nyeri pinggang kiri dan kanan pegal kambuhan sejak 4 bulan disertai riwayat infeksi saluran kemih berulang dan BAK kadang keruh/berpasir. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Ny. Murniati, tanggal lahir 18-09-1975 (usia 51 tahun, Perempuan), nomor RM RM-03-419305.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Wibowo, Sp.U (0813-1122-9900), permintaan Foto Polos Abdomen / BNO (Blass Nier Overzicht) - Proyeksi AP Supine (1 Posisi Telentang) dengan indikasi: Evaluasi radiologis atas keluhan: Nyeri pinggang kiri dan kanan pegal kambuhan sejak 4 bulan disertai riwayat infeksi saluran kemih berulang dan BAK kadang keruh/berpasir.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Polos Abdomen / BNO (Blass Nier Overzicht) sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Polos Abdomen / BNO (Blass Nier Overzicht); riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Polos Abdomen / BNO (Blass Nier Overzicht) (AP Supine (1 Posisi Telentang)) terpasang benar pada iluminator. R (Tampak jelas di kuadran kanan bawah - sisi kiri pemeriksa)."
      },
      "radiology": {
        "organCategory": "urologi",
        "modality": "Foto Polos Abdomen / BNO (Blass Nier Overzicht)",
        "projection": "AP Supine (1 Posisi Telentang)",
        "isEnrichment": true,
        "isEmergency": false,
        "imagePath": "/cases/multi-19-urolithiasis-bno.jpg",
        "width": 1146,
        "height": 1400,
        "markerText": "R (Tampak jelas di kuadran kanan bawah - sisi kiri pemeriksa).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks.",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto BNO AP supine mencakup diafragma hingga simfisis pubis, marker R sesuai, eksposi dan persiapan cukup (dengan catatan tampak 1 artefak peniti kecil di luar area traktus urinarius kiri atas); secara teknis foto sangat layak baca.",
          "temuanInti": "Kontur ginjal kanan tampak normal, sedangkan kontur ginjal kiri tampak sedikit membesar. Air-fluid level tidak dapat dinilai pada pemeriksaan BNO satu posisi supine. Pada proyeksi ginjal kiri paravertebral setinggi korpus vertebra lumbal 1 hingga 3 tampak bayangan radioopak besar bercabang menyerupai tanduk rusa (staghorn calculus) mengisi sistem pelviokaliks kiri; pada proyeksi ginjal kanan setinggi VTh 12 hingga VL 2 tampak multipel bayangan radioopak di kaliks kanan. Tidak tampak batu radioopak di sepanjang jalur kedua ureter maupun di kavum pelvis suprasimfisis.",
          "kesanDiagnosis": "Nefrolitiasis Bilateral (Staghorn Calculus Sinistra & Nefrolitiasis Multipel Dextra). DD: Batu struvit (magnesium amonium fosfat / infeksi) bilateral - sangat khas membentuk staghorn pada perempuan dengan ISK berulang; Batu kalsium oksalat / kalsium fosfat radioopak multipel"
        },
        "sampleEssay": "Foto polos abdomen / BNO proyeksi AP posisi telentang (supine). Mencakup batas atas ginjal hingga simfisis pubis, marker R sesuai, eksposi baik; foto layak baca (air-fluid level dan CTR tidak dinilai pada BNO supine 1 posisi). Preperitoneal fat line dan psoas line bilateral tegas simetris; kontur ginjal kiri tampak sedikit membesar sedangkan kanan normal, distribusi udara usus merata hingga pelvis tanpa dilatasi. Pada proyeksi pelviokaliks ginjal kiri paravertebral setinggi VL 1-3 tampak bayangan radioopak besar bercabang menyerupai tanduk rusa (staghorn calculus), disertai multipel bayangan radioopak di proyeksi kaliks ginjal kanan setinggi VTh 12-VL 2; jalur ureter dan vesika urinaria bersih. Tulang vertebra lumbosakral dan pelvis kesan intak, tampak satu artefak peniti logam di kiri atas. Kesan: Nefrolitiasis Bilateral berupa Staghorn Calculus Ginjal Kiri dan Nefrolitiasis Multipel Kanan (DD: batu struvit infeksi saluran kemih kronis, batu kalsium oksalat/fosfat).",
        "rois": [
          {
            "id": "roi-m19-left-staghorn",
            "label": "Staghorn Calculus Besar Ginjal Kiri (VL 1-3)",
            "x": 73,
            "y": 43,
            "r": 13,
            "finding": "Bayangan radioopak padat bercabang menyerupai tanduk rusa yang mencetak pelvis renalis dan kaliks mayor-minor ginjal kiri."
          },
          {
            "id": "roi-m19-right-calculi",
            "label": "Multipel Batu Kaliks Radioopak Ginjal Kanan (VTh 12-VL 2)",
            "x": 21,
            "y": 34,
            "r": 11,
            "finding": "Lima hingga enam bayangan batu radioopak berbatas tegas di proyeksi kaliks ginjal kanan."
          },
          {
            "id": "roi-m19-psoas-lines",
            "label": "Garis M. Psoas (Psoas Line) Kanan & Kiri Tegas",
            "x": 36,
            "y": 48,
            "r": 9,
            "finding": "Tepi lateral muskulus psoas tampak jelas berjalan miring inferolateral dari korpus vertebra lumbal atas."
          },
          {
            "id": "roi-m19-pelvis-bladder",
            "label": "Proyeksi Vesika Urinaria Suprasimfisis (Bebas Batu)",
            "x": 51,
            "y": 83,
            "r": 12,
            "finding": "Kavum pelvis di kranial simfisis pubis bersih dari batu vesika urinaria maupun batu ureter distal."
          },
          {
            "id": "roi-m19-safetypin-artifact",
            "label": "Artefak Peniti Logam Eksternal di Kiri Atas",
            "x": 71,
            "y": 5,
            "r": 5,
            "finding": "Benda asing peniti kecil pada pakaian setinggi diafragma kiri - contoh ketelitian membedakan artefak luar dari lesi internal."
          }
        ]
      },
      "expectedSummary": "Gambaran bayangan radioopak berbentuk staghorn pada proyeksi pelviokaliks ginjal kiri setinggi VL 1-3 disertai multipel bayangan radioopak pada proyeksi kaliks ginjal kanan setinggi VTh 12-VL 2, sesuai dengan Nefrolitiasis Bilateral (Staghorn Calculus Sinistra dan Nefrolitiasis Multipel Dextra). DD: Batu struvit (magnesium amonium fosfat / infeksi) bilateral - sangat khas membentuk staghorn pada perempuan dengan ISK berulang; Batu kalsium oksalat / kalsium fosfat radioopak multipel",
      "vivaQuestion": "Sebutkan komposisi jenis batu saluran kemih yang tampak radioopak vs radiolusen pada foto polos BNO!",
      "vivaAnswerKey": "Batu radioopak kuat: Kalsium oksalat dan kalsium fosfat; Radioopak sedang (semi-opak): Magnesium amonium fosfat (struvit - penyebab tersering staghorn) dan sistin; Radiolusen (tidak tampak pada BNO polos, memerlukan USG atau CT non-kontras): Batu asam urat (uric acid) dan batu xantin/indinavir."
    },
    {
      "id": "multi-20",
      "stationId": "radiologi",
      "title": "Fraktur Distal Radius Sinistra (Fraktur Colles) + Avulsi Stiloideus Ulna",
      "blindTitle": "Kasus #20: Foto Polos Pergelangan Tangan Sinistra - Nyeri Pasca Jatuh Menumpu Tangan",
      "patientName": "Ny. Sri Wahyuni",
      "age": 63,
      "sex": "Perempuan",
      "dob": "12-02-1963",
      "mrn": "RM-03-902341",
      "chiefComplaint": "Nyeri hebat, bengkak, dan pergelangan tangan kiri tampak bengkok setelah terpeleset di kamar mandi dengan posisi menahan tubuh menggunakan telapak tangan terbuka (FOOSH) 2 jam lalu.",
      "vitals": {
        "bp": "138/82 mmHg",
        "hr": "92 x/menit",
        "rr": "20 x/menit",
        "temp": "36,7 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Pasien perempuan pascamenopause terpeleset dengan tangan kiri ekstensi menumpu lantai (Fall On an Outstretched Hand). Tidak ada luka robek terbuka. Pemeriksaan fisik: Regio wrist sinistra: tampak bengkak dan deformitas menyerupai punggung garpu (dinner-fork deformity), kulit utuh (tertutup), nyeri tekan lokal (+), krepitasi (+), pulsasi a. radialis kuat, CRT < 2 detik, fungsi sensorik-motorik n. medianus/ulnaris/radialis distal masih baik, nyeri gerak terbatas.",
      "doorInstruction": "Pasien perempuan berusia 63 tahun datang dengan keluhan: Nyeri hebat, bengkak, dan pergelangan tangan kiri tampak bengkok setelah terpeleset di kamar mandi dengan posisi menahan tubuh menggunakan telapak tangan terbuka (FOOSH) 2 jam lalu. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Ny. Sri Wahyuni, tanggal lahir 12-02-1963 (usia 63 tahun, Perempuan), nomor RM RM-03-902341.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Dimas, Sp.OT (0811-8899-0011), permintaan Foto Rontgen Muskuloskeletal - Proyeksi AP dan Lateral Pergelangan Tangan (Wrist Joint) Sinistra dengan indikasi: Evaluasi radiologis atas keluhan: Nyeri hebat, bengkak, dan pergelangan tangan kiri tampak bengkok setelah terpeleset di kamar mandi dengan posisi menahan tubuh menggunakan telapak tangan terbuka (FOOSH) 2 jam lalu.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Rontgen Muskuloskeletal sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Rontgen Muskuloskeletal; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Rontgen Muskuloskeletal (AP dan Lateral Pergelangan Tangan (Wrist Joint) Sinistra) terpasang benar pada iluminator. L (Sinistra - tampak jelas di bagian atas tengah pada panel proyeksi Lateral)."
      },
      "radiology": {
        "organCategory": "muskuloskeletal",
        "modality": "Foto Rontgen Muskuloskeletal",
        "projection": "AP dan Lateral Pergelangan Tangan (Wrist Joint) Sinistra",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/multi-20-colles-fracture.jpg",
        "width": 1267,
        "height": 1400,
        "markerText": "L (Sinistra - tampak jelas di bagian atas tengah pada panel proyeksi Lateral).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks; evaluasi kelayakan menggunakan kaidah Rule of Twos (2 Proyeksi & 2 Sendi).",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos regio wrist sinistra proyeksi AP dan Lateral (memenuhi 2 proyeksi tegak lurus), marker L sesuai, eksposi cukup memperlihatkan korteks, trabekula, dan jaringan lunak; foto layak baca.",
          "temuanInti": "Alignment: tampak gangguan kesegarisan pada distal os radius sinistra berupa displacement dan angulasi fragmen distal ke arah dorsal pada proyeksi lateral (dinner-fork deformity) disertai sedikit pemendekan radius. Densitas tulang: tampak penurunan ringan densitas trabekular tulang sesuai osteopenia usia lanjut. Korteks dan periosteum: tampak diskontinuitas korteks komplit pada metafisis distal radius serta prosesus stiloideus ulna sinistra, tanpa reaksi periosteal maupun tanda fraktur patologis akibat tumor.",
          "kesanDiagnosis": "Fraktur Distal Os Radius Sinistra Tipe Colles disertai Fraktur Avulsi Prosesus Stiloideus Os Ulna Sinistra. DD: Fraktur Colles sinistra (diagnosis utama - angulasi dorsal ekstraartikular); Fraktur Barton dorsal (disingkirkan karena garis fraktur tidak intraartikular disertai dislokasi radiokarpal)"
        },
        "sampleEssay": "Foto polos pergelangan tangan (wrist joint) sinistra proyeksi AP dan Lateral. Marker L sesuai, memenuhi syarat dua proyeksi tegak lurus, eksposi cukup memperlihatkan tulang dan jaringan lunak; foto layak baca. Alignment terganggu berupa displacement dan angulasi fragmen distal radius ke arah dorsal pada proyeksi lateral (dinner-fork deformity); densitas tulang tampak osteopenia ringan sesuai usia. Tampak diskontinuitas korteks komplit garis transversal ekstraartikular pada metafisis distal os radius sinistra disertai fraktur avulsi prosesus stiloideus os ulna sinistra, sedangkan tulang karpal dan metakarpal kesan intak. Celah sendi radiokarpal masih terjaga tanpa dislokasi, dan tampak pembengkakan jaringan lunak (soft tissue swelling) sekitar wrist tanpa udara subkutis. Kesan: Fraktur komplit metafisis distal os radius sinistra angulasi dorsal sesuai Fraktur Colles Sinistra disertai avulsi stiloideus ulna sinistra (DD: fraktur Barton dorsal, fraktur Smith bila angulasi volar).",
        "rois": [
          {
            "id": "roi-m20-ap-radius-fx",
            "label": "Garis Fraktur Transversal Metafisis Distal Radius (Proyeksi AP)",
            "x": 31,
            "y": 48,
            "r": 10,
            "finding": "Garis fraktur komplit transversal ekstraartikular disertai impaksi ringan pada metafisis distal radius kiri."
          },
          {
            "id": "roi-m20-lat-dorsal-tilt",
            "label": "Angulasi & Displacement Dorsal - 'Dinner-Fork' (Proyeksi Lateral)",
            "x": 72,
            "y": 44,
            "r": 11,
            "finding": "Pada proyeksi Lateral tampak korteks patah dan kemiringan permukaan sendi radius ke arah dorsal (kiri panel lateral)."
          },
          {
            "id": "roi-m20-ulnar-styloid",
            "label": "Fraktur Avulsi Prosesus Stiloideus Os Ulna Sinistra",
            "x": 11,
            "y": 41,
            "r": 6,
            "finding": "Fragmen avulsi pada ujung prosesus stiloideus ulna yang sering menyertai Fraktur Colles."
          },
          {
            "id": "roi-m20-carpal-joints",
            "label": "Celah Sendi Radiokarpal & Tulang Karpal Utuh",
            "x": 28,
            "y": 38,
            "r": 8,
            "finding": "Garis fraktur tidak menembus celah sendi radiokarpal; skafoid dan lunatum tampak intak."
          },
          {
            "id": "roi-m20-soft-tissue",
            "label": "Pembengkakan Jaringan Lunak Pergelangan Tangan",
            "x": 83,
            "y": 32,
            "r": 9,
            "finding": "Penebalan bayangan jaringan lunak di sekitar pergelangan tangan pascatrauma akut."
          }
        ]
      },
      "expectedSummary": "Gambaran fraktur komplit transversal ekstraartikular pada metafisis distal os radius sinistra dengan displacement dan angulasi fragmen distal ke arah dorsal (Fraktur Colles sinistra), disertai fraktur avulsi prosesus stiloideus os ulna sinistra dan pembengkakan jaringan lunak sekitar. DD: Fraktur Colles sinistra (diagnosis utama - angulasi dorsal ekstraartikular); Fraktur Barton dorsal (disingkirkan karena garis fraktur tidak intraartikular disertai dislokasi radiokarpal)",
      "vivaQuestion": "Apa perbedaan mekanisme trauma dan arah angulasi antara Fraktur Colles, Fraktur Smith, dan Fraktur Galeazzi?",
      "vivaAnswerKey": "Fraktur Colles terjadi akibat jatuh menumpu telapak tangan ekstensi (FOOSH) menghasilkan angulasi fragmen distal radius ke DORSAL; Fraktur Smith akibat jatuh menumpu punggung tangan (fleksi) menghasilkan angulasi fragmen distal ke VOLAR; sedangkan Fraktur Galeazzi adalah fraktur diafisis 1/3 distal radius yang disertai dislokasi sendi radioulnar distal (DRUJ)."
    },
    {
      "id": "multi-21",
      "stationId": "radiologi",
      "title": "Fraktur Komplit 1/3 Tengah-Lateral Os Klavikula Sinistra Displaced",
      "blindTitle": "Kasus #21: Foto Polos Bahu / Klavikula Sinistra - Nyeri Bahu Kiri Pasca Jatuh Sepeda",
      "patientName": "Sdr. Bagas Pratama",
      "age": 24,
      "sex": "Laki-laki",
      "dob": "19-07-2002",
      "mrn": "RM-03-812044",
      "chiefComplaint": "Nyeri hebat pada bahu/tulang selangka kiri dan tidak mampu mengangkat lengan kiri setelah terjatuh dari sepeda motor menumpu bahu kiri 1 jam lalu.",
      "vitals": {
        "bp": "124/78 mmHg",
        "hr": "94 x/menit",
        "rr": "18 x/menit",
        "temp": "36,8 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Pasien terjatuh ke sisi kiri saat menghindari lubang dengan kecepatan sedang, helm terpasang, sadar penuh, tidak ada sesak napas. Pemeriksaan fisik: Pasien menyangga siku kiri dengan tangan kanan; tampak deformitas menonjol dan memar di regio klavikula kiri (tanpa luka terbuka, tidak ada skin tenting iskemik), nyeri tekan dan krepitasi (+), pulsasi a. radialis kiri kuat, sensorik-motorik jari tangan kiri baik, suara napas vesikuler simetris.",
      "doorInstruction": "Pasien laki-laki berusia 24 tahun datang dengan keluhan: Nyeri hebat pada bahu/tulang selangka kiri dan tidak mampu mengangkat lengan kiri setelah terjatuh dari sepeda motor menumpu bahu kiri 1 jam lalu. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Sdr. Bagas Pratama, tanggal lahir 19-07-2002 (usia 24 tahun, Laki-laki), nomor RM RM-03-812044.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Raka, Sp.OT (0812-5544-3322), permintaan Foto Rontgen Muskuloskeletal - Proyeksi AP Klavikula / Bahu Sinistra (Mencakup Toraks Atas) dengan indikasi: Evaluasi radiologis atas keluhan: Nyeri hebat pada bahu/tulang selangka kiri dan tidak mampu mengangkat lengan kiri setelah terjatuh dari sepeda motor menumpu bahu kiri 1 jam lalu.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Rontgen Muskuloskeletal sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Rontgen Muskuloskeletal; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Rontgen Muskuloskeletal (AP Klavikula / Bahu Sinistra (Mencakup Toraks Atas)) terpasang benar pada iluminator. L (Sinistra - tampak jelas di kanan atas gambar)."
      },
      "radiology": {
        "organCategory": "muskuloskeletal",
        "modality": "Foto Rontgen Muskuloskeletal",
        "projection": "AP Klavikula / Bahu Sinistra (Mencakup Toraks Atas)",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/multi-21-clavicle-fracture.jpg",
        "width": 1400,
        "height": 1113,
        "markerText": "L (Sinistra - tampak jelas di kanan atas gambar).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks; evaluasi kelayakan menggunakan kaidah Rule of Twos (2 Proyeksi & 2 Sendi).",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos klavikula/bahu proyeksi AP dengan marker L sesuai, mencakup sendi sternoklavikular dan akromioklavikular serta apeks paru, eksposi cukup; foto layak baca.",
          "temuanInti": "Alignment: tampak gangguan kesegarisan pada os klavikula sinistra di mana fragmen medial tertarik ke kranial sedangkan fragmen distal bergeser ke kaudal/inferomedial disertai overriding (tumpang tindih). Sendi glenohumeral dan akromioklavikular kiri tetap kongruen tanpa dislokasi. Korteks: tampak diskontinuitas korteks komplit pada batang os klavikula sinistra tanpa reaksi periosteal. Kelainan tulang: tampak fraktur komplit garis oblik pada 1/3 tengah-lateral os klavikula sinistra dengan displacement dan overriding. Os klavikula kanan, skapula, humerus proksimal kiri, dan tulang iga atas kesan intak.",
          "kesanDiagnosis": "Fraktur Komplit 1/3 Tengah-Lateral Os Klavikula Sinistra Displaced dengan Overriding. DD: Fraktur tertutup komplit klavikula sinistra Allman Grup I (1/3 tengah) displaced; Fraktur klavikula Allman Grup II (1/3 lateral) - perlu penilaian stabilitas ligamen korakoklavikular"
        },
        "sampleEssay": "Foto polos regio klavikula dan bahu sinistra proyeksi AP. Marker L sesuai, mencakup sendi sternoklavikular dan akromioklavikular serta apeks paru, eksposi cukup; foto layak baca. Alignment os klavikula sinistra terganggu dengan fragmen medial tertarik ke kranial dan fragmen distal bergeser ke inferomedial disertai overriding; densitas tulang normal. Tampak diskontinuitas korteks komplit garis oblik pada 1/3 tengah-lateral os klavikula sinistra ekstraartikular, sedangkan skapula, humerus proksimal, dan kostae atas kesan intak. Celah sendi akromioklavikular dan glenohumeral kongruen tanpa dislokasi, tampak pembengkakan jaringan lunak lokal di atas klavikula kiri, dan apeks paru bersih tanpa pneumotoraks. Kesan: Fraktur komplit oblik displaced 1/3 tengah-lateral os klavikula sinistra / Allman Grup I tanpa pneumotoraks (DD: fraktur klavikula Allman Grup II dengan cedera ligamen korakoklavikular).",
        "rois": [
          {
            "id": "roi-m21-clavicle-fx",
            "label": "Fraktur Komplit Klavikula Kiri Displaced & Overriding",
            "x": 59,
            "y": 38,
            "r": 9,
            "finding": "Diskontinuitas komplit korteks os klavikula sinistra: fragmen medial terangkat ke kranial dan fragmen lateral turun tumpang tindih (overriding)."
          },
          {
            "id": "roi-m21-soft-tissue-tenting",
            "label": "Pembengkakan Jaringan Lunak & Penonjolan Supraklavikula",
            "x": 57,
            "y": 32,
            "r": 7,
            "finding": "Kontur jaringan lunak supraklavikula kiri menonjol tepat di atas ujung fragmen proksimal klavikula."
          },
          {
            "id": "roi-m21-left-lung-apex",
            "label": "Apeks Paru Kiri Bersih (Bebas Pneumotoraks Traumatik)",
            "x": 45,
            "y": 46,
            "r": 10,
            "finding": "Wajib diperiksa pada setiap fraktur klavikula/iga atas: corakan paru kiri utuh tanpa pneumotoraks."
          },
          {
            "id": "roi-m21-glenohumeral-joint",
            "label": "Sendi Glenohumeral & Akromioklavikular Kiri Kongruen",
            "x": 74,
            "y": 47,
            "r": 10,
            "finding": "Kaput humeri kiri berada tepat di kavitas glenoidalis dan sendi AC utuh."
          },
          {
            "id": "roi-m21-right-clavicle-intact",
            "label": "Os Klavikula Kanan Utuh (Pembanding Normal)",
            "x": 19,
            "y": 39,
            "r": 10,
            "finding": "Klavikula kontralateral kanan tampak kontinu normal."
          }
        ]
      },
      "expectedSummary": "Gambaran diskontinuitas korteks komplit garis oblik pada 1/3 tengah-lateral os klavikula sinistra disertai displacement fragmen distal ke inferomedial, overriding, dan pembengkakan jaringan lunak sekitar, sesuai Fraktur Komplit Os Klavikula Sinistra (Allman Grup I), tanpa tanda pneumotoraks. DD: Fraktur tertutup komplit klavikula sinistra Allman Grup I (1/3 tengah) displaced; Fraktur klavikula Allman Grup II (1/3 lateral) - perlu penilaian stabilitas ligamen korakoklavikular",
      "vivaQuestion": "Mengapa pada fraktur 1/3 tengah klavikula fragmen medial selalu tertarik ke atas sedangkan fragmen lateral turun ke bawah?",
      "vivaAnswerKey": "Fragmen medial/proksimal ditarik ke arah superoposterior oleh insersi otot sternokleidomastoideus, sedangkan fragmen lateral/distal tertarik turun ke inferomedial oleh gravitasi berat lengan serta tarikan otot pektoralis mayor."
    },
    {
      "id": "multi-22",
      "stationId": "radiologi",
      "title": "Osteoartritis (OA) Genu Sinistra (Kellgren-Lawrence Grade III-IV)",
      "blindTitle": "Kasus #22: Foto Polos Sendi Lutut Sinistra - Nyeri Lutut Kronik Saat Berjalan",
      "patientName": "Ny. Hartini",
      "age": 66,
      "sex": "Perempuan",
      "dob": "27-01-1960",
      "mrn": "RM-03-339120",
      "chiefComplaint": "Nyeri kedua lutut terutama lutut kiri sejak 2 tahun yang memberat saat berjalan jauh, naik-turun tangga, atau bangkit dari duduk jongkok.",
      "vitals": {
        "bp": "136/80 mmHg",
        "hr": "78 x/menit",
        "rr": "18 x/menit",
        "temp": "36,6 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Pasien mengeluh kaku sendi lutut pagi hari berlangsung singkat (< 15 menit) dan membaik saat digerakkan perlahan. Tidak ada demam maupun bengkak merah panas mendadak. IMT pasien 29,4 kg/m² (obesitas). Pemeriksaan fisik: Genu sinistra: tampak deformitas varus ringan (O-leg), tidak hiperemis/hangat, krepitasi kasar (+) saat fleksi-ekstensi pasif, nyeri tekan garis sendi medial (+), uji balotemen patela (-), ROM fleksi sedikit terbatas.",
      "doorInstruction": "Pasien perempuan berusia 66 tahun datang dengan keluhan: Nyeri kedua lutut terutama lutut kiri sejak 2 tahun yang memberat saat berjalan jauh, naik-turun tangga, atau bangkit dari duduk jongkok. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Ny. Hartini, tanggal lahir 27-01-1960 (usia 66 tahun, Perempuan), nomor RM RM-03-339120.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Lukman, Sp.PD-KR (0811-7766-5544), permintaan Foto Rontgen Muskuloskeletal - Proyeksi AP Sendi Lutut (Artikulasio Genu) Sinistra Posisi Berdiri (Weight-Bearing) dengan indikasi: Evaluasi radiologis atas keluhan: Nyeri kedua lutut terutama lutut kiri sejak 2 tahun yang memberat saat berjalan jauh, naik-turun tangga, atau bangkit dari duduk jongkok.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Rontgen Muskuloskeletal sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Rontgen Muskuloskeletal; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Rontgen Muskuloskeletal (AP Sendi Lutut (Artikulasio Genu) Sinistra Posisi Berdiri (Weight-Bearing)) terpasang benar pada iluminator. Orientasi AP genu sinistra (kaput fibula berada di sisi lateral = kanan gambar; kompartemen medial di kiri gambar)."
      },
      "radiology": {
        "organCategory": "muskuloskeletal",
        "modality": "Foto Rontgen Muskuloskeletal",
        "projection": "AP Sendi Lutut (Artikulasio Genu) Sinistra Posisi Berdiri (Weight-Bearing)",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/multi-22-knee-osteoarthritis.jpg",
        "width": 1126,
        "height": 1400,
        "markerText": "Orientasi AP genu sinistra (kaput fibula berada di sisi lateral = kanan gambar; kompartemen medial di kiri gambar).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks; evaluasi kelayakan menggunakan kaidah Rule of Twos (2 Proyeksi & 2 Sendi).",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos artikulasio genu sinistra proyeksi AP berdiri (weight-bearing), orientasi anatomis jelas dari kaput fibula di sisi lateral, eksposi cukup; foto layak baca (idealnya dilengkapi proyeksi Lateral untuk evaluasi patelofemoral).",
          "temuanInti": "Alignment: tampak kecenderungan kesegarisan genu varum ringan-sedang, tidak tampak dislokasi. Densitas tulang: tampak peningkatan densitas berupa sklerosis subkondral yang jelas pada plateau tibia medial dan kondilus medial femur. Celah sendi: tampak penyempitan celah sendi femorotibial yang asimetris dan berat pada kompartemen medial, disertai osteofit marginal tegas pada tepi medial-lateral kondilus femur dan plateau tibia serta peruncingan eminentia interkondilaris.",
          "kesanDiagnosis": "Osteoartritis Genu Sinistra (Kellgren-Lawrence Grade III-IV). DD: Osteoartritis primer genu sinistra KL Grade III-IV (diagnosis utama); Osteoartritis sekunder pascatrauma / pasca cedera meniskus medial"
        },
        "sampleEssay": "Foto polos sendi lutut (artikulasio genu) sinistra proyeksi AP berdiri (weight-bearing). Eksposi cukup memperlihatkan trabekula dan celah sendi; layak baca (idealnya dilengkapi proyeksi Lateral sesuai Rule of Twos). Alignment tampak genu varum ringan-sedang tanpa dislokasi; densitas tulang menunjukkan sklerosis subkondral tegas pada plateau tibia medial dan kondilus medial femur. Korteks tulang kontinu dan tidak tampak garis fraktur maupun lesi destruktif. Tampak penyempitan celah sendi femorotibial asimetris berat di kompartemen medial, disertai osteofit marginal pada tepi kondilus femur serta tibia dan peruncingan eminentia interkondilaris; jaringan lunak sekitar sendi baik. Kesan: Osteoartritis Genu Sinistra derajat sedang-berat / Kellgren-Lawrence Grade III-IV (DD: osteoartritis sekunder pascatrauma meniskus, artritis inflamasi kronik).",
        "rois": [
          {
            "id": "roi-m22-medial-narrowing",
            "label": "Penyempitan Berat Celah Sendi Kompartemen Medial (Asimetris)",
            "x": 29,
            "y": 54,
            "r": 10,
            "finding": "Ruang sendi femorotibial medial menyempit drastis hampir saling bersentuhan akibat hilangnya kartilago hialin."
          },
          {
            "id": "roi-m22-medial-osteophyte",
            "label": "Osteofit Marginal Tegas di Tepi Medial Kondilus & Tibia",
            "x": 18,
            "y": 53,
            "r": 7,
            "finding": "Pertumbuhan taji tulang (osteofit) menonjol keluar dari tepi permukaan artikular medial."
          },
          {
            "id": "roi-m22-subchondral-sclerosis",
            "label": "Sklerosis Subkondral Plateau Tibia Medial",
            "x": 31,
            "y": 59,
            "r": 9,
            "finding": "Peningkatan densitas putih radioopak pada tulang subkondral tepat di bawah celah sendi yang menyempit."
          },
          {
            "id": "roi-m22-tibial-spine",
            "label": "Peruncingan Eminentia Interkondilaris (Tibial Spine Spiking)",
            "x": 46,
            "y": 51,
            "r": 7,
            "finding": "Tuberkulum interkondilaris tibia meruncing tajam (tanda awal-menengah OA genu)."
          },
          {
            "id": "roi-m22-lateral-fibula",
            "label": "Kompartemen Lateral Lebih Lebar & Kaput Fibula (Penanda Lateral)",
            "x": 76,
            "y": 64,
            "r": 11,
            "finding": "Kaput fibula di sisi kanan bawah membuktikan sisi ini adalah aspek LATERAL genu sinistra dengan celah sendi lateral yang relatif masih terjaga."
          }
        ]
      },
      "expectedSummary": "Gambaran penyempitan celah sendi femorotibial kompartemen medial yang asimetris, disertai osteofit marginal, peruncingan eminentia interkondilaris, dan sklerosis subkondral, sesuai dengan Osteoartritis Genu Sinistra (Kellgren-Lawrence Grade III-IV). DD: Osteoartritis primer genu sinistra KL Grade III-IV (diagnosis utama); Osteoartritis sekunder pascatrauma / pasca cedera meniskus medial",
      "vivaQuestion": "Sebutkan 4 tanda kardinal radiologis Osteoartritis yang mudah diingat dengan singkatan 'LOSS'!",
      "vivaAnswerKey": "(1) L - Loss of joint space (penyempitan celah sendi secara asimetris pada area tumpuan beban), (2) O - Osteophytes (pembentukan taji tulang marginal & peruncingan eminentia interkondilaris), (3) S - Subchondral sclerosis (peningkatan densitas putih tulang subkondral), dan (4) S - Subchondral cysts / geode (kista radiolusen subkondral)."
    },
    {
      "id": "multi-23",
      "stationId": "radiologi",
      "title": "Fraktur Komplit Kominutif Garis Spiral Diafisis 1/3 Proksimal-Tengah Os Humerus Sinistra",
      "blindTitle": "Kasus #23: Foto Polos Lengan Atas Sinistra - Nyeri Hebat Lengan Kiri Pasca Trauma",
      "patientName": "Tn. Fajar Nugroho",
      "age": 27,
      "sex": "Laki-laki",
      "dob": "11-03-1999",
      "mrn": "RM-03-994102",
      "chiefComplaint": "Nyeri hebat dan lengan atas kiri tidak dapat digerakkan setelah terjatuh saat olahraga dengan lengan kiri terpuntir 2 jam lalu.",
      "vitals": {
        "bp": "126/80 mmHg",
        "hr": "90 x/menit",
        "rr": "18 x/menit",
        "temp": "36,7 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Pasien 27 tahun terjatuh dengan posisi lengan kiri menahan beban sambil terputar (mekanisme torsi/rotasi). Tidak ada luka terbuka. Pemeriksaan fisik: Regio brachii sinistra: bengkak, deformitas angulasi ringan, kulit utuh, nyeri tekan dan krepitasi (+); pemeriksaan neurovaskular distal: pulsasi a. radialis kuat, dorsofleksi pergelangan tangan (uji n. radialis) masih mampu dilakukan namun lemah karena nyeri, sensorik punggung sela ibu jari-telunjuk baik.",
      "doorInstruction": "Pasien laki-laki berusia 27 tahun datang dengan keluhan: Nyeri hebat dan lengan atas kiri tidak dapat digerakkan setelah terjatuh saat olahraga dengan lengan kiri terpuntir 2 jam lalu. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Fajar Nugroho, tanggal lahir 11-03-1999 (usia 27 tahun, Laki-laki), nomor RM RM-03-994102.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Yoga, Sp.OT (0812-7700-4411), permintaan Foto Rontgen Muskuloskeletal - Proyeksi AP Humerus Proksimal-Tengah Sinistra dengan indikasi: Evaluasi radiologis atas keluhan: Nyeri hebat dan lengan atas kiri tidak dapat digerakkan setelah terjatuh saat olahraga dengan lengan kiri terpuntir 2 jam lalu.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Rontgen Muskuloskeletal sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Rontgen Muskuloskeletal; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Rontgen Muskuloskeletal (AP Humerus Proksimal-Tengah Sinistra) terpasang benar pada iluminator. L (Tampak bagian bawah huruf L di tepi atas tengah; anatomi skapula di medial kiri gambar = humerus sinistra)."
      },
      "radiology": {
        "organCategory": "muskuloskeletal",
        "modality": "Foto Rontgen Muskuloskeletal",
        "projection": "AP Humerus Proksimal-Tengah Sinistra",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/multi-23-humerus-spiral-fracture.jpg",
        "width": 1156,
        "height": 1151,
        "markerText": "L (Tampak bagian bawah huruf L di tepi atas tengah; anatomi skapula di medial kiri gambar = humerus sinistra).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks; evaluasi kelayakan menggunakan kaidah Rule of Twos (2 Proyeksi & 2 Sendi).",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos os humerus sinistra proyeksi AP dengan eksposi baik; sendi bahu proksimal tercakup jelas, namun sesuai Rule of Twos idealnya dilengkapi proyeksi Lateral dan mencakup sendi siku di distal.",
          "temuanInti": "Alignment: tampak gangguan kesegarisan pada batang os humerus sinistra dengan pergeseran ringan fragmen distal ke lateral; sendi glenohumeral dan akromioklavikular proksimal tetap kongruen tanpa dislokasi. Korteks: tampak diskontinuitas korteks komplit memanjang memuntir pada diafisis proksimal-tengah humerus sinistra tanpa reaksi periosteal. Kelainan tulang: tampak garis fraktur komplit tipe spiral disertai fragmen kominutif memanjang dari 1/3 proksimal hingga 1/3 tengah diafisis os humerus sinistra, ekstraartikular; akromion skapula dan klavikula distal kesan intak.",
          "kesanDiagnosis": "Fraktur Komplit Spiral Kominutif Diafisis 1/3 Proksimal-Tengah Os Humerus Sinistra. DD: Fraktur komplit spiral-kominutif diafisis humerus sinistra traumatik akut (diagnosis utama); Fraktur patologis humerus (disingkirkan karena densitas tulang sekitar normal tanpa lesi litik pendasar)"
        },
        "sampleEssay": "Foto polos os humerus sinistra proyeksi AP. Eksposi baik mencakup sendi bahu proksimal; layak baca dengan saran melengkapi proyeksi Lateral dan mencakup sendi siku distal sesuai Rule of Twos. Alignment batang humerus sinistra terganggu dengan displacement ringan fragmen distal ke lateral; densitas tulang sekitar normal tanpa lesi litik pendasar. Tampak diskontinuitas korteks komplit konfigurasi spiral disertai komponen kominutif pada 1/3 proksimal hingga 1/3 tengah diafisis os humerus sinistra ekstraartikular, sedangkan klavikula dan skapula kesan intak. Celah sendi glenohumeral proksimal kongruen tanpa dislokasi, dan tampak pembengkakan jaringan lunak regio brachii sinistra tanpa udara subkutis. Kesan: Fraktur komplit spiral-kominutif diafisis 1/3 proksimal-tengah os humerus sinistra (DD: fraktur patologis humerus disingkirkan dari densitas normal, fraktur kolum kirurgikum).",
        "rois": [
          {
            "id": "roi-m23-proximal-comminuted",
            "label": "Komponen Proksimal & Fragmen Kominutif Humerus",
            "x": 53,
            "y": 49,
            "r": 12,
            "finding": "Garis fraktur longitudinal-oblik di bawah kolum kirurgikum disertai serpihan fragmen kortikal (kominutif)."
          },
          {
            "id": "roi-m23-spiral-shaft",
            "label": "Garis Fraktur Spiral Diafisis 1/3 Tengah Humerus",
            "x": 61,
            "y": 78,
            "r": 13,
            "finding": "Garis fraktur melingkar memuntir khas gaya torsi pada diafisis tengah humerus (area berisiko cedera n. radialis!)."
          },
          {
            "id": "roi-m23-glenohumeral-intact",
            "label": "Sendi Glenohumeral Kongruen & Kaput Humeri Utuh",
            "x": 45,
            "y": 28,
            "r": 12,
            "finding": "Permukaan artikular kaput humeri tetap berada tepat di kavitas glenoidalis tanpa ekstensi fraktur intraartikular."
          },
          {
            "id": "roi-m23-soft-tissue",
            "label": "Pembengkakan Jaringan Lunak Lengan Atas (Brachii)",
            "x": 73,
            "y": 55,
            "r": 11,
            "finding": "Bayangan otot deltoid/brachii tampak menebal tanpa udara subkutis."
          }
        ]
      },
      "expectedSummary": "Gambaran diskontinuitas korteks komplit konfigurasi spiral disertai komponen kominutif pada diafisis 1/3 proksimal hingga 1/3 tengah os humerus sinistra ekstraartikular dengan displacement ringan ke lateral dan pembengkakan jaringan lunak sekitar. DD: Fraktur komplit spiral-kominutif diafisis humerus sinistra traumatik akut (diagnosis utama); Fraktur patologis humerus (disingkirkan karena densitas tulang sekitar normal tanpa lesi litik pendasar)",
      "vivaQuestion": "Sebutkan klasifikasi jenis-jenis garis fraktur pada tulang panjang yang wajib dikuasai di OSCE KKD 3 FKUI!",
      "vivaAnswerKey": "Berdasarkan ekstensi korteks: (1) Komplit vs (2) Inkomplit (greenstick, torus/buckle, hairline). Berdasarkan arah/konfigurasi garis fraktur komplit: (a) Transversal (tegak lurus aksis), (b) Oblik (miring), (c) Spiral (melingkar akibat torsi), (d) Kominutif (>=3 fragmen / butterfly fragment), (e) Segmental (2 level fraktur terpisah pada 1 tulang), (f) Impaksi/kompresi, dan (g) Avulsi."
    },
    {
      "id": "multi-24",
      "stationId": "radiologi",
      "title": "Fraktur Inkomplit Tipe Greenstick Diafisis Antebrachii Dextra pada Anak",
      "blindTitle": "Kasus #24: Foto Polos Lengan Bawah Dextra Anak - Nyeri Lengan Kanan Pasca Terjatuh",
      "patientName": "An. Rafa Aditya",
      "age": 8,
      "sex": "Laki-laki",
      "dob": "04-06-2018",
      "mrn": "RM-03-710293",
      "chiefComplaint": "Nyeri dan benjolan kecil nyeri tekan pada pertengahan lengan bawah kanan pasca terjatuh saat bermain sepeda di taman.",
      "vitals": {
        "bp": "100/65 mmHg",
        "hr": "96 x/menit",
        "rr": "20 x/menit",
        "temp": "36,7 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Anak laki-laki 8 tahun terjatuh menahan badan dengan tangan kanan beberapa hari lalu; orang tua membawa periksa karena anak masih enggan memakai tangan kanan dan teraba sedikit menonjol di lengan bawah. Pemeriksaan fisik: Regio antebrachii dextra: tampak angulasi minimal, teraba nyeri tekan fokal di 1/3 tengah-distal lengan bawah kanan tanpa krepitasi kasar, kulit utuh, gerakan pronasi-supinasi agak nyeri, CRT jari < 2 detik, a. radialis kuat.",
      "doorInstruction": "Pasien laki-laki berusia 8 tahun datang dengan keluhan: Nyeri dan benjolan kecil nyeri tekan pada pertengahan lengan bawah kanan pasca terjatuh saat bermain sepeda di taman. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: An. Rafa Aditya, tanggal lahir 04-06-2018 (usia 8 tahun, Laki-laki), nomor RM RM-03-710293.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Sinta, Sp.A / dr. Dimas, Sp.OT (0811-8899-0011), permintaan Foto Rontgen Muskuloskeletal Pediatrik - Proyeksi Lateral Antebrachii (Lengan Bawah) Dextra Mencakup Sendi Wrist & Siku dengan indikasi: Evaluasi radiologis atas keluhan: Nyeri dan benjolan kecil nyeri tekan pada pertengahan lengan bawah kanan pasca terjatuh saat bermain sepeda di taman.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Rontgen Muskuloskeletal Pediatrik sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Rontgen Muskuloskeletal Pediatrik; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Rontgen Muskuloskeletal Pediatrik (Lateral Antebrachii (Lengan Bawah) Dextra Mencakup Sendi Wrist & Siku) terpasang benar pada iluminator. R (Dextra - tampak jelas di sudut kanan atas film)."
      },
      "radiology": {
        "organCategory": "muskuloskeletal",
        "modality": "Foto Rontgen Muskuloskeletal Pediatrik",
        "projection": "Lateral Antebrachii (Lengan Bawah) Dextra Mencakup Sendi Wrist & Siku",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/multi-24-greenstick-forearm-fracture.jpg",
        "width": 1048,
        "height": 1400,
        "markerText": "R (Dextra - tampak jelas di sudut kanan atas film).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks; evaluasi kelayakan menggunakan kaidah Rule of Twos (2 Proyeksi & 2 Sendi).",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos antebrachii dextra anak proyeksi Lateral dengan marker R sesuai, memenuhi syarat 2 sendi (mencakup wrist dan siku), eksposi baik; layak baca (idealnya dilengkapi proyeksi AP).",
          "temuanInti": "Alignment: tampak angulasi ringan pada pertengahan diafisis tulang lengan bawah kanan tanpa pergeseran komplit; sendi pergelangan tangan dan sendi siku tetap kongruen tanpa dislokasi. Korteks dan periosteum: tampak diskontinuitas hanya pada satu sisi korteks di 1/3 tengah-distal diafisis disertai reaksi periosteal pembentukan kalus awal, sementara korteks sisi lawannya tetap utuh kontinu. Kelainan tulang: tampak fraktur inkomplit tipe greenstick pada 1/3 tengah-distal diafisis antebrachii dextra dengan kalus awal.",
          "kesanDiagnosis": "Fraktur Inkomplit Tipe Greenstick Diafisis 1/3 Tengah-Distal Antebrachii Dextra dengan Pembentukan Kalus Awal. DD: Fraktur inkomplit Greenstick antebrachii dextra dalam fase penyembuhan awal (diagnosis utama); Fraktur Torus / Buckle (biasanya berupa pelipatan korteks kompresi di area metafisis distal dekat physis, bukan tengah batang)"
        },
        "sampleEssay": "Foto polos antebrachii (lengan bawah) dextra anak proyeksi Lateral. Marker R sesuai, memenuhi syarat dua sendi (mencakup sendi wrist dan siku), eksposi baik; layak baca dengan saran melengkapi proyeksi AP. Alignment tampak angulasi ringan di pertengahan batang lengan bawah kanan tanpa translasi komplit; densitas tulang baik dengan lempeng epifisis (physis) terbuka fisiologis sesuai usia anak. Tampak diskontinuitas inkomplit pada satu sisi korteks di 1/3 tengah-distal diafisis antebrachii dextra disertai reaksi periosteal kalus awal, sementara korteks sisi lawannya tetap utuh kontinu. Celah sendi wrist dan siku kongruen tanpa dislokasi maupun keterlibatan physis, serta jaringan lunak baik. Kesan: Fraktur inkomplit tipe Greenstick 1/3 tengah-distal diafisis antebrachii dextra pada anak (DD: fraktur torus/buckle metafisis, plastic bowing deformity).",
        "rois": [
          {
            "id": "roi-m24-greenstick-site",
            "label": "Fraktur Inkomplit Greenstick + Kalus Periosteal Awal (1/3 Tengah-Distal)",
            "x": 47,
            "y": 57,
            "r": 9,
            "finding": "Diskontinuitas satu sisi korteks disertai penonjolan kalus periosteal halus, sedangkan korteks seberangnya tetap utuh kontinu."
          },
          {
            "id": "roi-m24-open-physis",
            "label": "Lempeng Epifisis (Growth Plate) Terbuka Fisiologis Anak",
            "x": 43,
            "y": 40,
            "r": 7,
            "finding": "Garis radiolusen normal lempeng pertumbuhan distal radius dan pusat osifikasi karpal anak - jangan dikira garis fraktur!"
          },
          {
            "id": "roi-m24-wrist-joint",
            "label": "Sendi Pergelangan Tangan (Wrist) Kongruen",
            "x": 41,
            "y": 33,
            "r": 8,
            "finding": "Sendi distal tercakup sesuai Rule of Twos (2 sendi) tanpa dislokasi Galeazzi."
          },
          {
            "id": "roi-m24-elbow-joint",
            "label": "Sendi Siku (Elbow) Bagian Distal Bawah Film",
            "x": 42,
            "y": 96,
            "r": 7,
            "finding": "Sendi proksimal ikut tercakup sesuai Rule of Twos tanpa dislokasi Monteggia."
          }
        ]
      },
      "expectedSummary": "Gambaran diskontinuitas inkomplit satu sisi korteks disertai reaksi periosteal kalus awal pada 1/3 tengah-distal diafisis antebrachii dextra dengan korteks sisi lawan tetap utuh, sesuai Fraktur Inkomplit Tipe Greenstick Antebrachii Dextra. DD: Fraktur inkomplit Greenstick antebrachii dextra dalam fase penyembuhan awal (diagnosis utama); Fraktur Torus / Buckle (biasanya berupa pelipatan korteks kompresi di area metafisis distal dekat physis, bukan tengah batang)",
      "vivaQuestion": "Apa perbedaan mekanisme dan gambaran radiologis antara Fraktur Greenstick dan Fraktur Torus (Buckle) pada anak?",
      "vivaAnswerKey": "Fraktur Greenstick terjadi di diafisis akibat gaya tekuk (bending/angulasi) di mana sisi cembung (tarikan/tension) mengalami patah korteks sedangkan sisi cekung tetap utuh melengkung. Fraktur Torus (Buckle) terjadi di perbatasan metafisis-diafisis akibat gaya tekan aksial (kompresi) yang menyebabkan korteks menggembung/terlipat keluar tanpa garis celah patahan terbuka."
    },
    {
      "id": "multi-25",
      "stationId": "radiologi",
      "title": "Dislokasi Sendi Bahu (Glenohumeral) Anterior Sinistra (Subkorakoid)",
      "blindTitle": "Kasus #25: Foto Polos Sendi Bahu Sinistra - Bahu Kiri Terkunci & Nyeri Hebat Mendadak",
      "patientName": "Tn. Kevin Pratama",
      "age": 25,
      "sex": "Laki-laki",
      "dob": "15-10-2001",
      "mrn": "RM-03-601288",
      "chiefComplaint": "Nyeri bahu kiri sangat hebat mendadak dan bahu kiri terasa 'lepas/terkunci' sejak 1 jam lalu saat menumpu lengan dalam posisi abduksi dan rotasi eksternal.",
      "vitals": {
        "bp": "130/82 mmHg",
        "hr": "98 x/menit",
        "rr": "20 x/menit",
        "temp": "36,7 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Pasien laki-laki 25 tahun pernah mengalami kejadian bahu kiri lepas 2 tahun lalu. Satu jam lalu saat bertumpu bangun dari tempat tidur dengan lengan terentang ke belakang, terdengar bunyi 'pop' diikuti nyeri hebat. Pemeriksaan fisik: Pasien menahan lengan kiri dalam posisi sedikit abduksi dan rotasi eksternal; kontur bulat m. deltoid kiri mendatar ('squaring of the shoulder' / epaulet sign), teraba benjolan kaput humeri di anterior subkorakoid; sensasi raba di kulit lateral bahu atas (area n. aksilaris) baik, pulsasi a. radialis kiri kuat.",
      "doorInstruction": "Pasien laki-laki berusia 25 tahun datang dengan keluhan: Nyeri bahu kiri sangat hebat mendadak dan bahu kiri terasa 'lepas/terkunci' sejak 1 jam lalu saat menumpu lengan dalam posisi abduksi dan rotasi eksternal. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Tn. Kevin Pratama, tanggal lahir 15-10-2001 (usia 25 tahun, Laki-laki), nomor RM RM-03-601288.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Raka, Sp.OT (0812-5544-3322), permintaan Foto Rontgen Muskuloskeletal - Proyeksi AP Sendi Bahu (Shoulder Joint) Sinistra Sebelum Reduksi dengan indikasi: Evaluasi radiologis atas keluhan: Nyeri bahu kiri sangat hebat mendadak dan bahu kiri terasa 'lepas/terkunci' sejak 1 jam lalu saat menumpu lengan dalam posisi abduksi dan rotasi eksternal.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Rontgen Muskuloskeletal sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Rontgen Muskuloskeletal; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Rontgen Muskuloskeletal (AP Sendi Bahu (Shoulder Joint) Sinistra Sebelum Reduksi) terpasang benar pada iluminator. Sin (= Sinistra / Kiri - tampak jelas di sudut kanan atas film)."
      },
      "radiology": {
        "organCategory": "muskuloskeletal",
        "modality": "Foto Rontgen Muskuloskeletal",
        "projection": "AP Sendi Bahu (Shoulder Joint) Sinistra Sebelum Reduksi",
        "isEnrichment": false,
        "isEmergency": true,
        "imagePath": "/cases/multi-25-anterior-shoulder-dislocation.jpg",
        "width": 647,
        "height": 1041,
        "markerText": "Sin (= Sinistra / Kiri - tampak jelas di sudut kanan atas film).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks; evaluasi kelayakan menggunakan kaidah Rule of Twos (2 Proyeksi & 2 Sendi).",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos sendi bahu sinistra proyeksi AP dengan marker Sin (sinistra) sesuai, eksposi cukup; layak baca dengan saran melengkapi proyeksi Scapular Y-view sesuai Rule of Twos.",
          "temuanInti": "Alignment: tampak dislokasi komplit artikulasio glenohumeral sinistra di mana kaput humeri keluar dari kavitas glenoidalis yang tampak kosong dan bergeser ke inferomedial tepat di bawah prosesus korakoideus, sesuai dislokasi bahu anterior (subkorakoid). Sendi akromioklavikular tetap kongruen. Korteks batang humerus, klavikula, dan akromion utuh; perlu dievaluasi ulang pascareduksi terhadap lesi impaksi Hill-Sachs pada aspek posterolateral kaput humeri maupun bony Bankart pada bibir inferior glenoid. Celah sendi glenohumeral kehilangan kontak artikular normal (fosa glenoidalis kosong).",
          "kesanDiagnosis": "Dislokasi Sendi Bahu (Artikulasio Glenohumeral) Anterior Tipe Subkorakoid Sinistra. DD: Dislokasi glenohumeral anterior sinistra tipe subkorakoid (diagnosis utama - 95% kasus); Dislokasi glenohumeral anterior disertai lesi bony Bankart / impaksi Hill-Sachs (evaluasi detail pada foto pascareduksi)"
        },
        "sampleEssay": "Foto polos sendi bahu (shoulder joint) sinistra proyeksi AP sebelum reduksi. Marker Sin sesuai dan eksposi cukup; layak baca dengan saran melengkapi proyeksi Scapular Y-view sesuai Rule of Twos. Alignment artikulasio glenohumeral sinistra hilang total di mana kaput humeri keluar dari kavitas glenoidalis yang tampak kosong dan bergeser ke arah inferomedial di bawah prosesus korakoideus; densitas tulang normal. Korteks kolum kirurgikum humerus, klavikula, dan akromion tampak utuh tanpa garis fraktur mayor (evaluasi impaksi Hill-Sachs / Bankart ulang pascareduksi). Celah sendi akromioklavikular tetap kongruen, sedangkan kontur jaringan lunak deltoid kiri mendatar tanpa emfisema subkutis. Kesan: Dislokasi Sendi Bahu (Glenohumeral) Anterior tipe Subkorakoid Sinistra (DD: dislokasi bahu anterior dengan lesi Hill-Sachs / bony Bankart, fraktur-dislokasi bahu).",
        "rois": [
          {
            "id": "roi-m25-dislocated-head",
            "label": "Kaput Humeri Bergeser ke Inferomedial (Subkorakoid)",
            "x": 50,
            "y": 43,
            "r": 14,
            "finding": "Kaput humeri keluar dari mangkuk sendi dan terletak di inferomedial tepat di bawah prosesus korakoideus."
          },
          {
            "id": "roi-m25-empty-glenoid",
            "label": "Kavitas Glenoidalis Skapula Tampak Kosong",
            "x": 34,
            "y": 30,
            "r": 9,
            "finding": "Bagian superolateral fosa glenoidalis kehilangan kontak artikular dengan kaput humeri."
          },
          {
            "id": "roi-m25-coracoid",
            "label": "Prosesus Korakoideus (Patokan Posisi Subkorakoid)",
            "x": 45,
            "y": 24,
            "r": 8,
            "finding": "Tonjolan tulang prosesus korakoideus skapula tempat kaput humeri berhenti di bawahnya."
          },
          {
            "id": "roi-m25-ac-joint",
            "label": "Sendi Akromioklavikular Tetap Kongruen",
            "x": 62,
            "y": 12,
            "r": 10,
            "finding": "Hubungan ujung distal klavikula dengan akromion skapula masih utuh tanpa dislokasi AC."
          },
          {
            "id": "roi-m25-marker-sin",
            "label": "Marker 'Sin' (Sinistra / Kiri)",
            "x": 86,
            "y": 7,
            "r": 5,
            "finding": "Penanda anatomis sisi kiri pasien."
          }
        ]
      },
      "expectedSummary": "Gambaran hilangnya kongruensi artikulasio glenohumeral sinistra dengan pergeseran kaput humeri ke arah inferomedial di bawah prosesus korakoideus (fosa glenoidalis kosong), sesuai dengan Dislokasi Sendi Bahu Anterior (Subkorakoid) Sinistra. DD: Dislokasi glenohumeral anterior sinistra tipe subkorakoid (diagnosis utama - 95% kasus); Dislokasi glenohumeral anterior disertai lesi bony Bankart / impaksi Hill-Sachs (evaluasi detail pada foto pascareduksi)",
      "vivaQuestion": "Saraf apa yang paling sering mengalami cedera regang pada dislokasi sendi bahu anterior dan bagaimana cara memeriksanya secara cepat sebelum reduksi?",
      "vivaAnswerKey": "Nervus Aksilaris (cabang C5-C6 yang melingkari kolum kirurgikum humerus). Cara periksa cepat di IGD: uji sensasi raba halus pada kulit aspek lateral atas bahu di atas otot deltoid ('regimental badge area' / lokasi lencana pangkat bahu) dan kontraksi isometrik m. deltoid."
    },
    {
      "id": "multi-26",
      "stationId": "radiologi",
      "title": "Foto Rontgen Genu Dextra AP Weight-Bearing Normal ('Tulang & Sendi Kesan Intak')",
      "blindTitle": "Kasus #26: Foto Polos Sendi Lutut Dextra - Pegal Lutut Kanan Pasca Lari Jarak Jauh",
      "patientName": "Sdr. Andi Kurniawan",
      "age": 26,
      "sex": "Laki-laki",
      "dob": "08-05-2000",
      "mrn": "RM-03-880112",
      "chiefComplaint": "Pegal ringan di lutut kanan setelah lari maraton 10 km kemarin, masih mampu berjalan menumpu beban penuh.",
      "vitals": {
        "bp": "118/74 mmHg",
        "hr": "70 x/menit",
        "rr": "16 x/menit",
        "temp": "36,5 C",
        "spo2": "99% udara ruang"
      },
      "historyBrief": "Pasien dewasa muda aktif ingin memastikan tidak ada retak tulang maupun pengapuran sendi pada lutut kanannya. Pemeriksaan fisik: Genu dextra: gaya berjalan normal, tidak tampak bengkak maupun efusi (tes balotemen patela negatif), tidak ada nyeri tekan garis sendi maupun tulang (Ottawa Knee Rules negatif), ROM fleksi-ekstensi penuh 0-135 derajat , stabilitas valgus-varus & Lachman baik.",
      "doorInstruction": "Pasien laki-laki berusia 26 tahun datang dengan keluhan: Pegal ringan di lutut kanan setelah lari maraton 10 km kemarin, masih mampu berjalan menumpu beban penuh. Lakukan sapaan dan verifikasi identitas serta surat pengantar, cuci tangan, pasang film di iluminator sesuai marker, lalu tuliskan esai pelaporan radiologi sistematis ringkas sesuai daftar tilik FKUI beserta kesan dan diagnosis banding!",
      "findingsByAction": {
        "verifikasi_identitas": "Identitas pasien terverifikasi: Sdr. Andi Kurniawan, tanggal lahir 08-05-2000 (usia 26 tahun, Laki-laki), nomor RM RM-03-880112.",
        "cek_formulir_permintaan": "Enam komponen surat permintaan radiologi lengkap: data pasien sesuai berkas, pengirim dr. Dimas, Sp.OT (0811-8899-0011), permintaan Foto Rontgen Muskuloskeletal - Proyeksi AP Berdiri (Weight-Bearing) Artikulasio Genu Dextra dengan indikasi: Evaluasi radiologis atas keluhan: Pegal ringan di lutut kanan setelah lari maraton 10 km kemarin, masih mampu berjalan menumpu beban penuh.",
        "jelaskan_indikasi_kontraindikasi_xray": "Indikasi pemeriksaan Foto Rontgen Muskuloskeletal sesuai keluhan klinis serta kontraindikasi relatif pajanan radiasi sinar-X (termasuk skrining kehamilan) telah dijelaskan.",
        "informed_consent": "Pasien menyetujui pembacaan hasil Foto Rontgen Muskuloskeletal; riwayat klinis singkat telah dikonfirmasi.",
        "pasang_film_lightbox": "Film Foto Rontgen Muskuloskeletal (AP Berdiri (Weight-Bearing) Artikulasio Genu Dextra) terpasang benar pada iluminator. R + 'Weight Bearing' (Tampak sangat jelas di sudut kiri atas film - kaput fibula di kiri gambar = aspek lateral genu dextra)."
      },
      "radiology": {
        "organCategory": "muskuloskeletal",
        "modality": "Foto Rontgen Muskuloskeletal",
        "projection": "AP Berdiri (Weight-Bearing) Artikulasio Genu Dextra",
        "isEnrichment": false,
        "isEmergency": false,
        "imagePath": "/cases/multi-26-normal-knee-intact.jpg",
        "width": 989,
        "height": 1400,
        "markerText": "R + 'Weight Bearing' (Tampak sangat jelas di sudut kiri atas film - kaput fibula di kiri gambar = aspek lateral genu dextra).",
        "ctrValid": false,
        "ctrInvalidReason": "Bukan foto toraks; evaluasi kelayakan menggunakan kaidah Rule of Twos (2 Proyeksi & 2 Sendi).",
        "ctrPercent": null,
        "conciseExpectedPoints": {
          "proyeksiKelayakan": "Foto polos artikulasio genu dextra proyeksi AP berdiri (weight-bearing) dengan marker R sesuai, eksposi sangat baik; foto layak baca (idealnya dilengkapi proyeksi Lateral sesuai Rule of Twos).",
          "temuanInti": "Alignment artikulasio genu dextra baik dan kongruen tanpa dislokasi maupun deformitas varus/valgus. Densitas tulang normal tanpa sklerosis subkondral maupun osteopenia. Celah sendi femorotibial medial dan lateral simetris baik tanpa osteofit marginal maupun peruncingan eminentia interkondilaris. Kelainan tulang tidak tampak, korteks kontinu licin dan seluruh tulang yang tervisualisasi kesan intak tanpa garis fraktur atau lesi patologis. Jaringan lunak sekitar sendi baik.",
          "kesanDiagnosis": "Foto Genu Dextra Normal (Tulang dan Sendi Kesan Intak). DD: Gambaran radiologis tulang dan sendi genu dextra normal (kesan intak); Cedera jaringan lunak ringan / sprain ligamen atau meniskus (bila keluhan klinis menetap, dievaluasi secara klinis/USG/MRI karena struktur ligamen radiolusen pada X-ray)"
        },
        "sampleEssay": "Foto polos sendi lutut (artikulasio genu) dextra proyeksi AP berdiri (weight-bearing). Marker R sesuai dan eksposi baik; foto layak baca (idealnya dilengkapi proyeksi Lateral sesuai Rule of Twos). Alignment tulang pembentuk sendi genu dextra baik dan kongruen tanpa dislokasi maupun deformitas varus/valgus; densitas dan trabekulasi tulang normal tanpa sklerosis subkondral. Korteks femur distal, tibia proksimal, fibula proksimal, dan patela kontinu licin; tulang-tulang yang tervisualisasi kesan intak tanpa garis fraktur maupun lesi litik/blastik. Celah sendi femorotibial medial dan lateral simetris baik tanpa osteofit marginal atau peruncingan eminentia interkondilaris, dan jaringan lunak sekitar sendi baik. Kesan: Tulang dan sendi regio genu dextra kesan intak / tidak tampak kelainan radiologis tulang (DD: cedera jaringan lunak / sprain ligamen atau meniskus bila nyeri klinis menetap).",
        "rois": [
          {
            "id": "roi-m26-medial-joint-space",
            "label": "Celah Sendi Femorotibial Kompartemen Medial Lebar & Normal",
            "x": 68,
            "y": 48,
            "r": 8,
            "finding": "Bandingkan langsung dengan kasus multi-22: di sini celah kartilago kompartemen medial terbuka lebar, tepi kondilus licin tanpa osteofit maupun sklerosis!"
          },
          {
            "id": "roi-m26-lateral-joint-space",
            "label": "Celah Sendi Femorotibial Kompartemen Lateral Simetris",
            "x": 46,
            "y": 48,
            "r": 8,
            "finding": "Celah sendi lateral seimbang dengan medial pada posisi berdiri (weight-bearing)."
          },
          {
            "id": "roi-m26-patella-superposition",
            "label": "Superposisi Bayangan Os Patela Normal di Distal Femur",
            "x": 57,
            "y": 36,
            "r": 11,
            "finding": "Bayangan bulat halus os patela di garis tengah distal femur - struktur radioanatomi normal."
          },
          {
            "id": "roi-m26-fibular-head",
            "label": "Kaput Fibula & Sendi Tibiofibular Proksimal Intak (Aspek Lateral)",
            "x": 38,
            "y": 55,
            "r": 7,
            "finding": "Kaput fibula di kiri gambar selaras dengan marker R (sisi lateral lutut kanan)."
          },
          {
            "id": "roi-m26-marker-r",
            "label": "Marker R & Penanda Posisi 'Weight Bearing'",
            "x": 9,
            "y": 17,
            "r": 7,
            "finding": "Konfirmasi sisi kanan (dextra) dan posisi berdiri menumpu beban."
          }
        ]
      },
      "expectedSummary": "Tulang-tulang dan celah sendi regio artikulasio genu dextra yang tervisualisasi kesan intak; tidak tampak garis fraktur, dislokasi, maupun tanda osteoartritis. DD: Gambaran radiologis tulang dan sendi genu dextra normal (kesan intak); Cedera jaringan lunak ringan / sprain ligamen atau meniskus (bila keluhan klinis menetap, dievaluasi secara klinis/USG/MRI karena struktur ligamen radiolusen pada X-ray)",
      "vivaQuestion": "Apa kata kunci wajib yang diharapkan penguji OSCE FKUI saat Anda menyimpulkan foto polos tulang yang tidak memiliki fraktur maupun lesi?",
      "vivaAnswerKey": "Menyebutkan secara eksplisit bahwa 'tulang-tulang yang tervisualisasi kesan INTAK, tidak tampak fraktur maupun dislokasi' setelah tetap menguraikan 5 poin dasar pembacaan foto tulang (Alignment, Densitas tulang, Celah sendi, Kelainan tulang, dan Jaringan lunak)."
    }
  ]
};
