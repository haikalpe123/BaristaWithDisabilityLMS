import { cacheLife, cacheTag } from "next/cache";
import { modules as builtInModules, type Level, type Module } from "@/content/modules";
import { getPublicSupabase } from "./supabase-server";

// Mengambil modul yang sudah TERBIT untuk halaman publik.
//
// - Jika Supabase sudah diatur dan berisi modul terbit → modul dari database.
// - Jika belum (atau database sedang gangguan) → modul bawaan dari src/content/modules.ts.
//
// Hasilnya disimpan di cache (halaman tetap statis dan cepat). Saat admin menyimpan atau
// menerbitkan modul, cache dengan tag "modules" diperbarui (lihat app/admin/actions.ts).

export const MODULES_TAG = "modules";

type StepRow = {
  position: number;
  title: string;
  text: string;
  emoji: string;
  image_url: string | null;
  image_alt: string;
  tip: string | null;
  video_bisindo_url: string | null;
};

export type ModuleRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  emoji: string;
  duration_minutes: number;
  level: Level;
  sort_order: number;
  status: "draf" | "terbit" | "arsip";
  published_at: string | null;
  updated_at: string;
  module_steps: StepRow[];
};

export function rowToModule(row: ModuleRow): Module {
  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    emoji: row.emoji,
    durationMinutes: row.duration_minutes,
    level: row.level,
    steps: [...row.module_steps]
      .sort((a, b) => a.position - b.position)
      .map((s) => ({
        title: s.title,
        text: s.text,
        emoji: s.emoji,
        imageUrl: s.image_url ?? undefined,
        imageAlt: s.image_alt,
        tip: s.tip ?? undefined,
        videoBisindoUrl: s.video_bisindo_url ?? undefined,
      })),
  };
}

export const MODULE_SELECT =
  "id, slug, title, summary, emoji, duration_minutes, level, sort_order, status, published_at, updated_at, module_steps(position, title, text, emoji, image_url, image_alt, tip, video_bisindo_url)";

export async function getPublishedModules(): Promise<Module[]> {
  "use cache";
  cacheTag(MODULES_TAG);
  cacheLife("hours");

  const supabase = getPublicSupabase();
  if (!supabase) return builtInModules;
  const { data, error } = await supabase
    .from("modules")
    .select(MODULE_SELECT)
    .eq("status", "terbit")
    .order("sort_order")
    .order("title");
  if (error || !data || data.length === 0) return builtInModules;
  return (data as ModuleRow[]).map(rowToModule).filter((m) => m.steps.length > 0);
}

export async function getPublishedModule(slug: string): Promise<Module | undefined> {
  const all = await getPublishedModules();
  return all.find((m) => m.slug === slug);
}
