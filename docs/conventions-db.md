# docs/conventions-db.md — Sawmi

## Champs communs (toutes les tables user)
```sql
id          uuid primary key default gen_random_uuid()
created_at  timestamptz not null default now()
updated_at  timestamptz not null default now()
deleted_at  timestamptz  -- soft delete, null = actif
```

## Soft delete
- Toutes les tables user ont `deleted_at`
- Supprimé = `deleted_at = now()`, jamais de DELETE physique
- Toutes les requêtes filtrent `where deleted_at is null`
- RLS inclut ce filtre
- Suppression physique uniquement via cascade `auth.users` (RGPD)

## Trigger `updated_at`
```sql
create or replace function set_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger set_updated_at
  before update on fasting_entries
  for each row execute function set_updated_at();
-- Répéter sur chaque table user
```

## Schéma complet

### Enums
```sql
create type fasting_type as enum (
  'ramadan', 'shawwal', 'monday_thursday', 'qadaa', 'nafil'
);
create type fasting_status as enum (
  'completed', 'broken', 'missed', 'qadaa_done'
);
create type missed_reason as enum (
  'illness', 'travel', 'intentional', 'menstruation', 'other'
);
```

### Table `profiles`
```sql
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null,
  avatar_url    text,
  mosque_url    text,   -- URL Mawaqit mosquée favorite
  suhoor_margin smallint not null default 10,  -- minutes avant Fajr
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
```

### Table `fasting_entries`
```sql
create table fasting_entries (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references profiles(id) on delete cascade,
  gregorian_date  date not null,
  hijri_day       smallint not null check (hijri_day between 1 and 30),
  hijri_month     smallint not null check (hijri_month between 1 and 12),
  hijri_year      smallint not null,
  type            fasting_type not null,
  status          fasting_status not null,
  missed_reason   missed_reason,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz,
  unique (user_id, gregorian_date)
);
```

### Table `qadaa_debts`
```sql
create table qadaa_debts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references profiles(id) on delete cascade unique,
  initial_debt  smallint not null default 0 check (initial_debt >= 0),
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
```

### Table `reminder_settings`
```sql
create table reminder_settings (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references profiles(id) on delete cascade unique,
  enabled           boolean not null default true,
  evening_time      time not null default '21:00',
  remind_monday     boolean not null default true,
  remind_thursday   boolean not null default true,
  remind_ramadan    boolean not null default true,
  remind_occasions  boolean not null default true,
  push_subscription jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
```

### Table `islamic_occasions`
```sql
create table islamic_occasions (
  id                   uuid primary key default gen_random_uuid(),
  hijri_month          smallint not null check (hijri_month between 1 and 12),
  hijri_day            smallint not null check (hijri_day between 1 and 30),
  name_fr              text not null,
  name_ar              text not null,
  type                 text not null check (type in ('eid', 'major', 'special')),
  fasting_recommended  boolean not null default false
);
```

## RLS
```sql
alter table profiles          enable row level security;
alter table fasting_entries   enable row level security;
alter table qadaa_debts       enable row level security;
alter table reminder_settings enable row level security;

create policy "own data only" on fasting_entries
  for all using (auth.uid() = user_id and deleted_at is null);
-- Répéter pour profiles, qadaa_debts, reminder_settings

create policy "read occasions" on islamic_occasions
  for select using (true);
```

## Index
```sql
create index idx_fasting_user_date
  on fasting_entries(user_id, gregorian_date desc);
create index idx_fasting_hijri
  on fasting_entries(user_id, hijri_year, hijri_month);
create index idx_fasting_status
  on fasting_entries(user_id, status) where deleted_at is null;
```

## Migrations (Supabase CLI)
1. Modifier le schéma dans `supabase/migrations/*.sql`
2. `supabase db diff --schema public` → génère migration
3. `supabase db push` → applique en staging/prod
4. Nommage : `20240901120000_add_fasting_entries.sql`
5. **Jamais modifier une migration déjà poussée en prod**
6. Tester avec `supabase db reset` en local avant push

## Seeds (`supabase/seed.sql`)
- 13 occasions islamiques (données statiques)
- 1 user de test + 30 entrées Ramadan
- Commande : `supabase db reset`

## Conventions nommage SQL
| Élément | Convention | Exemple |
|---|---|---|
| Tables | snake_case pluriel | `fasting_entries` |
| Colonnes | snake_case | `gregorian_date` |
| Index | `idx_<table>_<colonnes>` | `idx_fasting_user_date` |
| Triggers | `set_<action>` | `set_updated_at` |
| Policies | description lisible | `"own data only"` |
