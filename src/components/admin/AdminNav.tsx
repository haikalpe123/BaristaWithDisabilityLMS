"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Ringkasan", icon: "📊" },
  { href: "/admin/modul", label: "Modul", icon: "📝" },
  { href: "/admin/peserta", label: "Peserta", icon: "👥" },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/** Menu di dalam Dapur Admin. */
export function AdminNav({ withActive = true }: { withActive?: boolean }) {
  return withActive ? <AdminNavWithPath /> : <AdminNavList pathname={null} />;
}

function AdminNavWithPath() {
  return <AdminNavList pathname={usePathname()} />;
}

function AdminNavList({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Menu Dapur Admin">
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-12 items-center gap-2 rounded-xl border-2 px-4 font-bold no-underline ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted bg-surface text-foreground hover:border-primary"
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
