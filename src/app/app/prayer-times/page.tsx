import { PrayerTimesClient } from "@/app/app/prayer-times/prayer-times-client";
import { createClient } from "@/lib/supabase/server";

export default async function PrayerTimesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("mosque_url")
    .eq("id", user.id)
    .maybeSingle();

  return <PrayerTimesClient initialMosqueUrl={profile?.mosque_url ?? null} />;
}
