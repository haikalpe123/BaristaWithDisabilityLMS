import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublishedModule, getPublishedModules } from "@/lib/modules";
import { StepViewer } from "@/components/StepViewer";

// Semua halaman modul dibuat saat build, sehingga terbuka cepat walau sinyal lemah.
export async function generateStaticParams() {
  const modules = await getPublishedModules();
  return modules.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/modul/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const mod = await getPublishedModule(slug);
  return { title: mod ? `${mod.title} · SeduhSetara` : "Materi tidak ditemukan" };
}

export default function ModulePage({ params }: PageProps<"/modul/[slug]">) {
  return (
    <Suspense fallback={<p className="text-lg" role="status">Memuat materi…</p>}>
      <ModuleContent params={params} />
    </Suspense>
  );
}

async function ModuleContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mod = await getPublishedModule(slug);
  if (!mod) notFound();

  return (
    <article className="flex flex-col gap-6">
      <nav aria-label="Remah roti">
        <ol className="flex flex-wrap items-center gap-2 text-lg">
          <li>
            <Link href="/modul" className="font-bold text-primary underline">
              Modul
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page">{mod.title}</li>
        </ol>
      </nav>
      <header>
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">{mod.emoji} </span>
          {mod.title}
        </h1>
        <p className="text-lg text-muted mt-2">{mod.summary}</p>
      </header>
      <StepViewer module={mod} />
    </article>
  );
}
