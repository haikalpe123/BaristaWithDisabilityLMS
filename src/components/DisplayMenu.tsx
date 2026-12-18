"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AccessibilitySettings } from "./AccessibilitySettings";

// Tombol "Tampilan" yang membuka panel pengaturan ukuran huruf dan kontras.
// Panel muncul di bawah header (tidak menutupi isi halaman).
// Tutup dengan tombol Esc, tombol "Tutup", atau menekan tombol "Tampilan" lagi.
export function DisplayMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Saat panel dibuka, pindahkan fokus ke tombol pertama di dalamnya.
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" && open) close();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onKeyDown={onKeyDown}
        onClick={() => setOpen((o) => !o)}
        className={`min-h-12 rounded-lg border-2 px-3 font-bold cursor-pointer ${
          open ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-foreground"
        }`}
      >
        <span aria-hidden="true">Aa </span>Tampilan
      </button>
      <div
        ref={panelRef}
        id={panelId}
        hidden={!open}
        onKeyDown={onKeyDown}
        role="region"
        aria-label="Panel tampilan"
        className="basis-full rounded-xl border-2 border-border bg-background p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AccessibilitySettings />
          <button
            type="button"
            onClick={close}
            className="min-h-12 rounded-lg border-2 border-border bg-surface px-3 font-bold cursor-pointer"
          >
            Tutup<span aria-hidden="true"> ✕</span>
          </button>
        </div>
      </div>
    </>
  );
}
