# PRD SeduhSetara: Pelatihan Barista Inklusif

| | |
|---|---|
| **Versi dokumen** | 1.0 |
| **Tanggal** | 19 Desember 2026 |
| **Status** | Patokan aktif. Ubah dokumen ini lewat pull request jika ada keputusan baru. |
| **Kode** | Apache-2.0 · **Materi** CC BY-SA 4.0 |

> Dokumen ini adalah **patokan** untuk semua pekerjaan di SeduhSetara, baik oleh manusia maupun agen AI. Jika kode dan dokumen ini berbeda, diskusikan dulu, lalu perbarui salah satunya.

---

## Daftar isi

1. [Ringkasan](#1-ringkasan)
2. [Masalah dan tujuan](#2-masalah-dan-tujuan)
3. [Pengguna dan peran](#3-pengguna-dan-peran)
4. [Prinsip desain](#4-prinsip-desain)
5. [Konsep kreatif: "Kedai Belajar"](#5-konsep-kreatif-kedai-belajar)
6. [Kebutuhan fitur](#6-kebutuhan-fitur)
7. [Navigasi dan peta halaman](#7-navigasi-dan-peta-halaman)
8. [Alur pengguna utama](#8-alur-pengguna-utama)
9. [Kebutuhan aksesibilitas](#9-kebutuhan-aksesibilitas)
10. [Data dan arsitektur](#10-data-dan-arsitektur)
11. [Keamanan dan privasi](#11-keamanan-dan-privasi)
12. [Kebutuhan non-fungsional](#12-kebutuhan-non-fungsional)
13. [Ukuran keberhasilan](#13-ukuran-keberhasilan)
14. [Rencana rilis](#14-rencana-rilis)
15. [Di luar cakupan](#15-di-luar-cakupan)
16. [Risiko dan pertanyaan terbuka](#16-risiko-dan-pertanyaan-terbuka)
17. [Glosarium](#17-glosarium)

---

## 1. Ringkasan

SeduhSetara adalah LMS (platform belajar) open source untuk **barista dengan disabilitas**. Materi dipecah menjadi langkah kecil, satu tindakan per layar, dengan tombol besar, bahasa sederhana, suara bacaan, mode kontras tinggi, ukuran huruf yang bisa diatur, dan video BISINDO.

Versi berikutnya menambah tiga hal besar:

1. **Login** untuk dua peran: **Peserta** (pendaftar) dan **Admin**.
2. **Lacak progres** di database, sementara **semua materi tetap bisa dibuka siapa pun tanpa login**.
3. **Navigasi bar** yang jelas, dan **Admin bisa menambah serta mengubah modul** lewat halaman web, tanpa menyentuh kode.

## 2. Masalah dan tujuan

### Masalah

- Materi pelatihan barista biasanya padat teks, cepat, dan tidak ramah pembaca layar, pengguna low vision, Tuli, atau penyandang disabilitas intelektual.
- Kafe inklusif tidak punya cara sederhana untuk melihat sejauh mana peserta sudah belajar.
- Menambah materi saat ini harus mengubah file kode (`src/content/modules.ts`), sulit bagi trainer non-programmer.

### Tujuan

| # | Tujuan | Cara mengukur |
|---|---|---|
| T1 | Siapa pun bisa belajar tanpa hambatan | Semua halaman lolos WCAG 2.2 AA; materi terbuka tanpa login |
| T2 | Peserta bisa melihat dan menyimpan progresnya | Progres tersimpan di akun dan tetap ada di perangkat lain |
| T3 | Admin bisa mengelola materi tanpa kode | Admin bisa membuat modul baru sampai terbit dalam < 15 menit |
| T4 | Tetap ringan dan murah | Halaman materi statis; berjalan di paket gratis Supabase + Vercel |

### Bukan tujuan

Lihat [bagian 15](#15-di-luar-cakupan).

## 3. Pengguna dan peran

### Persona

| Persona | Gambaran | Kebutuhan utama |
|---|---|---|
| **Rani**, barista Tuli | Membaca teks pendek, lebih paham lewat BISINDO | Video BISINDO, tidak bergantung pada suara |
| **Dimas**, barista low vision | Memakai pembesar layar dan mode kontras tinggi | Huruf besar, kontras tinggi, tata letak tidak pecah saat diperbesar |
| **Sari**, barista tunanetra | Memakai pembaca layar (TalkBack/NVDA) dan keyboard | Label jelas, urutan fokus logis, pengumuman perubahan |
| **Bayu**, barista dengan disabilitas intelektual | Butuh langkah sangat kecil dan diulang | Satu tindakan per layar, gambar, suara bacaan, tidak ada batas waktu |
| **Tegar**, barista dengan disabilitas motorik | Sulit menekan target kecil | Tombol ≥ 48px, tidak ada gerakan seret wajib |
| **Bu Maya**, admin/trainer kafe | Bukan programmer | Formulir sederhana untuk menulis modul, melihat progres peserta |
| **Pengunjung** | Orang tua, guru SLB, kafe lain yang ingin mencoba | Bisa langsung membuka materi tanpa daftar |

### Peran dan hak akses

| Kemampuan | Pengunjung (tanpa login) | Peserta | Admin |
|---|:---:|:---:|:---:|
| Membuka semua modul yang sudah terbit | ✅ | ✅ | ✅ |
| Pengaturan tampilan (huruf, kontras, suara) | ✅ disimpan di perangkat | ✅ disimpan di akun | ✅ |
| Menandai modul selesai | ✅ disimpan di perangkat | ✅ disimpan di akun | ✅ |
| Halaman "Progres Saya" | ✅ versi perangkat + ajakan daftar | ✅ lengkap | ✅ |
| Kartu stempel dan sertifikat | ❌ | ✅ | ✅ |
| Membuat, mengubah, menerbitkan modul | ❌ | ❌ | ✅ |
| Melihat progres semua peserta | ❌ | ❌ | ✅ |
| Mengubah peran pengguna | ❌ | ❌ | ✅ |

> **Catatan:** tabel `profiles` sudah menyiapkan peran `trainer`. Untuk rilis ini, trainer diperlakukan sama dengan admin yang hanya bisa *melihat* progres (lihat [rencana rilis](#14-rencana-rilis)). Peran `peserta` adalah nama teknis untuk "pendaftar".

## 4. Prinsip desain

1. **Terbuka dulu, daftar belakangan.** Login tidak pernah menjadi syarat untuk belajar. Login hanya menambah manfaat (progres tersimpan, stempel, sertifikat).
2. **Satu layar, satu tindakan.** Tidak ada layar yang meminta pengguna melakukan dua hal sekaligus.
3. **Kata sederhana.** Kalimat maksimal sekitar 15 kata. Hindari istilah teknis, atau jelaskan saat pertama muncul.
4. **Setiap informasi punya dua jalur.** Gambar punya teks alternatif, suara punya teks, warna selalu ditemani ikon atau kata, video punya BISINDO dan teks.
5. **Tidak ada batas waktu dan tidak ada hukuman.** Pengguna boleh mengulang kapan saja; tidak ada skor merah atau kata "gagal".
6. **Kreatif tapi tenang.** Ilustrasi dan animasi menambah rasa senang, tidak pernah mengganggu. Animasi mati jika `prefers-reduced-motion` aktif.
7. **Ringan.** Tanpa library UI berat. Halaman materi dirender statis.

## 5. Konsep kreatif: "Kedai Belajar"

Seluruh aplikasi memakai metafora **kedai kopi** yang akrab bagi barista. Metafora ini hanya lapisan visual dan kata; semua tetap bisa dipakai tanpa melihat gambar.

| Elemen | Metafora | Bentuk aksesibel |
|---|---|---|
| Daftar modul | **Papan menu** kedai: setiap modul adalah satu "menu" dengan emoji/foto, durasi, dan tingkat | Daftar `<ul>` biasa dengan judul `<h2>` per kartu |
| Langkah materi | **Kartu resep**: nomor langkah besar, gambar, kalimat pendek, catatan keselamatan berwarna kuning | Teks "Langkah 3 dari 7" dibacakan; tips diberi label "Tips keselamatan" |
| Progres | **Cangkir yang terisi**: makin banyak langkah selesai, makin penuh cangkirnya | Elemen `<progress>` / `role="progressbar"` dengan teks "3 dari 7 langkah selesai" |
| Pencapaian | **Kartu stempel** seperti kartu loyalitas kopi: satu stempel per modul selesai | Daftar teks "Stempel: Menyiapkan Espresso, selesai 12 Desember 2026" |
| Sertifikat | **Celemek kehormatan** saat semua modul inti selesai | PDF/halaman cetak dengan teks lengkap dan tag aksesibel |
| Perayaan | Uap kopi naik pelan dan pesan "Kamu hebat!" | Tanpa animasi jika reduced-motion; pesan diumumkan lewat `aria-live` |
| Admin | **Dapur resep**: tempat meracik modul baru | Formulir bertahap dengan label jelas |

### Panduan visual

- **Palet:** krem (`#fdf8f3`), cokelat kopi (`#6b3410`), putih susu, aksen hijau daun kopi untuk status "selesai". Mode kontras tinggi: hitam, putih, kuning (`#ffe600`). Semua kombinasi wajib diuji kontrasnya.
- **Huruf:** Atkinson Hyperlegible, minimal 18px untuk teks utama.
- **Ikon:** selalu disertai label teks. Tidak ada tombol yang hanya berupa ikon tanpa nama yang bisa dibaca.
- **Ilustrasi:** emoji sementara, nanti diganti foto asli peralatan kafe dengan latar polos. Gambar dekoratif diberi `alt=""`.
- **Bahasa nada:** hangat dan menyemangati, seperti rekan kerja senior. Contoh: "Pelan-pelan saja, kamu bisa ulang kapan pun."

## 6. Kebutuhan fitur

Prioritas: **P0** wajib untuk rilis berikutnya, **P1** sebaiknya ada, **P2** nanti.

### 6.1 Navigasi bar (P0)

| ID | Kebutuhan |
|---|---|
| NAV-1 | Navigasi utama berada di elemen `<nav aria-label="Menu utama">`, tampil di semua halaman. |
| NAV-2 | Isi menu: **Beranda**, **Modul**, **Progres Saya**, **Tampilan** (pengaturan aksesibilitas), dan **Masuk** atau **Akun Saya** sesuai status login. Menu **Dapur Admin** hanya muncul untuk admin. |
| NAV-3 | Setiap item punya ikon + teks; halaman aktif ditandai `aria-current="page"` dan garis bawah tebal (bukan hanya warna). |
| NAV-4 | **Layar lebar (≥ 768px):** bar di atas. **Layar ponsel:** bar bawah tetap (*bottom tab bar*) berisi maksimal 4 item besar + tombol "Lainnya", agar mudah dijangkau jempol. |
| NAV-5 | Bar bawah tidak boleh menutupi fokus atau isi halaman (WCAG 2.4.11): beri ruang `padding-bottom` setara tinggi bar. |
| NAV-6 | Tautan "Lewati ke konten utama" tetap menjadi elemen pertama yang bisa difokus. |
| NAV-7 | Menu "Lainnya" dan panel "Tampilan" bisa dibuka/tutup dengan Enter/Spasi, ditutup dengan Esc, dan fokus kembali ke tombol pembuka. |
| NAV-8 | Remah roti (*breadcrumb*) di halaman modul dan langkah: "Modul › Menyiapkan Espresso › Langkah 3". |

### 6.2 Login dan pendaftaran (P0)

| ID | Kebutuhan |
|---|---|
| AUTH-1 | Memakai **Supabase Auth**. |
| AUTH-2 | Cara masuk utama: **email + kata sandi**, langsung masuk tanpa verifikasi email (pengaturan "Confirm email" di Supabase dimatikan). Memenuhi WCAG 3.3.8: kata sandi boleh ditempel, diisi pengelola kata sandi (`autocomplete="new-password"` / `"current-password"`), dan ada tombol **Tampilkan kata sandi**. Minimal 6 karakter. |
| AUTH-3 | (P2) Masuk dengan kode 6 angka lewat email, sebagai pilihan tanpa kata sandi, dan fitur "lupa kata sandi" lewat email. Keduanya butuh pengiriman email (SMTP), jadi ditunda. Sementara itu, admin bisa mengatur ulang kata sandi peserta di dashboard Supabase. |
| AUTH-4 | **Tanpa CAPTCHA berbentuk teka-teki gambar.** Jika perlu perlindungan bot, pakai pembatasan percobaan (*rate limit*) di Supabase atau CAPTCHA tak terlihat yang punya jalur alternatif. |
| AUTH-5 | Formulir daftar hanya meminta: **nama panggilan** dan **email**. Data lain (tempat kerja, kebutuhan aksesibilitas) opsional dan bisa diisi nanti. |
| AUTH-6 | Pendaftar baru otomatis mendapat peran `peserta`. Peran `admin` hanya bisa diberikan oleh admin lain atau lewat SQL oleh pemilik proyek. |
| AUTH-7 | Pesan galat ditulis jelas dan diumumkan (`role="alert"`), contoh: "Kode salah. Cek lagi email kamu, atau minta kode baru." Fokus pindah ke pesan galat. |
| AUTH-8 | Tidak ada batas waktu ketat di layar masuk/daftar. |
| AUTH-9 | Sesi bertahan lama (pengguna tidak sering diminta masuk ulang) dan bisa keluar lewat menu **Akun Saya › Keluar**. |
| AUTH-10 | Saat pertama kali masuk, progres yang tersimpan di perangkat (localStorage `ss-selesai`) **digabung** ke akun, dan pengguna diberi tahu: "Progres dari perangkat ini sudah kami simpan ke akunmu." |
| AUTH-11 | Halaman admin dilindungi dua lapis: pengecekan di server (`proxy.ts` / pengecekan sesi di Server Component) **dan** aturan RLS di database. Menyembunyikan menu saja tidak cukup. |

### 6.3 Belajar dan materi (P0, sebagian sudah ada)

| ID | Kebutuhan |
|---|---|
| LRN-1 | Semua modul berstatus **terbit** terbuka untuk siapa pun tanpa login. |
| LRN-2 | Satu langkah per layar dengan tombol **Sebelumnya** / **Berikutnya** besar, dan nomor "Langkah X dari Y". |
| LRN-3 | Tombol **Bacakan** (text-to-speech bahasa Indonesia), bisa dijeda dan diulang. |
| LRN-4 | Video BISINDO per langkah jika ada, dengan teks/teks terjemahan, tanpa putar otomatis. |
| LRN-5 | Saat pindah langkah, fokus berpindah ke judul langkah dan perubahan diumumkan ke pembaca layar. |
| LRN-6 | Peserta yang login melanjutkan dari **langkah terakhir** yang dibuka ("Lanjutkan dari Langkah 4"). |
| LRN-7 (P1) | Kuis bergambar di akhir modul: pilihan ganda dengan gambar besar, tanpa batas waktu, boleh diulang, umpan balik positif. |
| LRN-8 (P2) | Bisa dibuka offline (PWA) untuk modul yang sudah pernah dibuka. |

### 6.4 Lacak progres (P0)

| ID | Kebutuhan |
|---|---|
| PRG-1 | **Pengunjung:** progres disimpan di perangkat (seperti sekarang). Halaman "Progres Saya" menampilkannya dan memberi ajakan lembut: "Daftar gratis agar progres tidak hilang saat ganti HP." |
| PRG-2 | **Peserta:** progres disimpan di database per langkah dan per modul, terlihat di semua perangkat. |
| PRG-3 | Halaman **Progres Saya** berisi: cangkir progres keseluruhan, daftar modul (belum mulai / sedang belajar / selesai) dalam teks, dan **kartu stempel**. |
| PRG-4 | Status tidak hanya ditandai warna; selalu ada teks dan ikon ("✓ Selesai"). |
| PRG-5 | Jika penyimpanan ke server gagal (sinyal lemah), progres disimpan dulu di perangkat lalu dikirim ulang otomatis. Pengguna tidak kehilangan progres. |
| PRG-6 (P1) | Sertifikat penyelesaian yang bisa dicetak / diunduh PDF aksesibel setelah semua modul wajib selesai. |

### 6.5 Dapur Admin: kelola modul (P0)

| ID | Kebutuhan |
|---|---|
| ADM-1 | Halaman `/admin` berisi ringkasan: jumlah peserta, modul terbit, modul draf, dan peserta yang aktif minggu ini. |
| ADM-2 | **Daftar modul** dengan status (Draf / Terbit / Diarsipkan), urutan, dan tombol Ubah, Pratinjau, Terbitkan. |
| ADM-3 | **Tambah modul** dengan formulir bertahap (wizard) tiga bagian: (1) Info modul: judul, ringkasan, emoji/gambar sampul, durasi, tingkat; (2) Langkah-langkah; (3) Periksa & terbitkan. |
| ADM-4 | Penyunting langkah: judul, instruksi, gambar (unggah atau emoji), **teks alternatif gambar (wajib)**, tips keselamatan (opsional), tautan video BISINDO (opsional). |
| ADM-5 | Urutan langkah bisa diubah dengan tombol **Naikkan / Turunkan** (bukan hanya seret-lepas, sesuai WCAG 2.5.7). |
| ADM-6 | **Pemeriksa ramah-baca** otomatis: memberi peringatan lembut jika kalimat lebih dari 15 kata, langkah berisi lebih dari satu tindakan (banyak kata "lalu/dan kemudian"), atau teks alternatif kosong. Peringatan tidak memblokir, kecuali teks alternatif kosong. |
| ADM-7 | **Pratinjau** modul persis seperti tampilan peserta, termasuk mode kontras tinggi dan huruf besar. |
| ADM-8 | Modul disimpan sebagai **draf** otomatis; hanya modul **terbit** yang terlihat publik. Saat diterbitkan, halaman statis diperbarui (revalidasi cache). |
| ADM-9 | Saat menerbitkan, admin mencentang persetujuan bahwa materi dirilis dengan lisensi **CC BY-SA 4.0**. |
| ADM-10 | Mengarsipkan modul tidak menghapus progres peserta. Hapus permanen meminta konfirmasi dua langkah. |
| ADM-11 | Modul bawaan dari `src/content/modules.ts` dimasukkan ke database sebagai data awal (*seed*), sehingga file itu tetap menjadi sumber yang bisa dikontribusikan lewat GitHub. |

### 6.6 Dapur Admin: kelola peserta (P0/P1)

| ID | Kebutuhan |
|---|---|
| ADM-12 (P0) | Tabel peserta: nama, tanggal daftar, modul selesai, aktivitas terakhir. Tabel memakai `<table>` dengan `<th scope>` dan bisa diurutkan dengan tombol yang diumumkan. |
| ADM-13 (P0) | Halaman detail peserta: progres per modul dan langkah. |
| ADM-14 (P1) | Ubah peran pengguna (peserta, trainer, admin) dengan konfirmasi. Admin tidak bisa mengubah perannya sendiri, agar Dapur Admin tidak pernah terkunci tanpa admin. |
| ADM-15 (P1) | Ekspor progres ke CSV untuk laporan kafe/donor. Pemisah titik koma (;) dan UTF-8 dengan BOM, agar langsung rapi di Excel berbahasa Indonesia. |

### 6.7 Pengaturan tampilan (P0, sudah ada sebagian)

| ID | Kebutuhan |
|---|---|
| A11Y-SET-1 | Ukuran huruf (normal, besar, sangat besar), mode kontras tinggi, dan kecepatan suara bacaan. |
| A11Y-SET-2 | Tersimpan di perangkat; jika login, juga di akun sehingga ikut di perangkat lain. |
| A11Y-SET-3 (P1) | Pilihan "Kurangi gerakan" manual, selain mengikuti pengaturan sistem. |

## 7. Navigasi dan peta halaman

```
/                       Beranda: sambutan, "Mulai belajar", modul unggulan
/modul                  Papan menu: semua modul terbit
/modul/[slug]           Kartu resep: langkah demi langkah
/progres                Progres Saya: cangkir, daftar status, kartu stempel
/masuk                  Masuk dengan email dan kata sandi
/daftar                 Daftar (nama panggilan + email)
/akun                   Akun Saya: profil, pengaturan tampilan, keluar
/admin                  Dapur Admin: ringkasan            (admin saja)
/admin/modul            Daftar modul                       (admin saja)
/admin/modul/baru       Tambah modul                       (admin saja)
/admin/modul/[id]       Ubah modul                         (admin saja)
/admin/peserta          Daftar peserta                     (admin saja)
/admin/peserta/[id]     Detail progres peserta             (admin saja)
```

### Susunan navigasi bar

**Layar lebar (atas):**

```
[☕ SeduhSetara]   Beranda   Modul   Progres Saya   Dapur Admin*      [Aa Tampilan] [Masuk / Akun Saya]
```

**Ponsel (bawah, tetap):**

```
┌──────────┬──────────┬──────────┬──────────┐
│   🏠     │   📋     │   ☕     │   👤     │
│ Beranda  │  Modul   │ Progres  │  Akun    │
└──────────┴──────────┴──────────┴──────────┘
```

Tombol **Tampilan** di ponsel berada di bagian atas halaman (header ringkas), dan **Dapur Admin** ada di halaman Akun untuk admin. `*` = hanya untuk admin.

## 8. Alur pengguna utama

### 8.1 Pengunjung belajar tanpa login

1. Buka Beranda → tekan **Mulai belajar**.
2. Pilih modul di papan menu → ikuti langkah.
3. Di akhir modul: perayaan + pesan "Progres disimpan di perangkat ini. Daftar gratis agar tersimpan aman?" dengan tombol **Daftar** dan **Nanti saja** (sama besar, tidak memaksa).

### 8.2 Pendaftar baru

1. Tekan **Masuk** → pilih **Belum punya akun? Daftar**.
2. Isi nama panggilan dan email.
3. Isi kata sandi (boleh ditampilkan untuk diperiksa) → **Daftar**. Langsung masuk, tanpa membuka email.
4. Sambutan: "Halo, Rani! Progres dari perangkat ini sudah tersimpan." → diarahkan ke **Progres Saya**.

### 8.3 Peserta melanjutkan belajar

1. Buka aplikasi (sesi masih aktif) → Beranda menampilkan kartu **Lanjutkan: Menyiapkan Espresso, Langkah 4**.
2. Selesaikan modul → stempel baru muncul di kartu stempel.

### 8.4 Admin menambah modul

1. Masuk → **Dapur Admin** → **Tambah modul**.
2. Bagian 1: isi info modul → **Lanjut**.
3. Bagian 2: tambah langkah satu per satu; pemeriksa ramah-baca memberi saran.
4. Bagian 3: **Pratinjau** (coba juga mode kontras tinggi) → centang lisensi → **Terbitkan**.
5. Modul langsung muncul di papan menu publik.

### 8.5 Admin melihat progres peserta

**Dapur Admin** → **Peserta** → pilih nama → lihat modul selesai dan langkah terakhir.

## 9. Kebutuhan aksesibilitas

Standar: **WCAG 2.2 level AA** di semua halaman, termasuk Dapur Admin, di mode normal **dan** `data-contrast="high"`.

| Area | Kebutuhan wajib |
|---|---|
| Keyboard | Semua fungsi bisa dipakai dengan keyboard saja. Urutan fokus logis. Tidak ada jebakan fokus. Garis fokus tebal 4px. |
| Pembaca layar | Struktur heading benar (satu `<h1>` per halaman), landmark (`header`, `nav`, `main`, `footer`), label di semua kontrol, `aria-live` untuk perubahan langkah, simpan progres, dan galat. |
| Kontras | Teks ≥ 4.5:1, teks besar dan komponen UI ≥ 3:1, di kedua mode. |
| Target sentuh | Minimal **48 × 48px** dengan jarak antar tombol. |
| Gerakan | Hormati `prefers-reduced-motion`. Tidak ada kedipan > 3 kali per detik. Tidak ada putar otomatis. |
| Zoom | Tata letak tetap utuh sampai zoom 200% dan lebar 320px tanpa gulir ke samping. |
| Formulir | Label terlihat (bukan hanya *placeholder*), `autocomplete` yang tepat, galat dijelaskan dengan teks, data tidak diminta dua kali (WCAG 3.3.7). |
| Login | Tanpa tes kognitif (WCAG 3.3.8): kata sandi bisa ditempel, ditampilkan, dan diisi pengelola kata sandi. |
| Bahasa | `lang="id"`; kalimat pendek; istilah barista dijelaskan. |
| Media | Video punya BISINDO dan teks; audio punya transkrip; gambar punya teks alternatif. |
| Waktu | Tidak ada batas waktu di belajar maupun kuis. |

### Cara menguji

- Otomatis: `eslint-plugin-jsx-a11y` (sudah lewat `eslint-config-next`) dan pemeriksaan axe pada halaman utama (P1: di CI).
- Manual setiap rilis: keyboard saja, NVDA (Windows), TalkBack (Android), zoom 200%, mode kontras tinggi, reduced-motion.
- **Uji dengan pengguna nyata:** minimal 3 barista dengan disabilitas berbeda sebelum rilis besar.

## 10. Data dan arsitektur

### Teknologi

Next.js (App Router, versi di `package.json`) · Tailwind CSS · Supabase (Auth + Postgres + Storage) · Vercel.

> Next.js versi ini punya perubahan besar. Sebelum menulis kode, baca panduan di `node_modules/next/dist/docs/` (contoh: `app/guides/authentication.md`, `app/guides/incremental-static-regeneration-cache-components.md`, `app/guides/forms.md`).

### Strategi render

- Halaman publik (`/`, `/modul`, `/modul/[slug]`) dirender **statis** dan di-cache. Saat admin menerbitkan atau mengubah modul, cache diperbarui lewat revalidasi tag (mis. tag `modules`).
- Bagian yang bergantung pada pengguna (status login di nav, progres) dimuat di sisi klien atau sebagai bagian dinamis kecil, agar halaman materi tetap cepat.
- Halaman `/admin/*`, `/akun`, `/progres` (versi login) dinamis dan diperiksa sesinya di server.
- Perubahan data admin memakai **Server Actions** dengan validasi di server.

### Skema database (rencana)

Memperluas `supabase/schema.sql` yang sudah ada:

```
profiles            id (= auth.users.id), full_name, role ('peserta'|'trainer'|'admin'),
                    display_settings (jsonb), created_at

modules             id, slug (unik), title, summary, emoji, cover_image_url,
                    duration_minutes, level, sort_order,
                    status ('draf'|'terbit'|'arsip'), created_by, updated_at, published_at

module_steps        id, module_id, position, title, text, emoji, image_url,
                    image_alt (wajib), tip, video_bisindo_url

module_progress     user_id, module_slug, completed_at          (sudah ada)

step_progress       user_id, module_slug, last_step, updated_at  (untuk "lanjutkan"; v0.4 bisa
                    beralih ke module_id saat modul pindah ke database)
```

Gambar modul disimpan di **Supabase Storage** (bucket `modul`, publik untuk dibaca, hanya admin yang bisa mengunggah).

### Aturan keamanan baris (RLS)

| Tabel | Baca | Tulis |
|---|---|---|
| `profiles` | Diri sendiri; admin baca semua | Diri sendiri (kecuali kolom `role`); admin ubah `role` |
| `modules`, `module_steps` | Semua orang jika `status = 'terbit'`; admin baca semua | Admin saja |
| `module_progress`, `step_progress` | Diri sendiri; admin baca semua | Diri sendiri saja |

Pengecekan "admin" dibuat sebagai fungsi SQL `is_admin()` (`security definer`) agar tidak terjadi rekursi RLS. Kolom `role` **tidak boleh** bisa diubah oleh pemiliknya sendiri.

### Hubungan dengan `src/content/modules.ts`

File ini tetap ada sebagai **sumber data awal** dan cara kontribusi lewat GitHub. Skrip *seed* memasukkannya ke database. Jika Supabase belum diatur (`.env.local` kosong), aplikasi tetap berjalan dari file ini dan fitur login disembunyikan, sehingga kontributor baru tetap bisa menjalankan proyek dengan `npm run dev`.

## 11. Keamanan dan privasi

- Data yang dikumpulkan seminimal mungkin: nama panggilan, email, progres. **Jenis disabilitas tidak diminta.** Kebutuhan aksesibilitas hanya disimpan sebagai pengaturan tampilan.
- Patuh pada **UU Pelindungan Data Pribadi (UU PDP)**: halaman Kebijakan Privasi dalam bahasa sederhana, pengguna bisa meminta data dihapus dari halaman Akun.
- Hanya *publishable key* yang ada di browser. *Secret/service key* hanya di server (variabel lingkungan Vercel), tidak pernah di-commit.
- Semua aksi admin diperiksa ulang di server dan di RLS.
- Batas percobaan kirim kode login untuk mencegah penyalahgunaan.
- Konten buatan admin dibersihkan (tidak menerima HTML mentah) untuk mencegah XSS.

## 12. Kebutuhan non-fungsional

| Aspek | Target |
|---|---|
| Kecepatan | LCP < 2.5 detik di HP kelas menengah dengan 4G; JavaScript halaman materi < 100 KB (gzip) |
| Lighthouse | Aksesibilitas 100, Performa ≥ 90 di halaman publik |
| Biaya | Muat di paket gratis Supabase dan Vercel untuk ±500 peserta |
| Ketahanan | Materi tetap bisa dibaca jika Supabase sedang gangguan (halaman statis) |
| Perangkat | Chrome Android, Safari iOS, Chrome/Edge/Firefox desktop dua versi terakhir |
| Kualitas kode | `npm run lint` dan `npm run build` wajib lolos sebelum merge |
| Bahasa | Semua teks UI dalam Bahasa Indonesia |

## 13. Ukuran keberhasilan

| Metrik | Target 6 bulan setelah rilis |
|---|---|
| Peserta terdaftar | 100 |
| Modul selesai per peserta aktif | ≥ 3 |
| Peserta yang kembali minggu berikutnya | ≥ 40% |
| Modul baru yang dibuat lewat Dapur Admin | ≥ 5 |
| Masalah aksesibilitas kritis terbuka | 0 |
| Kepuasan dari uji pengguna disabilitas | ≥ 4 dari 5 |

Analitik harus menghormati privasi (tanpa pelacak pihak ketiga; cukup hitungan agregat dari database).

## 14. Rencana rilis

| Tahap | Isi | Fitur |
|---|---|---|
| **v0.1** (sudah) | Fondasi | Materi statis, satu langkah per layar, bacakan, kontras tinggi, ukuran huruf, progres di perangkat |
| **v0.2** (sudah) | Navigasi + Login | NAV-1…8, AUTH-1…11, profil, gabung progres perangkat ke akun |
| **v0.3** (sudah) | Progres | PRG-1…5, halaman Progres Saya, kartu stempel, "Lanjutkan" |
| **v0.4** (sudah) | Dapur Admin | ADM-1…13, modul pindah ke database + seed, Storage gambar, revalidasi |
| **v0.5** (sudah) | Pelengkap | Kuis bergambar, sertifikat, ekspor CSV, ubah peran, peran trainer terpisah |
| **v1.0** | Siap dipakai luas | PWA offline, video BISINDO lengkap untuk modul inti, uji pengguna, audit aksesibilitas |

**Catatan v0.2:** login memakai sesi di browser (supabase-js). Pengecekan sesi di server (AUTH-11, lewat cookie dan `proxy.ts`) dibuat bersama Dapur Admin di v0.4, karena halaman yang perlu dilindungi baru ada di tahap itu. Menu "Dapur Admin" juga baru muncul di v0.4.

**Catatan v0.3:** selain PRG-1…5 dan LRN-6, tahap ini juga menyelesaikan A11Y-SET-1…3 (suara pelan, kurangi gerakan, dan pengaturan ikut tersimpan di akun). Kartu stempel tampil untuk peserta yang masuk; jika situs tidak memakai login, tampil untuk semua orang. "Lanjutkan" menawarkan pilihan (lanjut atau mulai dari awal) saat modul dibuka biasa, dan langsung melompat jika dibuka lewat tombol Lanjutkan.

**Catatan v0.4:**
- Sesi login kini disimpan di cookie (`@supabase/ssr`), sehingga server bisa memeriksa admin. `src/proxy.ts` memperbarui sesi dan mengarahkan ke `/masuk` untuk semua halaman `/admin`; setiap halaman admin memeriksa peran admin di server, dan RLS di database menjadi lapis kedua (AUTH-11 selesai).
- Modul disimpan lewat fungsi database `save_module` agar modul dan langkahnya tersimpan bersamaan (semua atau tidak sama sekali).
- ADM-8: draf disimpan dengan tombol **Simpan draf**, bukan otomatis. Sebagai gantinya, ada tanda "perubahan belum disimpan" dan peringatan saat menutup halaman.
- ADM-11: modul bawaan dimasukkan ke database dengan tombol **Impor modul bawaan** di Dapur Admin. Selama database belum berisi modul terbit, website memakai modul dari file.
- ADM-12 dan ADM-13 selesai; ADM-14 dan ADM-15 tetap di v0.5. Email peserta tidak ditampilkan di Dapur Admin (cukup nama), sesuai prinsip data minimal.

**Catatan v0.5:**
- **Kuis (LRN-7):** opsional per modul, 2–4 pilihan bergambar per soal, tepat satu jawaban benar. Ditawarkan di layar "Materi selesai"; kuis tidak menjadi syarat stempel atau sertifikat (sesuai prinsip "tanpa hukuman"). Nilai terbaik disimpan di perangkat dan di akun (tabel `quiz_results`), dan terlihat oleh staf.
- **Sertifikat (PRG-6):** halaman `/sertifikat` berupa teks HTML yang bisa dicetak atau disimpan PDF lewat jendela cetak browser. Untuk peserta yang masuk; jika situs tidak memakai Supabase, siapa pun bisa mengetik namanya sendiri.
- **Trainer:** bisa membuka Ringkasan dan Peserta (termasuk unduh CSV), tapi tidak bisa mengelola modul atau mengubah peran. Diatur di server (`checkStaff`) dan di database (`is_staff()`).
- Tombol **Impor modul bawaan** juga menambahkan kuis bawaan ke modul bawaan yang belum punya kuis, tanpa menimpa isi yang sudah diubah admin.

Setiap tahap selesai jika: fitur P0 tahap itu berjalan, lint dan build lolos, uji keyboard + pembaca layar + kontras tinggi lulus, dan README/peta jalan diperbarui.

## 15. Di luar cakupan

- Pembayaran, langganan, atau toko.
- Forum diskusi atau chat antar peserta.
- Aplikasi native Android/iOS (cukup web + PWA).
- Banyak organisasi/kafe dalam satu instalasi (*multi-tenant*). Setiap kafe bisa memasang salinannya sendiri karena open source.
- Bahasa selain Indonesia (struktur dibuat agar bisa ditambah nanti).
- Login lewat media sosial (P2, dipertimbangkan jika diminta pengguna).

## 16. Risiko dan pertanyaan terbuka

| Risiko | Dampak | Penanganan |
|---|---|---|
| Email sulit diakses sebagian peserta | Tidak bisa login | Tetap bisa belajar tanpa login; P2: login via nomor WhatsApp/SMS atau akun dibuatkan admin |
| Admin menulis materi yang tidak ramah-baca | Materi sulit dipahami | Pemeriksa ramah-baca + pratinjau + panduan menulis |
| Modul pindah ke database membuat kontribusi GitHub lebih sulit | Komunitas berkurang | `modules.ts` tetap jadi seed; P1: tombol ekspor modul ke format file |
| Paket gratis Supabase dijeda jika tidak aktif | Login mati | Materi tetap statis; dokumentasi cara mengaktifkan kembali |
| Video BISINDO butuh juru bahasa | Konten lambat | Kerja sama dengan komunitas Tuli; slot video opsional |

### Pertanyaan terbuka

1. Apakah peserta perlu dikelompokkan per kafe/kelas sejak v0.4, atau cukup satu daftar?
2. Siapa yang menyetujui modul baru: langsung terbit oleh admin, atau perlu peninjau kedua?
3. ~~Modul mana yang "wajib" untuk sertifikat?~~ Diputuskan di v0.5: admin menandai setiap modul **Wajib untuk sertifikat** (bawaan: wajib). Sertifikat diberikan setelah semua modul wajib yang terbit selesai.
4. Apakah admin boleh membuatkan akun untuk peserta yang tidak punya email?

## 17. Glosarium

| Istilah | Arti |
|---|---|
| **LMS** | *Learning Management System*, aplikasi untuk belajar dan mengelola pelatihan |
| **Peserta / pendaftar** | Barista yang mendaftar akun untuk menyimpan progres |
| **Pengunjung** | Siapa pun yang membuka situs tanpa login |
| **Admin** | Pengelola yang bisa menambah modul dan melihat progres |
| **Modul** | Satu topik pelatihan, berisi beberapa langkah |
| **Langkah** | Satu layar berisi satu tindakan |
| **RLS** | *Row Level Security*, aturan di database tentang siapa boleh membaca/mengubah baris data |
| **WCAG** | Pedoman aksesibilitas konten web internasional |
| **BISINDO** | Bahasa Isyarat Indonesia |
| **Seed** | Data awal yang dimasukkan ke database |
| **Revalidasi** | Memperbarui halaman statis yang sudah di-cache setelah data berubah |
| **Reduced motion** | Pengaturan sistem untuk mengurangi animasi |
