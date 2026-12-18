// Pengaturan tampilan (ukuran huruf, kontras, kecepatan suara, gerakan) disimpan sebagai
// atribut di elemen <html> dan di localStorage, agar tetap aktif saat halaman dibuka lagi.
// Jika pengguna sudah masuk, pengaturan juga disimpan di akun (lihat AuthProvider).

export type TextSize = "normal" | "besar" | "sangat-besar";

export type DisplaySettings = {
  text: TextSize;
  highContrast: boolean;
  slowSpeech: boolean;
  reduceMotion: boolean;
};

const textSizes: TextSize[] = ["normal", "besar", "sangat-besar"];

function setAttr(name: "text" | "contrast" | "speech" | "motion", value: string) {
  document.documentElement.dataset[name] = value;
  localStorage.setItem(`ss-${name}`, value);
}

export function setTextSize(size: TextSize) {
  setAttr("text", size);
}

export function setHighContrast(on: boolean) {
  setAttr("contrast", on ? "high" : "normal");
}

/** Suara bacaan lebih pelan. */
export function setSlowSpeech(on: boolean) {
  setAttr("speech", on ? "pelan" : "normal");
}

/** Matikan animasi, walau pengaturan sistem tidak memintanya. */
export function setReduceMotion(on: boolean) {
  setAttr("motion", on ? "reduce" : "normal");
}

export function getDisplaySettings(): DisplaySettings {
  const d = document.documentElement.dataset;
  return {
    text: textSizes.includes(d.text as TextSize) ? (d.text as TextSize) : "normal",
    highContrast: d.contrast === "high",
    slowSpeech: d.speech === "pelan",
    reduceMotion: d.motion === "reduce",
  };
}

/** Terapkan pengaturan dari akun. Nilai yang tidak dikenal diabaikan. */
export function applyDisplaySettings(value: unknown) {
  if (!value || typeof value !== "object") return;
  const s = value as Partial<DisplaySettings>;
  if (textSizes.includes(s.text as TextSize)) setTextSize(s.text as TextSize);
  if (typeof s.highContrast === "boolean") setHighContrast(s.highContrast);
  if (typeof s.slowSpeech === "boolean") setSlowSpeech(s.slowSpeech);
  if (typeof s.reduceMotion === "boolean") setReduceMotion(s.reduceMotion);
}

/** Kecepatan suara bacaan untuk SpeechSynthesis. */
export function speechRate(): number {
  return document.documentElement.dataset.speech === "pelan" ? 0.7 : 0.9;
}

// Untuk useSyncExternalStore: beri tahu React setiap kali pengaturan berubah.
export function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-text", "data-contrast", "data-speech", "data-motion"],
  });
  return () => observer.disconnect();
}

/** Pengaturan sebagai teks (nilainya sama selama pengaturan belum berubah). */
export function readSettings(): string {
  return JSON.stringify(getDisplaySettings());
}

export const defaultSettingsSnapshot = JSON.stringify({
  text: "normal",
  highContrast: false,
  slowSpeech: false,
  reduceMotion: false,
} satisfies DisplaySettings);
