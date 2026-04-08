import { addDays, differenceInCalendarDays, startOfDay } from "date-fns";

import { gregorianToHijri } from "@/lib/hijri";

/** Prochaine date grégorienne où l’occasion (mois/jour hijri) tombe. */
export function nextGregorianOccurrence(
  hijriMonth: number,
  hijriDay: number,
  from: Date = new Date(),
): Date {
  const start = startOfDay(from);
  for (let i = 0; i < 400; i++) {
    const d = addDays(start, i);
    const h = gregorianToHijri(d);
    if (h.month === hijriMonth && h.day === hijriDay) {
      return d;
    }
  }
  throw new Error("Occasion introuvable dans la fenêtre de recherche");
}

export function daysUntilOccasion(
  hijriMonth: number,
  hijriDay: number,
  from: Date = new Date(),
): number {
  const next = nextGregorianOccurrence(hijriMonth, hijriDay, from);
  return differenceInCalendarDays(next, startOfDay(from));
}
