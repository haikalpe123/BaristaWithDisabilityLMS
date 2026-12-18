import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./supabase";

// Sambungan ke Supabase dari server.
// File ini hanya boleh dipakai di Server Component dan Server Action.

/** Klien yang membawa sesi login pengguna (dari cookie). Aturan RLS tetap berlaku. */
export async function getServerSupabase(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null;
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) cookieStore.set(name, value, options);
        } catch {
          // Server Component tidak boleh menulis cookie; proxy.ts yang memperbarui sesi.
        }
      },
    },
  });
}

/**
 * Klien tanpa sesi login, untuk membaca data publik (modul yang sudah terbit).
 * Aman dipakai di dalam fungsi `"use cache"`, karena tidak membaca cookie.
 */
export function getPublicSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
