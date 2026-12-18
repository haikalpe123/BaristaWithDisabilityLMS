// Kelas Tailwind yang dipakai berulang, agar tombol dan kolom isian
// di semua halaman sama besar (target sentuh minimal 48px) dan konsisten.

export const btn =
  "min-h-14 px-6 rounded-xl text-lg font-bold border-2 cursor-pointer no-underline inline-flex items-center justify-center gap-2 text-center disabled:opacity-60 disabled:cursor-not-allowed";
export const btnPrimary = `${btn} border-primary bg-primary text-primary-foreground`;
export const btnSecondary = `${btn} border-muted bg-surface text-foreground hover:border-primary`;

export const input =
  "min-h-14 w-full rounded-xl border-2 border-muted bg-surface px-4 text-lg text-foreground aria-[invalid=true]:border-danger";
export const label = "text-lg font-bold";
