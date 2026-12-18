"use client";

import { useSyncExternalStore } from "react";
import { getCompleted, subscribeProgress } from "@/lib/progress";

export function CompletedBadge({ slug }: { slug: string }) {
  const done = useSyncExternalStore(
    subscribeProgress,
    () => getCompleted().includes(slug),
    () => false,
  );

  if (!done) return null;
  return (
    <span className="self-start rounded-full bg-primary text-primary-foreground px-3 py-1 text-sm font-bold">
      <span aria-hidden="true">✓ </span>Sudah selesai
    </span>
  );
}
