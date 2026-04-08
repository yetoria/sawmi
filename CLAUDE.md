# Sawmi

App de suivi de jeûnes islamiques (calendrier hijri + Mawaqit).
Next.js 15 · Supabase · Tailwind · Production-ready.

## Stack
- Framework : Next.js 15 App Router (TypeScript strict)
- DB + Auth : Supabase (PostgreSQL + RLS + OAuth Google/Apple)
- UI : Tailwind CSS v4 + shadcn/ui
- Formulaires : react-hook-form + Zod
- State : Zustand (client) + RSC (serveur)
- Horaires : Mawaqit API (mosquée favorite + fallback GPS)
- Deploy : Vercel

## Commandes
- Dev : `pnpm dev`
- Build : `pnpm build`
- Test : `pnpm test`
- Test fichier : `pnpm test -- fasting`
- Lint : `pnpm lint`
- Format : `pnpm format`
- Type check : `pnpm typecheck`
- Migration : `supabase db push`
- Seed local : `supabase db reset`

## Structure
- `src/app/` — Pages Next.js App Router
- `src/app/app/` — Routes protégées (auth requise)
- `src/app/api/` — Route handlers (webhooks, cron, Mawaqit proxy)
- `src/app/actions/` — Server Actions (toutes les mutations)
- `src/components/ui/` — Composants shadcn/ui
- `src/components/app/` — Composants métier Sawmi
- `src/lib/` — Utilitaires, schémas Zod, hooks
- `src/lib/hijri.ts` — Algorithme conversion Hijri ↔ Grégorien
- `src/lib/mawaqit.ts` — Client Mawaqit (Fajr/Maghrib)
- `src/lib/qadaa.ts` — Calcul dette Qadaa
- `src/stores/` — Zustand stores
- `src/types/` — Types TypeScript globaux
- `supabase/migrations/` — Fichiers SQL versionnés
- `docs/` — Documentation technique (lire avec @docs/fichier.md)

## Conventions essentielles
- Server Components par défaut — `"use client"` uniquement si hook/interaction browser
- Toute mutation = Server Action dans `src/app/actions/`
- Chaque Server Action retourne `{ data, error }` — jamais de throw côté client
- Zod valide toutes les entrées avant insertion en base
- RLS Supabase actif — jamais bypasser avec service_role côté client
- Soft delete : `deleted_at` — jamais de DELETE physique sur les entrées user
- Fichiers : `PascalCase.tsx` (composants), `kebab-case.ts` (tout le reste)
- Imports : alias `@/` obligatoire, jamais de `../../../`
- Un commit = une feature ou un fix. Conventional commits obligatoires.
- Lancer `pnpm typecheck` après toute série de modifications

## Documentation détaillée (charger à la demande)
- Architecture : `@docs/architecture.md`
- Plan : `@docs/plan-implementation.md`
- API : `@docs/conventions-api.md`
- DB/Schéma : `@docs/conventions-db.md`
- UI/Design : `@docs/conventions-ui.md`
- Règles métier : `@docs/regles-metier.md`
- Bugs résolus : `@docs/erreurs-connues.md`

## Ce que Claude fait souvent mal
- Oublier de filtrer `deleted_at is null` dans les requêtes Supabase
- Utiliser `any` au lieu de types stricts ou `unknown`
- Appeler Mawaqit côté client — toujours passer par `/api/mawaqit`
- Oublier de vérifier `auth.uid()` en première ligne des Server Actions
