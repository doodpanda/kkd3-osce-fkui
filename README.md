# Iluminator KKD 3 - Simulator 12 Stasiun OSCE & 3D Anatomy FKUI (Next.js)

Aplikasi **Next.js (App Router + TypeScript)** untuk latihan **12 Stasiun OSCE KKD 3 FKUI** dengan panggung ruang ujian 3D isometrik (`anatomy`), **input Free-Text / Dikte Suara tanpa contekan tombol tilik**, serta simulasi **2 Mode**:

1. **Zero Contekan Tilik (Free-Text ke Aksi 3D)**: Kandidat mengetik atau mendiktekan langsung kalimat komunikasi dan tindakan klinis dalam Bahasa Indonesia bebas (misal *"Saya mencuci tangan WHO, meminta izin pasien berbaring telentang dengan lutut ditekuk, menghangatkan tangan, lalu auskultasi abdomen sebelum palpasi McBurney"*). AI menerjemahkan instruksi bebas tersebut secara kronologis ke animasi posisi pasien 3D, tangan pemeriksa (polos, handscoen bersih, handscoen steril), serta 21 instrumen medis.
2. **Mode Simulasi Terpandu**: Tetap menggunakan input Free-Text (tanpa tombol bocoran jawaban), dilengkapi bilah progres, tombol petunjuk 1 langkah saat diminta, dan pengingat prasyarat apabila urutan tindakan belum sesuai daftar tilik.
3. **Mode OSCE Real (Silent-Bypass)**: Tanpa petunjuk daftar tilik dan mengizinkan kandidat melompati langkah apa pun tanpa peringatan (misal lupa cuci tangan, lupa meminta izin membuka pakaian, salah posisi pasien, memakai *handscoen* non-steril pada prosedur steril, palpasi abdomen sebelum auskultasi, atau memakai NaCl pada balon kateter), lalu mencatat seluruh ketidaksesuaian secara diam-diam untuk dibuka saat debrief akhir bersama **Penguji AI**.

## 12 Stasiun KKD 3 FKUI
1. **Radiologi (Toraks & Muskuloskeletal)** - 26 kasus foto rontgen asli + Meja Iluminator PACS + **Pelaporan Essay Ringkas** (selain salam & tindakan awal)
2. **PF Kardiovaskular / Prekordial & Bunyi Jantung**
3. **Pemasangan & Perekaman EKG 12 Sadapan**
4. **PF Gastrointestinal (Abdomen)**
5. **PF Uronefrologi**
6. **Pemeriksaan Colok Dubur (Rectal Toucher)**
7. **Pemasangan Pipa Nasogastrik (NGT)**
8. **Pemasangan Kateter Uretra**
9. **Intubasi Endotrakeal & Ventilasi Masker**
10. **Pungsi Arteri & Pengambilan Sampel AGD**
11. **Basic Surgical Skills (Jahit Luka / Simple Interrupted Suture)**
12. **Penulisan Resep Rasional (Kurikulum 2024)** - Blanko Kertas Resep Kosong (Free-Text)

## Menjalankan Lokal & Deploy ke Vercel

```bash
npm install
npm run dev
```

Variabel environment pada Vercel / `.env.local`:
- `NEBIUS_API_KEY`: API key Nebius TokenFactory
- `NEBIUS_BASE_URL`: `https://api.tokenfactory.us-north1.nebius.com/v1`
- `NEBIUS_MODEL`: `zai-org/GLM-5.4`
