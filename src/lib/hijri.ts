/**
 * Hijri ↔ Grégorien via `Intl` calendrier islamique Umm al-Qura.
 */

import { addDays, format } from "date-fns";

export type HijriDate = {
  year: number;
  month: number;
  day: number;
};

const HIJRI_CALENDAR = "islamic-umalqura" as const;

function partsFromDate(date: Date): HijriDate | null {
  try {
    const dtf = new Intl.DateTimeFormat("en-GB", {
      calendar: HIJRI_CALENDAR,
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });
    const parts = dtf.formatToParts(date);
    const day = Number(parts.find((p) => p.type === "day")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const year = Number(parts.find((p) => p.type === "year")?.value);
    if (
      Number.isFinite(day) &&
      Number.isFinite(month) &&
      Number.isFinite(year)
    ) {
      return { year, month, day };
    }
  } catch {
    // Intl indisponible
  }
  return null;
}

/** Conversion Grégorien → Hijri (composants numériques). */
export function gregorianToHijri(date: Date): HijriDate {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  const direct = partsFromDate(d);
  if (direct) return direct;
  throw new Error("Calendrier hijri indisponible sur cet environnement");
}

/** Safe version — retourne null si indisponible. */
export function tryGregorianToHijri(date: Date): HijriDate | null {
  try {
    return gregorianToHijri(date);
  } catch {
    return null;
  }
}

/** JDN (entier, midi UTC) → Date grégorienne. */
export function julianDayToGregorian(jdn: number): Date {
  const j = jdn + 32044;
  const g1 = Math.floor(j / 146097);
  const dg = j % 146097;
  const c = Math.floor((Math.floor(dg / 36524 + 1) * 3) / 4);
  const dc = dg - c * 36524;
  const b = Math.floor(dc / 1461);
  const db = dc % 1461;
  const a = Math.floor((Math.floor(db / 365 + 1) * 3) / 4);
  const da = db - a * 365;
  const y = g1 * 400 + c * 100 + b * 4 + a;
  const m = Math.floor((da * 5 + 308) / 153) - 2;
  const d = da - Math.floor(((m + 4) * 153) / 5) + 122;
  const year = y - 4800 + Math.floor((m + 2) / 12);
  const month = ((m + 2) % 12) + 1;
  const day = d + 1;
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

/** Date grégorienne (Y/M/D UTC) → JDN midi UTC. */
export function gregorianToJulianDay(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045
  );
}

function compareHijri(a: HijriDate, b: HijriDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

/** Hijri → Grégorien (recherche dichotomique sur le JDN, nécessite Intl Umm al-Qura). */
export function hijriToGregorian(h: HijriDate): Date {
  let low = gregorianToJulianDay(1900, 1, 1);
  let high = gregorianToJulianDay(2100, 12, 31);

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const g = julianDayToGregorian(mid);
    const test = partsFromDate(g);
    if (!test) {
      throw new Error("Calendrier hijri indisponible sur cet environnement");
    }
    const cmp = compareHijri(test, h);
    if (cmp === 0) return g;
    if (cmp < 0) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  throw new Error("Impossible de convertir la date hijri vers le grégorien");
}

/** Liste les jours (grégorien) d’un mois hijri donné (Umm al-Qura). */
export function enumerateHijriMonth(
  hijriYear: number,
  hijriMonth: number,
): { hijriDay: number; gregorianDate: string }[] {
  const start = hijriToGregorian({
    year: hijriYear,
    month: hijriMonth,
    day: 1,
  });
  const out: { hijriDay: number; gregorianDate: string }[] = [];
  for (let i = 0; i < 31; i++) {
    const d = addDays(start, i);
    const h = gregorianToHijri(d);
    if (h.year !== hijriYear || h.month !== hijriMonth) break;
    out.push({
      hijriDay: h.day,
      gregorianDate: format(d, "yyyy-MM-dd"),
    });
  }
  return out;
}
