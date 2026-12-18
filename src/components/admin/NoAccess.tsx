import Link from "next/link";
import type { AdminCheck } from "@/lib/admin";
import { btnPrimary } from "@/lib/styles";

// Pesan jika halaman admin dibuka oleh orang yang tidak berhak.
export function NoAccess({ reason }: { reason: Extract<AdminCheck, { ok: false }>["reason"] }) {
  const text = {
    "belum-diatur":
      "Dapur Admin membutuhkan Supabase. Ikuti langkah \"Menyambungkan Supabase\" di README, lalu muat ulang halaman ini.",
    "belum-masuk": "Kamu perlu masuk dengan akun admin untuk membuka Dapur Admin.",
    "bukan-admin":
      "Halaman ini khusus admin. Jika kamu seharusnya admin, minta pemilik proyek mengubah peranmu.",
  }[reason];

  return (
    <div role="alert" className="rounded-2xl border-2 border-danger bg-danger-bg p-6 flex flex-col gap-4">
      <p className="text-lg font-bold text-danger">
        <span aria-hidden="true">🔒 </span>
        {text}
      </p>
      {reason === "belum-masuk" ? (
        <Link href="/masuk?ke=/admin" className={`${btnPrimary} self-start`}>
          Masuk
        </Link>
      ) : (
        <Link href="/" className={`${btnPrimary} self-start`}>
          Kembali ke Beranda
        </Link>
      )}
    </div>
  );
}

/** Teks status saat data admin sedang dimuat. */
export function AdminLoading({ text = "Memuat data…" }: { text?: string }) {
  return (
    <p role="status" className="text-lg">
      {text}
    </p>
  );
}
