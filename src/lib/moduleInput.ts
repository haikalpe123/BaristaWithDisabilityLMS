// Bentuk data modul yang diisi admin di formulir, dan aturan pemeriksaannya.
// Dipakai di browser (untuk pesan langsung) dan di server (pemeriksaan ulang sebelum disimpan).

import type { Level, Module } from "@/content/modules";

export type StepInput = {
  /** Kunci sementara untuk React (tidak disimpan). */
  key: string;
  title: string;
  text: string;
  emoji: string;
  imageUrl: string;
  imageAlt: string;
  tip: string;
  videoBisindoUrl: string;
};

export type QuizOptionInput = {
  key: string;
  label: string;
  emoji: string;
  imageUrl: string;
  imageAlt: string;
  correct: boolean;
};

export type QuizInput = {
  key: string;
  question: string;
  explanation: string;
  options: QuizOptionInput[];
};

export type ModuleInput = {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  emoji: string;
  durationMinutes: number;
  level: Level;
  requiredForCertificate: boolean;
  steps: StepInput[];
  quiz: QuizInput[];
};

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 4;

export type ModuleStatusValue = "draf" | "terbit" | "arsip";

export const statusNames: Record<ModuleStatusValue, string> = {
  draf: "Draf",
  terbit: "Terbit",
  arsip: "Diarsipkan",
};

/** Satu masalah yang membuat modul belum bisa disimpan. `field` = id kolom isian terkait. */
export type InputError = { field: string; message: string };

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Ubah judul menjadi alamat halaman. Contoh: "Susu Panas & Latte" → "susu-panas-latte". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Kunci acak untuk langkah yang ditambahkan di browser. */
export function newStepKey(): string {
  return `baru-${Math.random().toString(36).slice(2, 10)}`;
}

/** `key`: isi sendiri jika dipanggil di server (agar hasilnya selalu sama). */
export function emptyStep(key: string = newStepKey()): StepInput {
  return {
    key,
    title: "",
    text: "",
    emoji: "☕",
    imageUrl: "",
    imageAlt: "",
    tip: "",
    videoBisindoUrl: "",
  };
}

export function emptyOption(key: string = newStepKey(), correct = false): QuizOptionInput {
  return { key, label: "", emoji: "", imageUrl: "", imageAlt: "", correct };
}

export function emptyQuestion(key: string = newStepKey()): QuizInput {
  return {
    key,
    question: "",
    explanation: "",
    options: [emptyOption(`${key}-a`, true), emptyOption(`${key}-b`)],
  };
}

export function emptyModule(): ModuleInput {
  return {
    slug: "",
    title: "",
    summary: "",
    emoji: "☕",
    durationMinutes: 10,
    level: "dasar",
    requiredForCertificate: true,
    steps: [emptyStep("langkah-0")],
    quiz: [],
  };
}

export function moduleToInput(mod: Module, id?: string): ModuleInput {
  return {
    id,
    slug: mod.slug,
    title: mod.title,
    summary: mod.summary,
    emoji: mod.emoji,
    durationMinutes: mod.durationMinutes,
    level: mod.level ?? "dasar",
    requiredForCertificate: mod.requiredForCertificate ?? true,
    quiz: (mod.quiz ?? []).map((q, i) => ({
      key: `kuis-${i}`,
      question: q.question,
      explanation: q.explanation ?? "",
      options: q.options.map((o, j) => ({
        key: `kuis-${i}-${j}`,
        label: o.label,
        emoji: o.emoji,
        imageUrl: o.imageUrl ?? "",
        imageAlt: o.imageAlt ?? "",
        correct: o.correct,
      })),
    })),
    steps: mod.steps.map((s, i) => ({
      key: `langkah-${i}`,
      title: s.title,
      text: s.text,
      emoji: s.emoji,
      imageUrl: s.imageUrl ?? "",
      imageAlt: s.imageAlt,
      tip: s.tip ?? "",
      videoBisindoUrl: s.videoBisindoUrl ?? "",
    })),
  };
}

