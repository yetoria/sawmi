import { OccasionCard } from "@/components/app/occasion-card";
import { daysUntilOccasion } from "@/lib/occasions";
import { createClient } from "@/lib/supabase/server";

export default async function OccasionsPage() {
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("islamic_occasions")
    .select("*")
    .order("hijri_month", { ascending: true });

  const today = new Date();
  const upcoming =
    rows
      ?.map((o) => ({
        ...o,
        days: daysUntilOccasion(o.hijri_month, o.hijri_day, today),
      }))
      .filter((o) => o.days <= 30)
      .sort((a, b) => a.days - b.days) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Occasions</h1>
        <p className="text-muted-foreground text-sm">
          Prochains repères dans les 30 jours (approximation calendaire).
        </p>
      </div>

      <div className="space-y-3">
        {upcoming.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Aucune occasion dans cette fenêtre.
          </p>
        ) : (
          upcoming.map((o) => (
            <OccasionCard
              key={o.id}
              nameFr={o.name_fr}
              nameAr={o.name_ar}
              type={o.type}
              fastingRecommended={o.fasting_recommended}
              daysUntil={o.days}
            />
          ))
        )}
      </div>
    </div>
  );
}
