import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ImportBuiltInButton } from "@/components/admin/ImportBuiltInButton";
import { AdminLoading, NoAccess } from "@/components/admin/NoAccess";
import { checkAdmin } from "@/lib/admin";
import { daysAgoIso } from "@/lib/format";
import { btnPrimary, btnSecondary } from "@/lib/styles";
import { getServerSupabase } from "@/lib/supabase-server";

export const metadata: Metadata = { title: "Dapur Admin · SeduhSetara" };

export default function AdminHome() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Ringkasan</h1>
      <Suspense fallback={<AdminLoading />}>
        <Summary />
      </Suspense>
    </div>
  );
}

async function Summary() {
  const admin = await checkAdmin();
  if (!admin.ok) return <NoAccess reason={admin.reason} />;
  const supabase = (await getServerSupabase())!;

  const weekAgo = daysAgoIso(7);
  const [participants, modules, recentSteps, recentDone] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "peserta"),
    supabase.from("modules").select("status"),
    supabase.from("step_progress").select("user_id").gte("updated_at", weekAgo),
    supabase.from("module_progress").select("user_id").gte("completed_at", weekAgo),
  ]);

  if (modules.error) {
    return (
      <p role="alert" className="rounded-2xl border-2 border-danger bg-danger-bg p-6 text-lg font-bold text-danger">
        Tabel modul belum ada di database. Jalankan ulang seluruh isi supabase/schema.sql di SQL
        Editor Supabase, lalu muat ulang halaman ini.
      </p>
    );
  }

  const statuses = modules.data.map((m) => m.status as string);
  const published = statuses.filter((s) => s === "terbit").length;
  const drafts = statuses.filter((s) => s === "draf").length;
  const activeThisWeek = new Set(
    [...(recentSteps.data ?? []), ...(recentDone.data ?? [])].map((r) => r.user_id as string),
  ).size;

  const stats = [
    { label: "Peserta terdaftar", value: participants.count ?? 0, icon: "👥" },
    { label: "Aktif minggu ini", value: activeThisWeek, icon: "🔥" },
    { label: "Modul terbit", value: published, icon: "📗" },
    { label: "Modul draf", value: drafts, icon: "📝" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg">Halo, {admin.name}! Ini keadaan kedai belajar hari ini.</p>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label} className="rounded-2xl border-2 border-border bg-surface p-4 flex flex-col gap-1">
            <span className="text-3xl" aria-hidden="true">
              {s.icon}
            </span>
            <span className="text-3xl font-bold">{s.value}</span>
            <span className="text-muted font-bold">{s.label}</span>
          </li>
        ))}
      </ul>

      {statuses.length === 0 && (
        <section
          aria-labelledby="judul-impor"
          className="rounded-2xl border-2 border-primary bg-tip p-6 flex flex-col gap-3"
        >
          <h2 id="judul-impor" className="text-xl font-bold">
            Database belum berisi modul
          </h2>
          <p className="text-lg">
            Saat ini website masih menampilkan modul bawaan dari file. Impor modul bawaan ke
            database agar bisa diubah lewat Dapur Admin.
          </p>
          <ImportBuiltInButton />
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/modul/baru" className={btnPrimary}>
          <span aria-hidden="true">＋</span>Tambah modul
        </Link>
        <Link href="/admin/modul" className={btnSecondary}>
          Kelola modul
        </Link>
        <Link href="/admin/peserta" className={btnSecondary}>
          Lihat peserta
        </Link>
      </div>
    </div>
  );
}
