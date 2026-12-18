/** Tanggal dalam bahasa Indonesia, contoh: "19 Desember 2026". */
export function formatDate(iso: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(
    new Date(iso),
  );
}

/** Waktu `days` hari yang lalu, dalam format ISO (untuk menyaring data terbaru). */
export function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}
