# Sawmi

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyetoria%2Fsawmi&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY,VAPID_SUBJECT,CRON_SECRET&envDescription=Required%20API%20keys%20for%20Supabase%20and%20Web%20Push&project-name=sawmi&repo-name=sawmi)

Application de suivi de jeûnes islamiques. Calendrier hijri, journal, statistiques, horaires de prière Mawaqit, suivi Qur'an et qadaa.

## Stack

Next.js 15 · Supabase · Tailwind CSS v4 · shadcn/ui · Vercel

## Démarrage

```bash
pnpm install
cp .env.example .env.local
# Remplir .env.local avec tes clés Supabase

supabase start
supabase db reset

pnpm dev
```

## Déploiement

1. Créer un projet sur [Vercel](https://vercel.com)
2. Connecter le repo GitHub
3. Ajouter les variables d'environnement listées dans `.env.example`
4. `pnpm build` est utilisé automatiquement

## Variables d'environnement

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé anonyme Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service role (serveur uniquement) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Clé publique VAPID pour les push |
| `VAPID_PRIVATE_KEY` | Clé privée VAPID (serveur uniquement) |
| `VAPID_SUBJECT` | Email de contact pour VAPID |
| `CRON_SECRET` | Secret pour sécuriser les routes cron |
| `MAWAQIT_API_KEY` | (Optionnel) Clé API Mawaqit |

## Documentation

Voir `docs/` pour l'architecture complète.

## Licence

MIT
