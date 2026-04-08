import { CalendarClient } from "@/app/app/calendar/calendar-client";
import { gregorianToHijri } from "@/lib/hijri";
import { createClient } from "@/lib/supabase/server";

export default async function CalendarPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const h = gregorianToHijri(new Date());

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
