import { PrayerClient } from "@/app/app/prayers/prayer-client";
import { createClient } from "@/lib/supabase/server";

export default async function PrayersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const since = new Date();
  since.setDate(since.getDate() - 7);
  const sinceStr = since.toISOString().slice(0, 10);

  const { data: entries } = await supabase
    .from("prayer_entries")
    .select("*")
    .eq("user_id", user.id)
    .gte("gregorian_date", sinceStr)
    .order("gregorian_date", { ascending: false });

  return <PrayerClient entries={entries ?? []} />;
}
