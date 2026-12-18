import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AuthProvider } from "@/components/AuthProvider";
import { DisplayMenu } from "@/components/DisplayMenu";
import { BottomNav, TopNav } from "@/components/MainNav";
import { ModulesProvider } from "@/components/ModulesProvider";
import { getPublishedModules } from "@/lib/modules";
import "./globals.css";

// Atkinson Hyperlegible: huruf yang dirancang agar mudah dibaca oleh pengguna low vision.
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "SeduhSetara: Pelatihan Barista Inklusif",
  description:
    "Platform belajar open source yang aksesibel untuk barista dengan disabilitas.",
};

// Menerapkan pengaturan tampilan yang tersimpan sebelum halaman muncul,
// agar tampilan tidak "berkedip" saat dimuat.
const applySavedSettings = `try{var d=document.documentElement;["text","contrast","speech","motion"].forEach(function(k){var v=localStorage.getItem("ss-"+k);if(v)d.dataset[k]=v;});}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const modules = await getPublishedModules();
  return (
    <html lang="id" className={`${atkinson.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedSettings }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-primary text-primary-foreground px-4 py-3 rounded-lg z-50"
        >
          Lewati ke konten utama
        </a>
        <AuthProvider>
          <ModulesProvider modules={modules}>
            <header className="border-b-2 border-border bg-surface">
              <div className="mx-auto max-w-5xl px-4 py-3 flex flex-wrap items-center gap-3">
                <Link href="/" className="mr-auto text-2xl font-bold text-primary no-underline">
                  <span aria-hidden="true">☕ </span>SeduhSetara
                </Link>
                {/* Suspense: alamat halaman (untuk menandai menu aktif) kadang baru diketahui saat dibuka. */}
                <Suspense fallback={<TopNav withActive={false} />}>
                  <TopNav />
                </Suspense>
                <DisplayMenu />
              </div>
            </header>
            <main id="konten" className="flex-1 mx-auto w-full max-w-3xl px-4 py-6">
              {children}
            </main>
            <footer className="border-t-2 border-border text-muted text-sm">
              <div className="mx-auto max-w-3xl px-4 py-4">
                SeduhSetara adalah proyek open source untuk pelatihan barista inklusif.
              </div>
            </footer>
            <Suspense fallback={<BottomNav withActive={false} />}>
              <BottomNav />
            </Suspense>
          </ModulesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
