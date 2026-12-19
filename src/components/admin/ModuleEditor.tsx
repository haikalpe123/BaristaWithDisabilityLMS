"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  deleteModuleAction,
  saveModuleAction,
  setModuleStatusAction,
  type ActionResult,
} from "@/app/admin/actions";
import { levelNames, type Level } from "@/content/modules";
import {
  emptyStep,
  inputToModule,
  slugify,
  statusNames,
  validateModule,
  type InputError,
  type ModuleInput,
  type ModuleStatusValue,
  type StepInput,
} from "@/lib/moduleInput";
import { readabilityHints } from "@/lib/readability";
import { btn, btnPrimary, btnSecondary, input as inputClass, label as labelClass } from "@/lib/styles";
import { getSupabase } from "@/lib/supabase";
import { StepViewer } from "../StepViewer";
import { QuizEditor } from "./QuizEditor";

type Part = 1 | 2 | 3 | 4;
const parts: { id: Part; label: string }[] = [
  { id: 1, label: "Info modul" },
  { id: 2, label: "Langkah-langkah" },
  { id: 3, label: "Kuis (opsional)" },
  { id: 4, label: "Periksa & terbitkan" },
];

const MAX_PHOTO_MB = 5;

function partOfField(field: string): Part {
  if (field.startsWith("modul-")) return 1;
  if (field.startsWith("kuis-")) return 3;
  return 2;
}

