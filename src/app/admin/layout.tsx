import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";

// Kerangka Dapur Admin. Lebar halaman sama dengan halaman lain agar mudah dibaca.
// Setiap halaman admin memeriksa sendiri apakah pengguna adalah admin (lib/admin.ts).
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-muted bg-surface p-4">
        <p className="text-xl font-bold">
          <span aria-hidden="true">🧑‍🍳 </span>Dapur Admin
        </p>
        <Suspense fallback={<AdminNav withActive={false} />}>
          <AdminNav />
        </Suspense>
      </div>
      {children}
    </div>
  );
}
