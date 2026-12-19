import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ImportBuiltInButton } from "@/components/admin/ImportBuiltInButton";
import { AdminLoading, NoAccess } from "@/components/admin/NoAccess";
import { checkAdmin } from "@/lib/admin";
import { statusNames, type ModuleStatusValue } from "@/lib/moduleInput";
import { btnPrimary } from "@/lib/styles";
import { getServerSupabase } from "@/lib/supabase-server";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Kelola Modul · Dapur Admin" };

export default function AdminModulesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Kelola Modul</h1>
        <Link href="/admin/modul/baru" className={btnPrimary}>
          <span aria-hidden="true">＋</span>Tambah modul
        </Link>
      </div>
      <Suspense fallback={<AdminLoading text="Memuat daftar modul…" />}>
        <ModuleTable />
      </Suspense>
    </div>
  );
}

const statusStyle: Record<ModuleStatusValue, string> = {
  terbit: "bg-primary text-primary-foreground border-primary",
  draf: "bg-surface text-foreground border-muted border-dashed",
  arsip: "bg-surface text-muted border-muted",
};
const statusIcon: Record<ModuleStatusValue, string> = { terbit: "✓", draf: "✎", arsip: "🗄" };

async function ModuleTable() {
  const admin = await checkAdmin();
  if (!admin.ok) return <NoAccess reason={admin.reason} />;
  const supabase = (await getServerSupabase())!;
  const { data, error } = await supabase
    .from("modules")
    .select("id, slug, title, emoji, status, updated_at, module_steps(count)")
    .order("sort_order")
    .order("title");

  if (error) {
    return (
      <p role="alert" className="text-lg font-bold text-danger">
        Daftar modul belum bisa dimuat. Pastikan supabase/schema.sql sudah dijalankan.
      </p>
    );
  }
  if (data.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-3">
        <p className="text-lg">Belum ada modul di database. Mulai dari modul bawaan, atau tulis yang baru.</p>
        <ImportBuiltInButton />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-x-auto rounded-2xl border-2 border-border bg-surface">
        <table className="w-full text-left text-lg">
          <caption className="sr-only">Daftar semua modul, termasuk draf dan arsip</caption>
          <thead className="border-b-2 border-border">
            <tr>
              <th scope="col" className="p-3">
                Modul
              </th>
              <th scope="col" className="p-3">
                Status
              </th>
              <th scope="col" className="p-3">
                Langkah
              </th>
              <th scope="col" className="p-3">
                Diperbarui
              </th>
              <th scope="col" className="p-3">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((m) => {
              const status = m.status as ModuleStatusValue;
              const steps = (m.module_steps as { count: number }[])[0]?.count ?? 0;
              return (
                <tr key={m.id} className="border-b border-border last:border-b-0">
                  <th scope="row" className="p-3 font-bold">
                    <span aria-hidden="true">{m.emoji} </span>
                    {m.title}
                    <span className="block text-sm font-normal text-muted">/modul/{m.slug}</span>
                  </th>
                  <td className="p-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-sm font-bold whitespace-nowrap ${statusStyle[status]}`}
                    >
                      <span aria-hidden="true">{statusIcon[status]}</span>
                      {statusNames[status]}
                    </span>
                  </td>
                  <td className="p-3">{steps}</td>
                  <td className="p-3 whitespace-nowrap">{formatDate(m.updated_at as string)}</td>
                  <td className="p-3">
                    <Link
                      href={`/admin/modul/${m.id}`}
                      className="inline-flex min-h-12 items-center rounded-xl border-2 border-muted px-4 font-bold no-underline text-foreground hover:border-primary"
                    >
                      Ubah<span className="sr-only"> {m.title}</span>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <section
        aria-labelledby="judul-bawaan"
        className="rounded-2xl border-2 border-border bg-surface p-5 flex flex-col gap-3"
      >
        <h2 id="judul-bawaan" className="text-xl font-bold">
          Modul dan kuis bawaan
        </h2>
        <p className="text-lg">
          Menambahkan modul bawaan yang belum ada, dan kuis bawaan ke modul yang belum punya kuis.
          Isi yang sudah kamu ubah tidak ditimpa.
        </p>
        <ImportBuiltInButton />
      </section>
    </div>
  );
}
