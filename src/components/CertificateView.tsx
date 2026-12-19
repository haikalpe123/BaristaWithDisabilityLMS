"use client";

import Link from "next/link";
import { useState } from "react";
import { certificateStatus } from "@/lib/certificate";
import { formatDate } from "@/lib/format";
import { btnPrimary, btnSecondary, input, label } from "@/lib/styles";
import { useProgress } from "@/lib/useProgress";
import { useAuth } from "./AuthProvider";
import { useModules } from "./ModulesProvider";

/** Gambar celemek (hiasan). */
function Apron() {
  return (
    <svg viewBox="0 0 120 140" width="96" height="112" aria-hidden="true" focusable="false">
      <path d="M38 8 h44 v26 l26 10 v86 a6 6 0 0 1 -6 6 h-84 a6 6 0 0 1 -6 -6 v-86 l26 -10 Z" fill="var(--primary)" />
      <path d="M38 8 q22 -10 44 0" fill="none" stroke="var(--foreground)" strokeWidth="4" />
      <rect x="40" y="70" width="40" height="28" rx="4" fill="var(--surface)" />
      <path d="M52 84 h16" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="60" cy="40" r="10" fill="var(--surface)" />
      <path d="M55 40 l4 4 l7 -8" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// Sertifikat penyelesaian: "Celemek Kehormatan".
// Ditulis sebagai teks biasa (bukan gambar), jadi terbaca pembaca layar dan bisa dicetak / disimpan PDF.
export function CertificateView() {
  const { configured, loading, profile } = useAuth();
  const progress = useProgress();
  const modules = useModules();
  const [typedName, setTypedName] = useState("");

  if (!progress.ready || loading) {
    return (
      <p role="status" className="text-lg">
        Memuat sertifikat…
      </p>
    );
  }

  if (configured && !profile) {
    return (
      <div className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-4">
        <p className="text-lg">
          Sertifikat diberikan atas nama peserta. Masuk atau daftar dulu, lalu selesaikan semua
          modul wajib.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/masuk" className={btnPrimary}>
            Masuk
          </Link>
          <Link href="/daftar" className={btnSecondary}>
            Daftar gratis
          </Link>
        </div>
      </div>
    );
  }

  const status = certificateStatus(progress, modules);

  if (!status.eligible) {
    return (
      <div className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-4">
        <p className="text-xl font-bold">
          {status.required.length === 0
            ? "Belum ada modul wajib untuk sertifikat."
            : `Tinggal ${status.remaining.length} modul wajib lagi menuju sertifikatmu.`}
        </p>
        {status.remaining.length > 0 && (
          <ul className="flex flex-col gap-2 text-lg">
            {status.remaining.map((m) => (
              <li key={m.slug}>
                <Link href={`/modul/${m.slug}`} className="font-bold text-primary underline">
                  <span aria-hidden="true">{m.emoji} </span>
                  {m.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const name = profile?.fullName ?? typedName.trim();
  const done = status.required;

  return (
    <div className="flex flex-col gap-6">
      {!configured && (
        <div className="no-print flex flex-col gap-2">
          <label htmlFor="nama-sertifikat" className={label}>
            Nama di sertifikat
          </label>
          <input
            id="nama-sertifikat"
            type="text"
            autoComplete="name"
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            className={input}
          />
        </div>
      )}

      <article
        aria-labelledby="judul-sertifikat"
        className="certificate rounded-3xl border-8 border-double border-primary bg-surface p-8 text-center flex flex-col items-center gap-4"
      >
        <Apron />
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-muted">Sertifikat penyelesaian</p>
        <h2 id="judul-sertifikat" className="text-3xl font-bold text-primary">
          Celemek Kehormatan SeduhSetara
        </h2>
        <p className="text-lg">Diberikan dengan bangga kepada</p>
        <p className="border-b-4 border-primary px-6 pb-1 text-4xl font-bold">{name || "(isi namamu di atas)"}</p>
        <p className="text-lg">yang telah menyelesaikan pelatihan barista inklusif:</p>
        <ul className="flex flex-col gap-1 text-lg">
          {done.map((m) => (
            <li key={m.slug}>
              <span aria-hidden="true">{m.emoji} </span>
              <strong>{m.title}</strong>
              {progress.completed[m.slug] && (
                <span className="text-muted"> ({formatDate(progress.completed[m.slug])})</span>
              )}
            </li>
          ))}
        </ul>
        {status.date && <p className="text-lg">Tanggal: {formatDate(status.date)}</p>}
        <p className="mt-2 text-sm text-muted">SeduhSetara · Pelatihan Barista Inklusif</p>
      </article>

      <div className="no-print flex flex-wrap gap-3">
        <button type="button" onClick={() => window.print()} className={btnPrimary}>
          <span aria-hidden="true">🖨</span>Cetak atau simpan PDF
        </button>
        <Link href="/progres" className={btnSecondary}>
          Kembali ke Progres Saya
        </Link>
      </div>
      <p className="no-print text-muted">
        Untuk menyimpan sebagai PDF, pilih &quot;Simpan sebagai PDF&quot; di jendela cetak.
      </p>
    </div>
  );
}

/** Kartu kecil di halaman Progres Saya: sudah dapat sertifikat, atau berapa modul lagi. */
export function CertificateTeaser() {
  const { configured, profile } = useAuth();
  const progress = useProgress();
  const modules = useModules();
  const status = certificateStatus(progress, modules);
  if (!progress.ready || status.required.length === 0) return null;
  if (configured && !profile) return null;

  return (
    <section
      aria-labelledby="judul-sertifikat-ringkas"
      className={`rounded-2xl border-2 p-5 flex flex-wrap items-center gap-4 ${
        status.eligible ? "border-primary bg-tip" : "border-border bg-surface"
      }`}
    >
      <span className="text-5xl" aria-hidden="true">
        🎓
      </span>
      <div className="flex flex-1 flex-col gap-1 min-w-48">
        <h2 id="judul-sertifikat-ringkas" className="text-xl font-bold">
          {status.eligible ? "Sertifikatmu sudah siap!" : "Menuju sertifikat"}
        </h2>
        <p className="text-lg">
          {status.eligible
            ? "Kamu sudah menyelesaikan semua modul wajib."
            : `${status.required.length - status.remaining.length} dari ${status.required.length} modul wajib selesai.`}
        </p>
      </div>
      <Link href="/sertifikat" className={status.eligible ? btnPrimary : btnSecondary}>
        {status.eligible ? "Lihat sertifikat" : "Lihat syaratnya"}
      </Link>
    </section>
  );
}
