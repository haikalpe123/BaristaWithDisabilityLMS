// Menyimpan materi yang sudah selesai di perangkat pengguna (localStorage).
// Nanti, setelah login dengan Supabase aktif, progres akan disimpan di database
// agar trainer bisa melihatnya.

const KEY = "ss-selesai";

export function getCompleted(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function markCompleted(slug: string) {
  const done = new Set(getCompleted());
  done.add(slug);
  localStorage.setItem(KEY, JSON.stringify([...done]));
}

// Untuk useSyncExternalStore: perbarui tampilan jika progres berubah di tab lain.
export function subscribeProgress(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}
