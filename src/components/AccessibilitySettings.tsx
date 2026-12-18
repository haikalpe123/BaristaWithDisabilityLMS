"use client";

import { useSyncExternalStore } from "react";
import {
  readSettings,
  setHighContrast,
  setTextSize,
  subscribe,
  type TextSize,
} from "@/lib/displaySettings";

const textSizes: { value: TextSize; label: string; name: string }[] = [
  { value: "normal", label: "A", name: "Huruf normal" },
  { value: "besar", label: "A+", name: "Huruf besar" },
  { value: "sangat-besar", label: "A++", name: "Huruf sangat besar" },
];

// Tombol pengaturan tampilan: ukuran huruf dan kontras tinggi.
export function AccessibilitySettings() {
  const settings = useSyncExternalStore(subscribe, readSettings, () => "normal|false");
  const [textSize, contrast] = settings.split("|");
  const highContrast = contrast === "true";

  const buttonBase =
    "min-h-12 min-w-12 px-3 rounded-lg border-2 border-border font-bold cursor-pointer";
  const active = "bg-primary text-primary-foreground";
  const inactive = "bg-surface text-foreground";

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Pengaturan tampilan">
      {textSizes.map((s) => (
        <button
          key={s.value}
          type="button"
          onClick={() => setTextSize(s.value)}
          aria-pressed={textSize === s.value}
          aria-label={s.name}
          className={`${buttonBase} ${textSize === s.value ? active : inactive}`}
        >
          {s.label}
        </button>
      ))}
      <button
        type="button"
        onClick={() => setHighContrast(!highContrast)}
        aria-pressed={highContrast}
        className={`${buttonBase} ${highContrast ? active : inactive}`}
      >
        <span aria-hidden="true">◐ </span>Kontras tinggi
      </button>
    </div>
  );
}
