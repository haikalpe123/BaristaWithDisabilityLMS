import { getServerSupabase } from "./supabase-server";

// Pengecekan peran di server (lapis pertama). Lapis kedua adalah aturan RLS di database:
// walau pengecekan ini dilewati, database tetap menolak akses yang tidak berhak.
//
// - Admin: kelola modul, lihat peserta, ubah peran.
// - Trainer: hanya melihat ringkasan dan progres peserta.

export type StaffRole = "admin" | "trainer";

export type AdminCheck =
  | { ok: true; userId: string; name: string; role: StaffRole }
  | { ok: false; reason: "belum-diatur" | "belum-masuk" | "bukan-admin" };

async function checkRole(allowed: StaffRole[]): Promise<AdminCheck> {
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
  const role = profile?.role as StaffRole | undefined;
  if (!role || !allowed.includes(role)) return { ok: false, reason: "bukan-admin" };
  return { ok: true, userId: data.user.id, name: profile!.full_name, role };
}

/** Hanya admin. */
export function checkAdmin(): Promise<AdminCheck> {
  return checkRole(["admin"]);
}

/** Admin atau trainer. */
export function checkStaff(): Promise<AdminCheck> {
  return checkRole(["admin", "trainer"]);
}
