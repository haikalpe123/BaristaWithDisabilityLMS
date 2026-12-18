"use client";

import { useAuth } from "./AuthProvider";

// Sapaan di beranda: memakai nama panggilan jika sudah masuk.
export function Greeting() {
  const { profile } = useAuth();
  return <>{profile ? `Halo, ${profile.fullName}!` : "Selamat datang, Barista!"}</>;
}
