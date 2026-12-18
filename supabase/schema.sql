-- Struktur database SeduhSetara (tahap berikutnya: login dan progres peserta).
-- Cara pakai: buka dashboard Supabase > SQL Editor > tempel isi file ini > Run.

-- Profil pengguna: peserta, trainer, atau admin perusahaan.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'peserta' check (role in ('peserta', 'trainer', 'admin')),
  created_at timestamptz not null default now()
);

-- Materi yang sudah diselesaikan setiap peserta.
create table if not exists public.module_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  module_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, module_slug)
);

-- Keamanan: setiap orang hanya bisa membaca dan mengubah datanya sendiri.
alter table public.profiles enable row level security;
alter table public.module_progress enable row level security;

create policy "Lihat profil sendiri" on public.profiles
  for select using ((select auth.uid()) = id);
create policy "Ubah profil sendiri" on public.profiles
  for update using ((select auth.uid()) = id);

create policy "Lihat progres sendiri" on public.module_progress
  for select using ((select auth.uid()) = user_id);
create policy "Catat progres sendiri" on public.module_progress
  for insert with check ((select auth.uid()) = user_id);
