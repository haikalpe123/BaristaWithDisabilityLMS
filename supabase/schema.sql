-- Struktur database SeduhSetara (v0.4: login, progres, pengaturan tampilan, dan modul).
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

-- =====================================================================
-- MODUL (v0.4): materi pelatihan yang ditulis admin lewat Dapur Admin.
-- Materi berlisensi CC BY-SA 4.0.
-- =====================================================================

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  -- Alamat halaman: huruf kecil, angka, dan tanda hubung. Tidak bisa diubah setelah terbit.
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) > 0),
  summary text not null default '',
  emoji text not null default '☕',
  cover_image_url text,
  duration_minutes integer not null default 10 check (duration_minutes between 1 and 240),
  level text not null default 'dasar' check (level in ('dasar', 'menengah', 'lanjut')),
  sort_order integer not null default 0,
  status text not null default 'draf' check (status in ('draf', 'terbit', 'arsip')),
  license_accepted boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  -- Modul hanya boleh terbit jika lisensi CC BY-SA 4.0 sudah disetujui.
  check (status <> 'terbit' or license_accepted)
);

create table if not exists public.module_steps (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  position integer not null check (position >= 0),
  title text not null check (length(trim(title)) > 0),
  text text not null check (length(trim(text)) > 0),
  emoji text not null default '☕',
  image_url text,
  -- Penjelasan gambar untuk pembaca layar: WAJIB diisi.
  image_alt text not null check (length(trim(image_alt)) > 0),
  tip text,
  video_bisindo_url text,
  unique (module_id, position)
);

create index if not exists module_steps_module_id_idx on public.module_steps (module_id);

alter table public.modules enable row level security;
alter table public.module_steps enable row level security;

drop policy if exists "Semua orang lihat modul terbit" on public.modules;
drop policy if exists "Admin kelola modul" on public.modules;
drop policy if exists "Semua orang lihat langkah modul terbit" on public.module_steps;
drop policy if exists "Admin kelola langkah" on public.module_steps;

create policy "Semua orang lihat modul terbit" on public.modules
  for select using (status = 'terbit' or (select public.is_admin()));
create policy "Admin kelola modul" on public.modules
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Semua orang lihat langkah modul terbit" on public.module_steps
  for select using (
    exists (
      select 1 from public.modules m
      where m.id = module_id and (m.status = 'terbit' or (select public.is_admin()))
    )
  );
create policy "Admin kelola langkah" on public.module_steps
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- Menyimpan modul beserta semua langkahnya sekaligus (semua berhasil, atau tidak sama sekali).
-- Dipanggil dari Dapur Admin. `security invoker`: aturan RLS di atas tetap berlaku.
create or replace function public.save_module(payload jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_module_id uuid := nullif(payload ->> 'id', '')::uuid;
  old_slug text;
  old_published timestamptz;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh menyimpan modul.';
  end if;

  if v_module_id is null then
    insert into public.modules (slug, title, summary, emoji, cover_image_url, duration_minutes, level, sort_order, created_by)
    values (
      payload ->> 'slug',
      payload ->> 'title',
      coalesce(payload ->> 'summary', ''),
      coalesce(nullif(payload ->> 'emoji', ''), '☕'),
      nullif(payload ->> 'coverImageUrl', ''),
      coalesce((payload ->> 'durationMinutes')::integer, 10),
      coalesce(payload ->> 'level', 'dasar'),
      coalesce((payload ->> 'sortOrder')::integer, (select coalesce(max(sort_order), 0) + 1 from public.modules)),
      (select auth.uid())
    )
    returning id into v_module_id;
  else
    select slug, published_at into old_slug, old_published from public.modules where id = v_module_id;
    if not found then
      raise exception 'Modul tidak ditemukan.';
    end if;
    -- Alamat modul yang sudah pernah terbit tidak boleh diganti, agar progres peserta tidak hilang.
    if old_published is not null and old_slug <> payload ->> 'slug' then
      raise exception 'Alamat (slug) modul yang sudah terbit tidak bisa diganti.';
    end if;
    update public.modules set
      slug = payload ->> 'slug',
      title = payload ->> 'title',
      summary = coalesce(payload ->> 'summary', ''),
      emoji = coalesce(nullif(payload ->> 'emoji', ''), '☕'),
      cover_image_url = nullif(payload ->> 'coverImageUrl', ''),
      duration_minutes = coalesce((payload ->> 'durationMinutes')::integer, 10),
      level = coalesce(payload ->> 'level', 'dasar'),
      sort_order = coalesce((payload ->> 'sortOrder')::integer, sort_order),
      updated_at = now()
    where id = v_module_id;
  end if;

  delete from public.module_steps where module_steps.module_id = v_module_id;
  insert into public.module_steps (module_id, position, title, text, emoji, image_url, image_alt, tip, video_bisindo_url)
  select
    v_module_id,
    (step.ordinality - 1)::integer,
    step.value ->> 'title',
    step.value ->> 'text',
    coalesce(nullif(step.value ->> 'emoji', ''), '☕'),
    nullif(step.value ->> 'imageUrl', ''),
    step.value ->> 'imageAlt',
    nullif(step.value ->> 'tip', ''),
    nullif(step.value ->> 'videoBisindoUrl', '')
  from jsonb_array_elements(coalesce(payload -> 'steps', '[]'::jsonb)) with ordinality as step;

  return v_module_id;
end;
$$;

-- Tempat menyimpan gambar modul. Semua orang bisa melihat, hanya admin yang bisa mengunggah.
insert into storage.buckets (id, name, public)
values ('modul', 'modul', true)
on conflict (id) do nothing;

drop policy if exists "Admin unggah gambar modul" on storage.objects;
drop policy if exists "Admin ubah gambar modul" on storage.objects;
drop policy if exists "Admin hapus gambar modul" on storage.objects;

create policy "Admin unggah gambar modul" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'modul' and (select public.is_admin()));
create policy "Admin ubah gambar modul" on storage.objects
  for update to authenticated
  using (bucket_id = 'modul' and (select public.is_admin()));
create policy "Admin hapus gambar modul" on storage.objects
  for delete to authenticated
  using (bucket_id = 'modul' and (select public.is_admin()));

-- =====================================================================
-- IZIN AKSES TABEL
-- Proyek Supabase baru tidak otomatis memberi izin ke tabel baru, jadi izinnya
-- ditulis di sini. Izin ini hanya "pintu depan"; siapa boleh melihat/mengubah
-- BARIS mana tetap diatur oleh aturan RLS (policy) di atas.
--   anon          = pengunjung yang belum masuk
--   authenticated = pengguna yang sudah masuk
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Modul yang terbit bisa dibaca semua orang; hanya admin yang bisa mengubah (RLS).
grant select on public.modules, public.module_steps to anon, authenticated;
grant insert, update, delete on public.modules, public.module_steps to authenticated;

-- Profil: baca milik sendiri (admin: semua). Hanya nama & pengaturan tampilan yang boleh diubah.
grant select on public.profiles to authenticated;

-- Progres belajar milik sendiri.
grant select, insert on public.module_progress to authenticated;
grant select, insert, update on public.step_progress to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.save_module(jsonb) to authenticated;

-- Menjadikan seseorang admin (jalankan manual, ganti emailnya):
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'admin@contoh.com');
