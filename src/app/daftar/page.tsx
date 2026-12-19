import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "Daftar · SeduhSetara" };

export default function SignUpPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">🌱 </span>Daftar gratis
        </h1>
        <p className="text-lg text-muted mt-2">
          Cukup nama panggilan, email, dan kata sandi. Dengan akun, progres belajarmu tidak hilang saat ganti HP.
        </p>
      </header>
      <LoginForm mode="daftar" />
    </div>
  );
}
