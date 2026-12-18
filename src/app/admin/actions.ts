"use server";

// Aksi Dapur Admin yang berjalan di server.
// Setiap aksi memeriksa ulang bahwa pengguna adalah admin. Database (RLS) juga
// menolak perubahan dari bukan-admin, jadi ada dua lapis pengaman.

import { updateTag } from "next/cache";
import { modules as builtInModules } from "@/content/modules";
import { checkAdmin } from "@/lib/admin";
import { moduleToInput, validateModule, type ModuleInput, type ModuleStatusValue } from "@/lib/moduleInput";
import { MODULES_TAG } from "@/lib/modules";
import { getServerSupabase } from "@/lib/supabase-server";

export type ActionResult = { ok: true; id?: string; message: string } | { ok: false; message: string };

async function adminClient() {
  const admin = await checkAdmin();
  if (!admin.ok) return null;
  return getServerSupabase();
}

// Menerjemahkan galat database menjadi kalimat sederhana.
function friendly(error: { message: string; code?: string }): string {
  if (error.code === "23505") return "Alamat halaman (slug) ini sudah dipakai modul lain. Pilih alamat lain.";
  if (error.message.includes("slug") && error.message.includes("terbit")) {
    return "Alamat halaman modul yang sudah terbit tidak bisa diganti, agar progres peserta tidak hilang.";
  }
  if (error.code === "23514") return "Ada isian yang belum lengkap atau belum benar. Periksa lagi formulirnya.";
  return "Gagal menyimpan. Cek sambungan internet, lalu coba lagi.";
}

function toPayload(input: ModuleInput) {
  return {
    id: input.id ?? "",
    slug: input.slug.trim(),
    title: input.title.trim(),
    summary: input.summary.trim(),
    emoji: input.emoji.trim(),
    durationMinutes: input.durationMinutes,
    level: input.level,
    steps: input.steps.map((s) => ({
      title: s.title.trim(),
      text: s.text.trim(),
      emoji: s.emoji.trim(),
      imageUrl: s.imageUrl.trim(),
      imageAlt: s.imageAlt.trim(),
      tip: s.tip.trim(),
      videoBisindoUrl: s.videoBisindoUrl.trim(),
    })),
  };
}

/** Simpan modul (baru atau lama) beserta langkahnya. Status tidak berubah. */
export async function saveModuleAction(input: ModuleInput): Promise<ActionResult> {
  const errors = validateModule(input);
  if (errors.length > 0) return { ok: false, message: errors[0].message };
  const supabase = await adminClient();
  if (!supabase) return { ok: false, message: "Hanya admin yang boleh menyimpan modul." };

  const { data, error } = await supabase.rpc("save_module", { payload: toPayload(input) });
  if (error) return { ok: false, message: friendly(error) };
  updateTag(MODULES_TAG);
  return { ok: true, id: data as string, message: "Modul sudah disimpan." };
}

/** Ubah status modul: terbitkan, jadikan draf, atau arsipkan. */
export async function setModuleStatusAction(
  id: string,
  status: ModuleStatusValue,
  licenseAccepted: boolean,
): Promise<ActionResult> {
  if (status === "terbit" && !licenseAccepted) {
    return { ok: false, message: "Centang persetujuan lisensi CC BY-SA 4.0 sebelum menerbitkan." };
  }
  const supabase = await adminClient();
  if (!supabase) return { ok: false, message: "Hanya admin yang boleh mengubah status modul." };

  const { data: current } = await supabase
    .from("modules")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();
  if (!current) return { ok: false, message: "Modul tidak ditemukan." };

  const changes: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (status === "terbit") {
    changes.license_accepted = true;
    if (!current.published_at) changes.published_at = new Date().toISOString();
  }
  const { error } = await supabase.from("modules").update(changes).eq("id", id);
  if (error) return { ok: false, message: friendly(error) };
  updateTag(MODULES_TAG);

  const messages: Record<ModuleStatusValue, string> = {
    terbit: "Modul sudah terbit dan bisa dibuka semua orang.",
    draf: "Modul dijadikan draf. Peserta tidak lagi melihatnya.",
    arsip: "Modul diarsipkan. Progres peserta tetap tersimpan.",
  };
  return { ok: true, message: messages[status] };
}

/** Hapus modul permanen (setelah konfirmasi dua langkah di formulir). */
export async function deleteModuleAction(id: string): Promise<ActionResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, message: "Hanya admin yang boleh menghapus modul." };
  const { error } = await supabase.from("modules").delete().eq("id", id);
  if (error) return { ok: false, message: friendly(error) };
  updateTag(MODULES_TAG);
  return { ok: true, message: "Modul sudah dihapus permanen." };
}

/** Masukkan modul bawaan (src/content/modules.ts) ke database, lalu terbitkan. */
export async function importBuiltInModulesAction(): Promise<ActionResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, message: "Hanya admin yang boleh mengimpor modul." };

  const { data: existing, error: listError } = await supabase.from("modules").select("slug");
  if (listError) return { ok: false, message: "Tabel modul belum ada. Jalankan ulang supabase/schema.sql." };
  const taken = new Set(existing.map((r) => r.slug as string));

  let imported = 0;
  for (const [index, mod] of builtInModules.entries()) {
    if (taken.has(mod.slug)) continue;
    const payload = { ...toPayload(moduleToInput(mod)), sortOrder: index + 1 };
    const { data: id, error } = await supabase.rpc("save_module", { payload });
    if (error) return { ok: false, message: `Gagal mengimpor "${mod.title}": ${friendly(error)}` };
    const { error: publishError } = await supabase
      .from("modules")
      .update({ status: "terbit", license_accepted: true, published_at: new Date().toISOString() })
      .eq("id", id as string);
    if (publishError) return { ok: false, message: friendly(publishError) };
    imported++;
  }
  updateTag(MODULES_TAG);
  return {
    ok: true,
    message:
      imported === 0
        ? "Semua modul bawaan sudah ada di database."
        : `${imported} modul bawaan sudah diimpor dan diterbitkan.`,
  };
}
