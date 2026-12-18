import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Sambungan ke Supabase (database dan login) untuk dipakai di browser.
// Sesi login disimpan di cookie, agar server juga bisa memeriksa siapa yang masuk
// (dipakai untuk melindungi Dapur Admin).
// Jika `.env.local` belum diisi, fungsi ini mengembalikan `null`
// dan aplikasi tetap berjalan dengan progres yang disimpan di perangkat.

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** `true` jika Supabase sudah diatur, sehingga fitur login bisa dipakai. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  client ??= createBrowserClient(supabaseUrl, supabaseKey);
  return client;
}
