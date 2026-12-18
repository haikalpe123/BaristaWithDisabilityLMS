import type { Module } from "@/content/modules";
import type { Progress } from "./progress";

// Status tiap modul (selesai / sedang belajar / belum), dihitung dari data progres.
// File ini tanpa hook React, jadi bisa dipakai di server maupun browser.

export type ModuleStatus =
  | { kind: "selesai"; date: string }
  | { kind: "belajar"; step: number; at: string }
  | { kind: "belum" };

export function moduleStatus(progress: Progress, mod: Module): ModuleStatus {
  if (mod.slug in progress.completed) return { kind: "selesai", date: progress.completed[mod.slug] };
  const record = progress.steps[mod.slug];
  if (record && record.step > 0 && record.step < mod.steps.length) {
    return { kind: "belajar", step: record.step, at: record.at };
  }
  return { kind: "belum" };
}

/** Materi yang sedang dipelajari (belum selesai), yang paling baru dibuka lebih dulu. */
export function modulesInProgress(progress: Progress, modules: Module[]) {
  return modules
    .map((mod) => ({ mod, status: moduleStatus(progress, mod) }))
    .filter(
      (x): x is { mod: Module; status: Extract<ModuleStatus, { kind: "belajar" }> } =>
        x.status.kind === "belajar",
    )
    .sort((a, b) => new Date(b.status.at).getTime() - new Date(a.status.at).getTime());
}
