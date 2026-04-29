# Sawmi

> **© 2025 Yasir Agency — All Rights Reserved.**  
> Ce code source est la propriété exclusive de Yasir Agency. Toute reproduction, copie, modification ou réutilisation, totale ou partielle, sans autorisation écrite préalable est strictement interdite.  
> Pour toute demande de licence : yasiragency@proton.me

Application de suivi de jeûnes islamiques — calendrier hijri, journal quotidien, statistiques personnelles, horaires de prière et suivi des qadaa.

**En ligne :** En cours de déploiement

---

## Le contexte

Sawmi est née d'un besoin simple : beaucoup de musulmans jeûnent en dehors du Ramadan (jeûnes lundi/jeudi, jeûnes de compensation, etc.) mais aucun outil ne permet de les suivre simplement. Les applis existantes se concentrent sur le Ramadan ou sont trop complexes.

Le public cible est celui qui veut un suivi minimaliste et efficace : noter ses jeûnes, visualiser sa régularité, suivre ses qadaa et consulter les horaires de prière — tout sans friction.

## Ce que le site fait

- **Journal de jeûnes** — noter chaque jour jeûné (obligatoire, volontaire, compensation) avec commentaire optionnel
- **Calendrier hijri interactif** — navigation mois par mois avec indication visuelle des jours jeûnés
- **Statistiques personnelles** — répartition par type de jeûne, séries en cours, totaux annuels
- **Horaires de prière** — récupération automatique via l'API Mawaqit, proxyé côté serveur
- **Suivi Qur'an et qadaa** — progression de lecture et dettes de jeûne à rattraper
- **Rappels push** — notifications web pour rappeler les horaires de prière (via Web Push)

## Stack technique

| Partie | Choix |
|--------|-------|
| Frontend | Next.js 15 (App Router) |
| Base de données | Supabase (PostgreSQL + Auth) |
| Styles | Tailwind CSS v4 + shadcn/ui |
| État client | Zustand |
| Tests | Vitest |
| Déploiement | Vercel |

## Architecture

```
src/
  app/          # Routes Next.js (App Router)
    app/        # Pages authentifiées
    api/        # Route handlers (proxy Mawaqit, push, cron)
    actions/    # Server Actions (mutations)
  components/
    ui/         # Composants shadcn/ui
    app/        # Composants métier
  lib/          # Utilitaires, schémas, hooks
  stores/       # Stores Zustand
  types/        # Types TypeScript (DB)
supabase/
  migrations/   # Migrations SQL versionnées
```

## Points techniques intéressants

**Calendrier hijri côté client** — J'ai implémenté la conversion grégorien/hijri directement en TypeScript plutôt que d'ajouter une lib externe. Le calcul est standard et ajouter une dépendance de plusieurs kilooctets pour une formule mathématique fixe n'avait pas de sens. Résultat : zéro dépendance calendaire, full contrôle sur l'affichage et la locale.

**Proxy Mawaqit obligatoire** — L'API Mawaqit nécessite une clé et n'autorise pas les appels cross-origin depuis le navigateur. Tous les appels passent par une route handler Next.js (`/api/mawaqit`) qui ajoute la clé, met en cache la réponse 24h côté Vercel, et renvoie les données propres au client. Ça évite d'exposer la clé et réduit les latences.

**Soft delete universel** — Toutes les tables de données utilisateur utilisent un champ `deleted_at`. Aucun `DELETE` physique n'est jamais exécuté côté application. Les requêtes Supabase filtrent systématiquement `.is("deleted_at", null)` et les politiques RLS en tiennent compte. C'est une contrainte qui demande de la discipline, mais elle garantit la récupération de données et la traçabilité.

## Développement local

```bash
pnpm install
cp .env.example .env.local
# Remplir .env.local avec tes clés Supabase

supabase start
supabase db reset

pnpm dev
```

**Variables d'environnement requises :**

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

## Déploiement

1. Créer un projet sur [Vercel](https://vercel.com)
2. Connecter le repo GitHub
3. Ajouter les variables d'environnement listées ci-dessus
4. `pnpm build` est utilisé automatiquement

## Auteur

Développé par **Yasir Agency**.

---

**Protection du code source**

Ce dépôt est public à des fins de transparence et de portfolio uniquement. Le code, la structure, le design system et les assets visuels sont la propriété intellectuelle de Yasir Agency. Voir le fichier [`LICENSE`](./LICENSE).
