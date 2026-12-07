# Iluminator KKD 3 - Simulator 12 Stasiun OSCE & 3D Anatomy FKUI (Next.js)

Aplikasi **Next.js (App Router + TypeScript)** untuk latihan **12 Stasiun OSCE KKD 3 FKUI** dengan panggung ruang ujian 3D isometrik (`anatomy`), daftar tilik ringkas sesuai dokumen resmi, serta simulasi **2 Mode**:

1. **Mode Simulasi Terpandu**: Memandu langkah demi langkah sesuai poin daftar tilik ringkas, menyorot target anatomi/alat pada panggung 3D, dan mengingatkan apabila prasyarat cuci tangan, *informed consent*, posisi pasien, atau urutan pemeriksaan belum terpenuhi.
2. **Mode OSCE Real (Silent-Bypass)**: Tanpa petunjuk daftar tilik dan mengizinkan kandidat melompati langkah apa pun tanpa peringatan (misal lupa cuci tangan, lupa meminta izin membuka pakaian, salah posisi pasien, memakai *handscoen* non-steril pada prosedur steril, palpasi abdomen sebelum auskultasi, atau memakai NaCl pada balon kateter), lalu mencatat seluruh ketidaksesuaian secara diam-diam untuk dibuka di akhir stasiun bersama penilaian **Penguji AI**.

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
12. **Penulisan Resep Rasional (Kurikulum 2024)**

## Menjalankan Lokal & Deploy ke Vercel

```bash
npm install
npm run dev
```

Variabel environment pada Vercel / `.env.local`:
- `NEBIUS_API_KEY`: API key Nebius TokenFactory
- `NEBIUS_BASE_URL`: `https://api.tokenfactory.us-north1.nebius.com/v1`
- `NEBIUS_MODEL`: `zai-org/GLM-5.4`
