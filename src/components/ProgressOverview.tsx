"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { btnPrimary, btnSecondary } from "@/lib/styles";
import { formatDate, moduleStatus, useProgress } from "@/lib/useProgress";
import { useAuth } from "./AuthProvider";
import { CertificateTeaser } from "./CertificateView";
import { CoffeeCup } from "./CoffeeCup";
import { useModules } from "./ModulesProvider";
import { ContinueCard } from "./ContinueCard";
import { WELCOME_KEY } from "./LoginForm";
import { StampCard } from "./StampCard";

function encouragement(done: number, total: number) {
  if (done === 0) return "Cangkirmu masih kosong. Ayo mulai materi pertamamu!";
  if (done >= total) return "Cangkirmu penuh! Semua materi sudah selesai. Hebat sekali!";
  return "Cangkirmu mulai terisi. Pelan-pelan saja, terus semangat!";
}

// Halaman Progres Saya: cangkir progres, lanjutkan belajar, kartu stempel, status tiap materi.
// Pengunjung melihat progres di perangkat ini; peserta melihat progres akunnya.
export function ProgressOverview() {
  const { configured, loading, profile } = useAuth();
  const progress = useProgress();
  const modules = useModules();
  const total = modules.length;
  const doneCount = modules.filter((m) => m.slug in progress.completed).length;
  // Kartu stempel untuk peserta yang masuk. Jika situs tidak memakai login, untuk semua.
  const showStamps = !configured || Boolean(profile);

  // Pesan sambutan setelah masuk (ditampilkan sekali saja).
  const [welcome, setWelcome] = useState<string | null>(null);
  const welcomeRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const message = sessionStorage.getItem(WELCOME_KEY);
    if (!message) return;
    sessionStorage.removeItem(WELCOME_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage hanya ada di browser
    setWelcome(message);
  }, []);
  useEffect(() => {
    if (welcome) welcomeRef.current?.focus();
  }, [welcome]);

  if (!progress.ready) {
    return (
      <p role="status" className="text-lg">
        Memuat progres…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {welcome && (
        <p
          ref={welcomeRef}
          tabIndex={-1}
          role="status"
          className="rounded-xl border-2 border-success bg-surface p-4 text-lg font-bold text-success"
        >
          <span aria-hidden="true">🎉 </span>
          {welcome}
        </p>
      )}

      <section
        aria-labelledby="judul-ringkasan"
        className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-wrap items-center gap-6"
      >
        <CoffeeCup fraction={total ? doneCount / total : 0} />
        <div className="flex flex-1 flex-col gap-3 min-w-56">
          <h2 id="judul-ringkasan" className="text-2xl font-bold">
            {doneCount} dari {total} materi selesai
          </h2>
          <progress
            value={doneCount}
            max={total}
            aria-labelledby="judul-ringkasan"
            className="progress-cup h-4 w-full"
          />
          <p className="text-lg">{encouragement(doneCount, total)}</p>
          <p className="text-muted">
            {profile
              ? "Progres ini tersimpan di akunmu, jadi bisa dibuka dari HP mana pun."
              : "Progres ini tersimpan di perangkat ini saja."}
          </p>
        </div>
      </section>

      <ContinueCard />

      <CertificateTeaser />

      {configured && !loading && !profile && (
        <section
          aria-labelledby="judul-ajakan"
          className="rounded-2xl border-2 border-border bg-tip p-6 flex flex-col gap-3"
        >
          <h2 id="judul-ajakan" className="text-xl font-bold">
            <span aria-hidden="true">🎫 </span>Kumpulkan stempel dan simpan progresmu
          </h2>
          <p className="text-lg">
            Daftar gratis untuk mendapat Kartu Stempel. Progresmu juga tidak hilang saat ganti HP.
            Cukup nama panggilan, email, dan kata sandi.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/daftar" className={btnPrimary}>
              Daftar gratis
            </Link>
            <Link href="/masuk" className={btnSecondary}>
              Sudah punya akun? Masuk
            </Link>
          </div>
        </section>
      )}

      {showStamps && <StampCard />}

      <section aria-labelledby="judul-status">
        <h2 id="judul-status" className="text-2xl font-bold mb-4">
          Status tiap materi
        </h2>
        <ul className="flex flex-col gap-3">
          {modules.map((m) => {
            const status = moduleStatus(progress, m);
            const text =
              status.kind === "selesai"
                ? status.date
                  ? `Selesai pada ${formatDate(status.date)}`
                  : "Selesai"
                : status.kind === "belajar"
                  ? `Sedang belajar: langkah ${status.step + 1} dari ${m.steps.length}`
                  : "Belum mulai";
            const icon = status.kind === "selesai" ? "✓" : status.kind === "belajar" ? "◐" : "○";
            return (
              <li key={m.slug}>
                <Link
                  href={`/modul/${m.slug}${status.kind === "belajar" ? "#lanjut" : ""}`}
                  className="flex items-center gap-4 rounded-2xl border-2 border-border bg-surface p-4 no-underline text-foreground hover:border-primary"
                >
                  <span className="text-4xl" aria-hidden="true">
                    {m.emoji}
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="text-lg font-bold">{m.title}</span>
                    <span
                      className={
                        status.kind === "selesai"
                          ? "font-bold text-success"
                          : status.kind === "belajar"
                            ? "font-bold text-primary"
                            : "text-muted"
                      }
                    >
                      <span aria-hidden="true">{icon} </span>
                      {text}
                    </span>
                    {progress.quiz[m.slug] && (
                      <span className="text-muted">
                        <span aria-hidden="true">📝 </span>Kuis terbaik: {progress.quiz[m.slug].score} dari{" "}
                        {progress.quiz[m.slug].total} benar
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
