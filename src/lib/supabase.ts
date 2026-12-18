import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Sambungan ke Supabase (database dan login).
// Jika `.env.local` belum diisi, fungsi ini mengembalikan `null`
// dan aplikasi tetap berjalan dengan progres yang disimpan di perangkat.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** `true` jika Supabase sudah diatur, sehingga fitur login bisa dipakai. */
export const isSupabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!url || !key) return null;
  client ??= createClient(url, key);
  return client;
}
