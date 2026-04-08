# docs/conventions-ui.md — Sawmi

## Stack UI
- **shadcn/ui** — composants de base (Button, Dialog, Badge, Sheet, Tabs, Form)
- **Tailwind CSS v4** — utilitaires uniquement, pas de CSS custom sauf variables
- **react-hook-form + Zod** — tous les formulaires sans exception
- **Sonner** — toasts
- **class-variance-authority (cva)** — variants composants

## Thème & couleurs
```css
/* src/app/globals.css */
:root {
  --gold:           #c9a96e;
  --gold-muted:     #8a6d3f;
  --gold-subtle:    rgba(201,169,110,0.15);
  --background:     #080b10;
  --surface:        #0e1218;
  --surface-raised: #141920;
  --border:         rgba(201,169,110,0.2);
  --text:           #f0ece4;
  --text-muted:     rgba(240,236,228,0.45);
  --success:        #4caf7d;
  --error:          #e85c5c;
  --warning:        #f0a84e;
}
.light {
  --background:     #f8f5f0;
  --surface:        #ffffff;
  --surface-raised: #f0ece4;
  --border:         rgba(139,109,63,0.2);
  --text:           #1a1612;
  --text-muted:     rgba(26,22,18,0.5);
}
```
- Dark mode par défaut, switchable via toggle Paramètres
- Stocké : `localStorage('theme')` + classe `.light` sur `<html>`
- Accent or `#c9a96e` = universel, jamais remplacé

## Couleurs statuts jeûne
| Statut | Couleur | Usage |
|---|---|---|
| completed | `--success` vert | Jeûné ✓ |
| broken | `--warning` orange | Rompu |
| missed | `--error` rouge | Manqué |
| qadaa_done | `--gold` or | Qadaa effectué |

## Layout — Bottom Navigation
```
/app/journal      📖  Journal
/app/calendar     🌙  Calendrier
/app/stats        📊  Statistiques
/app/occasions    ✨  Occasions
/app/settings     ⚙️  Paramètres
```
- `BottomNav` fixe bas, hauteur 64px, `padding-bottom: env(safe-area-inset-bottom)`
- Topbar : date hijri du jour (centrée) + Suhoor/Iftar (inline) + avatar (droite)
- Max-width container : 480px centré sur desktop
- Pas de sidebar

## Responsive
- Mobile-first : base 375px (iPhone SE)
- Breakpoint unique : `md` (768px) pour tablette/desktop
- Touch targets minimum : 44×44px

## Formulaires
```tsx
// Pattern obligatoire
<Form {...form}>
  <FormField
    control={form.control}
    name="status"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Statut</FormLabel>
        <FormControl><Select {...field} /></FormControl>
        <FormMessage />  {/* erreur Zod ici, jamais en toast */}
      </FormItem>
    )}
  />
  <Button type="submit" disabled={form.formState.isSubmitting}>
    {form.formState.isSubmitting ? "Enregistrement..." : "Enregistrer"}
  </Button>
</Form>
```
- Erreurs : sous le champ (`FormMessage`), jamais en toast
- Submit disabled pendant `isSubmitting`

## Toasts (Sonner)
```ts
toast.success("Jeûne enregistré")
toast.error("Erreur lors de l'enregistrement")
toast.info("Rappel activé pour demain soir")
```
- Position : `top-center` mobile
- Durée : 3s succès, 5s erreur

## Composants — règles
- Jamais de style inline — toujours classes Tailwind
- Barrel exports autorisés uniquement dans `src/components/ui/`
- Pas de logique métier dans les composants UI
- `src/components/ui/` → shadcn (généré, ne pas modifier)
- `src/components/app/` → composants métier Sawmi

## Composants app clés
| Composant | Description |
|---|---|
| `HijriCalendar` | Calendrier mensuel hijri avec indicateurs |
| `FastingEntryForm` | Formulaire saisie/édition jeûne |
| `QadaaProgress` | Barre de progression dette Qadaa |
| `PrayerTimesBar` | Suhoor + Iftar du jour |
| `OccasionCard` | Carte occasion islamique avec countdown |
| `YearHeatmap` | Heatmap annuelle des jeûnes |
| `BottomNav` | Navigation bas d'écran |
| `TopBar` | En-tête avec date hijri + horaires |

## Accessibilité (WCAG AA)
- Tous les boutons sans texte visible ont `aria-label`
- Contraste minimum 4.5:1
- Focus visible sur tous les éléments interactifs (`focus-visible:ring`)
- Attributs `role` et `aria-*` sur composants custom
