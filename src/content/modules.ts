// Materi pelatihan SeduhSetara.
//
// Cara menambah modul baru (tidak perlu paham pemrograman):
// 1. Salin salah satu modul di bawah (dari `{` sampai `},`).
// 2. Ganti `slug` (alamat halaman, huruf kecil dan tanda hubung saja),
//    judul, ringkasan, dan langkah-langkahnya.
// 3. Tulis setiap langkah dengan kalimat pendek dan sederhana:
//    satu langkah = satu tindakan.
//
// Jika Supabase sudah diatur, modul dikelola lewat Dapur Admin (/admin) di website.
// File ini lalu menjadi "modul bawaan" yang bisa diimpor ke database dengan satu tombol,
// dan tetap dipakai jika database belum berisi modul yang terbit.

export type Step = {
  title: string;
  /** Instruksi utama, kalimat pendek dan sederhana. */
  text: string;
  /** Gambar sementara berupa emoji, nanti bisa diganti foto asli. */
  emoji: string;
  /** Alamat foto (opsional). Jika ada, foto dipakai menggantikan emoji. */
  imageUrl?: string;
  /** Penjelasan gambar untuk pembaca layar (screen reader). */
  imageAlt: string;
  /** Catatan keselamatan atau tips (opsional). */
  tip?: string;
  /** Alamat video BISINDO untuk langkah ini (opsional, diisi nanti). */
  videoBisindoUrl?: string;
};

export type Level = "dasar" | "menengah" | "lanjut";

/** Satu pilihan jawaban kuis: teks pendek dengan gambar (emoji atau foto). */
export type QuizOption = {
  label: string;
  emoji: string;
  imageUrl?: string;
  /** Penjelasan foto untuk pembaca layar (wajib jika ada foto). */
  imageAlt?: string;
  correct: boolean;
};

export type QuizQuestion = {
  question: string;
  /** 2 sampai 4 pilihan, tepat satu yang benar. */
  options: QuizOption[];
  /** Penjelasan singkat yang ditampilkan setelah menjawab (opsional). */
  explanation?: string;
};

export type Module = {
  slug: string;
  title: string;
  summary: string;
  emoji: string;
  durationMinutes: number;
  /** Tingkat kesulitan (opsional, bawaan "dasar"). */
  level?: Level;
  /** Wajib diselesaikan untuk mendapat sertifikat? Bawaan: ya. */
  requiredForCertificate?: boolean;
  steps: Step[];
  /** Kuis bergambar di akhir modul (opsional). */
  quiz?: QuizQuestion[];
};

