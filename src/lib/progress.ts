// Progres belajar.
//
// Progres selalu disimpan di perangkat (localStorage), agar pengunjung tanpa akun
// tetap bisa melihat materi yang sudah selesai. Jika pengguna sudah masuk (login),
// progres juga dikirim ke database Supabase, sehingga tetap ada di perangkat lain.
//
// Yang disimpan:
// - `completed`: materi yang sudah selesai, beserta tanggal selesainya (untuk kartu stempel);
// - `steps`: langkah terakhir yang dibuka di tiap materi (untuk tombol "Lanjutkan");
// - `quiz`: nilai kuis terbaik di tiap materi.

import { getSupabase } from "./supabase";

const DONE_KEY = "ss-selesai";
const STEP_KEY = "ss-langkah";
const QUIZ_KEY = "ss-kuis";
const CHANGE_EVENT = "ss-progres-berubah";

/** Tanggal dalam format ISO, atau "" jika tanggalnya tidak diketahui (data versi lama). */
export type Completed = Record<string, string>;
export type StepRecord = { step: number; at: string };
export type QuizRecord = { score: number; total: number; at: string };
export type Progress = {
  completed: Completed;
  steps: Record<string, StepRecord>;
  quiz: Record<string, QuizRecord>;
};

export const emptyProgress = (): Progress => ({ completed: {}, steps: {}, quiz: {} });

/** Apakah hasil `a` lebih baik daripada `b`? (persentase benar lebih tinggi) */
function isBetter(a: QuizRecord, b: QuizRecord | undefined) {
  return !b || a.score / a.total > b.score / b.total;
}

// ---------- Baca dan tulis di perangkat ----------

