-- Struktur database SeduhSetara (v0.3: login, progres, dan pengaturan tampilan).
-- Cara pakai: buka dashboard Supabase > SQL Editor > tempel isi file ini > Run.
-- File ini aman dijalankan ulang.

-- Profil pengguna: peserta (pendaftar), trainer, atau admin.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'peserta' check (role in ('peserta', 'trainer', 'admin')),
  created_at timestamptz not null default now()
);

-- Pengaturan tampilan (ukuran huruf, kontras, suara, gerakan) ikut tersimpan di akun.
alter table public.profiles
  add column if not exists display_settings jsonb not null default '{}'::jsonb;

-- Materi yang sudah diselesaikan setiap peserta.
create table if not exists public.module_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  module_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, module_slug)
);

-- Langkah terakhir yang dibuka di tiap materi (untuk tombol "Lanjutkan").
-- last_step dihitung dari 0 (langkah pertama = 0).
create table if not exists public.step_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  module_slug text not null,
  last_step integer not null check (last_step >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, module_slug)
);

-- Profil dibuat otomatis saat seseorang mendaftar.
-- Nama diambil dari formulir daftar; peran selalu 'peserta'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Barista')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Apakah pengguna yang sedang login adalah admin?
-- `security definer` agar pengecekan ini tidak terhalang aturan RLS (mencegah rekursi).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Keamanan: setiap orang hanya bisa membaca dan mengubah datanya sendiri.
-- Admin boleh membaca data semua peserta.
alter table public.profiles enable row level security;
alter table public.module_progress enable row level security;
alter table public.step_progress enable row level security;

drop policy if exists "Lihat profil sendiri" on public.profiles;
drop policy if exists "Ubah profil sendiri" on public.profiles;
drop policy if exists "Admin lihat semua profil" on public.profiles;
drop policy if exists "Lihat progres sendiri" on public.module_progress;
drop policy if exists "Catat progres sendiri" on public.module_progress;
drop policy if exists "Admin lihat semua progres" on public.module_progress;
drop policy if exists "Lihat langkah sendiri" on public.step_progress;
drop policy if exists "Admin lihat semua langkah" on public.step_progress;
drop policy if exists "Catat langkah sendiri" on public.step_progress;
drop policy if exists "Ubah langkah sendiri" on public.step_progress;

create policy "Lihat profil sendiri" on public.profiles
  for select using ((select auth.uid()) = id);
create policy "Admin lihat semua profil" on public.profiles
  for select using ((select public.is_admin()));
create policy "Ubah profil sendiri" on public.profiles
  for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Pengguna hanya boleh mengubah nama dan pengaturan tampilannya sendiri,
-- TIDAK boleh mengubah perannya.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, display_settings) on public.profiles to authenticated;

create policy "Lihat progres sendiri" on public.module_progress
  for select using ((select auth.uid()) = user_id);
create policy "Admin lihat semua progres" on public.module_progress
  for select using ((select public.is_admin()));
create policy "Catat progres sendiri" on public.module_progress
  for insert with check ((select auth.uid()) = user_id);

create policy "Lihat langkah sendiri" on public.step_progress
  for select using ((select auth.uid()) = user_id);
create policy "Admin lihat semua langkah" on public.step_progress
  for select using ((select public.is_admin()));
create policy "Catat langkah sendiri" on public.step_progress
  for insert with check ((select auth.uid()) = user_id);
create policy "Ubah langkah sendiri" on public.step_progress
  for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Menjadikan seseorang admin (jalankan manual, ganti emailnya):
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'admin@contoh.com');
