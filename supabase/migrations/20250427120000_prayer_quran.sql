-- Sawmi — Prayer & Quran tracking

create type public.prayer_status as enum (
  'on_time',
  'late',
  'mosque',
  'missed',
  'excused'
);

create type public.quran_entry_type as enum (
  'reading',
  'memorization',
  'review'
);

-- Prayer entries (one row per day)
create table public.prayer_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  gregorian_date date not null,
  fajr_status public.prayer_status,
  dhuhr_status public.prayer_status,
  asr_status public.prayer_status,
  maghrib_status public.prayer_status,
  isha_status public.prayer_status,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, gregorian_date)
);

-- Quran entries (multiple per day allowed)
create table public.quran_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  gregorian_date date not null,
  pages_read smallint not null default 0 check (pages_read >= 0),
  verses_read smallint not null default 0 check (verses_read >= 0),
  surah_start smallint,
  ayah_start smallint,
  surah_end smallint,
  ayah_end smallint,
  type public.quran_entry_type not null default 'reading',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- updated_at triggers

create trigger set_prayer_entries_updated_at
  before update on public.prayer_entries
  for each row execute function public.set_updated_at();

create trigger set_quran_entries_updated_at
  before update on public.quran_entries
  for each row execute function public.set_updated_at();

-- RLS

alter table public.prayer_entries enable row level security;
alter table public.quran_entries enable row level security;

create policy "prayer_select"
  on public.prayer_entries for select
  using (auth.uid() = user_id);

create policy "prayer_insert"
  on public.prayer_entries for insert
  with check (auth.uid() = user_id);

create policy "prayer_update"
  on public.prayer_entries for update
  using (auth.uid() = user_id);

create policy "prayer_delete"
  on public.prayer_entries for delete
  using (auth.uid() = user_id);

create policy "quran_select"
  on public.quran_entries for select
  using (auth.uid() = user_id);

create policy "quran_insert"
  on public.quran_entries for insert
  with check (auth.uid() = user_id);

create policy "quran_update"
  on public.quran_entries for update
  using (auth.uid() = user_id);

create policy "quran_delete"
  on public.quran_entries for delete
  using (auth.uid() = user_id);

-- Indexes

create index idx_prayer_user_date
  on public.prayer_entries (user_id, gregorian_date desc);

create index idx_quran_user_date
  on public.quran_entries (user_id, gregorian_date desc);

create index idx_quran_user_type
  on public.quran_entries (user_id, type);
