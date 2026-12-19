"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getCompleted, syncProgress } from "@/lib/progress";
import { btnPrimary, btnSecondary, input, label } from "@/lib/styles";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

type Mode = "masuk" | "daftar";
type Field = "name" | "email" | "password";

/** Pesan sambutan yang ditampilkan sekali di halaman Progres Saya setelah masuk. */
export const WELCOME_KEY = "ss-sambutan";

/** Panjang kata sandi minimal (sama dengan pengaturan bawaan Supabase). */
const MIN_PASSWORD = 6;

// Menerjemahkan galat Supabase menjadi kalimat sederhana.
function friendlyError(error: { code?: string; message: string }): { field: Field; text: string } {
  const code = error.code ?? "";
  const msg = error.message.toLowerCase();
  if (code === "invalid_credentials" || msg.includes("invalid login credentials")) {
    return { field: "password", text: "Email atau kata sandi salah. Cek lagi, lalu coba sekali lagi." };
  }
  if (code === "user_already_exists" || msg.includes("already registered")) {
    return { field: "email", text: "Email ini sudah terdaftar. Silakan masuk dengan kata sandimu." };
  }
  if (code === "weak_password" || msg.includes("password should")) {
    return { field: "password", text: `Kata sandi terlalu pendek. Minimal ${MIN_PASSWORD} huruf atau angka.` };
  }
  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) {
    return {
      field: "email",
      text: "Email ini belum dikonfirmasi. Minta admin mematikan pengaturan \"Confirm email\" di Supabase.",
    };
  }
  if (code === "signup_disabled" || msg.includes("signups not allowed")) {
    return { field: "email", text: "Pendaftaran sedang ditutup. Hubungi admin." };
  }
  if (code.includes("rate_limit") || msg.includes("rate limit")) {
    return { field: "email", text: "Terlalu sering mencoba. Tunggu sekitar 1 menit, lalu coba lagi." };
  }
  if (code === "email_address_invalid" || msg.includes("email address")) {
    return { field: "email", text: "Alamat email belum benar. Contoh yang benar: nama@gmail.com" };
  }
  return { field: "email", text: "Ada gangguan. Cek sambungan internet, lalu coba lagi." };
}

// Formulir masuk/daftar dengan email dan kata sandi.
// Kata sandi boleh ditempel (paste) dan diisi otomatis oleh pengelola kata sandi,
// dan bisa ditampilkan agar mudah diperiksa (WCAG 3.3.8).
export function LoginForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { configured, profile } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<{ field: Field; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);

  // Pindahkan fokus ke pesan galat agar langsung terbaca.
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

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

  if (profile && !done) {
    return (
      <div className="rounded-2xl border-2 border-border bg-surface p-6 flex flex-col gap-4">
        <p className="text-lg">Kamu sudah masuk sebagai {profile.fullName}.</p>
        <Link href="/akun" className={`${btnPrimary} self-start`}>
          Buka Akun Saya
        </Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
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
    if (password.length < MIN_PASSWORD) {
      setError({
        field: "password",
        text: mode === "daftar" ? `Kata sandi minimal ${MIN_PASSWORD} huruf atau angka.` : "Kata sandi belum diisi.",
      });
      return;
    }

    setBusy(true);
    const supabase = getSupabase()!;
    const result =
      mode === "daftar"
        ? await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: { data: { full_name: cleanName } },
          })
        : await supabase.auth.signInWithPassword({ email: cleanEmail, password });

    if (result.error) {
      setBusy(false);
      setError(friendlyError(result.error));
      return;
    }
    // Jika Supabase masih meminta konfirmasi email, akun dibuat tapi belum bisa masuk.
    if (!result.data.session) {
      setBusy(false);
      setError({
        field: "email",
        text: "Akun dibuat, tapi Supabase masih meminta konfirmasi email. Minta admin mematikan pengaturan \"Confirm email\".",
      });
      return;
    }

    setDone(true);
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
    // Halaman admin dibuka dengan muat ulang penuh, agar server langsung membaca sesi baru
    // (dan agar tautan unduhan CSV tetap berfungsi).
    if (target?.startsWith("/admin")) window.location.assign(target);
    else router.push("/progres");
  }

  const errorId = "galat-formulir";
  const describe = (field: Field, helpId?: string) => ({
    "aria-invalid": error?.field === field ? true : undefined,
    "aria-describedby": error?.field === field ? errorId : helpId,
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {error && (
        <p
          ref={errorRef}
          id={errorId}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border-2 border-danger bg-danger-bg p-4 text-lg font-bold text-danger"
        >
          <span aria-hidden="true">⚠️ </span>
          {error.text}
          {mode === "daftar" && error.text.includes("sudah terdaftar") && (
            <>
              {" "}
              <Link href="/masuk" className="underline">
                Masuk sekarang
              </Link>
            </>
          )}
        </p>
      )}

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
            className={input}
            {...describe("name", "nama-bantuan")}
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
          className={input}
          {...describe("email")}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="kata-sandi" className={label}>
          Kata sandi
        </label>
        <div className="flex gap-2">
          <input
            id="kata-sandi"
            name="kata-sandi"
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "daftar" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
            {...describe("password", mode === "daftar" ? "sandi-bantuan" : undefined)}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-pressed={showPassword}
            aria-controls="kata-sandi"
            className={`${btnSecondary} shrink-0 px-4`}
          >
            <span aria-hidden="true">{showPassword ? "🙈" : "👁"}</span>
            {showPassword ? "Sembunyikan" : "Tampilkan"}
            <span className="sr-only"> kata sandi</span>
          </button>
        </div>
        {mode === "daftar" && (
          <p id="sandi-bantuan" className="text-muted">
            Minimal {MIN_PASSWORD} huruf atau angka. Boleh disimpan di pengelola kata sandi HP-mu.
          </p>
        )}
      </div>

      <button type="submit" disabled={busy} className={btnPrimary}>
        {busy ? (mode === "daftar" ? "Membuat akun…" : "Memeriksa…") : mode === "daftar" ? "Daftar" : "Masuk"}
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
