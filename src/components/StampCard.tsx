"use client";

import { formatDate, useProgress } from "@/lib/useProgress";
import { useModules } from "./ModulesProvider";

// "Kartu stempel" seperti kartu loyalitas di kedai kopi:
// satu stempel untuk setiap materi yang selesai.
export function StampCard() {
  const progress = useProgress();
  const modules = useModules();
  const count = modules.filter((m) => m.slug in progress.completed).length;

  return (
    <section
      aria-labelledby="judul-stempel"
      className="stamp-card rounded-2xl border-2 border-dashed border-muted bg-surface p-6 flex flex-col gap-4"
    >
      <div>
        <h2 id="judul-stempel" className="text-2xl font-bold">
          <span aria-hidden="true">🎫 </span>Kartu Stempel
        </h2>
        <p className="text-lg text-muted">
          {count} dari {modules.length} stempel terkumpul.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {modules.map((m) => {
          const date = progress.completed[m.slug];
          const has = date !== undefined;
          return (
            <li key={m.slug} className="flex flex-col items-center gap-2 text-center">
              <span
                aria-hidden="true"
                className={`stamp flex size-24 flex-col items-center justify-center rounded-full border-4 text-4xl ${
                  has ? "stamp-on border-primary text-primary" : "border-dashed border-muted opacity-70"
                }`}
              >
                {has ? m.emoji : "☆"}
                {has && <span className="text-xs font-bold uppercase tracking-wider">Lulus</span>}
              </span>
              <span className="font-bold">{m.title}</span>
              <span className={has ? "text-success font-bold" : "text-muted"}>
                {has
                  ? date
                    ? `Stempel didapat ${formatDate(date)}`
                    : "Stempel didapat"
                  : "Belum ada stempel"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
