# docs/regles-metier.md — Sawmi

## Domaine
Suivi personnel de jeûnes islamiques selon le calendrier hijri,
avec horaires Suhoor/Iftar via Mawaqit.

## Glossaire (utiliser ces termes dans le code)
| Terme | Type code | Définition |
|---|---|---|
| Jeûne | `FastingEntry` | Un jour enregistré avec type et statut |
| Type de jeûne | `FastingType` | ramadan / shawwal / monday_thursday / qadaa / nafil |
| Statut | `FastingStatus` | completed / broken / missed / qadaa_done |
| Raison manqué | `MissedReason` | illness / travel / intentional / menstruation / other |
| Dette Qadaa | `QadaaBalance.total` | Jours à rattraper |
| Suhoor | `suhoor` | Repas avant l'aube (avant Fajr) |
| Iftar | `iftar` | Rupture du jeûne (Maghrib) |
| Occasion | `IslamicOccasion` | Jour islamique notable |
| Mois en cours | `currentHijriMonth` | Mois hijri du jour affiché |
| Mawaqit | `MawaqitConfig` | Source horaires (mosquée URL ou GPS) |

## Règles critiques

### R1 — Unicité par jour
Un utilisateur ne peut avoir qu'une seule entrée par date grégorienne.
→ Contrainte `unique(user_id, gregorian_date)` + validation Zod.
→ Si entrée existante : mode édition, pas de création.

### R2 — Calcul dette Qadaa
```
dette_totale = dette_initiale
             + COUNT(status IN ['missed', 'broken'])
             - COUNT(status = 'qadaa_done')
             (entrées avec deleted_at IS NULL uniquement)
```
- La dette ne peut jamais être négative (min: 0)
- Calculé côté serveur dans `src/lib/qadaa.ts`, jamais stocké
- `dette_initiale` = valeur dans `qadaa_debts.initial_debt` (saisie manuelle)

### R3 — `missed_reason` conditionnelle
- `status = 'missed'` ou `status = 'broken'` → `missed_reason` **requis**
- `status = 'completed'` ou `status = 'qadaa_done'` → `missed_reason` **null**
- Validé par Zod `.superRefine()` dans `FastingEntrySchema`

### R4 — Soft delete
- Jeûne supprimé : `deleted_at = now()`, jamais de DELETE physique
- La dette Qadaa exclut les entrées soft-deleted
- Stats excluent les entrées soft-deleted

### R5 — Dates hijri dénormalisées
- `hijri_day/month/year` calculés depuis `gregorian_date` à l'insertion uniquement
- Jamais recalculés après coup
- Server Action `createFastingEntry` calcule et insère les deux dates

### R6 — Horaires Mawaqit
- Source prioritaire : `profiles.mosque_url` (URL mosquée favorite)
- Fallback : coordonnées GPS → API Mawaqit publique
- Suhoor = Fajr - `profiles.suhoor_margin` (défaut : 10 min)
- Iftar = Maghrib exactement
- Cache 24h — pas de recalcul en temps réel
- Jamais appelé côté client — toujours via `/api/mawaqit`

### R7 — Rappels
Notification envoyée la veille au soir si :
- `reminder_settings.enabled = true`
- Le lendemain est lundi ET `remind_monday = true`
- OU le lendemain est jeudi ET `remind_thursday = true`
- OU le lendemain est en Ramadan ET `remind_ramadan = true`
- OU le lendemain a une occasion avec `fasting_recommended = true` ET `remind_occasions = true`
→ Cron Vercel 18h00 UTC, vérifie chaque user actif

### R8 — Types de jeûnes
| Type | Règle métier |
|---|---|
| `ramadan` | Obligatoire, Ramadan uniquement |
| `shawwal` | Recommandé, mois Shawwal uniquement (les 6 jours) |
| `monday_thursday` | Recommandé, lundi ou jeudi uniquement |
| `qadaa` | Rattrapage d'un jeûne manqué/rompu |
| `nafil` | Volontaire, n'importe quel jour |

## Workflows

### Saisie d'un jeûne
1. User sélectionne date dans calendrier
2. Entrée existante → mode édition / sinon → mode création
3. Formulaire : type + statut + raison (si manqué) + note
4. Validation Zod → Server Action → INSERT/UPDATE Supabase
5. Toast confirmation + revalidation page

### Rattraper un Qadaa
1. User crée entrée avec `type = 'qadaa'` + `status = 'qadaa_done'`
2. La dette recalculée automatiquement à la prochaine lecture
3. Pas de liaison explicite avec un jeûne manqué spécifique

### Configurer Mawaqit
1. User va dans Paramètres → section Mawaqit
2. Saisit URL mosquée Mawaqit OU active géolocalisation GPS
3. Bouton "Tester" → appel `/api/mawaqit` → affiche Fajr + Maghrib
4. Si OK → `updateProfile({ mosque_url })` ou save GPS pref
5. Horaires affichés dans TopBar dès le lendemain (cache 24h)

## Permissions (v1 — mono-utilisateur)
| Action | Règle |
|---|---|
| Lire ses jeûnes | `user_id = auth.uid()` |
| Créer/modifier/supprimer | `user_id = auth.uid()` |
| Lire les occasions | Tout utilisateur authentifié |
| Modifier les occasions | Interdit (données statiques) |
| Voir les données d'un autre user | Interdit en v1 |
