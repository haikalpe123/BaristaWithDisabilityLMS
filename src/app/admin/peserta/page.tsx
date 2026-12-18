import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminLoading, NoAccess } from "@/components/admin/NoAccess";
import { ParticipantsTable, type ParticipantRow } from "@/components/admin/ParticipantsTable";
import { checkAdmin } from "@/lib/admin";
import { getPublishedModules } from "@/lib/modules";
import { getServerSupabase } from "@/lib/supabase-server";

export const metadata: Metadata = { title: "Peserta · Dapur Admin" };

export default function ParticipantsPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Peserta</h1>
      <Suspense fallback={<AdminLoading text="Memuat daftar peserta…" />}>
        <Participants />
      </Suspense>
    </div>
  );
}

function latest(a: string | null, b: string | null) {
  if (!a) return b;
  if (!b) return a;
  return new Date(a) > new Date(b) ? a : b;
}

async function Participants() {
  const admin = await checkAdmin();
  if (!admin.ok) return <NoAccess reason={admin.reason} />;
  const supabase = (await getServerSupabase())!;

  const [profiles, done, steps, modules] = await Promise.all([
    supabase.from("profiles").select("id, full_name, role, created_at"),
    supabase.from("module_progress").select("user_id, module_slug, completed_at"),
    supabase.from("step_progress").select("user_id, updated_at"),
    getPublishedModules(),
  ]);
  if (profiles.error) {
    return (
      <p role="alert" className="text-lg font-bold text-danger">
        Daftar peserta belum bisa dimuat. Coba muat ulang halaman.
      </p>
    );
  }

  const published = new Set(modules.map((m) => m.slug));
  const rows: ParticipantRow[] = profiles.data.map((p) => {
    const mine = (done.data ?? []).filter((d) => d.user_id === p.id);
    let lastActive: string | null = null;
    for (const d of mine) lastActive = latest(lastActive, d.completed_at as string);
    for (const s of (steps.data ?? []).filter((s) => s.user_id === p.id)) {
      lastActive = latest(lastActive, s.updated_at as string);
    }
    return {
      id: p.id as string,
      name: p.full_name as string,
      role: p.role as string,
      joinedAt: p.created_at as string,
      done: mine.filter((d) => published.has(d.module_slug as string)).length,
      lastActive,
    };
  });

  if (rows.length === 0) {
    return <p className="text-lg">Belum ada yang mendaftar.</p>;
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-lg">{rows.length} orang terdaftar. Tekan judul kolom untuk mengurutkan.</p>
      <ParticipantsTable rows={rows} totalModules={modules.length} />
    </div>
  );
}
