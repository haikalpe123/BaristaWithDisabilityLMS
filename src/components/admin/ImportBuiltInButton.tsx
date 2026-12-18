"use client";

import { useRef, useState, useTransition } from "react";
import { importBuiltInModulesAction } from "@/app/admin/actions";
import { btnPrimary } from "@/lib/styles";

// Tombol untuk memasukkan modul bawaan (dari file) ke database.
export function ImportBuiltInButton() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);

  function run() {
    startTransition(async () => {
      const res = await importBuiltInModulesAction();
      setResult(res);
      setTimeout(() => messageRef.current?.focus(), 50);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={run} disabled={pending} className={`${btnPrimary} self-start`}>
        {pending ? "Mengimpor…" : "Impor modul bawaan"}
      </button>
      <p
        ref={messageRef}
        tabIndex={-1}
        role={result?.ok === false ? "alert" : "status"}
        className={`text-lg font-bold empty:hidden ${result?.ok ? "text-success" : "text-danger"}`}
      >
        {result?.message}
      </p>
    </div>
  );
}
