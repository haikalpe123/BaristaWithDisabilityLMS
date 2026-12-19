<div align="center">

# ☕ SeduhSetara

### Barista training that everyone can follow. Brew equally.

**An open-source, accessibility-first learning platform (LMS) for baristas with disabilities.**

[![Code license: Apache 2.0](https://img.shields.io/badge/code-Apache%202.0-6b3410)](LICENSE)
[![Content license: CC BY-SA 4.0](https://img.shields.io/badge/content-CC%20BY--SA%204.0-6b3410)](https://creativecommons.org/licenses/by-sa/4.0/deed.id)
[![Accessibility target: WCAG 2.2 AA](https://img.shields.io/badge/a11y-WCAG%202.2%20AA-2e7d32)](docs/PRD.md#9-kebutuhan-aksesibilitas)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-optional-3ecf8e?logo=supabase&logoColor=white)](https://supabase.com)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ffe600)](CONTRIBUTING.md)

[Why](#-why-seduhsetara) · [Features](#-features) · [Accessibility](#-accessibility-is-the-product) · [Quick start](#-quick-start) · [Roadmap](#-roadmap) · [Contribute](#-contributing) · [🇮🇩 Bahasa Indonesia](#-bahasa-indonesia)

<img src="docs/screenshots/langkah.png" alt="A SeduhSetara lesson step: 'Siapkan alat' (prepare your tools), step 1 of 7 in the Espresso module, with a large picture, one short instruction, a 'Dengarkan langkah ini' (listen to this step) button and big Previous / Next buttons." width="820">

</div>

---

## 💡 Why SeduhSetara

*SeduhSetara* is Indonesian for **"brew equally."**

Inclusive cafés in Indonesia are hiring people with disabilities, but the training material they rely on was not made for them. It is dense text, fast videos and pages that break with a screen reader, a magnifier or sign language. Trainers who want to write better material are usually not programmers, and they have no simple way to see how far each trainee has come.

SeduhSetara closes that gap:

- **For baristas:** small, one-action steps with pictures, short sentences, read-aloud audio, high contrast, large text and room for sign-language (BISINDO) video. No time limits, no red marks, no "fail".
- **For cafés and trainers:** a web-based "recipe kitchen" to write modules without code, a built-in plain-language checker, and a progress view for every trainee.
- **For everyone:** all lessons are open to anyone, no account needed. It is free, open source and cheap to host, so any café, special-needs school (SLB) or NGO can run its own copy.

### Who we design for

| Persona | Needs | What SeduhSetara does |
|---|---|---|
| **Rani**, Deaf barista | Short text, BISINDO | Video slot on every step, nothing depends on sound |
| **Dimas**, low vision | Big text, high contrast | 3 text sizes, black/white/yellow mode, layout holds at 200% zoom |
| **Sari**, blind | Screen reader + keyboard | Landmarks, labels, logical focus order, `aria-live` announcements |
| **Bayu**, intellectual disability | Very small steps, repetition | One action per screen, pictures, read-aloud, resume anytime |
| **Tegar**, motor disability | Large targets | Every button ≥ 48 × 48 px, no drag gestures |
| **Bu Maya**, café trainer | Not a programmer | Module editor, plain-language hints, trainee progress and CSV export |

These personas come from the [product spec](docs/PRD.md#3-pengguna-dan-peran), which guides every change to the project.

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

**🎓 Learning**
- One step per screen: big picture, short sentences, yellow safety tip
- **Read aloud** each step in an Indonesian voice (browser speech, no server cost)
- Picture-based quizzes with no time limit and no penalty
- **Continue where you left off**
- Printable **certificate** when all required modules are done

</td>
<td width="50%" valign="top">

**☕ Progress, café style**
- A **coffee cup that fills up** as you learn
- A **stamp card**, like a café loyalty card, one stamp per finished module
- Progress is kept on the device, and syncs across devices when signed in
- Learning never requires an account

</td>
</tr>
<tr>
<td valign="top">

**🧑‍🍳 Dapur Admin (the recipe kitchen)**
- Create, edit, preview, publish and archive modules in the browser
- Upload step photos
- **Plain-language checker** flags long sentences and steps with more than one action
- Trainee list, per-trainee progress and **CSV export**
- Roles: participant, trainer (view only) and admin

</td>
<td valign="top">

**🛠️ Light and easy to host**
- Next.js with static lesson pages and Tailwind CSS, no heavy UI library
- Runs **without any backend**: lessons and device progress still work
- Add Supabase (free tier) for accounts, progress sync and the admin area
- Deploys to Vercel's free tier

</td>
</tr>
</table>

### Screenshots

| Home | High-contrast mode | Phone |
|---|---|---|
| <img src="docs/screenshots/beranda.png" alt="Home page: a warm welcome, 'Mulai belajar' (start learning) button and two module cards, Espresso and Bar cleanliness." width="300"> | <img src="docs/screenshots/kontras-tinggi.png" alt="The same lesson step in high-contrast mode: black background, white text and yellow buttons." width="300"> | <img src="docs/screenshots/ponsel.png" alt="The lesson step on a phone, with a large bottom tab bar for Home, Modules and Progress." width="150"> |

## ♿ Accessibility is the product

Accessibility here is not a feature we add at the end. It is the reason the project exists, and it is a hard requirement for every pull request.

| Area | Commitment |
|---|---|
| Standard | **WCAG 2.2 AA** on every page, in normal **and** high-contrast mode, admin area included |
| Keyboard | Everything works without a mouse; skip link; thick 4 px focus ring; no focus traps |
| Screen readers | One `<h1>` per page, landmarks, labelled controls, `aria-live` for step changes and saves |
| Vision | [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) font, 3 text sizes, high-contrast theme, works at 200% zoom and 320 px width |
| Hearing | BISINDO video slot per step; nothing is taught by sound alone |
| Cognition | ≤ ~15 words per sentence, one action per step, no time limits, no punishment |
| Motor | Touch targets ≥ 48 px, no required dragging |
| Motion | Respects `prefers-reduced-motion`, plus an in-app "reduce motion" switch |
| Sign-in | No cognitive test: passwords can be pasted, shown and autofilled (WCAG 3.3.8) |
| Privacy | No third-party trackers; admins see names, not emails |

Every release is also tested by hand with keyboard only, NVDA, TalkBack, 200% zoom and reduced motion. Before a major release, at least three baristas with different disabilities test it.

## 🚀 Quick start

You need [Node.js](https://nodejs.org) (LTS).

```bash
git clone https://github.com/haikalpe123/BaristaWithDisabilityLMS.git
cd BaristaWithDisabilityLMS
npm install
npm run dev
```

Open <http://localhost:3000>. That's it: all lessons work, and progress is saved in the browser.

To turn on accounts, progress sync and Dapur Admin, connect a free Supabase project. The steps are in [Bahasa Indonesia below](#menyambungkan-supabase-untuk-fitur-masukdaftar).

### Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | [Next.js 16](https://nextjs.org) + React 19 | Static lesson pages, fast on cheap phones |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) | No heavy component library to fight with |
| Auth, data, storage | [Supabase](https://supabase.com) (optional) | Postgres with row-level security, free tier |
| Speech | Web Speech API (`id-ID`) | Read-aloud with no server and no cost |
| Hosting | [Vercel](https://vercel.com) | Free tier is enough for one café |

```text
src/app/        pages (Beranda, Modul, Progres, Sertifikat, Masuk, Admin)
src/components/ UI: StepViewer, QuizPlayer, CoffeeCup, StampCard, ...
src/content/    built-in training modules (CC BY-SA 4.0)
src/lib/        progress, speech, plain-language checker, Supabase helpers
supabase/       database schema and security rules (schema.sql)
docs/PRD.md     product spec: the single source of truth
```

## 🧭 Roadmap

| Version | Status | What's in it |
|---|---|---|
| v0.1 | ✅ Done | One step per screen, read-aloud, high contrast, text sizes, device progress |
| v0.2 | ✅ Done | Navigation bar, email and password sign-in, progress in the account |
| v0.3 | ✅ Done | Progress page, coffee cup, stamp card, "continue", slow speech, reduce motion |
| v0.4 | ✅ Done | Dapur Admin: module editor, photo upload, trainee progress, server-side checks |
| v0.5 | ✅ Done | Picture quizzes, certificate, trainer role, role changes, CSV export |
| **v1.0** | 🚧 Next | **Offline use (PWA)**, **BISINDO video for core modules**, user testing with baristas, full accessibility audit, automated axe checks in CI |

Beyond v1.0 we want more modules (milk steaming, latte art, cashier, customer service), photos in place of emoji, and sign-in options for people without email. See [the spec](docs/PRD.md#14-rencana-rilis) for details.

## 🤝 Contributing

You don't need to be a programmer to help.

| You are... | You can... |
|---|---|
| ☕ A barista or trainer | Write or review lessons, tell us which step is unclear |
| 🤟 Deaf, or a sign-language interpreter | Record BISINDO videos for lesson steps |
| 📷 A photographer | Replace emoji with clear photos of each step |
| 💻 A developer | Pick an issue labelled `good first issue` |
| 🙋 Anyone | Report an accessibility problem in **Issues** |

Lessons can be written in the browser (Dapur Admin) or on GitHub in [`src/content/modules.ts`](src/content/modules.ts), with no coding knowledge needed. Read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

### Built with AI, held to a human standard

SeduhSetara is maintained by a beginner developer working with AI coding agents. [`AGENTS.md`](AGENTS.md) gives every agent the same rules a human contributor follows: accessibility is required, UI text is in Bahasa Indonesia, the app stays light, lint and build must pass, and every change follows the [product spec](docs/PRD.md). We think this is a practical model for small social-impact teams: AI speeds up the code, and people with disabilities decide what "done" means.

## 📜 License

- **Code:** [Apache License 2.0](LICENSE)
- **Training content** (`src/content/`): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.id). Reuse it, translate it, improve it, and share it back.

---

## 🇮🇩 Bahasa Indonesia

### Tentang SeduhSetara

SeduhSetara adalah platform belajar (LMS) open source untuk **barista dengan disabilitas**. Kafe dan perusahaan yang mempekerjakan teman-teman disabilitas bisa memakainya untuk pelatihan yang setara dan mudah dipakai.

**Visi:** setiap orang, apa pun disabilitasnya, bisa belajar menjadi barista dengan percaya diri.

**Misi:**

1. Membuat materi barista yang bisa diikuti semua orang: satu langkah per layar, bahasa sederhana, suara bacaan, kontras tinggi, dan BISINDO.
2. Memudahkan trainer kafe menulis materi dan melihat progres peserta, tanpa perlu bisa memrogram.
3. Menjaga semuanya terbuka, gratis, dan ringan, agar kafe, SLB, atau komunitas mana pun bisa memasangnya sendiri.

**Prinsip:** terbuka dulu, daftar belakangan. Satu layar, satu tindakan. Kata sederhana. Setiap informasi punya dua jalur. Tidak ada batas waktu dan tidak ada hukuman.

### Fitur utama

- Satu langkah per layar, dengan gambar besar, kalimat pendek, dan tips keselamatan
- Tombol **Dengarkan langkah ini** (suara bahasa Indonesia dari browser)
- **Mode kontras tinggi**, **tiga ukuran huruf**, **suara pelan**, dan **kurangi gerakan**
- **Halaman progres**: cangkir kopi yang terisi, kartu stempel, dan tombol "Lanjutkan"
- **Kuis bergambar** tanpa batas waktu, dan **sertifikat** yang bisa dicetak
- **Dapur Admin**: tulis modul lewat website, pemeriksa ramah-baca, lihat progres peserta, unduh CSV
- Ramah keyboard dan pembaca layar, huruf Atkinson Hyperlegible, tempat untuk video BISINDO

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
3. Jalankan isi [`supabase/schema.sql`](supabase/schema.sql) di menu **SQL Editor** Supabase. File ini aman dijalankan ulang, jadi jalankan lagi seluruhnya setiap kali kamu memperbarui dari versi lama.
4. Agar peserta bisa langsung masuk tanpa verifikasi email, buka **Authentication › Sign In / Providers › Email**, matikan **Confirm email**, lalu klik **Save**.
5. Untuk menjadikan seseorang admin: daftar dulu lewat website, lalu jalankan perintah `update` yang ada di bagian bawah `schema.sql` (ganti emailnya).
6. Masuk dengan akun admin, buka **Dapur Admin** (`/admin`), lalu tekan **Impor modul bawaan**. Tombol ini juga menambahkan kuis bawaan. Sejak itu modul dikelola lewat website: tambah, ubah, unggah foto, terbitkan, atau arsipkan.

> Saat ini belum ada fitur "lupa kata sandi" lewat email. Jika peserta lupa, admin bisa mengatur ulang kata sandinya di dashboard Supabase (**Authentication › Users**).

### Peta jalan

- [x] Navigasi bar (atas di layar lebar, bawah di ponsel)
- [x] Masuk/daftar dengan email dan kata sandi, tanpa verifikasi email (Supabase Auth)
- [x] Progres peserta tersimpan di akun dan digabung dengan progres di perangkat
- [x] Halaman progres kreatif: cangkir yang terisi, kartu stempel, tombol "Lanjutkan"
- [x] Pengaturan suara pelan dan kurangi gerakan, ikut tersimpan di akun
- [x] Dapur Admin: tambah dan ubah modul, unggah foto, lihat progres peserta
- [x] Kuis bergambar di akhir modul
- [x] Sertifikat penyelesaian yang bisa dicetak atau disimpan PDF
- [x] Peran trainer, ubah peran, dan unduh progres peserta (CSV)
- [ ] Video BISINDO untuk setiap langkah
- [ ] Bisa dipakai offline (PWA)
- [ ] Uji pengguna bersama barista disabilitas dan audit aksesibilitas menyeluruh

### Berkontribusi

Semua bantuan diterima: kode, materi, video BISINDO, foto, terjemahan, atau masukan dari barista dan trainer. Baca [CONTRIBUTING.md](CONTRIBUTING.md).

### Lisensi

- Kode: [Apache License 2.0](LICENSE)
- Materi pelatihan (`src/content/`): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.id)

<div align="center">

Dibuat dengan ☕ dan ❤️ untuk kafe yang inklusif.

</div>
