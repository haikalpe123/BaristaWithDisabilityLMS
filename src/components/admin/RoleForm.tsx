"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { setUserRoleAction, type ActionResult } from "@/app/admin/actions";
import { btnPrimary, btnSecondary } from "@/lib/styles";

type Role = "peserta" | "trainer" | "admin";

const roles: { value: Role; name: string; description: string }[] = [
  { value: "peserta", name: "Peserta", description: "Belajar dan menyimpan progres." },
  { value: "trainer", name: "Trainer", description: "Bisa melihat progres semua peserta." },
  { value: "admin", name: "Admin", description: "Bisa mengelola modul, peserta, dan peran." },
];

// Formulir ubah peran (khusus admin), dengan konfirmasi sebelum disimpan.
export function RoleForm({
  userId,
  name,
  currentRole,
  isSelf,
}: {
  userId: string;
  name: string;
  currentRole: Role;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(currentRole);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const messageRef = useRef<HTMLParagraphElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  if (isSelf) {
    return (
      <p className="text-lg text-muted">
        Ini akunmu sendiri. Peranmu hanya bisa diubah oleh admin lain, agar Dapur Admin tidak
        terkunci tanpa admin.
      </p>
    );
  }

  const chosen = roles.find((r) => r.value === role)!;

  function save() {
    startTransition(async () => {
      const res = await setUserRoleAction(userId, role);
      setResult(res);
      setConfirming(false);
      if (res.ok) router.refresh();
      setTimeout(() => messageRef.current?.focus(), 50);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-lg font-bold">Peran {name}</legend>
        {roles.map((r) => (
          <label
            key={r.value}
            htmlFor={`peran-${r.value}`}
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2 ${
              role === r.value ? "border-primary" : "border-muted"
            }`}
          >
            <input
              id={`peran-${r.value}`}
              type="radio"
              name="peran"
              checked={role === r.value}
              onChange={() => {
                setRole(r.value);
                setConfirming(false);
                setResult(null);
              }}
              className="size-6 shrink-0 accent-(--primary)"
            />
            <span>
              <span className="block text-lg font-bold">
                {r.name}
                {r.value === currentRole && <span className="font-normal text-muted"> (sekarang)</span>}
              </span>
              <span className="text-muted">{r.description}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {!confirming ? (
        <button
          type="button"
          disabled={role === currentRole || pending}
          onClick={() => {
            setConfirming(true);
            setTimeout(() => confirmRef.current?.focus(), 50);
          }}
          className={`${btnPrimary} self-start`}
        >
          Ubah peran…
        </button>
      ) : (
        <div role="group" aria-labelledby="tanya-peran" className="rounded-xl border-2 border-primary p-4 flex flex-col gap-3">
          <p id="tanya-peran" className="text-lg font-bold">
            Ubah peran {name} menjadi {chosen.name}? {chosen.description}
          </p>
          <div className="flex flex-wrap gap-3">
            <button ref={confirmRef} type="button" onClick={save} disabled={pending} className={btnPrimary}>
              {pending ? "Menyimpan…" : `Ya, jadikan ${chosen.name}`}
            </button>
            <button type="button" onClick={() => setConfirming(false)} className={btnSecondary}>
              Batal
            </button>
          </div>
        </div>
      )}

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
