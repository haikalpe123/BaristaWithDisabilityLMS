import Link from "next/link";
import { ContinueCard } from "@/components/ContinueCard";
import { Greeting } from "@/components/Greeting";
import { ModuleList } from "@/components/ModuleList";
import { getPublishedModules } from "@/lib/modules";
import { btnPrimary, btnSecondary } from "@/lib/styles";

export default async function Home() {
  const modules = await getPublishedModules();
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold">
          <Greeting />
        </h1>
        <p className="text-lg">
          Pilih materi di bawah. Setiap materi dibagi menjadi langkah kecil. Kamu bisa belajar
          pelan-pelan, mengulang kapan saja, dan meminta instruksi dibacakan.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/modul" className={btnPrimary}>
            Mulai belajar<span aria-hidden="true"> →</span>
          </Link>
          <Link href="/progres" className={btnSecondary}>
            Lihat progres saya
          </Link>
        </div>
      </section>

      <ContinueCard />

      <section aria-labelledby="judul-materi">
        <h2 id="judul-materi" className="text-2xl font-bold mb-4">
          Materi pelatihan
        </h2>
        <ModuleList modules={modules} headingLevel={3} />
      </section>
    </div>
  );
}
