-- Sawmi initial schema — docs/conventions-db.md

create extension if not exists "pgcrypto";

-- Enums
create type public.fasting_type as enum (
  'ramadan',
  'shawwal',
  'monday_thursday',
  'qadaa',
  'nafil'
);

create type public.fasting_status as enum (
  'completed',
  'broken',
  'missed',
  'qadaa_done'
);

create type public.missed_reason as enum (
  'illness',
  'travel',
  'intentional',
  'menstruation',
  'other'
);

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_url text,
  mosque_url text,
  suhoor_margin smallint not null default 10,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Fasting entries
create table public.fasting_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  gregorian_date date not null,
  hijri_day smallint not null check (hijri_day between 1 and 30),
  hijri_month smallint not null check (hijri_month between 1 and 12),
  hijri_year smallint not null,
  type public.fasting_type not null,
  status public.fasting_status not null,
  missed_reason public.missed_reason,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (user_id, gregorian_date)
);

-- Qadaa
create table public.qadaa_debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade unique,
  initial_debt smallint not null default 0 check (initial_debt >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Reminders
create table public.reminder_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade unique,
  enabled boolean not null default true,
  evening_time time not null default '21:00',
  remind_monday boolean not null default true,
  remind_thursday boolean not null default true,
  remind_ramadan boolean not null default true,
  remind_occasions boolean not null default true,
  push_subscription jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Global occasions (read-only for users)
create table public.islamic_occasions (
  id uuid primary key default gen_random_uuid(),
  hijri_month smallint not null check (hijri_month between 1 and 12),
  hijri_day smallint not null check (hijri_day between 1 and 30),
  name_fr text not null,
  name_ar text not null,
  type text not null check (type in ('eid', 'major', 'special')),
  fasting_recommended boolean not null default false
);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger set_fasting_entries_updated_at
  before update on public.fasting_entries
  for each row execute function public.set_updated_at();

create trigger set_qadaa_debts_updated_at
  before update on public.qadaa_debts
  for each row execute function public.set_updated_at();

create trigger set_reminder_settings_updated_at
  before update on public.reminder_settings
  for each row execute function public.set_updated_at();

-- New user bootstrap
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1), 'Utilisateur')
  );
  insert into public.qadaa_debts (user_id) values (new.id);
  insert into public.reminder_settings (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.fasting_entries enable row level security;
alter table public.qadaa_debts enable row level security;
alter table public.reminder_settings enable row level security;
alter table public.islamic_occasions enable row level security;

create policy "profiles_own"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "fasting_select"
  on public.fasting_entries for select
  using (auth.uid() = user_id and deleted_at is null);

create policy "fasting_insert"
  on public.fasting_entries for insert
  with check (auth.uid() = user_id);

create policy "fasting_update"
  on public.fasting_entries for update
  using (auth.uid() = user_id);

create policy "qadaa_own"
  on public.qadaa_debts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "reminder_own"
  on public.reminder_settings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "occasions_read"
  on public.islamic_occasions for select
  using (true);

-- Indexes
create index idx_fasting_user_date
  on public.fasting_entries (user_id, gregorian_date desc);

create index idx_fasting_hijri
  on public.fasting_entries (user_id, hijri_year, hijri_month);

create index idx_fasting_status
  on public.fasting_entries (user_id, status)
  where deleted_at is null;
