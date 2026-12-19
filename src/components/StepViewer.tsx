"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Module } from "@/content/modules";
import { getProgress, markCompleted, markStepSeen } from "@/lib/progress";
import { canSpeak as speechSupported, speak, stopSpeaking } from "@/lib/speech";
import { btnPrimary, btnSecondary } from "@/lib/styles";
import { useProgress } from "@/lib/useProgress";
import { useAuth } from "./AuthProvider";
import { CoffeeCup } from "./CoffeeCup";
import { QuizPlayer } from "./QuizPlayer";

const noSubscribe = () => () => {};

// Menampilkan satu langkah per layar, dengan tombol besar dan fitur "Dengarkan".
/**
 * `preview`: dipakai di Dapur Admin untuk pratinjau. Progres tidak dicatat,
 * dan tidak ada stempel atau ajakan daftar.
 */
export function StepViewer({ module, preview = false }: { module: Module; preview?: boolean }) {
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  /** `true` jika baru saja mendapat stempel (pertama kali selesai). */
  const [newStamp, setNewStamp] = useState(false);
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const { configured, loading, profile } = useAuth();
  const progress = useProgress();
  const canSpeak = useSyncExternalStore(noSubscribe, speechSupported, () => false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isFirstRender = useRef(true);

  const step = module.steps[index];
  const isLast = index === module.steps.length - 1;
  const total = module.steps.length;
  const showStamps = !preview && (!configured || Boolean(profile));

  // Langkah terakhir yang pernah dibuka, untuk tawaran "Lanjutkan".
  const saved = progress.steps[module.slug];
  const canResume =
    !preview &&
    !resumeDismissed &&
    index === 0 &&
    !(module.slug in progress.completed) &&
    saved !== undefined &&
    saved.step > 0 &&
    saved.step < total;

  function goTo(i: number) {
    setIndex(i);
    if (!preview) markStepSeen(module.slug, i);
  }

  // Jika dibuka lewat tombol "Lanjutkan" (alamat berakhiran #lanjut), langsung ke langkah terakhir.
  useEffect(() => {
    if (preview || window.location.hash !== "#lanjut") return;
    history.replaceState(null, "", window.location.pathname);
    const p = getProgress();
    const last = p.steps[module.slug]?.step ?? 0;
    if (last > 0 && last < total && !(module.slug in p.completed)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- alamat halaman hanya ada di browser
      setIndex(last);
    }
  }, [module.slug, total, preview]);

  // Hentikan suara saat pengguna meninggalkan halaman.
  useEffect(() => () => stopSpeaking(), []);

  // Pindahkan fokus ke judul langkah baru, agar pengguna pembaca layar langsung mendengarnya.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    stopSpeaking();
    if (!quizMode) headingRef.current?.focus();
  }, [index, finished, quizMode]);

  function speakStep() {
    speak([step.title, step.text, step.tip ? `Tips: ${step.tip}` : undefined]);
  }

  function finish() {
    if (!preview) setNewStamp(markCompleted(module.slug));
    setFinished(true);
  }

  const quizCount = module.quiz?.length ?? 0;
  const bestQuiz = progress.quiz[module.slug];

  if (finished && quizMode) {
    return <QuizPlayer module={module} preview={preview} onExit={() => setQuizMode(false)} />;
  }

  if (finished) {
    return (
      <section className="rounded-2xl border-2 border-border bg-surface p-6 text-center flex flex-col items-center gap-4">
        <CoffeeCup fraction={1} size={120} />
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold">
          Hebat! Materi selesai.
        </h2>
        <p className="text-lg">Kamu sudah menyelesaikan semua langkah. Ulangi kapan saja untuk latihan.</p>

        {showStamps &&
          (newStamp ? (
            <div className="flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="stamp stamp-on stamp-new flex size-24 flex-col items-center justify-center rounded-full border-4 border-primary text-4xl text-primary"
              >
                {module.emoji}
                <span className="text-xs font-bold uppercase tracking-wider">Lulus</span>
              </span>
              <p className="text-lg font-bold">Kamu dapat stempel baru: {module.title}!</p>
              <Link href="/progres" className="font-bold text-primary underline text-lg">
                Lihat Kartu Stempel
              </Link>
            </div>
          ) : (
            <p className="text-lg">Kamu mengulang materi ini. Latihan membuatmu makin mahir!</p>
          ))}

        {quizCount > 0 && (
          <div className="w-full rounded-xl border-2 border-primary p-4 flex flex-col items-center gap-3">
            <p className="text-lg font-bold">
              <span aria-hidden="true">📝 </span>Cek pemahamanmu dengan kuis bergambar ({quizCount} soal).
            </p>
            {bestQuiz && !preview && (
              <p className="text-lg">
                Nilai terbaikmu: {bestQuiz.score} dari {bestQuiz.total} benar.
              </p>
            )}
            <button type="button" onClick={() => setQuizMode(true)} className={btnPrimary}>
              {bestQuiz && !preview ? "Ulangi kuis" : "Mulai kuis"}
            </button>
          </div>
        )}

        {!preview && configured && !loading && !profile && (
          <div className="rounded-xl bg-tip border-2 border-border p-4 flex flex-col items-center gap-3">
            <p className="text-lg">
              Progres disimpan di perangkat ini. Daftar gratis untuk mengumpulkan stempel dan
              menyimpan progres walau ganti HP.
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
              goTo(0);
              setFinished(false);
            }}
            className={btnSecondary}
          >
            Ulangi materi
          </button>
          <Link href="/modul" className={btnPrimary}>
            Kembali ke daftar materi
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Langkah-langkah" className="flex flex-col gap-5">
      {canResume && (
        <div className="rounded-2xl border-2 border-primary bg-surface p-4 flex flex-col gap-3">
          <p className="text-lg font-bold">
            <span aria-hidden="true">☕ </span>Terakhir kamu sampai di langkah {saved.step + 1}.
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => goTo(saved.step)} className={btnPrimary}>
              Lanjutkan dari langkah {saved.step + 1}
            </button>
            <button type="button" onClick={() => setResumeDismissed(true)} className={btnSecondary}>
              Mulai dari awal
            </button>
          </div>
        </div>
      )}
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
        {step.imageUrl ? (
          // Foto dari Dapur Admin (alamat dari Supabase Storage); ukurannya bebas, jadi pakai <img> biasa.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={step.imageUrl}
            alt={step.imageAlt}
            className="mx-auto max-h-80 w-full rounded-xl object-contain"
          />
        ) : (
          <div className="text-8xl text-center" role="img" aria-label={step.imageAlt}>
            {step.emoji}
          </div>
        )}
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
            onClick={speakStep}
            className={`${btnSecondary} self-start`}
          >
            <span aria-hidden="true">🔊&nbsp;</span>Dengarkan langkah ini
          </button>
        )}
      </div>

      <nav aria-label="Navigasi langkah" className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className={btnSecondary}
        >
          <span aria-hidden="true">←&nbsp;</span>Sebelumnya
        </button>
        {isLast ? (
          <button type="button" onClick={finish} className={btnPrimary}>
            Selesai<span aria-hidden="true">&nbsp;✓</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            className={btnPrimary}
          >
            Berikutnya<span aria-hidden="true">&nbsp;→</span>
          </button>
        )}
      </nav>
    </section>
  );
}
