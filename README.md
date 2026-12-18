# ☕ SeduhSetara

**An open-source, accessibility-first learning platform for baristas with disabilities.**

SeduhSetara (Indonesian: *"brew equally"*) helps cafés and companies that employ people with disabilities train their baristas. Lessons are split into small, one-action steps with large buttons, simple language, read-aloud audio, high-contrast mode, adjustable text size and support for sign-language (BISINDO) videos.

> 🇮🇩 Bahasa Indonesia di bawah.

## Features (MVP)

- One step per screen, with a big image, short sentences and safety tips
- **Read aloud** button (browser text-to-speech, Indonesian voice)
- **High-contrast mode**, **three text sizes**, **slower read-aloud** and **reduce motion**, remembered on the device (and in the account when signed in)
- **Progress page**: a coffee cup that fills up, a stamp card (one stamp per finished module) and a "continue where you left off" button
- Keyboard and screen-reader friendly (skip link, focus management, ARIA labels)
- [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) font for low-vision readers
- Slot for **BISINDO** (Indonesian Sign Language) video per step
- Progress saved on the device; with an account (Supabase) it syncs across devices

## Tech stack

[Next.js](https://nextjs.org) · [Tailwind CSS](https://tailwindcss.com) · [Supabase](https://supabase.com) · deploy on [Vercel](https://vercel.com)

---

## 🇮🇩 Tentang proyek

SeduhSetara adalah platform belajar (LMS) open source untuk **barista dengan disabilitas**. Tujuannya agar perusahaan dan kafe yang mempekerjakan teman-teman disabilitas punya alat pelatihan yang setara dan mudah dipakai.

### Menjalankan di komputer sendiri

Yang dibutuhkan: [Node.js](https://nodejs.org) versi LTS.

```bash
npm install
npm run dev
```

Lalu buka <http://localhost:3000> di browser.

### Menambah atau memperbaiki materi

- **Lewat website (disarankan):** admin menulis modul di **Dapur Admin** (`/admin`). Ada pemeriksa ramah-baca, pratinjau, dan tombol terbitkan.
- **Lewat GitHub:** materi bawaan ada di [`src/content/modules.ts`](src/content/modules.ts). Petunjuknya tertulis di bagian atas file itu. Kamu tidak perlu paham pemrograman untuk menulis materi baru.

### Menyambungkan Supabase (untuk fitur masuk/daftar)

Tanpa Supabase, aplikasi tetap berjalan: semua materi terbuka dan progres tersimpan di perangkat. Tombol **Masuk** baru muncul setelah langkah ini.

1. Buat proyek gratis di [supabase.com](https://supabase.com).
2. Salin `.env.example` menjadi `.env.local`, lalu isi URL dan *publishable key* dari dashboard Supabase.
3. Jalankan isi [`supabase/schema.sql`](supabase/schema.sql) di menu **SQL Editor** Supabase. Jika kamu memperbarui dari versi lama, jalankan lagi seluruh file ini (aman dijalankan ulang).
4. Agar email berisi **kode angka** (bukan tautan), buka **Authentication › Emails › Magic Link** dan pastikan isinya memuat `{{ .Token }}`. Contoh:
   ```html
   <h2>Kode masuk SeduhSetara</h2>
   <p>Ketik kode ini di aplikasi: <strong>{{ .Token }}</strong></p>
   ```
   Lakukan hal yang sama untuk templat **Confirm signup**.
5. Untuk menjadikan seseorang admin: daftar dulu lewat website, lalu jalankan perintah `update` yang ada di bagian bawah `schema.sql` (ganti emailnya).
6. Masuk dengan akun admin, buka **Dapur Admin** (`/admin`), lalu tekan **Impor modul bawaan**. Sejak itu modul dikelola lewat website: tambah, ubah, unggah foto, terbitkan, atau arsipkan.

> Paket email bawaan Supabase hanya mengirim beberapa email per jam. Untuk dipakai banyak peserta, sambungkan SMTP sendiri di **Authentication › Emails › SMTP Settings**.

### Peta jalan

- [x] Navigasi bar (atas di layar lebar, bawah di ponsel)
- [x] Masuk/daftar dengan kode dari email, tanpa kata sandi (Supabase Auth)
- [x] Progres peserta tersimpan di akun dan digabung dengan progres di perangkat
- [x] Halaman progres kreatif: cangkir yang terisi, kartu stempel, tombol "Lanjutkan"
- [x] Pengaturan suara pelan dan kurangi gerakan, ikut tersimpan di akun
- [x] Dapur Admin: tambah dan ubah modul, unggah foto, lihat progres peserta
- [ ] Kuis bergambar
- [ ] Video BISINDO untuk setiap langkah
- [ ] Bisa dipakai offline (PWA)
- [ ] Sertifikat penyelesaian

## Berkontribusi

Semua bantuan diterima: kode, materi, video BISINDO, foto, terjemahan, atau masukan dari barista dan trainer. Baca [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi

- Kode: [Apache License 2.0](LICENSE)
- Materi pelatihan (`src/content/`): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.id)
