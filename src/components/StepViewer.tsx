"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Module } from "@/content/modules";
import { markCompleted } from "@/lib/progress";
import { btnPrimary } from "@/lib/styles";
import { useAuth } from "./AuthProvider";

const noSubscribe = () => () => {};

// Menampilkan satu langkah per layar, dengan tombol besar dan fitur "Dengarkan".
export function StepViewer({ module }: { module: Module }) {
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const { configured, loading, profile } = useAuth();
  const canSpeak = useSyncExternalStore(
    noSubscribe,
    () => "speechSynthesis" in window,
    () => false,
  );
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isFirstRender = useRef(true);

  const step = module.steps[index];
  const isLast = index === module.steps.length - 1;
  const total = module.steps.length;

  // Hentikan suara saat pengguna meninggalkan halaman.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  // Pindahkan fokus ke judul langkah baru, agar pengguna pembaca layar langsung mendengarnya.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.speechSynthesis?.cancel();
    headingRef.current?.focus();
  }, [index, finished]);

  function speak() {
    const synth = window.speechSynthesis;
    synth.cancel();
    const words = [step.title, step.text, step.tip ? `Tips: ${step.tip}` : ""].join(". ");
    const utterance = new SpeechSynthesisUtterance(words);
    utterance.lang = "id-ID";
    utterance.rate = 0.9;
    synth.speak(utterance);
  }

  function finish() {
    markCompleted(module.slug);
    setFinished(true);
  }

  const bigButton =
    "min-h-14 px-6 rounded-xl text-lg font-bold border-2 cursor-pointer no-underline inline-flex items-center justify-center";

  if (finished) {
    return (
      <section className="rounded-2xl border-2 border-border bg-surface p-6 text-center flex flex-col gap-4">
        <span className="text-7xl" aria-hidden="true">
          🎉
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold">
          Hebat! Materi selesai.
        </h2>
        <p className="text-lg">Kamu sudah menyelesaikan semua langkah. Ulangi kapan saja untuk latihan.</p>
        {configured && !loading && !profile && (
          <div className="rounded-xl bg-tip border-2 border-border p-4 flex flex-col items-center gap-3">
            <p className="text-lg">
              Progres disimpan di perangkat ini. Daftar gratis agar tersimpan aman walau ganti HP?
            </p>
            <Link href="/daftar" className={btnPrimary}>
              Daftar gratis
            </Link>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setFinished(false);
            }}
            className={`${bigButton} border-border bg-surface text-foreground`}
          >
            Ulangi materi
          </button>
          <Link href="/modul" className={`${bigButton} border-primary bg-primary text-primary-foreground`}>
            Kembali ke daftar materi
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Langkah-langkah" className="flex flex-col gap-5">
      <div>
        <p className="font-bold text-muted" aria-live="polite">
          Langkah {index + 1} dari {total}
        </p>
        <div
          className="mt-2 h-3 w-full rounded-full bg-border overflow-hidden"
          role="progressbar"
          aria-label="Kemajuan materi"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={index + 1}
        >
          <div className="h-full bg-primary" style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
      </div>

      <div className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-4">
        <div className="text-8xl text-center" role="img" aria-label={step.imageAlt}>
          {step.emoji}
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold">
          {step.title}
        </h2>
        <p className="text-xl">{step.text}</p>

        {step.tip && (
          <p className="rounded-xl bg-tip border-2 border-border p-4 text-lg">
            <strong>
              <span aria-hidden="true">⚠️ </span>Tips:
            </strong>{" "}
            {step.tip}
          </p>
        )}

        {step.videoBisindoUrl && (
          <video controls preload="none" className="w-full rounded-xl" aria-label="Video penjelasan dalam BISINDO">
            <source src={step.videoBisindoUrl} />
          </video>
        )}

        {canSpeak && (
          <button
            type="button"
            onClick={speak}
            className={`${bigButton} self-start border-border bg-surface text-foreground`}
          >
            <span aria-hidden="true">🔊&nbsp;</span>Dengarkan langkah ini
          </button>
        )}
      </div>

      <nav aria-label="Navigasi langkah" className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex((i) => i - 1)}
          disabled={index === 0}
          className={`${bigButton} border-border bg-surface text-foreground disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          <span aria-hidden="true">←&nbsp;</span>Sebelumnya
        </button>
        {isLast ? (
          <button type="button" onClick={finish} className={`${bigButton} border-primary bg-primary text-primary-foreground`}>
            Selesai<span aria-hidden="true">&nbsp;✓</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIndex((i) => i + 1)}
            className={`${bigButton} border-primary bg-primary text-primary-foreground`}
          >
            Berikutnya<span aria-hidden="true">&nbsp;→</span>
          </button>
        )}
      </nav>
    </section>
  );
}
