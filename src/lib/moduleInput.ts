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

export type ModuleInput = {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  emoji: string;
  durationMinutes: number;
  level: Level;
  steps: StepInput[];
};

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

export function emptyModule(): ModuleInput {
  return {
    slug: "",
    title: "",
    summary: "",
    emoji: "☕",
    durationMinutes: 10,
    level: "dasar",
    steps: [emptyStep("langkah-0")],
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
  return errors;
}
