import { JournalClient } from "@/app/app/journal/journal-client";
import { computeQadaaBalance } from "@/lib/qadaa";
import { tryGregorianToHijri } from "@/lib/hijri";
import { createClient } from "@/lib/supabase/server";
import { subDays, format } from "date-fns";

export default async function JournalPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const today = new Date();
  const h = tryGregorianToHijri(today);
  if (!h) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Calendrier indisponible sur cet appareil.
      </div>
    );
  }
  const since = format(subDays(today, 30), "yyyy-MM-dd");

  const [{ data: recentEntries }, { data: debt }, { data: allForQadaa }] =
    await Promise.all([
      supabase
        .from("fasting_entries")
        .select("*")
        .eq("user_id", user.id)
        .is("deleted_at", null)
        .gte("gregorian_date", since)
        .order("gregorian_date", { ascending: false }),
      supabase
        .from("qadaa_debts")
        .select("initial_debt")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("fasting_entries")
        .select("status, deleted_at, gregorian_date")
        .eq("user_id", user.id),
    ]);

  const qadaaBalance = computeQadaaBalance({
    initialDebt: debt?.initial_debt ?? 0,
    entries: allForQadaa ?? [],
  });

  const monthCompletedCount =
    (allForQadaa ?? []).filter(
      (e) =>
        !e.deleted_at &&
        e.status === "completed" &&
        (() => {
          const hd = tryGregorianToHijri(new Date(e.gregorian_date + "T12:00:00"));
          return hd ? hd.year === h.year && hd.month === h.month : false;
        })(),
    ).length;

  return (
    <JournalClient
      hijriYear={h.year}
      hijriMonth={h.month}
      hijriDay={h.day}
      entries={recentEntries ?? []}
      qadaaBalance={qadaaBalance}
      monthCompletedCount={monthCompletedCount}
    />
  );
}
