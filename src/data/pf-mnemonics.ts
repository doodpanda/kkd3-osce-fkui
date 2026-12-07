import type { StationId } from "@/types/osce";

export interface StationMnemonicBridge {
  stationId: StationId;
  stationShort: string;
  headlineFormula: string;
  memoryHook: string;
  chunks: Array<{
    code: string;
    meaning: string;
    oftenForgottenTip?: string;
  }>;
}

export const PF_AND_OSCE_MNEMONICS: StationMnemonicBridge[] = [
  {
    stationId: "pf-gastro",
    stationShort: "PF Gastrointestinal (Abdomen)",
    headlineFormula: "I - A - PerAs - Pa9 - HeKaKi - LiS8 - Mc - Ba2",
    memoryHook:
      'Kalimat kunci: "IA Peras Pak Sembilan, Heli Kaki-S8, McBa Dua!" (Ingat: Auskultasi dulu setelah Inspeksi, Hepar wajib Kanan & Kiri, dan akhiri BAllottement 2 ginjal!)',
    chunks: [
      {
        code: "I -> Be-Ku-Ve-Um-Ing-Ger",
        meaning:
          "Inspeksi: Bentuk/simetris, Kulit/warna, Vena (venektasi/caput medusae), Umbilikus, Inguinal/lipat selangkangan (hernia), Gerak dinding perut.",
        oftenForgottenTip: "Buka baju sampai bawah dada & sebut area lipat selangkangan/inguinal!"
      },
      {
        code: "A -> Usus + 3B",
        meaning:
          "Auskultasi (SEBELUM perkusi/palpasi): Bising Usus (5-30x/mnt, ~15 dtk di kolon desendens/semua regio) + Bruit arterial, Bising vena (venous hum), Banyu kocak (succussion splash epigastrium)."
      },
      {
        code: "PerAs -> 9 Regio + U-La-Tahan-Miring-30",
        meaning:
          "Perkusi 9 regio (timpani) & Asites Shifting Dullness: Umbilikus ke Lateral (timpani -> redup), Tahan jari kiri jangan gerak, Miring kontralateral tunggu 30-60 dtk, perkusi ulang kedua sisi (3 tes asites: Puddle, Shifting, Undulasi)."
      },
      {
        code: "Pa9 -> Tanya Sakit + Super-Dalam + Wajah",
        meaning:
          "Palpasi 9 regio sistematis: Tanya area nyeri dulu (tekan paling akhir), palpasi Superfisial lalu Dalam sambil memperhatikan ekspresi Wajah pasien."
      },
      {
        code: "HeKaKi -> Lutut Tekuk + Kanan SIAS + Kiri Umbilikus",
        meaning:
          "Palpasi Hepar (lutut fleksi 30-45 derajat): Lobus Kanan diagonal dari SIAS/iliaka kanan ke arkus kosta kanan (parabolik U saat awal inspirasi + Murphy sign); Lobus Kiri dari Umbilikus ke epigastrium!",
        oftenForgottenTip: "Lobus kiri hepar (umbilikus -> epigastrium) sangat sering terlewat!"
      },
      {
        code: "LiS8 -> Schuffner 1-8 + Insisura",
        meaning:
          "Palpasi Limpa (lutut fleksi): dari SIAS kanan lewat Umbilikus (S4) ke arkus kosta kiri (S8), cari incisura lienalis."
      },
      {
        code: "Mc -> 1/3 Luar + Te-To-Pas + Defans",
        meaning:
          "Titik McBurney (1/3 lateral garis SIAS kanan-umbilikus): nyeri Tekan, nyeri Ketok, nyeri Lepas, serta Defans muskular."
      },
      {
        code: "Ba2 -> Ballottement Bimanual Kanan & Kiri",
        meaning:
          "Ballottement Ginjal: tangan kiri di CVA bawah iga 12 dorong ke anterior, tangan kanan lateral m. rectus bawah kosta menangkap ginjal saat puncak inspirasi, WAJIB kedua sisi!",
        oftenForgottenTip: "Wajib dilakukan di PF Gastro (poin 38-43 daftar tilik)!"
      }
    ]
  },
  {
    stationId: "pf-prekordial",
    stationShort: "PF Kardiovaskular (Prekordial)",
    headlineFormula: "HaBiIk -> RaMiBalik (THLT) -> Ki-Ping-Ka -> Ka + APuTriMi (12-M-G)",
    memoryHook:
      'Kalimat kunci: "Habis Raba Miring Balik, Kipingka Raba Karotis A-Pu-Tri-Mi!"',
    chunks: [
      {
        code: "Ha-Bi-Ik (Inspeksi)",
        meaning:
          "Habitus (WAJIB sebut: Atletikus / Piknikus / Astenikus), Bentuk & simetrisitas dada, Iktus kordis tampak/tidak."
      },
      {
        code: "Ra-Mi-Balik + T-H-L-T (Palpasi)",
        meaning:
          "Raba iktus lembut seluruh telapak di ICS V LMCS; bila piknikus/belum teraba Miring kiri (LLD) lengan kiri angkat, lalu WAJIB Balik supine sebelum perkusi! Nilai Thrill, Heaving, Lifting, Tapping.",
        oftenForgottenTip: "Jangan lupa mengembalikan pasien dari miring kiri ke supine sebelum perkusi!"
      },
      {
        code: "Ki-Ping-Ka (Perkusi Naik 2 Jari)",
        meaning:
          "Batas Kiri (LAAS sonor->timpani lambung, naik 2 jari ke medial = ICS V LMCS); Pinggang jantung (LPS kiri atas ke bawah = ICS III); Batas Kanan (LMCD sonor->redup hepar, naik 2 jari ke medial = ICS IV LPS kanan)."
      },
      {
        code: "Ka + A-Pu-Tri-Mi (Auskultasi)",
        meaning:
          "Sambil raba a. KArotis: Aorta (ICS II kanan) -> Pulmonal (ICS II kiri) -> Trikuspid (ICS IV-V LPS kiri, bandingkan inspirasi vs ekspirasi) -> Mitral apeks (ICS IV-V LMCS)."
      },
      {
        code: "12 - M - G (Laporan Bunyi)",
        meaning:
          "Laporkan 3 unsur: S1 & S2 normal/reguler, Murmur ada/tidak, S3 dan/atau S4 Gallop ada/tidak."
      }
    ]
  },
  {
    stationId: "pf-uronefro",
    stationShort: "PF Uronefrologi",
    headlineFormula: "Ba2 -> TanyaPipis-Buli -> Duduk-Ketok1x -> Kaki2-TiMaDor",
    memoryHook:
      'Kalimat kunci: "Bola Dua, Tanya Pipis Buli, Duduk Ketok Sekali, Kaki Ti-Ma-Dor!"',
    chunks: [
      {
        code: "Ba2 (Ballottement 2 Sisi)",
        meaning:
          "Palpasi ginjal bimanual kanan & kiri: tangan kiri di CVA bawah iga 12 angkat anterior, tangan kanan lateral m. rectus tangkap ginjal tepat di puncak inspirasi."
      },
      {
        code: "TanyaPipis -> Buli (Palpasi & Perkusi)",
        meaning:
          "WAJIB tanya dulu 'Apakah Bapak sudah BAK?' -> lanjut palpasi (distensi & nyeri) serta perkusi buli di atas simfisis pubis.",
        oftenForgottenTip: "Pertanyaan 'sudah kencing/BAK belum' sering terlewat sebelum menyentuh suprapubik!"
      },
      {
        code: "Duduk -> Ketok CVA 1x Mantap",
        meaning:
          "Pasien duduk, telapak kiri rata di sudut kostovertebra (iga 12-vertebra), pukul 1x mantap dgn sisi ulnar kepalan kanan sambil lihat wajah & tanya nyeri (kanan & kiri)."
      },
      {
        code: "Kaki2 -> Ti-Ma-Dor (3 Titik Edema)",
        meaning:
          "Inspeksi bandingkan 2 kaki sekaligus (vena, tendon, tulang), lalu tekan pitting edema di 3 titik wajib: atas Tibia, belakang Maleolus medial, Dorsum pedis!",
        oftenForgottenTip: "Jangan hanya tekan tibia: belakang maleolus medial & dorsum pedis wajib!"
      }
    ]
  },
  {
    stationId: "colok-dubur",
    stationShort: "Colok Dubur (Rectal Toucher)",
    headlineFormula: "KASHAF -> Jeli-Ngeden -> TAMP -> 6P Jam 12 -> FDL + Lap Kasa",
    memoryHook:
      'Kalimat kunci: "KASHAF Ngeden TAMPung 6-Prostat, Cek FDL Lalu Lap!"',
    chunks: [
      {
        code: "KASHAF (Inspeksi Perianal)",
        meaning:
          "Kulit (merah/ekskoriasi/lesi), Anus (simetris/tertutup), Sekret (darah/lendir/nanah), Hemoroid (eksterna/prolaps), Abses, Fisura & Fistula."
      },
      {
        code: "Jeli + Ngeden (Insersi)",
        meaning:
          "Handscoen bersih + oles jeli -> minta pasien mengejan / napas dalam saat telunjuk masuk."
      },
      {
        code: "T-A-M-P (Lumen Rektum)",
        meaning:
          "Tonus sfingter ani (jepitan kuat/lemah), Ampula rekti (kolaps/tidak), Mukosa (licin/kasar), Massa/Polip (arah jam/sirkuler, jarak dari anocutaneous line, mobil/imobil, rapuh/tidak)."
      },
      {
        code: "6P Jam 12 -> Be-Su-Ko-Pe-Ba-Nye",
        meaning:
          "Prostat arah jam 12: Bentuk simetris 2 lobus, Sulkus medianus di tengah, Konsistensi kenyal spt ujung hidung, Permukaan licin tanpa nodul, Batas/pole atas tercapai, Nyeri tekan (-)."
      },
      {
        code: "FDL + Lap Kasa",
        meaning:
          "Keluarkan jari -> cek sarung tangan: Feses (& warnanya), Darah, Lendir -> WAJIB lap/bersihkan anus pasien dgn kasa/tisu sebelum lepas handscoen!",
        oftenForgottenTip: "Mengelap anus pasien dengan kasa/tisu setelah jari keluar adalah poin tilik tersendiri!"
      }
    ]
  },
  {
    stationId: "radiologi",
    stationShort: "Radiologi (Toraks & Tulang)",
    headlineFormula: "ID-Proyeksi -> PIRA -> JAT-MHP -> DiSi-Tu -> Kesan (MSK: ABCS)",
    memoryHook:
      'Toraks: "PIRA JATuh Menghadap DiSitu!" | Tulang: "ABCS Intak/Fraktur!"',
    chunks: [
      {
        code: "P-I-R-A (Kelayakan Baca)",
        meaning:
          "Penetrasi cukup, Inspirasi cukup (iga post 9-10 / ant 6), Rotasi normal simetris, Angulasi (klavikula di T3-T4). Ingat: pada foto AP supine jantung termagnifikasi -> CTR tidak dievaluasi!"
      },
      {
        code: "J-A-T - M-H-P (Isi Toraks)",
        meaning:
          "Jantung (CTR <50% PA), Aorta (elongasi/dilatasi), Trakea (tengah), Mediastinum, Hilus & corakan vaskular, Paru (konsolidasi/atelektasis/nodul <3cm/massa >3cm/interstisial)."
      },
      {
        code: "Di-Si - Tu + Kesan",
        meaning:
          "Diafragma (lengkungan licin), Sinus kostofrenikus (lancip/tumpul), Tulang & jaringan lunak (intak/fraktur) -> Kesan akhir."
      },
      {
        code: "A-B-C-S (Foto Tulang)",
        meaning:
          "Alignment (kesegarisan), Bone (densitas & korteks intak/fraktur + lokasi), Cartilage (celah sendi), Soft tissue (pembengkakan) -> Kesan."
      }
    ]
  },
  {
    stationId: "ekg",
    stationShort: "Pemasangan EKG 12 Sadapan",
    headlineFormula: "LepasLogam -> AlkoholGel -> MeKuHiHi -> V4-dulu-V3 -> 25/10 -> LapGel",
    memoryHook:
      'Ekstremitas: "Merah Kanan, Kuning Kiri, Hijau Kaki Kiri, Hitam Kaki Kanan - Selesai Wajib Lap Gel!"',
    chunks: [
      {
        code: "Me-Ku-Hi-Hi (RA-LA-LL-RL)",
        meaning:
          "Merah = lengan kanan (RA), Kuning = lengan kiri (LA), Hijau = tungkai kiri (LL), Hitam = tungkai kanan (RL) pada area datar less hairy setelah kapas alkohol & gel."
      },
      {
        code: "V1-V6 (Pasang V4 Sebelum V3)",
        meaning:
          "V1 ICS 4 LPS kanan, V2 ICS 4 LPS kiri, V4 ICS 5 LMCS, V3 di tengah V2-V4, V5 LAAS sejajar V4, V6 LMAS sejajar V4; kalibrasi 25 mm/s 10 mm/mV; WAJIB bersihkan sisa gel di dada!"
      }
    ]
  }
];

export function getMnemonicForStation(stationId: StationId): StationMnemonicBridge | undefined {
  return PF_AND_OSCE_MNEMONICS.find((m) => m.stationId === stationId);
}
