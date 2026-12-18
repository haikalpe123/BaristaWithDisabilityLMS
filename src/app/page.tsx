import Link from "next/link";
import { modules } from "@/content/modules";
import { CompletedBadge } from "@/components/CompletedBadge";

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="text-3xl font-bold mb-3">Selamat datang, Barista!</h1>
        <p className="text-lg">
          Pilih materi di bawah. Setiap materi dibagi menjadi langkah kecil. Kamu bisa belajar
          pelan-pelan, mengulang kapan saja, dan meminta instruksi dibacakan.
        </p>
      </section>

      <section aria-labelledby="judul-materi">
        <h2 id="judul-materi" className="text-2xl font-bold mb-4">
          Materi pelatihan
        </h2>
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
                <span className="text-xl font-bold">{m.title}</span>
                <span className="text-muted">{m.summary}</span>
                <span className="text-muted text-sm">
                  {m.steps.length} langkah · sekitar {m.durationMinutes} menit
                </span>
                <CompletedBadge slug={m.slug} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
