"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { Module } from "@/content/modules";
import { recordQuizResult } from "@/lib/progress";
import { canSpeak, speak, stopSpeaking } from "@/lib/speech";
import { btnPrimary, btnSecondary } from "@/lib/styles";
import { CoffeeCup } from "./CoffeeCup";

const noSubscribe = () => () => {};

function resultMessage(score: number, total: number) {
  if (score === total) return "Sempurna! Semua jawabanmu benar.";
  if (score >= total / 2) return "Bagus! Kamu sudah paham sebagian besar materi.";
  return "Tidak apa-apa. Baca lagi materinya pelan-pelan, lalu coba lagi.";
}

/**
 * Kuis bergambar: satu soal per layar, pilihan besar dengan gambar,
 * tanpa batas waktu, boleh diulang, dan tanpa hukuman.
 * `preview`: dipakai di Dapur Admin, hasil tidak disimpan.
 */
export function QuizPlayer({
  module,
  onExit,
  preview = false,
}: {
  module: Module;
  onExit: () => void;
  preview?: boolean;
}) {
  const questions = module.quiz ?? [];
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [newBest, setNewBest] = useState(false);
  const [hint, setHint] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const groupName = useId();
  const speechAvailable = useSyncExternalStore(noSubscribe, canSpeak, () => false);

  const question = questions[index];
  const total = questions.length;
  const correctIndex = question?.options.findIndex((o) => o.correct) ?? -1;

  // Fokus ke judul setiap kali soal berganti atau hasil muncul.
  useEffect(() => {
    stopSpeaking();
    headingRef.current?.focus();
  }, [index, finished]);
  useEffect(() => () => stopSpeaking(), []);

  function check() {
    if (choice === null) {
      setHint("Pilih satu jawaban dulu.");
      return;
    }
    setHint("");
    setChecked(true);
    if (choice === correctIndex) setScore((s) => s + 1);
    setTimeout(() => feedbackRef.current?.focus(), 50);
  }

  function next() {
    if (index + 1 < total) {
      setIndex(index + 1);
      setChoice(null);
      setChecked(false);
      return;
    }
    if (!preview) setNewBest(recordQuizResult(module.slug, score, total));
    setFinished(true);
  }

  function restart() {
    setIndex(0);
    setChoice(null);
    setChecked(false);
    setScore(0);
    setFinished(false);
    setNewBest(false);
  }

  if (total === 0) return null;

  if (finished) {
    return (
      <section className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col items-center gap-4 text-center">
        <CoffeeCup fraction={score / total} size={120} />
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold">
          Kamu menjawab {score} dari {total} dengan benar
        </h2>
        <p className="text-lg">{resultMessage(score, total)}</p>
        {newBest && score > 0 && (
          <p className="text-lg font-bold text-success">
            <span aria-hidden="true">⭐ </span>Nilai terbaikmu sudah disimpan.
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={restart} className={btnSecondary}>
            <span aria-hidden="true">↻</span>Ulangi kuis
          </button>
          <button type="button" onClick={onExit} className={btnPrimary}>
            Selesai
          </button>
        </div>
      </section>
    );
  }

  const isCorrect = checked && choice === correctIndex;

  return (
    <section aria-labelledby="judul-kuis" className="flex flex-col gap-5">
      <div>
        <h2 id="judul-kuis" ref={headingRef} tabIndex={-1} className="text-2xl font-bold">
          <span aria-hidden="true">📝 </span>Kuis: soal {index + 1} dari {total}
        </h2>
        <progress value={index + (checked ? 1 : 0)} max={total} aria-hidden="true" className="progress-cup mt-2 h-3 w-full" />
      </div>

      <fieldset className="rounded-2xl border-2 border-border bg-surface p-5 flex flex-col gap-4">
        <legend className="px-2 text-2xl font-bold">{question.question}</legend>

        {speechAvailable && (
          <button
            type="button"
            onClick={() =>
              speak([
                question.question,
                ...question.options.map((o, i) => `Pilihan ${i + 1}: ${o.label}`),
              ])
            }
            className={`${btnSecondary} self-start`}
          >
            <span aria-hidden="true">🔊</span>Dengarkan soal
          </button>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {question.options.map((option, i) => {
            const selected = choice === i;
            const showCorrect = checked && i === correctIndex;
            const showWrongPick = checked && selected && i !== correctIndex;
            return (
              <label
                key={i}
                htmlFor={`${groupName}-${i}`}
                className={`quiz-option flex min-h-24 cursor-pointer items-center gap-4 rounded-2xl border-4 p-4 text-xl font-bold ${
                  showCorrect
                    ? "border-success"
                    : showWrongPick
                      ? "border-danger"
                      : selected
                        ? "border-primary"
                        : "border-muted"
                } ${checked ? "cursor-default" : ""}`}
              >
                <input
                  id={`${groupName}-${i}`}
                  type="radio"
                  name={groupName}
                  checked={selected}
                  disabled={checked}
                  onChange={() => {
                    setChoice(i);
                    setHint("");
                  }}
                  className="size-6 shrink-0 accent-(--primary)"
                />
                {option.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={option.imageUrl}
                    alt={option.imageAlt ?? ""}
                    className="size-20 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <span className="text-5xl" aria-hidden="true">
                    {option.emoji}
                  </span>
                )}
                <span className="flex flex-col">
                  {option.label}
                  {showCorrect && (
                    <span className="text-base text-success">
                      <span aria-hidden="true">✓ </span>Jawaban benar
                    </span>
                  )}
                  {showWrongPick && <span className="text-base text-danger">Pilihanmu</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {hint && (
        <p role="alert" className="text-lg font-bold text-danger">
          {hint}
        </p>
      )}

      {checked && (
        <div
          ref={feedbackRef}
          tabIndex={-1}
          role="status"
          className={`rounded-2xl border-2 p-5 text-lg ${isCorrect ? "border-success" : "border-primary"} bg-surface`}
        >
          <p className={`text-xl font-bold ${isCorrect ? "text-success" : "text-foreground"}`}>
            {isCorrect ? (
              <>
                <span aria-hidden="true">🎉 </span>Benar! Hebat.
              </>
            ) : (
              <>
                <span aria-hidden="true">💡 </span>Belum tepat. Jawaban yang benar: {question.options[correctIndex]?.label}.
              </>
            )}
          </p>
          {question.explanation && <p className="mt-2">{question.explanation}</p>}
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <button type="button" onClick={onExit} className={btnSecondary}>
          Keluar dari kuis
        </button>
        {checked ? (
          <button type="button" onClick={next} className={btnPrimary}>
            {index + 1 < total ? (
              <>
                Soal berikutnya<span aria-hidden="true"> →</span>
              </>
            ) : (
              "Lihat hasil"
            )}
          </button>
        ) : (
          <button type="button" onClick={check} className={btnPrimary}>
            Periksa jawaban
          </button>
        )}
      </div>
    </section>
  );
}
