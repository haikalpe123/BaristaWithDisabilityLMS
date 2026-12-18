import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "Masuk · SeduhSetara" };

export default function SignInPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">
          <span aria-hidden="true">👋 </span>Masuk
        </h1>
        <p className="text-lg text-muted mt-2">
          Masuk agar progres belajarmu tersimpan dan bisa dibuka dari HP mana pun. Materi tetap bisa
          dibuka tanpa masuk.
        </p>
      </header>
      <LoginForm mode="masuk" />
    </div>
  );
}
