# Plan d'implémentation — Sawmi

## Phase 1 — Scaffold et fondations
- [ ] Init Next.js 15 : `pnpm create next-app@latest sawmi --typescript --tailwind --app --src-dir`
- [ ] Config Biome (`biome.json`) — lint + format
- [ ] Config TypeScript strict (`tsconfig.json`)
- [ ] Config path alias `@/` dans tsconfig
- [ ] Setup shadcn/ui : `pnpm dlx shadcn@latest init`
- [ ] Setup Supabase CLI + projet local
- [ ] Variables d'env (`.env.local` depuis `.env.example`)
- [ ] Arborescence dossiers complète + `.gitkeep`
- [ ] Fichiers CLAUDE.md + docs/ + slash commands
- [ ] `git init && git commit -m "chore: initial scaffold"`
- [ ] Vérifier `pnpm build` passe sans erreur

## Phase 2 — Base de données & Auth
- [ ] Migrations SQL : enums + tables + RLS + index + triggers
- [ ] Seed : occasions islamiques (13 entrées)
- [ ] Supabase Auth : Google OAuth configuré
- [ ] Supabase Auth : Apple Sign-In configuré
- [ ] Middleware Next.js : protection routes `/app/*`
- [ ] `src/lib/supabase/` : clients server + client + middleware
- [ ] `src/types/database.ts` : types générés depuis Supabase
- [ ] Page `/auth` : boutons Google + Apple
- [ ] Callback route `/auth/callback`
- [ ] Test : login → redirect → logout

## Phase 3 — Algorithme Hijri & Mawaqit
- [ ] `src/lib/hijri.ts` : gregorianToJulian, julianToHijri, hijriToGregorian
- [ ] Tests Vitest : conversions dates connues (≥ 20 cas)
- [ ] `src/app/api/mawaqit/route.ts` : proxy + cache 24h
- [ ] `src/lib/mawaqit.ts` : fetchPrayerTimes(coords | mosqueUrl)
- [ ] `src/lib/mawaqit.ts` : calcul Suhoor (Fajr - marge)
- [ ] Test : appel API Mawaqit mock + parsing réponse

## Phase 4 — Journal de jeûnes
- [ ] Schémas Zod : `src/lib/schemas/fasting.ts`
- [ ] Server Actions : `createFastingEntry`, `updateFastingEntry`, `deleteFastingEntry`
- [ ] `src/lib/qadaa.ts` : calcul QadaaBalance
- [ ] Composant `FastingEntryForm` (react-hook-form + shadcn)
- [ ] Page `/app/journal` : liste du mois + formulaire
- [ ] Compteur jours jeûnés dans le mois courant
- [ ] Gestion soft delete (corbeille + confirmation)
- [ ] Test : CRUD entrées + calcul Qadaa

## Phase 5 — Calendrier Hijri
- [ ] Composant `HijriCalendar` : navigation mois
- [ ] Indicateurs visuels : jeûné / manqué / rompu / qadaa
- [ ] Indicateurs occasions islamiques sur le calendrier
- [ ] Affichage Suhoor/Iftar du jour sélectionné
- [ ] Page `/app/calendar`
- [ ] Navigation clavier (←→ jours, ↑↓ semaines)

## Phase 6 — Occasions islamiques
- [ ] Page `/app/occasions` : liste des prochaines occasions
- [ ] Composant `OccasionCard` : nom AR + FR, type, countdown
- [ ] Badge sur le calendrier pour les jours avec occasion
- [ ] Filtrage : à venir dans les 30 prochains jours

## Phase 7 — Statistiques
- [ ] `src/lib/stats.ts` : calculs (total annuel, streak, par type)
- [ ] Page `/app/stats` : dashboard
- [ ] Composants : `YearHeatmap`, `MonthlyBar`, `QadaaProgress`
- [ ] Sélecteur d'année hijri
- [ ] Test : fonctions de calcul stats

## Phase 8 — Paramètres & Profil
- [ ] Page `/app/settings`
- [ ] Section Profil : nom, avatar
- [ ] Section Mawaqit : URL mosquée + test de connexion + GPS fallback
- [ ] Section Qadaa : dette initiale (saisie manuelle)
- [ ] Section Rappels : toggle + heure + types de jeûnes
- [ ] Section Thème : dark / light toggle
- [ ] Server Actions : `updateProfile`, `updateReminderSettings`

## Phase 9 — Rappels push
- [ ] `src/app/api/push/subscribe/route.ts` : enregistrement subscription
- [ ] `src/app/api/push/send/route.ts` : envoi (appelé par cron)
- [ ] Vercel Cron Job config (`vercel.json`)
- [ ] Logique : identifier users à notifier la veille
- [ ] Test : envoi notification mock

## Phase 10 — Polish & Déploiement
- [ ] Métadonnées SEO (`src/app/layout.tsx`)
- [ ] PWA manifest + icônes
- [ ] Loading skeletons sur toutes les pages
- [ ] Error boundaries (`error.tsx`) sur tous les segments
- [ ] Audit accessibilité WCAG AA
- [ ] `pnpm test:coverage` — vérifier couverture fonctions critiques
- [ ] Config Vercel : variables d'env prod
- [ ] Premier déploiement prod
- [ ] Test E2E manuel : parcours complet login → jeûne → stats
