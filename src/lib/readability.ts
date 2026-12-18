// Pemeriksa ramah-baca: memberi SARAN (bukan larangan) agar materi mudah dipahami
// oleh barista dengan disabilitas intelektual, pengguna pembaca layar, dan pembaca bahasa isyarat.

const MAX_WORDS = 15;
// Kata yang sering menandakan lebih dari satu tindakan dalam satu langkah.
const SEQUENCE_WORDS = ["lalu", "kemudian", "setelah itu", "selanjutnya", "sesudah itu"];

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function wordCount(sentence: string): number {
  return sentence.split(/\s+/).filter(Boolean).length;
}

/** Saran untuk satu teks instruksi. */
export function readabilityHints(text: string): string[] {
  const hints: string[] = [];
  const clean = text.trim();
  if (!clean) return hints;

  const long = sentences(clean).filter((s) => wordCount(s) > MAX_WORDS);
  if (long.length > 0) {
    hints.push(
      long.length === 1
        ? `Ada 1 kalimat lebih dari ${MAX_WORDS} kata. Coba pecah menjadi dua kalimat pendek.`
        : `Ada ${long.length} kalimat lebih dari ${MAX_WORDS} kata. Coba pecah menjadi kalimat pendek.`,
    );
  }

  const lower = ` ${clean.toLowerCase()} `;
  const sequenceCount = SEQUENCE_WORDS.reduce(
    (count, word) => count + (lower.split(` ${word} `).length - 1),
    0,
  );
  if (sequenceCount >= 1) {
    hints.push(
      'Langkah ini mungkin berisi lebih dari satu tindakan (ada kata seperti "lalu" atau "kemudian"). Satu langkah sebaiknya satu tindakan.',
    );
  }
  return hints;
}
