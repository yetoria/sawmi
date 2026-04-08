import { differenceInCalendarDays, parseISO } from "date-fns";

import type { Database } from "@/types/database";

type Entry = Pick<
  Database["public"]["Tables"]["fasting_entries"]["Row"],
  "gregorian_date" | "status" | "deleted_at" | "hijri_year" | "hijri_month"
>;

export type YearStats = {
  totalCompleted: number;
  totalQadaaDone: number;
  streakMax: number;
  byHijriMonth: Record<number, number>;
};

export function computeYearStats(
  entries: Entry[],
  hijriYear: number,
): YearStats {
  const active = entries.filter(
    (e) => !e.deleted_at && e.hijri_year === hijriYear,
  );

  let totalCompleted = 0;
  let totalQadaaDone = 0;
  const byHijriMonth: Record<number, number> = {};

  const sorted = [...active].sort((a, b) =>
    a.gregorian_date.localeCompare(b.gregorian_date),
  );

  for (const e of sorted) {
    if (e.status === "completed") {
      totalCompleted += 1;
      byHijriMonth[e.hijri_month] = (byHijriMonth[e.hijri_month] ?? 0) + 1;
    }
    if (e.status === "qadaa_done") totalQadaaDone += 1;
  }

  let streakMax = 0;
  let cur = 0;
  let prev: Date | null = null;
  for (const e of sorted) {
    if (e.status !== "completed") {
      cur = 0;
      prev = null;
      continue;
    }
    const d = parseISO(e.gregorian_date);
    if (prev && differenceInCalendarDays(d, prev) === 1) {
      cur += 1;
    } else {
      cur = 1;
    }
    streakMax = Math.max(streakMax, cur);
    prev = d;
  }

  return { totalCompleted, totalQadaaDone, streakMax, byHijriMonth };
}
