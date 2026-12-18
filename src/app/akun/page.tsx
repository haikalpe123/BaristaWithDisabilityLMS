import type { Metadata } from "next";
import { AccountPanel } from "@/components/AccountPanel";

export const metadata: Metadata = { title: "Akun Saya · SeduhSetara" };

export default function AccountPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">
        <span aria-hidden="true">👤 </span>Akun Saya
      </h1>
      <AccountPanel />
    </div>
  );
}
