"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getCompleted, syncProgress } from "@/lib/progress";
import { btnPrimary, btnSecondary, input, label } from "@/lib/styles";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

type Mode = "masuk" | "daftar";

/** Pesan sambutan yang ditampilkan sekali di halaman Progres Saya setelah masuk. */
export const WELCOME_KEY = "ss-sambutan";

// Menerjemahkan galat Supabase menjadi kalimat sederhana.
function friendlyError(error: { code?: string; message: string }, mode: Mode) {
  const code = error.code ?? "";
  const msg = error.message.toLowerCase();
  if (code === "otp_disabled" || msg.includes("signups not allowed")) {
    return mode === "masuk"
      ? "Email ini belum terdaftar. Daftar dulu dengan tombol di bawah."
      : "Pendaftaran sedang ditutup. Hubungi admin.";
  }
  if (code.includes("rate_limit") || msg.includes("rate limit") || code === "over_email_send_rate_limit") {
    return "Terlalu sering meminta kode. Tunggu sekitar 1 menit, lalu coba lagi.";
  }
  if (code === "otp_expired" || msg.includes("expired") || msg.includes("invalid")) {
    return "Kode salah atau sudah tidak berlaku. Cek lagi email kamu, atau minta kode baru.";
  }
  if (code === "email_address_invalid" || msg.includes("email address")) {
    return "Alamat email belum benar. Contoh yang benar: nama@gmail.com";
  }
  return "Ada gangguan. Cek sambungan internet, lalu coba lagi.";
}

