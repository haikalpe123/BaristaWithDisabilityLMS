import { speechRate } from "./displaySettings";

// Membacakan teks dengan suara bahasa Indonesia dari browser.

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(parts: (string | undefined)[]) {
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(parts.filter(Boolean).join(". "));
  utterance.lang = "id-ID";
  utterance.rate = speechRate();
  synth.speak(utterance);
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
