import { checkStaff } from "@/lib/admin";
import { certificateStatus } from "@/lib/certificate";
import { getPublishedModules } from "@/lib/modules";
import type { Progress } from "@/lib/progress";
import { getServerSupabase } from "@/lib/supabase-server";

// Unduh progres semua peserta sebagai file CSV (untuk laporan kafe atau donor).
// Pemisah kolom titik koma (;) agar langsung rapi di Excel berbahasa Indonesia.

const SEP = ";";

function cell(value: string | number) {
  const text = String(value);
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function day(iso: string | null | undefined) {
  return iso ? iso.slice(0, 10) : "";
}

export async function GET() {
  const staff = await checkStaff();
  if (!staff.ok) {
    return new Response("Hanya admin atau trainer yang boleh mengunduh data peserta.", { status: 403 });
  }
  const supabase = (await getServerSupabase())!;
  const [profiles, done, steps, quiz, modules] = await Promise.all([
    supabase.from("profiles").select("id, full_name, role, created_at").order("full_name"),
    supabase.from("module_progress").select("user_id, module_slug, completed_at"),
    supabase.from("step_progress").select("user_id, module_slug, last_step, updated_at"),
    supabase.from("quiz_results").select("user_id, module_slug, score, total"),
    getPublishedModules(),
  ]);
  if (profiles.error) return new Response("Data peserta belum bisa dimuat.", { status: 500 });

  const header = [
    "Nama",
    "Peran",
    "Terdaftar",
    "Modul selesai",
    "Sertifikat",
    ...modules.flatMap((m) => [`${m.title} - selesai`, `${m.title} - kuis`]),
  ];

  const rows = profiles.data.map((p) => {
    const progress: Progress = { completed: {}, steps: {}, quiz: {} };
    for (const d of done.data ?? []) if (d.user_id === p.id) progress.completed[d.module_slug] = d.completed_at;
    for (const s of steps.data ?? []) {
      if (s.user_id === p.id) progress.steps[s.module_slug] = { step: s.last_step, at: s.updated_at };
    }
    for (const q of quiz.data ?? []) {
      if (q.user_id === p.id) progress.quiz[q.module_slug] = { score: q.score, total: q.total, at: "" };
    }
    const cert = certificateStatus(progress, modules);
    const doneCount = modules.filter((m) => m.slug in progress.completed).length;
    return [
      p.full_name,
      p.role,
      day(p.created_at),
      `${doneCount} dari ${modules.length}`,
      cert.eligible ? `Ya (${day(cert.date)})` : "Belum",
      ...modules.flatMap((m) => {
        const step = progress.steps[m.slug];
        const status =
          m.slug in progress.completed
            ? day(progress.completed[m.slug])
            : step && step.step > 0
              ? `Sedang belajar (langkah ${step.step + 1})`
              : "Belum mulai";
        const q = progress.quiz[m.slug];
        return [status, q ? `${q.score}/${q.total}` : ""];
      }),
    ];
  });

  // BOM di awal agar Excel membaca huruf dan emoji dengan benar (UTF-8).
  const csv = "\uFEFF" + [header, ...rows].map((r) => r.map(cell).join(SEP)).join("\r\n");
  const today = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="seduhsetara-progres-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
