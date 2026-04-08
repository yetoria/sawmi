import { JournalClient } from "@/app/app/journal/journal-client";
import { computeQadaaBalance } from "@/lib/qadaa";
import { gregorianToHijri } from "@/lib/hijri";
import { createClient } from "@/lib/supabase/server";

export default async function JournalPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const today = new Date();
  const h = gregorianToHijri(today);

  const [{ data: entries }, { data: debt }, { data: allForQadaa }] =
    await Promise.all([
      supabase
        .from("fasting_entries")
        .select("*")
        .eq("user_id", user.id)
        .is("deleted_at", null)
        .eq("hijri_year", h.year)
        .eq("hijri_month", h.month)
        .order("gregorian_date", { ascending: false }),
      supabase
        .from("qadaa_debts")
        .select("initial_debt")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("fasting_entries")
        .select("status, deleted_at")
        .eq("user_id", user.id),
    ]);

  const qadaaBalance = computeQadaaBalance({
    initialDebt: debt?.initial_debt ?? 0,
    entries: allForQadaa ?? [],
  });

  const monthCompletedCount =
    entries?.filter((e) => e.status === "completed").length ?? 0;

  return (
    <JournalClient
      hijriYear={h.year}
      hijriMonth={h.month}
      entries={entries ?? []}
      qadaaBalance={qadaaBalance}
      monthCompletedCount={monthCompletedCount}
    />
  );
}
