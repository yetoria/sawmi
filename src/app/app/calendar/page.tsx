import { CalendarClient } from "@/app/app/calendar/calendar-client";
import { tryGregorianToHijri } from "@/lib/hijri";
import { createClient } from "@/lib/supabase/server";

export default async function CalendarPage() {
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

  const { data: entries } = await supabase
    .from("fasting_entries")
    .select("*")
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .order("gregorian_date", { ascending: true });

  return (
    <CalendarClient
      initialYear={h.year}
      initialMonth={h.month}
      entries={entries ?? []}
    />
  );
}
