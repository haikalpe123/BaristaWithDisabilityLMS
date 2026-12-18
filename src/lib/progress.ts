// Progres belajar.
//
// Progres selalu disimpan di perangkat (localStorage), agar pengunjung tanpa akun
// tetap bisa melihat materi yang sudah selesai. Jika pengguna sudah masuk (login),
// progres juga dikirim ke database Supabase, sehingga tetap ada di perangkat lain.

import { getSupabase } from "./supabase";

const KEY = "ss-selesai";
const CHANGE_EVENT = "ss-progres-berubah";

export function getCompleted(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveLocal(slugs: string[]) {
  localStorage.setItem(KEY, JSON.stringify([...new Set(slugs)]));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function markCompleted(slug: string) {
  saveLocal([...getCompleted(), slug]);
  // Kirim ke database jika sudah login. Jika gagal (sinyal lemah),
  // progres tetap aman di perangkat dan dikirim ulang saat aplikasi dibuka lagi.
  void syncProgress();
}

/** Hapus progres di perangkat ini (dipakai saat keluar dari akun). */
export function clearLocalProgress() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Gabungkan progres perangkat dengan progres di akun:
 * - yang ada di perangkat tapi belum di akun → dikirim ke akun;
 * - yang ada di akun tapi belum di perangkat → disalin ke perangkat.
 * Mengembalikan jumlah materi dari perangkat yang baru disimpan ke akun.
 */
export async function syncProgress(): Promise<number> {
  const supabase = getSupabase();
  if (!supabase) return 0;
  const { data: auth } = await supabase.auth.getSession();
  const userId = auth.session?.user.id;
  if (!userId) return 0;

  const { data, error } = await supabase.from("module_progress").select("module_slug");
  if (error) return 0;

  const inAccount = new Set(data.map((row) => row.module_slug as string));
  const local = getCompleted();
  const toUpload = local.filter((slug) => !inAccount.has(slug));

  if (toUpload.length > 0) {
    const { error: insertError } = await supabase
      .from("module_progress")
      .upsert(
        toUpload.map((module_slug) => ({ user_id: userId, module_slug })),
        { ignoreDuplicates: true },
      );
    if (insertError) return 0;
  }

  const merged = [...new Set([...local, ...inAccount])];
  if (merged.length !== local.length) saveLocal(merged);
  return toUpload.length;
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

// useSyncExternalStore butuh nilai yang sama selama data belum berubah,
// jadi daftar disimpan sebagai teks dan baru dipecah oleh pemakainya.
export function getCompletedKey(): string {
  return getCompleted().join("|");
}
