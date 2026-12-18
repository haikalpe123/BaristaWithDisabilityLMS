"use client";

import { createContext, useContext } from "react";
import type { Module } from "@/content/modules";

// Daftar modul yang terbit, dibagikan ke semua komponen di browser
// (kartu stempel, status progres, tombol Lanjutkan).
const ModulesContext = createContext<Module[]>([]);

export function ModulesProvider({ modules, children }: { modules: Module[]; children: React.ReactNode }) {
  return <ModulesContext value={modules}>{children}</ModulesContext>;
}

export function useModules(): Module[] {
  return useContext(ModulesContext);
}
