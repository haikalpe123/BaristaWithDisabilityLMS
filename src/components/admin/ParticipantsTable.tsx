"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate } from "@/lib/format";

export type ParticipantRow = {
  id: string;
  name: string;
  role: string;
  joinedAt: string;
  done: number;
  lastActive: string | null;
};

type SortKey = "name" | "joinedAt" | "done" | "lastActive";

const columns: { key: SortKey; label: string }[] = [
  { key: "name", label: "Nama" },
  { key: "joinedAt", label: "Terdaftar" },
  { key: "done", label: "Modul selesai" },
  { key: "lastActive", label: "Aktivitas terakhir" },
];

const roleNames: Record<string, string> = { peserta: "Peserta", trainer: "Trainer", admin: "Admin" };

// Tabel peserta yang bisa diurutkan. Tombol urut ada di judul kolom,
// dan arah urutan diumumkan ke pembaca layar lewat aria-sort.
export function ParticipantsTable({ rows, totalModules }: { rows: ParticipantRow[]; totalModules: number }) {
  const [sortKey, setSortKey] = useState<SortKey>("lastActive");
  const [ascending, setAscending] = useState(false);

  const sorted = [...rows].sort((a, b) => {
    const av = a[sortKey] ?? "";
    const bv = b[sortKey] ?? "";
    const result =
      typeof av === "number" && typeof bv === "number"
        ? av - bv
        : String(av).localeCompare(String(bv), "id");
    return ascending ? result : -result;
  });

  function sortBy(key: SortKey) {
    if (key === sortKey) setAscending((a) => !a);
    else {
      setSortKey(key);
      setAscending(key === "name");
    }
  }

  return (
    <div className="overflow-x-auto rounded-2xl border-2 border-border bg-surface">
      <table className="w-full text-left text-lg">
        <caption className="sr-only">
          Daftar peserta. Diurutkan menurut{" "}
          {columns.find((c) => c.key === sortKey)?.label}, {ascending ? "naik" : "turun"}.
        </caption>
        <thead className="border-b-2 border-border">
          <tr>
            {columns.map((c) => {
              const active = c.key === sortKey;
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={active ? (ascending ? "ascending" : "descending") : "none"}
                  className="p-2"
                >
                  <button
                    type="button"
                    onClick={() => sortBy(c.key)}
                    className="inline-flex min-h-12 items-center gap-1 rounded-lg px-2 font-bold cursor-pointer hover:underline"
                  >
                    {c.label}
                    <span aria-hidden="true">{active ? (ascending ? "▲" : "▼") : "↕"}</span>
                  </button>
                </th>
              );
            })}
            <th scope="col" className="p-2">
              <span className="sr-only">Detail</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.id} className="border-b border-border last:border-b-0">
              <th scope="row" className="p-3 font-bold">
                {r.name}
                {r.role !== "peserta" && (
                  <span className="ml-2 rounded-full border-2 border-muted px-2 text-sm">
                    {roleNames[r.role] ?? r.role}
                  </span>
                )}
              </th>
              <td className="p-3 whitespace-nowrap">{formatDate(r.joinedAt)}</td>
              <td className="p-3">
                {r.done} dari {totalModules}
              </td>
              <td className="p-3 whitespace-nowrap">{r.lastActive ? formatDate(r.lastActive) : "Belum ada"}</td>
              <td className="p-3">
                <Link
                  href={`/admin/peserta/${r.id}`}
                  className="inline-flex min-h-12 items-center rounded-xl border-2 border-muted px-4 font-bold no-underline text-foreground hover:border-primary"
                >
                  Lihat<span className="sr-only"> progres {r.name}</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
