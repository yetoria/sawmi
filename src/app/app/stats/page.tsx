import { YearHeatmap } from "@/components/app/year-heatmap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { tryGregorianToHijri } from "@/lib/hijri";
import { computeYearStats } from "@/lib/stats";
import { createClient } from "@/lib/supabase/server";

export default async function StatsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const h = tryGregorianToHijri(new Date());
  if (!h) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Calendrier indisponible sur cet appareil.
      </div>
    );
  }
  const hijriYear = h.year;

  const { data: entries } = await supabase
    .from("fasting_entries")
    .select(
      "gregorian_date, status, deleted_at, hijri_year, hijri_month, hijri_day",
    )
    .eq("user_id", user.id)
    .is("deleted_at", null);

  const stats = computeYearStats(entries ?? [], hijriYear);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Statistiques</h1>
        <p className="text-muted-foreground text-sm">
          Année hijri {hijriYear} AH
        </p>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Totaux</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
            <div className="rounded-lg border border-border p-3">
              <p className="text-muted-foreground">Jeûnes complétés</p>
              <p className="text-2xl font-semibold tabular-nums">
                {stats.totalCompleted}
              </p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-muted-foreground">Qadaʾ effectués</p>
              <p className="text-2xl font-semibold tabular-nums">
                {stats.totalQadaaDone}
              </p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-muted-foreground">Série max (jours)</p>
              <p className="text-2xl font-semibold tabular-nums">
                {stats.streakMax}
              </p>
            </div>
          </CardContent>
        </Card>

        <YearHeatmap byHijriMonth={stats.byHijriMonth} />
      </div>
    </div>
  );
}
