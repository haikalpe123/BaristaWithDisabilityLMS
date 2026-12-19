"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { btnPrimary, btnSecondary, input, label } from "@/lib/styles";
import { useAuth, type Role } from "./AuthProvider";

const roleNames: Record<Role, string> = {
  peserta: "Peserta",
  trainer: "Trainer",
  admin: "Admin",
};

// Isi halaman Akun Saya: profil, ganti nama, dan tombol keluar.
export function AccountPanel() {
  const { configured, loading, profile } = useAuth();

  if (!configured) {
    return (
      <p className="text-lg">
        Fitur akun belum diaktifkan di situs ini. Kamu tetap bisa belajar, dan progresmu tersimpan
        di perangkat ini.
      </p>
    );
  }

  if (loading) {
    return (
      <p role="status" className="text-lg">
        Memuat akun…
      </p>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-4">
        <p role="status" className="text-lg">
          Kamu belum masuk. Masuk atau daftar agar progres belajarmu tersimpan di akun.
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

  return <SignedInPanel />;
}

function SignedInPanel() {
  const { profile, updateName, signOut } = useAuth();
  const [name, setName] = useState(profile!.fullName);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const messageRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (message && !message.ok) messageRef.current?.focus();
  }, [message]);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setMessage({ ok: false, text: "Nama panggilan belum diisi." });
      return;
    }
    setBusy(true);
    const error = await updateName(clean);
    setBusy(false);
    setMessage(error ? { ok: false, text: error } : { ok: true, text: "Nama sudah disimpan." });
  }

  if (!profile) return null;

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="judul-profil"
        className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-3"
      >
        <h2 id="judul-profil" className="text-2xl font-bold">
          Halo, {profile.fullName}!
        </h2>
        <dl className="grid gap-x-4 gap-y-1 text-lg sm:grid-cols-[auto_1fr]">
          <dt className="font-bold">Email</dt>
          <dd className="break-all">{profile.email}</dd>
          <dt className="font-bold">Peran</dt>
          <dd>{roleNames[profile.role]}</dd>
        </dl>
        {(profile.role === "admin" || profile.role === "trainer") && (
          <Link href="/admin" className={`${btnSecondary} self-start`}>
            <span aria-hidden="true">🧑‍🍳</span>Buka Dapur Admin
          </Link>
        )}
        <Link href="/progres" className={`${btnPrimary} self-start`}>
          Lihat progres saya
        </Link>
      </section>

      <section
        aria-labelledby="judul-ganti-nama"
        className="rounded-2xl border-2 border-border bg-surface p-6"
      >
        <h2 id="judul-ganti-nama" className="text-xl font-bold mb-3">
          Ganti nama panggilan
        </h2>
        <form onSubmit={saveName} noValidate className="flex flex-col gap-3">
          <label htmlFor="nama-baru" className={label}>
            Nama panggilan
          </label>
          <input
            id="nama-baru"
            type="text"
            autoComplete="nickname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={message ? !message.ok : undefined}
            aria-describedby={message ? "pesan-nama" : undefined}
            className={input}
          />
          <p
            ref={messageRef}
            id="pesan-nama"
            tabIndex={-1}
            role={message?.ok ? "status" : "alert"}
            className={`text-lg font-bold empty:hidden ${message?.ok ? "text-success" : "text-danger"}`}
          >
            {message?.text}
          </p>
          <button type="submit" disabled={busy} className={`${btnSecondary} self-start`}>
            {busy ? "Menyimpan…" : "Simpan nama"}
          </button>
        </form>
      </section>

      <section aria-labelledby="judul-keluar" className="flex flex-col gap-3">
        <h2 id="judul-keluar" className="text-xl font-bold">
          Keluar
        </h2>
        <p className="text-lg">
          Progresmu tetap aman di akun. Salinan di perangkat ini akan dihapus.
        </p>
        <button type="button" onClick={signOut} className={`${btnSecondary} self-start`}>
          <span aria-hidden="true">🚪</span>Keluar dari akun
        </button>
      </section>
    </div>
  );
}
