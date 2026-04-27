import { addDays, differenceInCalendarDays, startOfDay } from "date-fns";

import { tryGregorianToHijri } from "@/lib/hijri";

/** Prochaine date grégorienne où l’occasion (mois/jour hijri) tombe. */
export function nextGregorianOccurrence(
  hijriMonth: number,
  hijriDay: number,
  from: Date = new Date(),
): Date | null {
  const start = startOfDay(from);
  for (let i = 0; i < 400; i++) {
    const d = addDays(start, i);
    const h = tryGregorianToHijri(d);
    if (h && h.month === hijriMonth && h.day === hijriDay) {
      return d;
    }
  }
  return null;
}

export function daysUntilOccasion(
  hijriMonth: number,
  hijriDay: number,
  from: Date = new Date(),
): number {
  const next = nextGregorianOccurrence(hijriMonth, hijriDay, from);
  if (!next) return Infinity;
  return differenceInCalendarDays(next, startOfDay(from));
}