/** Atribut aksesibilitas untuk kolom isian: hubungkan bantuan, saran, dan pesan galat. */
function describedBy(id: string, opts: { help?: boolean; hints?: boolean; error?: boolean }) {
  const ids = [
    opts.error && `${id}-galat`,
    opts.help && `${id}-bantuan`,
    opts.hints && `${id}-saran`,
  ].filter(Boolean);
  return {
    "aria-describedby": ids.length ? ids.join(" ") : undefined,
    "aria-invalid": opts.error ? true : undefined,
  };
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-galat`} className="font-bold text-danger">
      <span aria-hidden="true">⚠️ </span>
      {message}
    </p>
  );
}

function Hints({ id, hints }: { id: string; hints: string[] }) {
  if (hints.length === 0) return null;
  return (
    <div id={`${id}-saran`} className="rounded-xl border-2 border-border bg-tip p-3">
      <p className="font-bold">
        <span aria-hidden="true">💡 </span>Saran ramah-baca:
      </p>
      <ul className="list-disc pl-6">
        {hints.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
    </div>
  );
}

const textarea = `${inputClass} min-h-28 py-3`;

/**
 * Formulir menulis modul, dibagi tiga bagian:
 * 1. Info modul, 2. Langkah-langkah, 3. Kuis (opsional), 4. Periksa & terbitkan.
 */
export function ModuleEditor({
  initial,
  initialStatus,
  publishedAt,
}: {
  initial: ModuleInput;
  /** `null` untuk modul baru yang belum pernah disimpan. */
  initialStatus: ModuleStatusValue | null;
  publishedAt: string | null;
}) {
  const [data, setData] = useState<ModuleInput>(initial);
  const [status, setStatus] = useState<ModuleStatusValue | null>(initialStatus);
  const [part, setPart] = useState<Part>(1);
  const [dirty, setDirty] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [errors, setErrors] = useState<InputError[]>([]);
  const [message, setMessage] = useState<ActionResult | null>(null);
  const [license, setLicense] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [uploading, setUploading] = useState<Record<string, string>>({});
  const [announcement, setAnnouncement] = useState("");
  const [pending, startTransition] = useTransition();

  const partHeadingRef = useRef<HTMLHeadingElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const isFirstPart = useRef(true);

  const slugLocked = Boolean(publishedAt);
  const errorFor = (field: string) => errors.find((e) => e.field === field)?.message;

  // Peringatan jika menutup halaman sebelum menyimpan.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Saat pindah bagian, fokus ke judul bagian itu.
  useEffect(() => {
    if (isFirstPart.current) {
      isFirstPart.current = false;
      return;
    }
    partHeadingRef.current?.focus();
  }, [part]);

  // Jika daftar galat berubah dari layar, perbarui saat isian diperbaiki.
  function revalidate(next: ModuleInput) {
    if (errors.length > 0) setErrors(validateModule(next));
  }

  function update(patch: Partial<ModuleInput>) {
    const next = { ...data, ...patch };
    if (patch.title !== undefined && !slugTouched && !slugLocked) next.slug = slugify(patch.title);
    setData(next);
    setDirty(true);
    revalidate(next);
  }

  function updateStep(key: string, patch: Partial<StepInput>) {
    update({ steps: data.steps.map((s) => (s.key === key ? { ...s, ...patch } : s)) });
  }

  function focusLater(id: string) {
    // Tunggu sebentar sampai tampilan diperbarui, baru pindahkan fokus.
    setTimeout(() => document.getElementById(id)?.focus(), 50);
  }

  function goToField(field: string) {
    setPart(partOfField(field));
    focusLater(field);
  }

  function addStep() {
    const step = emptyStep();
    update({ steps: [...data.steps, step] });
    setAnnouncement(`Langkah ${data.steps.length + 1} ditambahkan.`);
    focusLater(`langkah-${step.key}-judul`);
  }

  function moveStep(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= data.steps.length) return;
    const steps = [...data.steps];
    [steps[index], steps[target]] = [steps[target], steps[index]];
    update({ steps });
    setAnnouncement(`Langkah dipindah ke posisi ${target + 1} dari ${steps.length}.`);
    const key = steps[target].key;
    const atEdge = target === 0 || target === steps.length - 1;
    const sameButton = direction === -1 ? "naik" : "turun";
    const otherButton = direction === -1 ? "turun" : "naik";
    focusLater(`langkah-${key}-${atEdge ? otherButton : sameButton}`);
  }

  function removeStep(index: number) {
    const step = data.steps[index];
    const name = step.title.trim() ? `"${step.title.trim()}"` : `nomor ${index + 1}`;
    if (!window.confirm(`Hapus langkah ${name}? Isinya akan hilang.`)) return;
    const steps = data.steps.filter((_, i) => i !== index);
    update({ steps });
    setAnnouncement(`Langkah ${name} dihapus.`);
    const neighbour = steps[Math.max(0, index - 1)];
    focusLater(neighbour ? `langkah-${neighbour.key}-judul` : "tambah-langkah");
  }

  async function uploadPhoto(key: string, file: File, onUrl?: (url: string) => void) {
    const supabase = getSupabase();
    if (!supabase) return;
    if (!file.type.startsWith("image/")) {
      setUploading((u) => ({ ...u, [key]: "File ini bukan gambar. Pilih foto (JPG atau PNG)." }));
      return;
    }
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      setUploading((u) => ({ ...u, [key]: `Foto terlalu besar. Maksimal ${MAX_PHOTO_MB} MB.` }));
      return;
    }
    setUploading((u) => ({ ...u, [key]: "Mengunggah foto…" }));
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${data.slug || "draf"}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("modul").upload(path, file, { contentType: file.type });
    if (error) {
      setUploading((u) => ({ ...u, [key]: "Foto gagal diunggah. Coba lagi." }));
      return;
    }
    const { data: url } = supabase.storage.from("modul").getPublicUrl(path);
    if (onUrl) onUrl(url.publicUrl);
    else updateStep(key, { imageUrl: url.publicUrl });
    setUploading((u) => ({
      ...u,
      [key]: "Foto sudah diunggah. Jangan lupa isi penjelasan fotonya.",
    }));
  }

  function showResult(result: ActionResult) {
    setMessage(result);
    setTimeout(() => messageRef.current?.focus(), 50);
  }

  /** Periksa isian. Jika ada yang kurang, tampilkan daftar dan kembalikan `false`. */
  function checkComplete(): boolean {
    const found = validateModule(data);
    setErrors(found);
    if (found.length > 0) {
      setMessage(null);
      setTimeout(() => errorSummaryRef.current?.focus(), 50);
      return false;
    }
    return true;
  }

  async function save(): Promise<string | null> {
    const result = await saveModuleAction(data);
    if (!result.ok || !result.id) {
      showResult(result);
      return null;
    }
    setDirty(false);
    if (!data.id) {
      setData((d) => ({ ...d, id: result.id }));
      setStatus("draf");
      // Ganti alamat halaman ke halaman ubah modul, tanpa memuat ulang formulir.
      window.history.replaceState(null, "", `/admin/modul/${result.id}`);
    }
    return result.id;
  }

  function handleSave() {
    if (!checkComplete()) return;
    startTransition(async () => {
      const id = await save();
      if (id) {
        showResult({
          ok: true,
          message: status === "terbit" ? "Perubahan sudah disimpan dan langsung tampil." : "Draf sudah disimpan.",
        });
      }
    });
  }

  function handleStatus(next: ModuleStatusValue) {
    if (next === "terbit") {
      if (!checkComplete()) return;
      if (!license) {
        showResult({ ok: false, message: "Centang persetujuan lisensi CC BY-SA 4.0 sebelum menerbitkan." });
        return;
      }
    }
    startTransition(async () => {
      let id = data.id ?? null;
      if (next === "terbit" || dirty) {
        if (!checkComplete()) return;
        id = await save();
      }
      if (!id) return;
      const result = await setModuleStatusAction(id, next, license);
      if (result.ok) setStatus(next);
      showResult(result);
    });
  }

  function handleDelete() {
    if (!data.id) return;
    startTransition(async () => {
      const result = await deleteModuleAction(data.id!);
      if (result.ok) {
        setDirty(false);
        setDeleted(true);
      }
      showResult(result);
    });
  }

  if (deleted) {
    return (
      <div className="flex flex-col gap-4">
        <p ref={messageRef} tabIndex={-1} role="status" className="text-lg font-bold text-success">
          Modul sudah dihapus permanen.
        </p>
        <Link href="/admin/modul" className={`${btnPrimary} self-start`}>
          Kembali ke daftar modul
        </Link>
      </div>
    );
  }

  const summaryHints = readabilityHints(data.summary);
  const stepHints = data.steps.map((s) => readabilityHints(s.text));
  const hintCount = summaryHints.length + stepHints.reduce((n, h) => n + h.length, 0);
  const statusLabel = status ? statusNames[status] : "Belum disimpan";

  return (
    <div className="flex flex-col gap-6">
      {/* Pengumuman untuk pembaca layar (pindah, tambah, hapus langkah). */}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <div className="flex flex-wrap items-center gap-3 text-lg">
        <span className="font-bold">Status:</span>
        <span className="rounded-full border-2 border-muted px-3 py-1 font-bold">{statusLabel}</span>
        {dirty && (
          <span className="text-muted">
            <span aria-hidden="true">● </span>Ada perubahan yang belum disimpan
          </span>
        )}
      </div>

      {/* Bagian formulir: tiga tahap */}
      <nav aria-label="Bagian formulir">
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {parts.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setPart(p.id)}
                aria-current={part === p.id ? "step" : undefined}
                className={`flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-4 text-left font-bold cursor-pointer ${
                  part === p.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted bg-surface text-foreground hover:border-primary"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-current"
                >
                  {p.id}
                </span>
                <span>
                  <span className="sr-only">Bagian {p.id}: </span>
                  {p.label}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {errors.length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="judul-galat"
          className="rounded-2xl border-2 border-danger bg-danger-bg p-5 flex flex-col gap-2"
        >
          <h2 id="judul-galat" className="text-xl font-bold text-danger">
            <span aria-hidden="true">⚠️ </span>Ada {errors.length} hal yang perlu dilengkapi
          </h2>
          <ul className="list-disc pl-6 text-lg">
            {errors.map((e) => (
              <li key={e.field + e.message}>
                <a
                  href={`#${e.field}`}
                  onClick={(ev) => {
                    ev.preventDefault();
                    goToField(e.field);
                  }}
                  className="font-bold text-danger underline"
                >
                  {e.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {message && (
        <p
          ref={messageRef}
          tabIndex={-1}
          role={message.ok ? "status" : "alert"}
          className={`rounded-xl border-2 p-4 text-lg font-bold ${
            message.ok ? "border-success text-success bg-surface" : "border-danger text-danger bg-danger-bg"
          }`}
        >
          <span aria-hidden="true">{message.ok ? "✓ " : "⚠️ "}</span>
          {message.message}
        </p>
      )}

      {/* ---------- Bagian 1: Info modul ---------- */}
      {part === 1 && (
        <section aria-labelledby="judul-bagian" className="flex flex-col gap-5">
          <h2 ref={partHeadingRef} tabIndex={-1} id="judul-bagian" className="text-2xl font-bold">
            1. Info modul
          </h2>

          <div className="flex flex-col gap-2">
            <label htmlFor="modul-judul" className={labelClass}>
              Judul modul
            </label>
            <input
              id="modul-judul"
              type="text"
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              className={inputClass}
              {...describedBy("modul-judul", { help: true, error: Boolean(errorFor("modul-judul")) })}
            />
            <FieldError id="modul-judul" message={errorFor("modul-judul")} />
            <p id="modul-judul-bantuan" className="text-muted">
              Singkat dan jelas. Contoh: Membuat Latte.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="modul-slug" className={labelClass}>
              Alamat halaman
            </label>
            <div className="flex items-center gap-2">
              <span className="text-lg text-muted" aria-hidden="true">
                /modul/
              </span>
              <input
                id="modul-slug"
                type="text"
                value={data.slug}
                readOnly={slugLocked}
                onChange={(e) => {
                  setSlugTouched(true);
                  update({ slug: e.target.value.toLowerCase() });
                }}
                className={`${inputClass} ${slugLocked ? "opacity-80" : ""}`}
                {...describedBy("modul-slug", { help: true, error: Boolean(errorFor("modul-slug")) })}
              />
            </div>
            <FieldError id="modul-slug" message={errorFor("modul-slug")} />
            <p id="modul-slug-bantuan" className="text-muted">
              {slugLocked
                ? "Modul ini sudah pernah terbit, jadi alamatnya tidak bisa diganti (agar progres peserta tidak hilang)."
                : "Terisi otomatis dari judul. Hanya huruf kecil, angka, dan tanda hubung."}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="modul-ringkasan" className={labelClass}>
              Ringkasan
            </label>
            <textarea
              id="modul-ringkasan"
              value={data.summary}
              onChange={(e) => update({ summary: e.target.value })}
              className={textarea}
              {...describedBy("modul-ringkasan", { help: true, hints: summaryHints.length > 0 })}
            />
            <p id="modul-ringkasan-bantuan" className="text-muted">
              Satu atau dua kalimat: apa yang akan dipelajari.
            </p>
            <Hints id="modul-ringkasan" hints={summaryHints} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="modul-emoji" className={labelClass}>
                Gambar sampul (emoji)
              </label>
              <input
                id="modul-emoji"
                type="text"
                maxLength={8}
                value={data.emoji}
                onChange={(e) => update({ emoji: e.target.value })}
                className={`${inputClass} text-3xl`}
                {...describedBy("modul-emoji", { help: true })}
              />
              <p id="modul-emoji-bantuan" className="text-muted">
                Contoh: ☕ 🥛 🧼 🧁
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="modul-durasi" className={labelClass}>
                Perkiraan durasi (menit)
              </label>
              <input
                id="modul-durasi"
                type="number"
                inputMode="numeric"
                min={1}
                max={240}
                value={Number.isNaN(data.durationMinutes) ? "" : data.durationMinutes}
                onChange={(e) => update({ durationMinutes: parseInt(e.target.value, 10) })}
                className={inputClass}
                {...describedBy("modul-durasi", { error: Boolean(errorFor("modul-durasi")) })}
              />
              <FieldError id="modul-durasi" message={errorFor("modul-durasi")} />
            </div>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${labelClass} mb-2`}>Tingkat</legend>
            <div className="flex flex-wrap gap-3">
              {(Object.keys(levelNames) as Level[]).map((lvl) => (
                <label
                  key={lvl}
                  htmlFor={`modul-tingkat-${lvl}`}
                  className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 text-lg font-bold ${
                    data.level === lvl ? "border-primary" : "border-muted"
                  }`}
                >
                  <input
                    id={`modul-tingkat-${lvl}`}
                    type="radio"
                    name="modul-tingkat"
                    value={lvl}
                    checked={data.level === lvl}
                    onChange={() => update({ level: lvl })}
                    className="size-6 accent-(--primary)"
                  />
                  {levelNames[lvl]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="rounded-xl border-2 border-border p-4">
            <label htmlFor="modul-wajib" className="flex cursor-pointer items-start gap-3 text-lg">
              <input
                id="modul-wajib"
                type="checkbox"
                checked={data.requiredForCertificate}
                onChange={(e) => update({ requiredForCertificate: e.target.checked })}
                className="mt-1 size-7 shrink-0 accent-(--primary)"
                aria-describedby="modul-wajib-bantuan"
              />
              <span className="font-bold">Wajib untuk sertifikat</span>
            </label>
            <p id="modul-wajib-bantuan" className="mt-1 text-muted">
              Peserta mendapat sertifikat setelah menyelesaikan semua modul wajib. Matikan untuk
              modul tambahan atau latihan.
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setPart(2)} className={btnPrimary}>
              Lanjut ke langkah-langkah<span aria-hidden="true"> →</span>
            </button>
          </div>
        </section>
      )}

      {/* ---------- Bagian 2: Langkah-langkah ---------- */}
      {part === 2 && (
        <section aria-labelledby="judul-bagian" className="flex flex-col gap-5">
          <h2 ref={partHeadingRef} tabIndex={-1} id="judul-bagian" className="text-2xl font-bold">
            2. Langkah-langkah
          </h2>
          <p className="text-lg">
            Satu langkah = satu tindakan. Tulis kalimat pendek, seperti sedang mengajari teman di
            samping mesin kopi.
          </p>

          <ol className="flex flex-col gap-5">
            {data.steps.map((step, index) => {
              const id = `langkah-${step.key}`;
              const hints = stepHints[index];
              return (
                <li key={step.key}>
                  <fieldset className="rounded-2xl border-2 border-border bg-surface p-5 flex flex-col gap-4">
                    <legend className="px-2 text-xl font-bold">
                      Langkah {index + 1}
                      {step.title.trim() && <span className="font-normal">: {step.title.trim()}</span>}
                    </legend>

                    <div className="flex flex-col gap-2">
                      <label htmlFor={`${id}-judul`} className={labelClass}>
                        Judul langkah
                      </label>
                      <input
                        id={`${id}-judul`}
                        type="text"
                        value={step.title}
                        onChange={(e) => updateStep(step.key, { title: e.target.value })}
                        className={inputClass}
                        {...describedBy(`${id}-judul`, { error: Boolean(errorFor(`${id}-judul`)) })}
                      />
                      <FieldError id={`${id}-judul`} message={errorFor(`${id}-judul`)} />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor={`${id}-teks`} className={labelClass}>
                        Instruksi
                      </label>
                      <textarea
                        id={`${id}-teks`}
                        value={step.text}
                        onChange={(e) => updateStep(step.key, { text: e.target.value })}
                        className={textarea}
                        {...describedBy(`${id}-teks`, {
                          error: Boolean(errorFor(`${id}-teks`)),
                          hints: hints.length > 0,
                        })}
                      />
                      <FieldError id={`${id}-teks`} message={errorFor(`${id}-teks`)} />
                      <Hints id={`${id}-teks`} hints={hints} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                      <div className="flex flex-col gap-2">
                        <label htmlFor={`${id}-emoji`} className={labelClass}>
                          Emoji
                        </label>
                        <input
                          id={`${id}-emoji`}
                          type="text"
                          maxLength={8}
                          value={step.emoji}
                          onChange={(e) => updateStep(step.key, { emoji: e.target.value })}
                          className={`${inputClass} text-3xl`}
                          {...describedBy(`${id}-emoji`, { help: true })}
                        />
                        <p id={`${id}-emoji-bantuan`} className="text-sm text-muted">
                          Dipakai jika tidak ada foto.
                        </p>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label htmlFor={`${id}-foto`} className={labelClass}>
                          Foto (opsional)
                        </label>
                        {step.imageUrl && (
                          <div className="flex flex-wrap items-center gap-3">
                            {/* Gambar kecil sebagai contoh; penjelasannya ada di kolom di bawah. */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={step.imageUrl} alt="" className="h-24 w-32 rounded-lg object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                updateStep(step.key, { imageUrl: "" });
                                setUploading((u) => ({ ...u, [step.key]: "Foto dilepas dari langkah ini." }));
                              }}
                              className={btnSecondary}
                            >
                              Lepas foto<span className="sr-only"> langkah {index + 1}</span>
                            </button>
                          </div>
                        )}
                        <input
                          id={`${id}-foto`}
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void uploadPhoto(step.key, file);
                            e.target.value = "";
                          }}
                          className="min-h-14 text-lg file:mr-3 file:min-h-12 file:cursor-pointer file:rounded-lg file:border-2 file:border-muted file:bg-surface file:px-4 file:font-bold file:text-foreground"
                          {...describedBy(`${id}-foto`, { help: true, error: Boolean(errorFor(`${id}-foto`)) })}
                        />
                        <FieldError id={`${id}-foto`} message={errorFor(`${id}-foto`)} />
                        <p id={`${id}-foto-bantuan`} className="text-sm text-muted">
                          JPG atau PNG, maksimal {MAX_PHOTO_MB} MB. Foto alat dengan latar polos paling mudah dilihat.
                        </p>
                        <p role="status" className="font-bold empty:hidden">
                          {uploading[step.key]}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor={`${id}-alt`} className={labelClass}>
                        Penjelasan gambar untuk pembaca layar <span className="text-danger">(wajib)</span>
                      </label>
                      <input
                        id={`${id}-alt`}
                        type="text"
                        value={step.imageAlt}
                        onChange={(e) => updateStep(step.key, { imageAlt: e.target.value })}
                        className={inputClass}
                        {...describedBy(`${id}-alt`, { help: true, error: Boolean(errorFor(`${id}-alt`)) })}
                      />
                      <FieldError id={`${id}-alt`} message={errorFor(`${id}-alt`)} />
                      <p id={`${id}-alt-bantuan`} className="text-muted">
                        Ceritakan apa yang terlihat di gambar. Contoh: Tangan menekan tamper lurus ke
                        bawah di atas portafilter.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor={`${id}-tips`} className={labelClass}>
                        Tips keselamatan (opsional)
                      </label>
                      <input
                        id={`${id}-tips`}
                        type="text"
                        value={step.tip}
                        onChange={(e) => updateStep(step.key, { tip: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor={`${id}-video`} className={labelClass}>
                        Alamat video BISINDO (opsional)
                      </label>
                      <input
                        id={`${id}-video`}
                        type="url"
                        inputMode="url"
                        placeholder="https://"
                        value={step.videoBisindoUrl}
                        onChange={(e) => updateStep(step.key, { videoBisindoUrl: e.target.value })}
                        className={inputClass}
                        {...describedBy(`${id}-video`, { error: Boolean(errorFor(`${id}-video`)) })}
                      />
                      <FieldError id={`${id}-video`} message={errorFor(`${id}-video`)} />
                    </div>

                    <div className="flex flex-wrap gap-3 border-t-2 border-border pt-4">
                      <button
                        id={`${id}-naik`}
                        type="button"
                        onClick={() => moveStep(index, -1)}
                        disabled={index === 0}
                        className={btnSecondary}
                      >
                        <span aria-hidden="true">↑</span>Naikkan<span className="sr-only"> langkah {index + 1}</span>
                      </button>
                      <button
                        id={`${id}-turun`}
                        type="button"
                        onClick={() => moveStep(index, 1)}
                        disabled={index === data.steps.length - 1}
                        className={btnSecondary}
                      >
                        <span aria-hidden="true">↓</span>Turunkan<span className="sr-only"> langkah {index + 1}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStep(index)}
                        className={`${btnSecondary} sm:ml-auto`}
                      >
                        <span aria-hidden="true">🗑</span>Hapus<span className="sr-only"> langkah {index + 1}</span>
                      </button>
                    </div>
                  </fieldset>
                </li>
              );
            })}
          </ol>

          <button id="tambah-langkah" type="button" onClick={addStep} className={`${btnSecondary} self-start`}>
            <span aria-hidden="true">＋</span>Tambah langkah
          </button>
          <FieldError id="tambah-langkah" message={errorFor("tambah-langkah")} />

          <div className="flex flex-wrap justify-between gap-3">
            <button type="button" onClick={() => setPart(1)} className={btnSecondary}>
              <span aria-hidden="true">← </span>Kembali ke info modul
            </button>
            <button type="button" onClick={() => setPart(3)} className={btnPrimary}>
              Lanjut ke kuis<span aria-hidden="true"> →</span>
            </button>
          </div>
        </section>
      )}

      {/* ---------- Bagian 3: Kuis (opsional) ---------- */}
      {part === 3 && (
        <section aria-labelledby="judul-bagian" className="flex flex-col gap-5">
          <h2 ref={partHeadingRef} tabIndex={-1} id="judul-bagian" className="text-2xl font-bold">
            3. Kuis (opsional)
          </h2>
          <QuizEditor
            quiz={data.quiz}
            onChange={(quiz) => update({ quiz })}
            errorFor={errorFor}
            announce={setAnnouncement}
            focusLater={focusLater}
            uploadPhoto={(key, file, onUrl) => void uploadPhoto(key, file, onUrl)}
            uploadStatus={uploading}
            clearStatus={(key, message) => setUploading((u) => ({ ...u, [key]: message }))}
          />
          <div className="flex flex-wrap justify-between gap-3">
            <button type="button" onClick={() => setPart(2)} className={btnSecondary}>
              <span aria-hidden="true">← </span>Kembali ke langkah-langkah
            </button>
            <button type="button" onClick={() => setPart(4)} className={btnPrimary}>
              Lanjut periksa<span aria-hidden="true"> →</span>
            </button>
          </div>
        </section>
      )}

      {/* ---------- Bagian 4: Periksa & terbitkan ---------- */}
      {part === 4 && (
        <section aria-labelledby="judul-bagian" className="flex flex-col gap-5">
          <h2 ref={partHeadingRef} tabIndex={-1} id="judul-bagian" className="text-2xl font-bold">
            4. Periksa & terbitkan
          </h2>

          <div className="rounded-2xl border-2 border-border bg-surface p-5 flex flex-col gap-2 text-lg">
            {validateModule(data).length === 0 ? (
              <p className="font-bold text-success">
                <span aria-hidden="true">✓ </span>Semua isian wajib sudah lengkap.
              </p>
            ) : (
              <p className="font-bold text-danger">
                <span aria-hidden="true">⚠️ </span>Masih ada {validateModule(data).length} isian wajib yang
                kosong atau belum benar. Tekan &quot;Simpan&quot; untuk melihat daftarnya.
              </p>
            )}
            <p>
              <span aria-hidden="true">💡 </span>
              {hintCount === 0
                ? "Tidak ada saran ramah-baca. Bahasanya sudah sederhana."
                : `${hintCount} saran ramah-baca (tidak wajib).`}
            </p>
            {hintCount > 0 && (
              <ul className="list-disc pl-6">
                {summaryHints.length > 0 && (
                  <li>
                    <a
                      href="#modul-ringkasan"
                      onClick={(e) => {
                        e.preventDefault();
                        goToField("modul-ringkasan");
                      }}
                      className="font-bold text-primary underline"
                    >
                      Ringkasan: {summaryHints.length} saran
                    </a>
                  </li>
                )}
                {data.steps.map((s, i) =>
                  stepHints[i].length > 0 ? (
                    <li key={s.key}>
                      <a
                        href={`#langkah-${s.key}-teks`}
                        onClick={(e) => {
                          e.preventDefault();
                          goToField(`langkah-${s.key}-teks`);
                        }}
                        className="font-bold text-primary underline"
                      >
                        Langkah {i + 1}: {stepHints[i].length} saran
                      </a>
                    </li>
                  ) : null,
                )}
              </ul>
            )}
            <p>
              Jumlah langkah: <strong>{data.steps.length}</strong> · Soal kuis:{" "}
              <strong>{data.quiz.length}</strong> ·{" "}
              {data.requiredForCertificate ? "Wajib untuk sertifikat" : "Tidak wajib untuk sertifikat"}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              aria-expanded={showPreview}
              aria-controls="pratinjau-modul"
              onClick={() => setShowPreview((v) => !v)}
              className={`${btnSecondary} self-start`}
            >
              <span aria-hidden="true">👁 </span>
              {showPreview ? "Tutup pratinjau" : "Lihat pratinjau"}
            </button>
            <div id="pratinjau-modul" hidden={!showPreview}>
              {showPreview && (
                <section
                  aria-label="Pratinjau modul seperti yang dilihat peserta"
                  className="rounded-2xl border-4 border-dashed border-primary bg-background p-4 flex flex-col gap-4"
                >
                  <p className="text-muted">
                    Ini tampilan untuk peserta. Coba juga tombol <strong>Tampilan</strong> di atas
                    (huruf besar dan kontras tinggi) untuk memeriksa.
                  </p>
                  <p className="text-2xl font-bold">
                    <span aria-hidden="true">{data.emoji} </span>
                    {data.title || "(Judul belum diisi)"}
                  </p>
                  <StepViewer module={inputToModule(data)} preview />
                </section>
              )}
            </div>
          </div>

          {status !== "terbit" && status !== "arsip" && (
            <div className="rounded-2xl border-2 border-border bg-tip p-5">
              <label htmlFor="setuju-lisensi" className="flex cursor-pointer items-start gap-3 text-lg">
                <input
                  id="setuju-lisensi"
                  type="checkbox"
                  checked={license}
                  onChange={(e) => setLicense(e.target.checked)}
                  className="mt-1 size-7 shrink-0 accent-(--primary)"
                />
                <span>
                  Saya setuju materi ini dirilis dengan lisensi{" "}
                  <a
                    href="https://creativecommons.org/licenses/by-sa/4.0/deed.id"
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-primary underline"
                  >
                    CC BY-SA 4.0<span className="sr-only"> (buka di tab baru)</span>
                  </a>
                  : orang lain boleh memakai dan mengubahnya, dengan menyebut sumber dan membagikan
                  dengan lisensi yang sama.
                </span>
              </label>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {status === "terbit" ? (
              <>
                <button type="button" onClick={handleSave} disabled={pending} className={btnPrimary}>
                  {pending ? "Menyimpan…" : "Simpan perubahan"}
                </button>
                <button type="button" onClick={() => handleStatus("draf")} disabled={pending} className={btnSecondary}>
                  Jadikan draf lagi
                </button>
              </>
            ) : status === "arsip" ? (
              <button type="button" onClick={() => handleStatus("draf")} disabled={pending} className={btnPrimary}>
                Kembalikan ke draf
              </button>
            ) : (
              <>
                <button type="button" onClick={() => handleStatus("terbit")} disabled={pending} className={btnPrimary}>
                  <span aria-hidden="true">🚀</span>
                  {pending ? "Memproses…" : "Terbitkan"}
                </button>
                <button type="button" onClick={handleSave} disabled={pending} className={btnSecondary}>
                  Simpan draf
                </button>
              </>
            )}
            {status && status !== "arsip" && (
              <button type="button" onClick={() => handleStatus("arsip")} disabled={pending} className={btnSecondary}>
                <span aria-hidden="true">🗄</span>Arsipkan
              </button>
            )}
          </div>

          {data.id && (
            <section aria-labelledby="judul-hapus" className="rounded-2xl border-2 border-danger p-5 flex flex-col gap-3">
              <h3 id="judul-hapus" className="text-xl font-bold">
                Hapus modul
              </h3>
              <p className="text-lg">
                Lebih aman memakai <strong>Arsipkan</strong>: modul disembunyikan tapi bisa
                dikembalikan. Hapus permanen tidak bisa dibatalkan.
              </p>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(true);
                    focusLater("batal-hapus");
                  }}
                  className={`${btnSecondary} self-start`}
                >
                  Hapus permanen…
                </button>
              ) : (
                <div role="group" aria-labelledby="tanya-hapus" className="flex flex-col gap-3">
                  <p id="tanya-hapus" className="text-lg font-bold text-danger">
                    Yakin hapus &quot;{data.title}&quot; selamanya? Semua langkah dan fotonya ikut terhapus.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button id="batal-hapus" type="button" onClick={() => setConfirmDelete(false)} className={btnSecondary}>
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={pending}
                      className={`${btn} border-danger bg-danger text-danger-bg`}
                    >
                      Ya, hapus permanen
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          <button type="button" onClick={() => setPart(3)} className={`${btnSecondary} self-start`}>
            <span aria-hidden="true">← </span>Kembali ke kuis
          </button>
        </section>
      )}
    </div>
  );
}
