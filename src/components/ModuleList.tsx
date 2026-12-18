import Link from "next/link";
import { levelNames, type Module } from "@/content/modules";
import { ModuleStatusBadge } from "./ModuleStatusBadge";

// "Papan menu": daftar semua modul pelatihan.
export function ModuleList({
  modules,
  headingLevel = 2,
}: {
  modules: Module[];
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {modules.map((m) => (
        <li key={m.slug}>
          <Link
            href={`/modul/${m.slug}`}
            className="flex h-full flex-col gap-2 rounded-2xl border-2 border-border bg-surface p-5 no-underline text-foreground hover:border-primary"
          >
            <span className="text-5xl" aria-hidden="true">
              {m.emoji}
            </span>
            <Heading className="text-xl font-bold">{m.title}</Heading>
            <span className="text-muted">{m.summary}</span>
            <span className="text-muted text-sm">
              {m.steps.length} langkah · sekitar {m.durationMinutes} menit · tingkat{" "}
              {levelNames[m.level ?? "dasar"]}
            </span>
            <ModuleStatusBadge slug={m.slug} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