export const modules: Module[] = [
  {
    slug: "menyiapkan-espresso",
    title: "Menyiapkan Espresso",
    summary: "Belajar membuat satu shot espresso, dari menggiling kopi sampai kopi keluar.",
    emoji: "☕",
    durationMinutes: 10,
    steps: [
      {
        title: "Siapkan alat",
        text: "Siapkan portafilter, timbangan, tamper, dan cangkir. Pastikan semuanya bersih dan kering.",
        emoji: "🧰",
        imageAlt: "Portafilter, timbangan, tamper, dan cangkir di atas meja bar.",
      },
      {
        title: "Timbang kopi",
        text: "Taruh portafilter di timbangan. Giling kopi sampai beratnya 18 gram.",
        emoji: "⚖️",
        imageAlt: "Portafilter di atas timbangan yang menunjukkan angka 18 gram.",
        tip: "Jika lebih dari 18 gram, buang sedikit. Jika kurang, tambah sedikit.",
      },
      {
        title: "Ratakan kopi",
        text: "Ketuk pelan sisi portafilter agar bubuk kopi rata. Permukaannya harus datar.",
        emoji: "🫳",
        imageAlt: "Bubuk kopi yang sudah rata di dalam portafilter.",
      },
      {
        title: "Tekan kopi (tamping)",
        text: "Letakkan tamper di atas kopi. Tekan lurus ke bawah dengan kuat, satu kali.",
        emoji: "⬇️",
        imageAlt: "Tangan menekan tamper lurus ke bawah di atas portafilter.",
        tip: "Tamper harus lurus, tidak miring.",
      },
      {
        title: "Bilas mesin",
        text: "Tekan tombol air di mesin selama 2 detik tanpa portafilter. Ini membersihkan sisa kopi lama.",
        emoji: "💧",
        imageAlt: "Air keluar dari kepala mesin espresso.",
        tip: "Hati-hati, air sangat panas.",
      },
      {
        title: "Pasang dan seduh",
        text: "Kunci portafilter ke mesin. Taruh cangkir di bawahnya. Tekan tombol seduh.",
        emoji: "▶️",
        imageAlt: "Portafilter terpasang di mesin dengan cangkir di bawahnya.",
      },
      {
        title: "Tunggu dan selesai",
        text: "Kopi keluar sekitar 25 sampai 30 detik. Hentikan saat kopi di cangkir sekitar 36 gram.",
        emoji: "✅",
        imageAlt: "Espresso dengan lapisan krema cokelat di dalam cangkir.",
        tip: "Jika kopi keluar terlalu cepat, gilingan perlu lebih halus. Tanyakan ke trainer.",
      },
    ],
    quiz: [
      {
        question: "Berapa gram kopi untuk satu espresso?",
        options: [
          { label: "18 gram", emoji: "⚖️", correct: true },
          { label: "5 gram", emoji: "🥄", correct: false },
          { label: "50 gram", emoji: "🪣", correct: false },
        ],
        explanation: "Timbang kopi sampai 18 gram.",
      },
      {
        question: "Bagaimana cara menekan tamper?",
        options: [
          { label: "Lurus ke bawah, satu kali", emoji: "⬇️", correct: true },
          { label: "Miring ke samping", emoji: "↘️", correct: false },
        ],
        explanation: "Tamper harus lurus, tidak miring.",
      },
      {
        question: "Air dari mesin espresso itu…",
        options: [
          { label: "Sangat panas, hati-hati", emoji: "🔥", correct: true },
          { label: "Dingin, aman dipegang", emoji: "🧊", correct: false },
        ],
        explanation: "Air dan uap mesin sangat panas. Jauhkan tangan.",
      },
    ],
  },
  {
    slug: "kebersihan-area-bar",
    title: "Kebersihan Area Bar",
    summary: "Langkah sederhana menjaga area bar tetap bersih dan aman setiap hari.",
    emoji: "🧽",
    durationMinutes: 5,
    steps: [
      {
        title: "Cuci tangan",
        text: "Cuci tangan dengan sabun selama 20 detik sebelum mulai bekerja.",
        emoji: "🧼",
        imageAlt: "Tangan dicuci dengan sabun di wastafel.",
      },
      {
        title: "Lap meja bar",
        text: "Lap meja bar dengan kain bersih yang sedikit basah. Mulai dari ujung kiri ke kanan.",
        emoji: "🧻",
        imageAlt: "Kain lap membersihkan meja bar.",
      },
      {
        title: "Bersihkan steam wand",
        text: "Setelah memanaskan susu, lap steam wand dengan kain khusus, lalu buka uap 1 detik.",
        emoji: "🥛",
        imageAlt: "Steam wand mesin espresso dilap dengan kain.",
        tip: "Steam wand sangat panas. Selalu pakai kain, jangan pegang langsung.",
      },
      {
        title: "Buang ampas kopi",
        text: "Ketuk portafilter ke knock box untuk membuang ampas kopi.",
        emoji: "🗑️",
        imageAlt: "Ampas kopi dibuang ke dalam knock box.",
      },
    ],
    quiz: [
      {
        question: "Kapan kita cuci tangan?",
        options: [
          { label: "Sebelum mulai bekerja", emoji: "🧼", correct: true },
          { label: "Hanya saat pulang", emoji: "🏠", correct: false },
        ],
        explanation: "Cuci tangan dengan sabun sebelum mulai bekerja.",
      },
      {
        question: "Ampas kopi dibuang ke mana?",
        options: [
          { label: "Knock box", emoji: "🗑️", correct: true },
          { label: "Wastafel", emoji: "🚰", correct: false },
          { label: "Meja bar", emoji: "🪵", correct: false },
        ],
        explanation: "Ketuk portafilter ke knock box.",
      },
    ],
  },
];

export const levelNames: Record<Level, string> = {
  dasar: "Dasar",
  menengah: "Menengah",
  lanjut: "Lanjut",
};
