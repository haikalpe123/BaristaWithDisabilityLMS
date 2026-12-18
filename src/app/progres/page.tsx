import type { Metadata } from "next";
import { ProgressOverview } from "@/components/ProgressOverview";

export const metadata: Metadata = { title: "Progres Saya · SeduhSetara" };

export default function ProgressPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">
        <span aria-hidden="true">☕ </span>Progres Saya
      </h1>
      <ProgressOverview />
    </div>
  );
}
