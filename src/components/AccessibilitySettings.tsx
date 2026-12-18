"use client";

import { useSyncExternalStore } from "react";
import {
  defaultSettingsSnapshot,
  readSettings,
  setHighContrast,
  setReduceMotion,
  setSlowSpeech,
  setTextSize,
  subscribe,
  type DisplaySettings,
  type TextSize,
} from "@/lib/displaySettings";

const textSizes: { value: TextSize; label: string; name: string }[] = [
  { value: "normal", label: "A", name: "Huruf normal" },
  { value: "besar", label: "A+", name: "Huruf besar" },
  { value: "sangat-besar", label: "A++", name: "Huruf sangat besar" },
];

// Tombol pengaturan tampilan: ukuran huruf, kontras tinggi, suara pelan, kurangi gerakan.
export function AccessibilitySettings() {
  const snapshot = useSyncExternalStore(subscribe, readSettings, () => defaultSettingsSnapshot);
  const settings: DisplaySettings = JSON.parse(snapshot);

  const buttonBase =
    "min-h-12 min-w-12 px-3 rounded-lg border-2 border-muted font-bold cursor-pointer";
  const active = "bg-primary text-primary-foreground border-primary";
  const inactive = "bg-surface text-foreground";

  const toggles: { on: boolean; set: (on: boolean) => void; icon: string; label: string }[] = [
    { on: settings.highContrast, set: setHighContrast, icon: "◐", label: "Kontras tinggi" },
    { on: settings.slowSpeech, set: setSlowSpeech, icon: "🐢", label: "Suara pelan" },
    { on: settings.reduceMotion, set: setReduceMotion, icon: "⏸", label: "Kurangi gerakan" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Pengaturan tampilan">
      <div className="flex gap-2" role="group" aria-label="Ukuran huruf">
        {textSizes.map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => setTextSize(s.value)}
            aria-pressed={settings.text === s.value}
            aria-label={s.name}
            className={`${buttonBase} ${settings.text === s.value ? active : inactive}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      {toggles.map((t) => (
        <button
          key={t.label}
          type="button"
          onClick={() => t.set(!t.on)}
          aria-pressed={t.on}
          className={`${buttonBase} ${t.on ? active : inactive}`}
        >
          <span aria-hidden="true">{t.icon} </span>
          {t.label}
        </button>
      ))}
    </div>
  );
}
