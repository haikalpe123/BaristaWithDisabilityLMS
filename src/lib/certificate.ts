import type { Module } from "@/content/modules";
import type { Progress } from "./progress";

export type CertificateStatus = {
  required: Module[];
  remaining: Module[];
  /** Semua modul wajib sudah selesai (dan memang ada modul wajib). */
  eligible: boolean;
  /** Tanggal modul wajib terakhir diselesaikan (tanggal sertifikat). */
  date: string;
};

// Sertifikat diberikan setelah semua modul WAJIB yang terbit selesai.
export function certificateStatus(progress: Progress, modules: Module[]): CertificateStatus {
  const required = modules.filter((m) => m.requiredForCertificate !== false);
  const remaining = required.filter((m) => !(m.slug in progress.completed));
  const dates = required.map((m) => progress.completed[m.slug]).filter(Boolean) as string[];
  const date = dates.sort().at(-1) ?? "";
  return { required, remaining, eligible: required.length > 0 && remaining.length === 0, date };
}
