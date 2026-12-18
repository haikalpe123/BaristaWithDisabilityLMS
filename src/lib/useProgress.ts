import { useMemo, useSyncExternalStore } from "react";
import { modules, type Module } from "@/content/modules";
import { getProgressSnapshot, parseProgress, subscribeProgress, type Progress } from "./progress";

export type ModuleStatus =
  | { kind: "selesai"; date: string }
  | { kind: "belajar"; step: number; at: string }
  | { kind: "belum" };

/**
 * Progres belajar di perangkat ini, dan otomatis diperbarui saat berubah.
 * `ready` bernilai `false` selama halaman baru dimuat (progres belum terbaca).
 */
export function useProgress(): Progress & { ready: boolean } {
  const snapshot = useSyncExternalStore(subscribeProgress, getProgressSnapshot, () => null);
  return useMemo(
    () =>
      snapshot === null
        ? { completed: {}, steps: {}, ready: false }
        : { ...parseProgress(snapshot), ready: true },
    [snapshot],
  );
}

export function moduleStatus(progress: Progress, mod: Module): ModuleStatus {
  if (mod.slug in progress.completed) return { kind: "selesai", date: progress.completed[mod.slug] };
  const record = progress.steps[mod.slug];
  if (record && record.step > 0 && record.step < mod.steps.length) {
    return { kind: "belajar", step: record.step, at: record.at };
  }
  return { kind: "belum" };
}

/** Materi yang sedang dipelajari (belum selesai), yang paling baru dibuka lebih dulu. */
export function modulesInProgress(progress: Progress) {
  return modules
    .map((mod) => ({ mod, status: moduleStatus(progress, mod) }))
    .filter(
      (x): x is { mod: Module; status: Extract<ModuleStatus, { kind: "belajar" }> } =>
        x.status.kind === "belajar",
    )
    .sort((a, b) => new Date(b.status.at).getTime() - new Date(a.status.at).getTime());
}

/** Tanggal dalam bahasa Indonesia, contoh: "19 Desember 2026". */
export function formatDate(iso: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(iso));
}
