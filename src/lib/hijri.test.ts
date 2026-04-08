import { describe, expect, it } from "vitest";

import {
  enumerateHijriMonth,
  gregorianToHijri,
  gregorianToJulianDay,
  hijriToGregorian,
  julianDayToGregorian,
} from "@/lib/hijri";

describe("hijri", () => {
  it("julian day round-trip (UTC)", () => {
    const cases = [
      [2000, 1, 1],
      [2024, 7, 15],
      [1989, 12, 5],
      [2033, 3, 21],
      [1950, 6, 30],
    ] as const;
    for (const [y, m, d] of cases) {
      const j = gregorianToJulianDay(y, m, d);
      const g = julianDayToGregorian(j);
      expect(g.getUTCFullYear()).toBe(y);
      expect(g.getUTCMonth()).toBe(m - 1);
      expect(g.getUTCDate()).toBe(d);
    }
  });

  it("hijri round-trip via Intl (UTC midi)", () => {
    const dates = [
      "2010-05-22T12:00:00.000Z",
      "2015-09-05T12:00:00.000Z",
      "2020-01-10T12:00:00.000Z",
      "2024-12-01T12:00:00.000Z",
      "2026-04-08T12:00:00.000Z",
      "1999-07-01T12:00:00.000Z",
      "1985-11-18T12:00:00.000Z",
      "2030-02-28T12:00:00.000Z",
      "2018-03-03T12:00:00.000Z",
      "2022-08-19T12:00:00.000Z",
      "2005-12-31T12:00:00.000Z",
      "2012-02-29T12:00:00.000Z",
      "2027-06-11T12:00:00.000Z",
      "2035-10-02T12:00:00.000Z",
      "2040-04-15T12:00:00.000Z",
      "1990-01-08T12:00:00.000Z",
      "2001-09-09T12:00:00.000Z",
      "2008-04-04T12:00:00.000Z",
      "2016-06-06T12:00:00.000Z",
      "2023-03-17T12:00:00.000Z",
      "2029-07-20T12:00:00.000Z",
      "2038-01-01T12:00:00.000Z",
    ];
    for (const iso of dates) {
      const d = new Date(iso);
      const h = gregorianToHijri(d);
      const back = hijriToGregorian(h);
      expect(back.toISOString().slice(0, 10)).toBe(
        d.toISOString().slice(0, 10),
      );
    }
  });

  it("enumerateHijriMonth lists valid month slice", () => {
    const h = gregorianToHijri(new Date("2024-03-15T12:00:00.000Z"));
    const days = enumerateHijriMonth(h.year, h.month);
    expect(days.length).toBeGreaterThanOrEqual(29);
    expect(days.length).toBeLessThanOrEqual(30);
    expect(days[0]?.hijriDay).toBe(1);
  });
});
