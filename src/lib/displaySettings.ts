// Pengaturan tampilan (ukuran huruf dan kontras) disimpan sebagai atribut
// di elemen <html> dan di localStorage, agar tetap aktif saat halaman dibuka lagi.

export type TextSize = "normal" | "besar" | "sangat-besar";

export function setTextSize(size: TextSize) {
  document.documentElement.dataset.text = size;
  localStorage.setItem("ss-text", size);
}

export function setHighContrast(on: boolean) {
  const value = on ? "high" : "normal";
  document.documentElement.dataset.contrast = value;
  localStorage.setItem("ss-contrast", value);
}

// Untuk useSyncExternalStore: beri tahu React setiap kali pengaturan berubah.
export function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-text", "data-contrast"],
  });
  return () => observer.disconnect();
}

export function readSettings(): string {
  const d = document.documentElement.dataset;
  return `${d.text || "normal"}|${d.contrast === "high"}`;
}
