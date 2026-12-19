import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ImportBuiltInButton } from "@/components/admin/ImportBuiltInButton";
import { AdminLoading, NoAccess } from "@/components/admin/NoAccess";
import { modules as builtInModules } from "@/content/modules";
import { checkStaff } from "@/lib/admin";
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
  const admin = await checkStaff();
  if (!admin.ok) return <NoAccess reason={admin.reason} />;
  const supabase = (await getServerSupabase())!;
  const isAdmin = admin.role === "admin";

  const weekAgo = daysAgoIso(7);
  const [participants, modules, recentSteps, recentDone] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "peserta"),
    supabase.from("modules").select("slug, status, module_quiz_questions(count)"),
    supabase.from("step_progress").select("user_id").gte("updated_at", weekAgo),
    supabase.from("module_progress").select("user_id").gte("completed_at", weekAgo),
  ]);

  if (modules.error) {
    return (
      <p role="alert" className="rounded-2xl border-2 border-danger bg-danger-bg p-6 text-lg font-bold text-danger">
        Struktur database belum terbaru. Jalankan ulang seluruh isi supabase/schema.sql di SQL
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

  // Modul bawaan yang belum ada di database, atau belum punya kuis bawaan.
  const quizCount = new Map(
    modules.data.map((m) => [
      m.slug as string,
      (m.module_quiz_questions as { count: number }[])[0]?.count ?? 0,
    ]),
  );
  const builtInPending = builtInModules.filter(
    (b) => !quizCount.has(b.slug) || (quizCount.get(b.slug) === 0 && (b.quiz?.length ?? 0) > 0),
  );

  const stats = [
    { label: "Peserta terdaftar", value: participants.count ?? 0, icon: "👥" },
    { label: "Aktif minggu ini", value: activeThisWeek, icon: "🔥" },
    { label: "Modul terbit", value: published, icon: "📗" },
    { label: "Modul draf", value: drafts, icon: "📝" },
  ].slice(0, isAdmin ? 4 : 2); // Trainer tidak mengelola modul.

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

      {/* Selalu tampil untuk admin. Aman ditekan berkali-kali: tidak menimpa atau menggandakan isi. */}
      {isAdmin && (
        <section
          aria-labelledby="judul-impor"
          className={`rounded-2xl border-2 p-6 flex flex-col gap-3 ${
            builtInPending.length > 0 ? "border-primary bg-tip" : "border-border bg-surface"
          }`}
        >
          <h2 id="judul-impor" className="text-xl font-bold">
            {builtInPending.length > 0
              ? "Ada modul atau kuis bawaan yang belum diimpor"
              : "Modul dan kuis bawaan"}
          </h2>
          <p className="text-lg">
            {statuses.length === 0
              ? "Saat ini website masih menampilkan modul bawaan dari file. Impor ke database agar bisa diubah lewat Dapur Admin."
              : "Modul bawaan yang belum ada akan ditambahkan, dan kuis bawaan ditambahkan ke modul yang belum punya kuis. Modul yang sudah kamu ubah tidak ditimpa."}
          </p>
          <p className="text-muted">
            {builtInPending.length > 0
              ? `Belum diimpor: ${builtInPending.map((m) => m.title).join(", ")}.`
              : "Semua modul dan kuis bawaan sudah ada di database."}
          </p>
          <ImportBuiltInButton />
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        {isAdmin && (
          <>
            <Link href="/admin/modul/baru" className={btnPrimary}>
              <span aria-hidden="true">＋</span>Tambah modul
            </Link>
            <Link href="/admin/modul" className={btnSecondary}>
              Kelola modul
            </Link>
          </>
        )}
        <Link href="/admin/peserta" className={isAdmin ? btnSecondary : btnPrimary}>
          Lihat peserta
        </Link>
      </div>
    </div>
  );
}
