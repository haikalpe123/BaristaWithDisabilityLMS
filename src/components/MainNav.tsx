"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

type Item = { href: string; label: string; shortLabel: string; icon: string };

const baseItems: Item[] = [
  { href: "/", label: "Beranda", shortLabel: "Beranda", icon: "🏠" },
  { href: "/modul", label: "Modul", shortLabel: "Modul", icon: "📋" },
  { href: "/progres", label: "Progres Saya", shortLabel: "Progres", icon: "☕" },
];

function useItems({ withAdmin = false } = {}): Item[] {
  const { configured, loading, profile } = useAuth();
  if (!configured) return baseItems;
  const adminItem: Item[] =
    withAdmin && (profile?.role === "admin" || profile?.role === "trainer")
      ? [{ href: "/admin", label: "Dapur Admin", shortLabel: "Admin", icon: "🧑‍🍳" }]
      : [];
  const accountLabel = loading ? "Akun" : profile ? "Akun Saya" : "Masuk";
  return [
    ...baseItems,
    {
      href: loading || profile ? "/akun" : "/masuk",
      label: accountLabel,
      shortLabel: profile || loading ? "Akun" : "Masuk",
      icon: "👤",
    },
    ...adminItem,
  ];
}

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  if (href === "/akun" || href === "/masuk") return ["/akun", "/masuk", "/daftar"].includes(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Menu utama di bagian atas, untuk layar lebar.
 * `withActive={false}` dipakai sebagai tampilan sementara saat alamat halaman belum diketahui.
 */
export function TopNav({ withActive = true }: { withActive?: boolean }) {
  return withActive ? <TopNavWithPath /> : <TopNavList pathname={null} />;
}

function TopNavWithPath() {
  return <TopNavList pathname={usePathname()} />;
}

function TopNavList({ pathname }: { pathname: string | null }) {
  // Di layar lebar ada tempat untuk menu Dapur Admin. Di ponsel, tautannya ada di halaman Akun.
  const items = useItems({ withAdmin: true });
  return (
    <nav aria-label="Menu utama" className="hidden md:block">
      <ul className="flex flex-wrap items-center gap-1">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-12 items-center gap-2 rounded-lg px-3 font-bold no-underline text-foreground border-b-4 ${
                  active ? "border-primary text-primary" : "border-transparent hover:border-border"
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Menu utama di bagian bawah layar, untuk ponsel (mudah dijangkau jempol). */
export function BottomNav({ withActive = true }: { withActive?: boolean }) {
  return withActive ? <BottomNavWithPath /> : <BottomNavList pathname={null} />;
}

function BottomNavWithPath() {
  return <BottomNavList pathname={usePathname()} />;
}

function BottomNavList({ pathname }: { pathname: string | null }) {
  const items = useItems();
  return (
    <nav
      aria-label="Menu utama"
      className="bottom-nav md:hidden fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-surface"
    >
      <ul
        className="grid"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 px-1 py-2 text-sm font-bold no-underline border-t-4 ${
                  active
                    ? "border-primary text-primary bg-background"
                    : "border-transparent text-foreground"
                }`}
              >
                <span aria-hidden="true" className="text-2xl leading-none">
                  {item.icon}
                </span>
                {item.shortLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