/** Untuk pratinjau: ubah isian formulir menjadi modul seperti yang dilihat peserta. */
export function inputToModule(input: ModuleInput): Module {
  return {
    slug: input.slug || "pratinjau",
    title: input.title || "(Judul belum diisi)",
    summary: input.summary,
    emoji: input.emoji || "☕",
    durationMinutes: input.durationMinutes,
    level: input.level,
    requiredForCertificate: input.requiredForCertificate,
    quiz: input.quiz.map((q) => ({
      question: q.question || "(Pertanyaan belum diisi)",
      explanation: q.explanation || undefined,
      options: q.options.map((o) => ({
        label: o.label || "(Pilihan belum diisi)",
        emoji: o.emoji || "❔",
        imageUrl: o.imageUrl || undefined,
        imageAlt: o.imageAlt || undefined,
        correct: o.correct,
      })),
    })),
    steps: input.steps.map((s) => ({
      title: s.title || "(Judul langkah belum diisi)",
      text: s.text || "(Instruksi belum diisi)",
      emoji: s.emoji || "☕",
      imageUrl: s.imageUrl || undefined,
      imageAlt: s.imageAlt || "(Penjelasan gambar belum diisi)",
      tip: s.tip || undefined,
      videoBisindoUrl: s.videoBisindoUrl || undefined,
    })),
  };
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Hal-hal WAJIB sebelum modul bisa disimpan. Kosong berarti siap disimpan. */
export function validateModule(input: ModuleInput): InputError[] {
  const errors: InputError[] = [];
  if (!input.title.trim()) errors.push({ field: "modul-judul", message: "Judul modul belum diisi." });
  if (!SLUG_PATTERN.test(input.slug)) {
    errors.push({
      field: "modul-slug",
      message: "Alamat halaman hanya boleh huruf kecil, angka, dan tanda hubung. Contoh: membuat-latte",
    });
  }
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 1 || input.durationMinutes > 240) {
    errors.push({ field: "modul-durasi", message: "Durasi harus angka antara 1 dan 240 menit." });
  }
  if (!["dasar", "menengah", "lanjut"].includes(input.level)) {
    errors.push({ field: "modul-tingkat-dasar", message: "Pilih tingkat modul." });
  }
  if (input.steps.length === 0) {
    errors.push({ field: "tambah-langkah", message: "Modul perlu minimal satu langkah." });
  }
  input.steps.forEach((step, i) => {
    const n = i + 1;
    if (!step.title.trim()) {
      errors.push({ field: `langkah-${step.key}-judul`, message: `Langkah ${n}: judul belum diisi.` });
    }
    if (!step.text.trim()) {
      errors.push({ field: `langkah-${step.key}-teks`, message: `Langkah ${n}: instruksi belum diisi.` });
    }
    if (!step.imageAlt.trim()) {
      errors.push({
        field: `langkah-${step.key}-alt`,
        message: `Langkah ${n}: penjelasan gambar untuk pembaca layar belum diisi.`,
      });
    }
    if (step.videoBisindoUrl.trim() && !isHttpUrl(step.videoBisindoUrl.trim())) {
      errors.push({
        field: `langkah-${step.key}-video`,
        message: `Langkah ${n}: alamat video BISINDO harus diawali https://`,
      });
    }
    if (step.imageUrl && !isHttpUrl(step.imageUrl)) {
      errors.push({ field: `langkah-${step.key}-foto`, message: `Langkah ${n}: alamat foto tidak valid.` });
    }
  });
  input.quiz.forEach((q, i) => {
    const n = i + 1;
    if (!q.question.trim()) {
      errors.push({ field: `kuis-${q.key}-soal`, message: `Soal kuis ${n}: pertanyaan belum diisi.` });
    }
    if (q.options.length < MIN_OPTIONS || q.options.length > MAX_OPTIONS) {
      errors.push({
        field: `kuis-${q.key}-tambah`,
        message: `Soal kuis ${n}: perlu ${MIN_OPTIONS} sampai ${MAX_OPTIONS} pilihan jawaban.`,
      });
    }
    if (q.options.filter((o) => o.correct).length !== 1) {
      errors.push({
        field: `kuis-${q.key}-${q.options[0]?.key}-benar`,
        message: `Soal kuis ${n}: tandai tepat satu jawaban yang benar.`,
      });
    }
    q.options.forEach((o, j) => {
      const letter = String.fromCharCode(65 + j);
      if (!o.label.trim()) {
        errors.push({
          field: `kuis-${q.key}-${o.key}-teks`,
          message: `Soal kuis ${n}, pilihan ${letter}: teks jawaban belum diisi.`,
        });
      }
      if (o.imageUrl && !o.imageAlt.trim()) {
        errors.push({
          field: `kuis-${q.key}-${o.key}-alt`,
          message: `Soal kuis ${n}, pilihan ${letter}: penjelasan foto belum diisi.`,
        });
      }
    });
  });
  return errors;
}
