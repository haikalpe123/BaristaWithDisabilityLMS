"use client";

import Link from "next/link";
import { btnPrimary } from "@/lib/styles";
import { modulesInProgress, useProgress } from "@/lib/useProgress";
import { useModules } from "./ModulesProvider";

// Kartu "Lanjutkan belajar": materi yang terakhir dibuka dan belum selesai.
export function ContinueCard({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const progress = useProgress();
  const modules = useModules();
  const latest = modulesInProgress(progress, modules)[0];
  if (!latest) return null;

  const Heading = `h${headingLevel}` as const;
  const { mod, status } = latest;
  const stepNumber = status.step + 1;

  return (
    <section
      aria-labelledby="judul-lanjutkan"
      className="rounded-2xl border-2 border-primary bg-surface p-5 flex flex-wrap items-center gap-4"
    >
      <span className="text-5xl" aria-hidden="true">
        {mod.emoji}
      </span>
      <div className="flex flex-1 flex-col gap-1 min-w-48">
        <Heading id="judul-lanjutkan" className="text-xl font-bold">
          Lanjutkan belajar
        </Heading>
        <p className="text-lg">
          {mod.title}: langkah {stepNumber} dari {mod.steps.length}
        </p>
      </div>
      <Link href={`/modul/${mod.slug}#lanjut`} className={btnPrimary}>
        Lanjutkan<span className="sr-only"> {mod.title} dari langkah {stepNumber}</span>
        <span aria-hidden="true"> →</span>
      </Link>
    </section>
  );
}
