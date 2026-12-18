"use client";

import type { Session } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { clearLocalProgress, syncProgress } from "@/lib/progress";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

export type Role = "peserta" | "trainer" | "admin";

export type Profile = {
  id: string;
  fullName: string;
  role: Role;
  email: string;
};

type AuthState = {
  /** Supabase sudah diatur? Jika tidak, fitur login disembunyikan. */
  configured: boolean;
  /** `true` selama status login belum diketahui (sesaat setelah halaman dibuka). */
  loading: boolean;
  profile: Profile | null;
  /** Ganti nama panggilan. Mengembalikan pesan galat, atau `null` jika berhasil. */
  updateName: (name: string) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function loadProfile(session: Session): Promise<Profile> {
  const supabase = getSupabase()!;
  const { data } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", session.user.id)
    .maybeSingle();
  return {
    id: session.user.id,
    email: session.user.email ?? "",
    fullName: data?.full_name ?? session.user.user_metadata?.full_name ?? "Barista",
    role: (data?.role as Role) ?? "peserta",
  };
}

// Menyimpan status login untuk seluruh aplikasi.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        setProfile(null);
        setLoading(false);
        return;
      }
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "USER_UPDATED") {
        // Jangan memanggil Supabase langsung di dalam callback ini (bisa macet);
        // tunda sebentar sesuai anjuran dokumentasi Supabase.
        setTimeout(async () => {
          setProfile(await loadProfile(session));
          setLoading(false);
          // Kirim progres yang tertunda / dari perangkat ini ke akun.
          await syncProgress();
        }, 0);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const updateName = useCallback(
    async (name: string) => {
      const supabase = getSupabase();
      if (!supabase || !profile) return "Kamu belum masuk.";
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: name })
        .eq("id", profile.id);
      if (error) return "Nama belum tersimpan. Coba lagi sebentar lagi.";
      setProfile({ ...profile, fullName: name });
      return null;
    },
    [profile],
  );

  const signOut = useCallback(async () => {
    await getSupabase()?.auth.signOut();
    // Progres tetap aman di akun. Hapus salinannya di perangkat ini,
    // agar orang lain yang memakai perangkat yang sama tidak melihatnya.
    clearLocalProgress();
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ configured: isSupabaseConfigured, loading, profile, updateName, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const noSubscribe = () => () => {};

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  // Selama halaman "dihidupkan" (hydration), tampilkan keadaan yang sama dengan versi server
  // (status login belum diketahui), agar tidak terjadi galat tampilan yang tidak cocok.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!value) throw new Error("useAuth harus dipakai di dalam <AuthProvider>.");
  if (!hydrated) return { ...value, loading: value.configured, profile: null };
  return value;
}
