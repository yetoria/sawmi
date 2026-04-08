# Sawmi 🌙

Application de suivi de jeûnes islamiques — calendrier hijri, journal, statistiques, horaires Mawaqit.

## Stack
Next.js 15 · Supabase · Tailwind · Vercel

## Démarrage rapide

```bash
pnpm install
cp .env.example .env.local
# Remplir .env.local avec vos clés Supabase

supabase start        # DB locale
supabase db reset     # Migrations + seed

pnpm dev              # http://localhost:3000
```

## Commandes
| Commande | Description |
|---|---|
| `pnpm dev` | Serveur de développement |
| `pnpm build` | Build production |
| `pnpm test` | Tests Vitest |
| `pnpm lint` | Biome lint |
| `pnpm format` | Biome format |
| `pnpm typecheck` | TypeScript check |
| `supabase db push` | Appliquer migrations |

## Documentation
Voir `docs/` pour la documentation complète du projet.
Commencer par `docs/architecture.md` et `docs/plan-implementation.md`.
