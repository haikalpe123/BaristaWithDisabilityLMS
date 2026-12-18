import type { Metadata } from "next";
import { Suspense } from "react";
import { ModuleEditor } from "@/components/admin/ModuleEditor";
import { AdminLoading, NoAccess } from "@/components/admin/NoAccess";
import { checkAdmin } from "@/lib/admin";
import { emptyModule } from "@/lib/moduleInput";

export const metadata: Metadata = { title: "Tambah Modul · Dapur Admin" };

export default function NewModulePage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Tambah modul</h1>
      <Suspense fallback={<AdminLoading />}>
        <NewModuleForm />
      </Suspense>
    </div>
  );
}

async function NewModuleForm() {
  const admin = await checkAdmin();
  if (!admin.ok) return <NoAccess reason={admin.reason} />;
  return <ModuleEditor initial={emptyModule()} initialStatus={null} publishedAt={null} />;
}
