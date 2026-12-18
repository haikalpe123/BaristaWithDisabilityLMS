import type { Metadata } from "next";
import { ModuleList } from "@/components/ModuleList";
import { getPublishedModules } from "@/lib/modules";

export const metadata: Metadata = { title: "Modul · SeduhSetara" };

export default async function ModulesPage() {
  const modules = await getPublishedModules();
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">📋 </span>Papan Menu Modul
        </h1>
        <p className="text-lg text-muted mt-2">
          Semua materi terbuka untuk siapa saja. Pilih satu, lalu ikuti langkahnya pelan-pelan.
        </p>
      </header>
      <ModuleList modules={modules} />
    </div>
  );
}
