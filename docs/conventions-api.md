# docs/conventions-api.md — Sawmi

## Style
- **Server Actions** pour toutes les mutations (pas de REST classique)
- **Route Handlers** (`/api/`) uniquement pour : proxy Mawaqit, push notifications, Vercel Cron

## Format de réponse (Server Actions)
```ts
// Toujours ce shape — jamais de throw côté client
type ActionResult<T> =
  | { data: T; error: null }
  | { data: null; error: string }
```

## Validation
- **Zod** sur toutes les Server Actions, avant tout traitement
- Schémas dans `src/lib/schemas/` — partagés client + serveur
- Pattern :
```ts
// src/app/actions/fasting.ts
export async function createFastingEntry(input: unknown): ActionResult<FastingEntry> {
  const user = await getUser()  // 1. Auth check toujours en premier
  if (!user) return { data: null, error: "Non authentifié" }

  const parsed = FastingEntrySchema.safeParse(input)  // 2. Validation Zod
  if (!parsed.success) return { data: null, error: parsed.error.message }

  // 3. Calcul dates hijri depuis gregorian_date
  // 4. Insert Supabase
  // 5. Return { data, error: null }
}
```

## Auth des routes
- `middleware.ts` : redirige `/app/*` vers `/auth` si session absente
- Chaque Server Action vérifie `await getUser()` en **première ligne**
- Jamais de donnée retournée sans vérification `user.id === entry.user_id`

## Route Handler Mawaqit
```
GET /api/mawaqit?lat=48.8&lng=2.3       ← fallback GPS
GET /api/mawaqit?mosque=URL_MAWAQIT     ← mosquée favorite
```
- Cache : `revalidate: 86400` (24h)
- Réponse : `{ fajr: "05:12", maghrib: "20:47", suhoor: "05:02" }`
- Jamais appelé côté client directement — toujours via ce proxy

## Route Handler Push
```
POST /api/push/subscribe   ← enregistre subscription WebPush
POST /api/push/send        ← déclenché par Vercel Cron (secret requis)
```

## Pagination
- Cursor-based via Supabase `.range()` — pas d'offset
- Page par défaut : 20 entrées
- Paramètre : `cursor` (dernière `created_at` reçue)

## Versioning
- Pas de versioning `/v1/` — app monoproduit, pas d'API publique

## Uploads
- Non prévu en v1
