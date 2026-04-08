# docs/architecture.md — Sawmi

## Vision

### Pitch
Sawmi est une application web production-ready destinée à un cercle familial et proche.
Elle permet de journaliser ses jeûnes islamiques (Ramadan, Shawwal, Lundi-Jeudi, Qadaa, Nafil),
de suivre sa dette Qadaa, de visualiser ses statistiques personnelles, et de rester informé
des prochaines occasions islamiques via un calendrier Hijri intégré.
Les horaires de Suhoor (Fajr) et d'Iftar (Maghrib) sont fournis par Mawaqit.

### Utilisateurs cibles
- Musulman(e) francophone, usage personnel et cercle proche
- Authentification : Google OAuth + Apple Sign-In (via Supabase Auth)
- Chaque utilisateur a ses données totalement isolées (RLS)

### Niveau de finition
Production-ready : robuste, peaufiné, déployable publiquement.

### Périmètre MVP (par priorité)
1. Calendrier Hijri avec navigation
2. Journal de jeûnes — types : Ramadan, Shawwal, Lundi-Jeudi, Qadaa, Nafil
3. Compteur de jours jeûnés dans le mois Hijri en cours
4. Qadaa — suivi des jours à rattraper (dette initiale + calcul auto)
5. Horaires Suhoor / Iftar via Mawaqit (mosquée favorite + fallback GPS)
6. Prochaines occasions islamiques importantes
7. Statistiques personnelles — historique annuel, streaks, totaux
8. Rappels — notification la veille au soir pour les jeûnes recommandés

### Hors périmètre v1
- Horaires des 5 prières complètes
- Contenu religieux (invocations, Quran, hadiths)
- Version mobile native (App Store / Play Store)
- Interface multilingue (FR uniquement)
- Partage entre membres de la famille

### Langue
Français uniquement (interface). Arabe pour les termes islamiques et le calendrier.

---

## Stack technique

### Framework
- **Next.js 15** — App Router, SSR + Server Actions + API Routes
- TypeScript strict (`strict: true`, `noUncheckedIndexedAccess: true`)
- Rendu : Server Components par défaut, `"use client"` minimal

### Base de données & Auth
- **Supabase**
  - PostgreSQL (région EU West — RGPD)
  - Auth : Google OAuth + Apple Sign-In
  - SDK : `@supabase/supabase-js` + `@supabase/ssr`
  - Row Level Security activé sur toutes les tables user

### Styling
- **Tailwind CSS v4**
- **shadcn/ui** — composants accessibles
- Thème : palette dorée islamique, dark/light switchable

### State & Formulaires
- **Zustand** — session utilisateur, préférences thème/mosquée
- **react-hook-form + Zod** — tous les formulaires

### Horaires de prière
- **Mawaqit API** — source principale
  - Mosquée favorite : URL Mawaqit stockée dans `profiles`
  - Fallback : coordonnées GPS → API Mawaqit publique
  - Proxy côté serveur : `/api/mawaqit` (jamais appelé côté client)
  - Cache : revalidation toutes les 24h (Vercel ISR)
- Affichage : Suhoor (Fajr - marge utilisateur) + Iftar (Maghrib)

### Hébergement & CI
- **Vercel** — déploiement automatique sur push `main`
- Preview deployments sur chaque PR
- Cron job Vercel : rappels push notifications (18h00 UTC)

### Libs complémentaires
| Lib | Usage |
|---|---|
| `date-fns` | Manipulation dates grégoriennes |
| `sonner` | Toasts |
| `web-push` | Notifications push |
| `class-variance-authority` | Variants composants |
| `clsx` + `tailwind-merge` | Classes conditionnelles |

### Repo
- Mono-repo unique Next.js, `src/` activé
- Pas de monorepo (Turborepo/Nx) en v1

---

## Architecture des données

### Flux principal
```
User → Page (RSC) → Server Action → Supabase (RLS) → PostgreSQL
                                  ↓
                             Zod validation
```

### Flux horaires Mawaqit
```
User (GPS ou URL mosquée) → /api/mawaqit (proxy Next.js)
  → Mawaqit API externe → Cache Vercel 24h → Client
```

### Flux rappels
```
Vercel Cron (18h UTC) → /api/push/send (Route Handler)
  → Supabase (users avec rappels activés) → Web Push → Browser
```
