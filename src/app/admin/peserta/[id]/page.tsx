import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminLoading, NoAccess } from "@/components/admin/NoAccess";
import { RoleForm } from "@/components/admin/RoleForm";
import { checkStaff } from "@/lib/admin";
import { certificateStatus } from "@/lib/certificate";
import { formatDate } from "@/lib/format";
import { getPublishedModules } from "@/lib/modules";
import type { Progress } from "@/lib/progress";
import { getServerSupabase } from "@/lib/supabase-server";
import { moduleStatus } from "@/lib/moduleStatus";

export const metadata: Metadata = { title: "Progres Peserta · Dapur Admin" };

export default function ParticipantPage({ params }: PageProps<"/admin/peserta/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Remah roti">
        <ol className="flex flex-wrap items-center gap-2 text-lg">
          <li>
            <Link href="/admin/peserta" className="font-bold text-primary underline">
              Peserta
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page">Progres peserta</li>
        </ol>
      </nav>
      <Suspense fallback={<AdminLoading text="Memuat progres…" />}>
        <ParticipantDetail params={params} />
      </Suspense>
    </div>
  );
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function ParticipantDetail({ params }: { params: Promise<{ id: string }> }) {
  const admin = await checkStaff();
  if (!admin.ok) return <NoAccess reason={admin.reason} />;
  const { id } = await params;
  const supabase = (await getServerSupabase())!;

  const [profile, done, steps, quiz, modules] = await Promise.all([
    UUID.test(id)
      ? supabase.from("profiles").select("full_name, role, created_at").eq("id", id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("module_progress").select("module_slug, completed_at").eq("user_id", id),
    supabase.from("step_progress").select("module_slug, last_step, updated_at").eq("user_id", id),
    supabase.from("quiz_results").select("module_slug, score, total, updated_at").eq("user_id", id),
    getPublishedModules(),
  ]);

  if (!profile.data) {
    return (
      <p role="alert" className="text-lg font-bold text-danger">
        Peserta tidak ditemukan.
      </p>
    );
  }

  const progress: Progress = {
    completed: Object.fromEntries((done.data ?? []).map((d) => [d.module_slug, d.completed_at])),
    steps: Object.fromEntries(
      (steps.data ?? []).map((s) => [s.module_slug, { step: s.last_step, at: s.updated_at }]),
    ),
    quiz: Object.fromEntries(
      (quiz.data ?? []).map((q) => [q.module_slug, { score: q.score, total: q.total, at: q.updated_at }]),
    ),
  };
  const doneCount = modules.filter((m) => m.slug in progress.completed).length;
  const certificate = certificateStatus(progress, modules);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">{profile.data.full_name}</h1>
        <p className="text-lg text-muted">
          Terdaftar {formatDate(profile.data.created_at)} · {doneCount} dari {modules.length} modul selesai
        </p>
        <p className="text-lg font-bold">
          <span aria-hidden="true">🎓 </span>
          {certificate.eligible
            ? `Sudah berhak mendapat sertifikat (${formatDate(certificate.date)}).`
            : certificate.required.length > 0
              ? `Belum mendapat sertifikat: ${certificate.remaining.length} modul wajib lagi.`
              : "Belum ada modul wajib untuk sertifikat."}
        </p>
      </header>
      <section aria-labelledby="judul-status-peserta">
        <h2 id="judul-status-peserta" className="text-2xl font-bold mb-4">
          Status tiap modul
        </h2>
        <ul className="flex flex-col gap-3">
          {modules.map((m) => {
            const status = moduleStatus(progress, m);
            const text =
              status.kind === "selesai"
                ? `Selesai pada ${formatDate(status.date)}`
                : status.kind === "belajar"
                  ? `Sedang belajar: langkah ${status.step + 1} dari ${m.steps.length} (terakhir dibuka ${formatDate(status.at)})`
                  : "Belum mulai";
            const icon = status.kind === "selesai" ? "✓" : status.kind === "belajar" ? "◐" : "○";
            return (
              <li
                key={m.slug}
                className="flex items-center gap-4 rounded-2xl border-2 border-border bg-surface p-4"
              >
                <span className="text-4xl" aria-hidden="true">
                  {m.emoji}
                </span>
                <span className="flex flex-col">
                  <span className="text-lg font-bold">{m.title}</span>
                  <span
                    className={
                      status.kind === "selesai"
                        ? "font-bold text-success"
                        : status.kind === "belajar"
                          ? "font-bold text-primary"
                          : "text-muted"
                    }
                  >
                    <span aria-hidden="true">{icon} </span>
                    {text}
                  </span>
                  {progress.quiz[m.slug] && (
                    <span className="text-muted">
                      <span aria-hidden="true">📝 </span>Kuis: {progress.quiz[m.slug].score} dari{" "}
                      {progress.quiz[m.slug].total} benar
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {admin.role === "admin" && (
        <section
          aria-labelledby="judul-peran"
          className="rounded-2xl border-2 border-border bg-surface p-5 flex flex-col gap-3"
        >
          <h2 id="judul-peran" className="text-2xl font-bold">
            Peran
          </h2>
          <RoleForm
            userId={id}
            name={profile.data.full_name}
            currentRole={profile.data.role}
            isSelf={id === admin.userId}
          />
        </section>
      )}
    </div>
  );
}