function parseCompleted(raw: string | null): Completed {
  try {
    const value = JSON.parse(raw ?? "{}");
    // Versi lama menyimpan daftar slug saja, tanpa tanggal.
    if (Array.isArray(value)) return Object.fromEntries(value.map((slug: string) => [slug, ""]));
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

function parseObject<T>(raw: string | null): Record<string, T> {
  try {
    const value = JSON.parse(raw ?? "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

const SEPARATOR = "\u0000";

/** Teks mentah progres. Untuk useSyncExternalStore: nilainya sama selama data belum berubah. */
export function getProgressSnapshot(): string {
  return [DONE_KEY, STEP_KEY, QUIZ_KEY].map((k) => localStorage.getItem(k) ?? "").join(SEPARATOR);
}

export function parseProgress(snapshot: string): Progress {
  const [done, steps, quiz] = snapshot.split(SEPARATOR);
  return {
    completed: parseCompleted(done || null),
    steps: parseObject<StepRecord>(steps || null),
    quiz: parseObject<QuizRecord>(quiz || null),
  };
}

export function getProgress(): Progress {
  return parseProgress(getProgressSnapshot());
}

/** Daftar slug materi yang sudah selesai. */
export function getCompleted(): string[] {
  return Object.keys(getProgress().completed);
}

function saveLocal(progress: Progress) {
  localStorage.setItem(DONE_KEY, JSON.stringify(progress.completed));
  localStorage.setItem(STEP_KEY, JSON.stringify(progress.steps));
  localStorage.setItem(QUIZ_KEY, JSON.stringify(progress.quiz));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Hapus progres di perangkat ini (dipakai saat keluar dari akun). */
export function clearLocalProgress() {
  localStorage.removeItem(DONE_KEY);
  localStorage.removeItem(STEP_KEY);
  localStorage.removeItem(QUIZ_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// Untuk useSyncExternalStore: perbarui tampilan jika progres berubah
// di tab ini maupun di tab lain.
export function subscribeProgress(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

// ---------- Mencatat progres ----------

/**
 * Tandai materi selesai.
 * Mengembalikan `true` jika ini pertama kali selesai (berarti dapat stempel baru).
 */
export function markCompleted(slug: string): boolean {
  const progress = getProgress();
  const isNew = !(slug in progress.completed);
  if (isNew) {
    progress.completed[slug] = new Date().toISOString();
    saveLocal(progress);
  }
  // Jika gagal (sinyal lemah), progres tetap aman di perangkat
  // dan dikirim ulang saat aplikasi dibuka lagi.
  void pushCompleted(slug, progress.completed[slug]);
  return isNew;
}

/** Catat langkah terakhir yang dibuka (nomor mulai dari 0). */
export function markStepSeen(slug: string, step: number) {
  const progress = getProgress();
  const record = { step, at: new Date().toISOString() };
  progress.steps[slug] = record;
  saveLocal(progress);
  void pushStep(slug, record);
}

/**
 * Catat hasil kuis. Hanya nilai terbaik yang disimpan.
 * Mengembalikan `true` jika ini nilai terbaik baru.
 */
export function recordQuizResult(slug: string, score: number, total: number): boolean {
  const progress = getProgress();
  const record = { score, total, at: new Date().toISOString() };
  if (!isBetter(record, progress.quiz[slug])) return false;
  progress.quiz[slug] = record;
  saveLocal(progress);
  void pushQuiz(slug, record);
  return true;
}

// ---------- Kirim ke database (jika sudah login) ----------

async function currentUserId(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

async function pushCompleted(slug: string, date: string) {
  const userId = await currentUserId();
  if (!userId) return;
  await getSupabase()!
    .from("module_progress")
    .upsert(
      { user_id: userId, module_slug: slug, completed_at: date || new Date().toISOString() },
      { ignoreDuplicates: true },
    );
}

async function pushStep(slug: string, record: StepRecord) {
  const userId = await currentUserId();
  if (!userId) return;
  await getSupabase()!
    .from("step_progress")
    .upsert({ user_id: userId, module_slug: slug, last_step: record.step, updated_at: record.at });
}

async function pushQuiz(slug: string, record: QuizRecord) {
  const userId = await currentUserId();
  if (!userId) return;
  await getSupabase()!.from("quiz_results").upsert({
    user_id: userId,
    module_slug: slug,
    score: record.score,
    total: record.total,
    updated_at: record.at,
  });
}

/**
 * Gabungkan progres perangkat dengan progres di akun:
 * - yang ada di perangkat tapi belum di akun → dikirim ke akun;
 * - yang ada di akun tapi belum di perangkat → disalin ke perangkat;
 * - untuk langkah terakhir, yang paling baru dipakai.
 * Mengembalikan jumlah materi selesai dari perangkat yang baru disimpan ke akun.
 */
export async function syncProgress(): Promise<number> {
  const supabase = getSupabase();
  const userId = await currentUserId();
  if (!supabase || !userId) return 0;

  const [doneResult, stepResult, quizResult] = await Promise.all([
    supabase.from("module_progress").select("module_slug, completed_at"),
    supabase.from("step_progress").select("module_slug, last_step, updated_at"),
    supabase.from("quiz_results").select("module_slug, score, total, updated_at"),
  ]);
  if (doneResult.error) return 0;

  const local = getProgress();
  const merged: Progress = {
    completed: { ...local.completed },
    steps: { ...local.steps },
    quiz: { ...local.quiz },
  };

  // Materi selesai: gabungkan, pakai tanggal paling awal.
  const serverDone = new Map(
    doneResult.data.map((r) => [r.module_slug as string, r.completed_at as string]),
  );
  for (const [slug, date] of serverDone) {
    const mine = merged.completed[slug];
    merged.completed[slug] = mine && new Date(mine) < new Date(date) ? mine : date;
  }
  const doneToUpload = Object.keys(local.completed).filter((slug) => !serverDone.has(slug));

  // Langkah terakhir: pakai yang paling baru.
  const serverSteps = new Map(
    (stepResult.data ?? []).map((r) => [
      r.module_slug as string,
      { step: r.last_step as number, at: r.updated_at as string },
    ]),
  );
  const stepsToUpload: [string, StepRecord][] = [];
  for (const [slug, record] of Object.entries(local.steps)) {
    const theirs = serverSteps.get(slug);
    if (!theirs || new Date(record.at) > new Date(theirs.at)) stepsToUpload.push([slug, record]);
  }
  for (const [slug, theirs] of serverSteps) {
    const mine = merged.steps[slug];
    if (!mine || new Date(theirs.at) > new Date(mine.at)) merged.steps[slug] = theirs;
  }

  // Kuis: pakai nilai terbaik.
  const serverQuiz = new Map(
    (quizResult.data ?? []).map((r) => [
      r.module_slug as string,
      { score: r.score as number, total: r.total as number, at: r.updated_at as string },
    ]),
  );
  const quizToUpload: [string, QuizRecord][] = [];
  for (const [slug, record] of Object.entries(local.quiz)) {
    if (isBetter(record, serverQuiz.get(slug))) quizToUpload.push([slug, record]);
  }
  for (const [slug, theirs] of serverQuiz) {
    if (isBetter(theirs, merged.quiz[slug])) merged.quiz[slug] = theirs;
  }

  if (doneToUpload.length > 0) {
    const { error } = await supabase.from("module_progress").upsert(
      doneToUpload.map((slug) => ({
        user_id: userId,
        module_slug: slug,
        completed_at: local.completed[slug] || new Date().toISOString(),
      })),
      { ignoreDuplicates: true },
    );
    if (error) return 0;
  }
  if (stepsToUpload.length > 0 && !stepResult.error) {
    await supabase.from("step_progress").upsert(
      stepsToUpload.map(([slug, r]) => ({
        user_id: userId,
        module_slug: slug,
        last_step: r.step,
        updated_at: r.at,
      })),
    );
  }

  if (quizToUpload.length > 0 && !quizResult.error) {
    await supabase.from("quiz_results").upsert(
      quizToUpload.map(([slug, r]) => ({
        user_id: userId,
        module_slug: slug,
        score: r.score,
        total: r.total,
        updated_at: r.at,
      })),
    );
  }

  if (JSON.stringify(merged) !== JSON.stringify(local)) saveLocal(merged);
  return doneToUpload.length;
}
