# DESIGN.md - Iluminator KKD 3 (Stasiun Latihan Radiologi & Tilik OSCE FKUI)

## Design Read
Reading this as: clinical radiology PACS & OSCE skill-station workbench for FKUI medical students, in a diagnostic-illuminator & Swiss medical-chart visual language, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

## Brand Identity & Soul
- **Product Name**: **Iluminator KKD 3**
- **Descriptor**: Simulator OSCE Radiologi & Latihan Tilik Sistematis (Kurikulum FKUI)
- **Identity Motif**: **Bingkai Iluminator & Label Film Radiografi**. Setiap foto rontgen ditampilkan di dalam meja baca iluminator gelap berbingkai tipis dengan pita identitas film (`NO. RM`, `PROYEKSI`, `MARKER R/L`) serta garis skala kaliper milimeter di tepi ruang baca, seperti meja *lightbox* fisik di ruang ujian OSCE KKD.

## One-Line Purpose Log (R-31)
- **Theme (Dark Default + Full Light Toggle)**: Ruang baca gelap (`#0B0F14`) menjadi tema awal karena radiolog membaca foto polos di ruang redup agar kontras densitas halus (nodul milier, garis pleura viseralis, iga posterior di balik jantung) terlihat jelas tanpa silau; mode terang (`#F5F4EF`) disediakan penuh untuk belajar daftar tilik & skrip lisan di ruang terang, sementara bingkai *lightbox* foto tetap gelap.
- **Primary Accent (Clinical Cyan-Teal `#22B8CF` / `#0B7285`)**: Dipilih dari warna garis ukur kaliper PACS modern untuk menandai satu aksi utama per layar dan garis pengukuran CTR tanpa mengganggu persepsi abu-abu monokrom pada foto rontgen.
- **Semantic Accents (Emerald / Amber / Crimson)**: Digunakan khusus untuk makna fungsional skor daftar tilik OSCE FKUI (`2` Tepat, `1` Kurang Lengkap, `0` Terlewat/Jebakan Fatal) dan peringatan sisa waktu *counter* stasiun.
- **Typography (`Plus Jakarta Sans` + `IBM Plex Mono`)**: `Plus Jakarta Sans` menjaga keterbacaan istilah medis bahasa Indonesia pada ukuran padat; `IBM Plex Mono` (`tabular-nums`) khusus dipakai pada jam hitung mundur OSCE (agar angka tidak bergeser/CLS), label film `R/L`, dan hasil ukur `CTR`, bukan untuk judul dekoratif.
- **Layout (Split Workbench on Desktop, Stacked Sticky-Viewer / Tabbed Drawer on Mobile)**: Mahasiswa wajib melihat foto rontgen secara simultan saat memilih *reporting items* atau mengucapkan *Syair Final*, sehingga panel iluminator dan panel kerja diletakkan berdampingan di layar lebar dan dapat diakses tanpa kehilangan konteks di ponsel (`min-height: 44px` per kontrol).
- **Motion (`MOTION 1` - Functional Transitions Only)**: Hanya transisi halus (`150ms-200ms ease-out`) untuk sorotan anatomi ROI, bukaan laci penjelasan item, dan pergantian tahap *counter*; seluruh animasi non-esensial berhenti pada `prefers-reduced-motion: reduce`.

## Color Tokens (WCAG AA Verified >= 4.5:1)

### Dark Theme (`[data-theme="dark"]` - Ruang Iluminator)
- `--bg-app`: `#0B0F14`
- `--bg-surface`: `#121820`
- `--bg-elevated`: `#19222D`
- `--bg-lightbox`: `#05070A`
- `--border-subtle`: `#253140`
- `--border-strong`: `#38495E`
- `--text-primary`: `#EDF2F7` (kontras > 14:1 terhadap `--bg-app`)
- `--text-secondary`: `#9FB0C2` (kontras > 6.4:1 terhadap `--bg-surface`)
- `--text-muted`: `#7F93A8` (kontras >= 4.6:1 terhadap `--bg-surface`)
- `--accent-primary`: `#22B8CF` (teks tombol utama menggunakan `#061317`, kontras 8.9:1)
- `--accent-subtle`: `rgba(34, 184, 207, 0.14)`
- `--score-2`: `#2FB344`
- `--score-1`: `#F59F00`
- `--score-0`: `#FA5252`

### Light Theme (`[data-theme="light"]` - Lembar Tilik Kertas)
- `--bg-app`: `#F5F4EF`
- `--bg-surface`: `#FFFFFF`
- `--bg-elevated`: `#ECEAE2`
- `--bg-lightbox`: `#070A0E` (bingkai film tetap gelap seperti iluminator asli)
- `--border-subtle`: `#D4D1C7`
- `--border-strong`: `#ABA79A`
- `--text-primary`: `#12171E` (kontras > 15:1 terhadap `--bg-surface`)
- `--text-secondary`: `#434E5E` (kontras > 7.2:1 terhadap `--bg-surface`)
- `--text-muted`: `#586577` (kontras >= 5.1:1 terhadap `--bg-surface`)
- `--accent-primary`: `#0B7285` (teks tombol utama `#FFFFFF`, kontras 5.6:1)
- `--accent-subtle`: `rgba(11, 114, 133, 0.10)`
- `--score-2`: `#1E7E34`
- `--score-1`: `#9C5100`
- `--score-0`: `#C92A2A`

## Strict Craftsmanship Rules for All Coding Agents
1. **DILARANG menggunakan karakter em dash** di seluruh teks antarmuka, soal, rubrik, maupun komentar UI. Gunakan titik dua (`:`), koma (`,`), tanda kurung `()`, atau tanda hubung biasa (`-`).
2. **DILARANG menggunakan emoji dekoratif** di tombol, judul, lencana, atau teks antarmuka. Gunakan ikon SVG medis/PACS yang relevan dengan `aria-hidden="true"`.
3. **DILARANG membuat angka statistik palsu, testimoni fiktif, atau tautan mati**. Semua angka harus dihitung langsung dari bank kasus nyata (22 kasus) dan riwayat latihan pengguna di `localStorage`. Modul KKD 3 selain Radiologi ditampilkan jujur pada daftar modul dengan label `"Segera Hadir"`.
4. **Wajib menyediakan Empty, Loading, dan Error state** yang jelas penyebab dan tindakan lanjutnya (termasuk penilaian rubrik deterministik lokal otomatis bila API LLM sedang gagal/offline).
5. **Aksesibilitas & Performa**: `<html lang="id">`, landmark lengkap (`header`, `nav`, `main`, `footer`), satu `h1`, fokus `:focus-visible` jelas, `cursor: pointer` pada semua kontrol aktif, ukuran sentuh minimal `44px`, atribut `width` & `height` pada semua elemen gambar, tanpa skrip pemblokir render.
