"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { modules } from "@/content/modules";
import { getCompletedKey, subscribeProgress } from "@/lib/progress";
import { btnPrimary, btnSecondary } from "@/lib/styles";
import { useAuth } from "./AuthProvider";
import { WELCOME_KEY } from "./LoginForm";

// Ringkasan progres: berapa materi selesai dan status tiap materi.
// Pengunjung melihat progres di perangkat ini; peserta melihat progres akunnya.
export function ProgressOverview() {
  const { configured, loading, profile } = useAuth();
  const key = useSyncExternalStore(subscribeProgress, getCompletedKey, () => "");
  const done = new Set(key ? key.split("|") : []);
  const doneCount = modules.filter((m) => done.has(m.slug)).length;
  const total = modules.length;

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
        className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-3"
      >
        <h2 id="judul-ringkasan" className="text-2xl font-bold">
          {doneCount} dari {total} materi selesai
        </h2>
        <progress
          value={doneCount}
          max={total}
          aria-labelledby="judul-ringkasan"
          className="progress-cup h-4 w-full"
        />
        <p className="text-lg text-muted">
          {profile
            ? "Progres ini tersimpan di akunmu, jadi bisa dibuka dari HP mana pun."
            : "Progres ini tersimpan di perangkat ini saja."}
        </p>
      </section>

      {configured && !loading && !profile && (
        <section
          aria-labelledby="judul-ajakan"
          className="rounded-2xl border-2 border-border bg-tip p-6 flex flex-col gap-3"
        >
          <h2 id="judul-ajakan" className="text-xl font-bold">
            Agar progres tidak hilang saat ganti HP
          </h2>
          <p className="text-lg">Daftar gratis. Cukup nama panggilan dan email, tanpa kata sandi.</p>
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

      <section aria-labelledby="judul-status">
        <h2 id="judul-status" className="text-2xl font-bold mb-4">
          Status tiap materi
        </h2>
        <ul className="flex flex-col gap-3">
          {modules.map((m) => {
            const isDone = done.has(m.slug);
            return (
              <li key={m.slug}>
                <Link
                  href={`/modul/${m.slug}`}
                  className="flex items-center gap-4 rounded-2xl border-2 border-border bg-surface p-4 no-underline text-foreground hover:border-primary"
                >
                  <span className="text-4xl" aria-hidden="true">
                    {m.emoji}
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="text-lg font-bold">{m.title}</span>
                    <span className={isDone ? "font-bold text-success" : "text-muted"}>
                      <span aria-hidden="true">{isDone ? "✓ " : "○ "}</span>
                      {isDone ? "Selesai" : "Belum selesai"}
                    </span>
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
