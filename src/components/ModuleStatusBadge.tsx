"use client";

import { moduleStatus, useProgress } from "@/lib/useProgress";
import { useModules } from "./ModulesProvider";

// Label kecil di kartu modul: "Sudah selesai" atau "Sedang belajar: langkah 3".
// Status selalu ditulis dengan kata dan ikon, tidak hanya warna.
export function ModuleStatusBadge({ slug }: { slug: string }) {
  const progress = useProgress();
  const modules = useModules();
  const mod = modules.find((m) => m.slug === slug);
  if (!mod || !progress.ready) return null;

  const status = moduleStatus(progress, mod);
  if (status.kind === "selesai") {
    return (
      <span className="self-start rounded-full bg-primary text-primary-foreground px-3 py-1 text-sm font-bold">
        <span aria-hidden="true">✓ </span>Sudah selesai
      </span>
    );
  }
  if (status.kind === "belajar") {
    return (
      <span className="self-start rounded-full border-2 border-primary px-3 py-1 text-sm font-bold text-primary">
        <span aria-hidden="true">◐ </span>Sedang belajar: langkah {status.step + 1} dari{" "}
        {mod.steps.length}
      </span>
    );
  }
  return null;
}