// Formulir masuk/daftar dengan kode dari email (tanpa kata sandi).
// Langkah 1: isi email (dan nama, untuk daftar). Langkah 2: isi kode dari email.
export function LoginForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { configured, profile } = useAuth();
  const [step, setStep] = useState<"email" | "kode">("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<{ field: "name" | "email" | "code"; text: string } | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  // Pindahkan fokus ke pesan galat agar langsung terbaca.
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  // Saat pindah ke langkah kode, fokus ke judul langkah itu.
  useEffect(() => {
    if (step === "kode") stepHeadingRef.current?.focus();
  }, [step]);

  if (!configured) {
    return (
      <div className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-4">
        <p className="text-lg">
          Fitur masuk belum diaktifkan di situs ini. Kamu tetap bisa belajar semua materi, dan
          progresmu tersimpan di perangkat ini.
        </p>
        <Link href="/modul" className={`${btnPrimary} self-start`}>
          Lihat modul
        </Link>
      </div>
    );
  }

  if (profile && step === "email") {
    return (
      <div className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-4">
        <p className="text-lg">Kamu sudah masuk sebagai {profile.fullName}.</p>
        <Link href="/akun" className={`${btnPrimary} self-start`}>
          Buka Akun Saya
        </Link>
      </div>
    );
  }

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setStatus("");
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (mode === "daftar" && !cleanName) {
      setError({ field: "name", text: "Nama panggilan belum diisi." });
      return;
    }
    if (!cleanEmail.includes("@")) {
      setError({ field: "email", text: "Alamat email belum benar. Contoh yang benar: nama@gmail.com" });
      return;
    }
    setBusy(true);
    const { error: sendError } = await getSupabase()!.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        shouldCreateUser: mode === "daftar",
        data: mode === "daftar" ? { full_name: cleanName } : undefined,
      },
    });
    setBusy(false);
    if (sendError) {
      setError({ field: "email", text: friendlyError(sendError, mode) });
      return;
    }
    if (step === "kode") setStatus("Kode baru sudah dikirim. Cek email kamu.");
    setStep("kode");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("");
    const token = code.replace(/\s/g, "");
    if (!/^\d{6,10}$/.test(token)) {
      setError({ field: "code", text: "Kode berisi angka saja, biasanya 6 angka. Cek lagi email kamu." });
      return;
    }
    setBusy(true);
    const { error: verifyError } = await getSupabase()!.auth.verifyOtp({
      email: email.trim(),
      token,
      type: "email",
    });
    if (verifyError) {
      setBusy(false);
      setError({ field: "code", text: friendlyError(verifyError, mode) });
      return;
    }
    // Simpan progres dari perangkat ini ke akun, lalu beri tahu pengguna.
    const localCount = getCompleted().length;
    await syncProgress();
    sessionStorage.setItem(
      WELCOME_KEY,
      localCount > 0
        ? `Kamu sudah masuk. Progres dari perangkat ini (${localCount} materi) sudah kami simpan ke akunmu.`
        : "Kamu sudah masuk. Mulai sekarang progresmu tersimpan di akun.",
    );
    // Kembali ke halaman yang tadi diminta (misalnya Dapur Admin), jika ada.
    const target = new URLSearchParams(window.location.search).get("ke");
    router.push(target?.startsWith("/admin") ? target : "/progres");
  }

  const errorId = "galat-formulir";
  const errorBox = error && (
    <p
      ref={errorRef}
      id={errorId}
      tabIndex={-1}
      role="alert"
      className="rounded-xl border-2 border-danger bg-danger-bg p-4 text-lg font-bold text-danger"
    >
      <span aria-hidden="true">⚠️ </span>
      {error.text}
      {mode === "masuk" && error.text.includes("belum terdaftar") && (
        <>
          {" "}
          <Link href="/daftar" className="underline">
            Daftar sekarang
          </Link>
        </>
      )}
    </p>
  );

  if (step === "kode") {
    return (
      <form onSubmit={verify} noValidate className="flex flex-col gap-5">
        <div className="rounded-2xl border-2 border-border bg-surface p-5 flex flex-col gap-2">
          <h2 ref={stepHeadingRef} tabIndex={-1} className="text-2xl font-bold">
            <span aria-hidden="true">📩 </span>Cek email kamu
          </h2>
          <p className="text-lg">
            Kami mengirim kode angka ke <strong className="break-all">{email.trim()}</strong>. Tidak
            perlu terburu-buru. Jika tidak ada, cek juga folder Spam.
          </p>
        </div>

        {errorBox}

        <div className="flex flex-col gap-2">
          <label htmlFor="kode" className={label}>
            Kode dari email
          </label>
          <input
            id="kode"
            name="kode"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-invalid={error?.field === "code"}
            aria-describedby={error?.field === "code" ? errorId : "kode-bantuan"}
            className={`${input} tracking-[0.3em] text-2xl font-bold`}
          />
          <p id="kode-bantuan" className="text-muted">
            Kamu boleh menyalin dan menempel kodenya.
          </p>
        </div>

        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? "Memeriksa kode…" : "Masuk"}
        </button>

        <p role="status" className="text-lg font-bold text-success empty:hidden">
          {status}
        </p>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => sendCode()} disabled={busy} className={btnSecondary}>
            Kirim ulang kode
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setError(null);
              setStatus("");
            }}
            className={btnSecondary}
          >
            Ganti email
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} noValidate className="flex flex-col gap-5">
      {errorBox}

      {mode === "daftar" && (
        <div className="flex flex-col gap-2">
          <label htmlFor="nama" className={label}>
            Nama panggilan
          </label>
          <input
            id="nama"
            name="nama"
            type="text"
            autoComplete="nickname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={error?.field === "name"}
            aria-describedby={error?.field === "name" ? errorId : "nama-bantuan"}
            className={input}
          />
          <p id="nama-bantuan" className="text-muted">
            Nama ini dipakai untuk menyapamu. Contoh: Rani.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className={label}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error?.field === "email"}
          aria-describedby={error?.field === "email" ? errorId : "email-bantuan"}
          className={input}
        />
        <p id="email-bantuan" className="text-muted">
          Kami akan mengirim kode angka ke email ini. Tidak perlu kata sandi.
        </p>
      </div>

      <button type="submit" disabled={busy} className={btnPrimary}>
        {busy ? "Mengirim kode…" : "Kirim kode ke email"}
      </button>

      <p className="text-lg">
        {mode === "masuk" ? (
          <>
            Belum punya akun?{" "}
            <Link href="/daftar" className="font-bold text-primary underline">
              Daftar gratis
            </Link>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <Link href="/masuk" className="font-bold text-primary underline">
              Masuk di sini
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
