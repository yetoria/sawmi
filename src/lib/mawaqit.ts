import type { PrayerTimesResult } from "@/types/mawaqit";

/** Soustrait des minutes d’une heure locale `HH:mm`. */
export function computeSuhoor(fajrTime: string, marginMinutes: number): string {
  const parts = fajrTime.split(":").map((x) => parseInt(x, 10));
  const h = parts[0];
  const m = parts[1];
  if (
    h === undefined ||
    m === undefined ||
    Number.isNaN(h) ||
    Number.isNaN(m)
  ) {
    throw new Error("Heure Fajr invalide");
  }
  let total = h * 60 + m - marginMinutes;
  if (total < 0) total += 24 * 60;
  const hh = Math.floor(total / 60);
  const mm = total % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function extractSlug(input: string): string | undefined {
  const t = input.trim();
  const m = t.match(/mawaqit\.net\/(?:[a-z]{2}\/)?([a-z0-9-]+)\/?$/i);
  if (m?.[1]) return m[1];
  if (t && !t.includes("/") && !t.includes(".")) return t;
  return undefined;
}

/**
 * Horaires du jour via wrapper Mawaqit (mosquée ou GPS + pays).
 * Exécuter uniquement côté serveur (proxy `/api/mawaqit`).
 */
export async function fetchPrayerTimes(params: {
  mosqueUrlOrSlug?: string | null;
  lat?: number | null;
  lng?: number | null;
  country?: string;
  suhoorMarginMinutes?: number;
}): Promise<PrayerTimesResult> {
  const country = params.country ?? "FR";
  const margin = params.suhoorMarginMinutes ?? 10;

  const m = await import("@max-xoo/mawaqit");
  let slug: string | undefined;

  if (params.mosqueUrlOrSlug) {
    slug = extractSlug(params.mosqueUrlOrSlug);
  }

  if (!slug && params.lat != null && params.lng != null) {
    const nearest = await m.getNearestMosque(country, params.lat, params.lng);
    if (!nearest?.slug) {
      throw new Error("Aucune mosquée Mawaqit à proximité");
    }
    slug = nearest.slug;
  }

  if (!slug) {
    throw new Error("URL de mosquée ou coordonnées GPS requises");
  }

  const times = await m.getPrayerTimesOfTheDay(slug);
  const fajr = times.fajr;
  const maghrib = times.maghreb;
  const suhoor = computeSuhoor(fajr, margin);

  return {
    fajr,
    maghrib,
    suhoor,
    mosqueSlug: slug,
  };
}
