import { QuranClient } from "@/app/app/quran/quran-client";
import { createClient } from "@/lib/supabase/server";

export default async function QuranPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const since = new Date();
  since.setDate(since.getDate() - 30);
  const sinceStr = since.toISOString().slice(0, 10);

  const { data: entries } = await supabase
    .from("quran_entries")
    .select("*")
    .eq("user_id", user.id)
    .gte("gregorian_date", sinceStr)
    .order("gregorian_date", { ascending: false });

  return <QuranClient entries={entries ?? []} />;
}
