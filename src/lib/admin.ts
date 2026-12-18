import { getServerSupabase } from "./supabase-server";

// Pengecekan admin di server (lapis pertama). Lapis kedua adalah aturan RLS di database:
// walau pengecekan ini dilewati, database tetap menolak perubahan dari bukan-admin.

export type AdminCheck =
  | { ok: true; userId: string; name: string }
  | { ok: false; reason: "belum-diatur" | "belum-masuk" | "bukan-admin" };

export async function checkAdmin(): Promise<AdminCheck> {
  const supabase = await getServerSupabase();
  if (!supabase) return { ok: false, reason: "belum-diatur" };
  // getUser() memeriksa sesi ke server Supabase (lebih aman daripada getSession()).
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, reason: "belum-masuk" };
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profile?.role !== "admin") return { ok: false, reason: "bukan-admin" };
  return { ok: true, userId: data.user.id, name: profile.full_name };
}
