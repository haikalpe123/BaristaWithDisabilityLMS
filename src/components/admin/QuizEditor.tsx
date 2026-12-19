"use client";

import {
  emptyOption,
  emptyQuestion,
  MAX_OPTIONS,
  MIN_OPTIONS,
  type QuizInput,
  type QuizOptionInput,
} from "@/lib/moduleInput";
import { btnSecondary, input as inputClass, label as labelClass } from "@/lib/styles";

type Props = {
  quiz: QuizInput[];
  onChange: (quiz: QuizInput[]) => void;
  errorFor: (field: string) => string | undefined;
  announce: (message: string) => void;
  focusLater: (id: string) => void;
  uploadPhoto: (statusKey: string, file: File, onUrl: (url: string) => void) => void;
  uploadStatus: Record<string, string>;
  clearStatus: (statusKey: string, message: string) => void;
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-galat`} className="font-bold text-danger">
      <span aria-hidden="true">⚠️ </span>
      {message}
    </p>
  );
}

function aria(id: string, error?: string, helpId?: string) {
  const ids = [error && `${id}-galat`, helpId].filter(Boolean);
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": ids.length ? ids.join(" ") : undefined,
  };
}

const letter = (i: number) => String.fromCharCode(65 + i);

// Bagian "Kuis" di formulir modul: soal pilihan ganda bergambar (opsional).
export function QuizEditor({
  quiz,
  onChange,
  errorFor,
  announce,
  focusLater,
  uploadPhoto,
  uploadStatus,
  clearStatus,
}: Props) {
  function updateQuestion(key: string, patch: Partial<QuizInput>) {
    onChange(quiz.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  }

  function updateOption(qKey: string, oKey: string, patch: Partial<QuizOptionInput>) {
    onChange(
      quiz.map((q) =>
        q.key !== qKey
          ? q
          : {
              ...q,
              options: q.options.map((o) =>
                // Hanya satu jawaban benar: memilih satu membatalkan yang lain.
                o.key === oKey
                  ? { ...o, ...patch }
                  : patch.correct
                    ? { ...o, correct: false }
                    : o,
              ),
            },
      ),
    );
  }

  function addQuestion() {
    const q = emptyQuestion();
    onChange([...quiz, q]);
    announce(`Soal ${quiz.length + 1} ditambahkan.`);
    focusLater(`kuis-${q.key}-soal`);
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= quiz.length) return;
    const next = [...quiz];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    announce(`Soal dipindah ke posisi ${target + 1} dari ${next.length}.`);
    const atEdge = target === 0 || target === next.length - 1;
    const button = direction === -1 ? (atEdge ? "turun" : "naik") : atEdge ? "naik" : "turun";
    focusLater(`kuis-${next[target].key}-${button}`);
  }

  function removeQuestion(index: number) {
    if (!window.confirm(`Hapus soal nomor ${index + 1}?`)) return;
    const next = quiz.filter((_, i) => i !== index);
    onChange(next);
    announce(`Soal nomor ${index + 1} dihapus.`);
    const neighbour = next[Math.max(0, index - 1)];
    focusLater(neighbour ? `kuis-${neighbour.key}-soal` : "tambah-soal");
  }

  function addOption(q: QuizInput) {
    const option = emptyOption();
    updateQuestion(q.key, { options: [...q.options, option] });
    announce(`Pilihan ${letter(q.options.length)} ditambahkan.`);
    focusLater(`kuis-${q.key}-${option.key}-teks`);
  }

  function removeOption(q: QuizInput, index: number) {
    const removed = q.options[index];
    let options = q.options.filter((_, i) => i !== index);
    // Jika jawaban benar dihapus, jadikan pilihan pertama sebagai jawaban benar.
    if (removed.correct && options.length > 0) options = options.map((o, i) => ({ ...o, correct: i === 0 }));
    updateQuestion(q.key, { options });
    announce(`Pilihan ${letter(index)} dihapus.`);
    focusLater(`kuis-${q.key}-tambah`);
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-lg">
        Kuis membantu peserta mengecek pemahaman. Kuis <strong>tidak wajib</strong>. Setiap soal
        punya {MIN_OPTIONS} sampai {MAX_OPTIONS} pilihan bergambar, dan satu jawaban benar. Tidak ada
        batas waktu dan peserta boleh mengulang.
      </p>

      {quiz.length === 0 && <p className="text-lg text-muted">Belum ada soal kuis untuk modul ini.</p>}

      <ol className="flex flex-col gap-5">
        {quiz.map((q, qi) => {
          const qid = `kuis-${q.key}`;
          return (
            <li key={q.key}>
              <fieldset className="rounded-2xl border-2 border-border bg-surface p-5 flex flex-col gap-4">
                <legend className="px-2 text-xl font-bold">Soal {qi + 1}</legend>

                <div className="flex flex-col gap-2">
                  <label htmlFor={`${qid}-soal`} className={labelClass}>
                    Pertanyaan
                  </label>
                  <input
                    id={`${qid}-soal`}
                    type="text"
                    value={q.question}
                    onChange={(e) => updateQuestion(q.key, { question: e.target.value })}
                    className={inputClass}
                    {...aria(`${qid}-soal`, errorFor(`${qid}-soal`), `${qid}-soal-bantuan`)}
                  />
                  <FieldError id={`${qid}-soal`} message={errorFor(`${qid}-soal`)} />
                  <p id={`${qid}-soal-bantuan`} className="text-muted">
                    Pendek dan jelas. Contoh: Berapa gram kopi untuk satu espresso?
                  </p>
                </div>

                <fieldset className="flex flex-col gap-3">
                  <legend className={`${labelClass} mb-1`}>Pilihan jawaban</legend>
                  {q.options.map((o, oi) => {
                    const oid = `${qid}-${o.key}`;
                    const statusKey = `${q.key}-${o.key}`;
                    return (
                      <div
                        key={o.key}
                        className={`rounded-xl border-2 p-4 flex flex-col gap-3 ${o.correct ? "border-success" : "border-muted"}`}
                      >
                        <p className="font-bold">Pilihan {letter(oi)}</p>
                        <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
                          <div className="flex flex-col gap-1">
                            <label htmlFor={`${oid}-teks`} className="font-bold">
                              Teks jawaban
                            </label>
                            <input
                              id={`${oid}-teks`}
                              type="text"
                              value={o.label}
                              onChange={(e) => updateOption(q.key, o.key, { label: e.target.value })}
                              className={inputClass}
                              {...aria(`${oid}-teks`, errorFor(`${oid}-teks`))}
                            />
                            <FieldError id={`${oid}-teks`} message={errorFor(`${oid}-teks`)} />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label htmlFor={`${oid}-emoji`} className="font-bold">
                              Emoji
                            </label>
                            <input
                              id={`${oid}-emoji`}
                              type="text"
                              maxLength={8}
                              value={o.emoji}
                              onChange={(e) => updateOption(q.key, o.key, { emoji: e.target.value })}
                              className={`${inputClass} text-3xl`}
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor={`${oid}-foto`} className="font-bold">
                            Foto (opsional, menggantikan emoji)
                          </label>
                          {o.imageUrl && (
                            <div className="flex flex-wrap items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={o.imageUrl} alt="" className="h-20 w-28 rounded-lg object-cover" />
                              <button
                                type="button"
                                onClick={() => {
                                  updateOption(q.key, o.key, { imageUrl: "" });
                                  clearStatus(statusKey, "Foto dilepas dari pilihan ini.");
                                }}
                                className={btnSecondary}
                              >
                                Lepas foto<span className="sr-only"> pilihan {letter(oi)}</span>
                              </button>
                            </div>
                          )}
                          <input
                            id={`${oid}-foto`}
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                uploadPhoto(statusKey, file, (url) =>
                                  updateOption(q.key, o.key, { imageUrl: url }),
                                );
                              }
                              e.target.value = "";
                            }}
                            className="min-h-14 text-lg file:mr-3 file:min-h-12 file:cursor-pointer file:rounded-lg file:border-2 file:border-muted file:bg-surface file:px-4 file:font-bold file:text-foreground"
                          />
                          <p role="status" className="font-bold empty:hidden">
                            {uploadStatus[statusKey]}
                          </p>
                        </div>

                        {o.imageUrl && (
                          <div className="flex flex-col gap-1">
                            <label htmlFor={`${oid}-alt`} className="font-bold">
                              Penjelasan foto untuk pembaca layar <span className="text-danger">(wajib)</span>
                            </label>
                            <input
                              id={`${oid}-alt`}
                              type="text"
                              value={o.imageAlt}
                              onChange={(e) => updateOption(q.key, o.key, { imageAlt: e.target.value })}
                              className={inputClass}
                              {...aria(`${oid}-alt`, errorFor(`${oid}-alt`))}
                            />
                            <FieldError id={`${oid}-alt`} message={errorFor(`${oid}-alt`)} />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label
                            htmlFor={`${oid}-benar`}
                            className="flex min-h-12 cursor-pointer items-center gap-3 text-lg font-bold"
                          >
                            <input
                              id={`${oid}-benar`}
                              type="radio"
                              name={`${qid}-benar`}
                              checked={o.correct}
                              onChange={() => updateOption(q.key, o.key, { correct: true })}
                              className="size-6 accent-(--primary)"
                              {...aria(`${oid}-benar`, errorFor(`${oid}-benar`))}
                            />
                            Ini jawaban yang benar
                          </label>
                          {q.options.length > MIN_OPTIONS && (
                            <button type="button" onClick={() => removeOption(q, oi)} className={btnSecondary}>
                              <span aria-hidden="true">🗑</span>Hapus pilihan {letter(oi)}
                            </button>
                          )}
                        </div>
                        <FieldError id={`${oid}-benar`} message={errorFor(`${oid}-benar`)} />
                      </div>
                    );
                  })}
                  {q.options.length < MAX_OPTIONS ? (
                    <button
                      id={`${qid}-tambah`}
                      type="button"
                      onClick={() => addOption(q)}
                      className={`${btnSecondary} self-start`}
                    >
                      <span aria-hidden="true">＋</span>Tambah pilihan
                    </button>
                  ) : (
                    <p id={`${qid}-tambah`} tabIndex={-1} className="text-muted">
                      Sudah {MAX_OPTIONS} pilihan (paling banyak).
                    </p>
                  )}
                  <FieldError id={`${qid}-tambah`} message={errorFor(`${qid}-tambah`)} />
                </fieldset>

                <div className="flex flex-col gap-2">
                  <label htmlFor={`${qid}-penjelasan`} className={labelClass}>
                    Penjelasan setelah menjawab (opsional)
                  </label>
                  <input
                    id={`${qid}-penjelasan`}
                    type="text"
                    value={q.explanation}
                    onChange={(e) => updateQuestion(q.key, { explanation: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-wrap gap-3 border-t-2 border-border pt-4">
                  <button
                    id={`${qid}-naik`}
                    type="button"
                    onClick={() => moveQuestion(qi, -1)}
                    disabled={qi === 0}
                    className={btnSecondary}
                  >
                    <span aria-hidden="true">↑</span>Naikkan<span className="sr-only"> soal {qi + 1}</span>
                  </button>
                  <button
                    id={`${qid}-turun`}
                    type="button"
                    onClick={() => moveQuestion(qi, 1)}
                    disabled={qi === quiz.length - 1}
                    className={btnSecondary}
                  >
                    <span aria-hidden="true">↓</span>Turunkan<span className="sr-only"> soal {qi + 1}</span>
                  </button>
                  <button type="button" onClick={() => removeQuestion(qi)} className={`${btnSecondary} sm:ml-auto`}>
                    <span aria-hidden="true">🗑</span>Hapus<span className="sr-only"> soal {qi + 1}</span>
                  </button>
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>

      <button id="tambah-soal" type="button" onClick={addQuestion} className={`${btnSecondary} self-start`}>
        <span aria-hidden="true">＋</span>Tambah soal kuis
      </button>
    </div>
  );
}
