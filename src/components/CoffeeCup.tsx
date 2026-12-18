import { useId } from "react";

// Gambar cangkir kopi yang terisi sesuai progres (0 sampai 1).
// Gambar ini hanya hiasan: angka progresnya selalu ditulis sebagai teks di dekatnya,
// jadi disembunyikan dari pembaca layar.
export function CoffeeCup({ fraction, size = 140 }: { fraction: number; size?: number }) {
  const level = Math.max(0, Math.min(1, fraction));
  // Bagian dalam cangkir: dari y=34 (atas) sampai y=100 (bawah).
  const top = 34;
  const bottom = 100;
  const liquidY = bottom - (bottom - top) * level;
  const full = level >= 1;
  const clipId = useId();

  return (
    <svg
      viewBox="0 0 140 140"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="coffee-cup shrink-0"
    >
      {/* Uap kopi, muncul saat cangkir penuh. */}
      {full && (
        <g className="cup-steam" fill="none" stroke="var(--muted)" strokeWidth="4" strokeLinecap="round">
          <path d="M45 26 q-6 -8 0 -16" />
          <path d="M62 26 q-6 -8 0 -16" />
          <path d="M79 26 q-6 -8 0 -16" />
        </g>
      )}
      <defs>
        <clipPath id={clipId}>
          <path d="M22 34 H106 V78 a42 26 0 0 1 -84 0 Z" />
        </clipPath>
      </defs>
      {/* Badan cangkir */}
      <path d="M22 34 H106 V78 a42 26 0 0 1 -84 0 Z" fill="var(--surface)" />
      {/* Kopi */}
      <rect
        className="cup-liquid"
        x="20"
        y={liquidY}
        width="90"
        height={bottom + 10 - liquidY}
        fill="var(--primary)"
        clipPath={`url(#${clipId})`}
      />
      {/* Garis tepi cangkir dan pegangan */}
      <path
        d="M22 34 H106 V78 a42 26 0 0 1 -84 0 Z"
        fill="none"
        stroke="var(--foreground)"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M106 48 h8 a14 14 0 0 1 0 28 h-10"
        fill="none"
        stroke="var(--foreground)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Tatakan */}
      <path d="M10 122 H124" stroke="var(--foreground)" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
