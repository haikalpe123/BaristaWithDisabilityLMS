import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ModuleEditor } from "@/components/admin/ModuleEditor";
import { AdminLoading, NoAccess } from "@/components/admin/NoAccess";
import { checkAdmin } from "@/lib/admin";
import { moduleToInput, type ModuleStatusValue } from "@/lib/moduleInput";
import { MODULE_SELECT, rowToModule, type ModuleRow } from "@/lib/modules";
import { getServerSupabase } from "@/lib/supabase-server";

export const metadata: Metadata = { title: "Ubah Modul · Dapur Admin" };

export default function EditModulePage({ params }: PageProps<"/admin/modul/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Remah roti">
        <ol className="flex flex-wrap items-center gap-2 text-lg">
          <li>
            <Link href="/admin/modul" className="font-bold text-primary underline">
              Kelola Modul
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page">Ubah modul</li>
        </ol>
      </nav>
      <h1 className="text-3xl font-bold">Ubah modul</h1>
      <Suspense fallback={<AdminLoading text="Memuat modul…" />}>
        <EditForm params={params} />
      </Suspense>
    </div>
  );
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function EditForm({ params }: { params: Promise<{ id: string }> }) {
  const admin = await checkAdmin();
  if (!admin.ok) return <NoAccess reason={admin.reason} />;
  const { id } = await params;

  const supabase = (await getServerSupabase())!;
  const { data } = UUID.test(id)
    ? await supabase.from("modules").select(MODULE_SELECT).eq("id", id).maybeSingle()
    : { data: null };
  if (!data) {
    return (
      <p role="alert" className="text-lg font-bold text-danger">
        Modul tidak ditemukan. Mungkin sudah dihapus.{" "}
        <Link href="/admin/modul" className="underline">
          Kembali ke daftar modul
        </Link>
      </p>
    );
  }
  const row = data as ModuleRow;
  return (
    <ModuleEditor
      key={row.id}
      initial={moduleToInput(rowToModule(row), row.id)}
      initialStatus={row.status as ModuleStatusValue}
      publishedAt={row.published_at}
    />
  );
}
