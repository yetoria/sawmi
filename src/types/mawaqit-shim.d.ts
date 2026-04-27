declare module "@max-xoo/mawaqit" {
  export function getNearestMosque(
    country: string,
    lat: number,
    lng: number,
  ): Promise<{ slug: string } | null>;

  export function getPrayerTimesOfTheDay(slug: string): Promise<{
    fajr: string;
    sunrise: string;
    dohr: string;
    asr: string;
    maghreb: string;
    icha: string;
  }>;

  export function getMosqueInfo(slug: string): Promise<{
    label?: string;
    name?: string;
    image?: string | null;
    localisation?: string;
  } | null>;

  export function searchByName(
    query: string,
  ): Promise<
    { slug: string; label: string; localisation?: string }[]
  >;

  export function searchMosques(
    query: string,
    fields?: string,
  ): Promise<unknown[]>;

  export function searchByCity(city: string): Promise<unknown[]>;
  export function searchByZipcode(zipcode: string): Promise<unknown[]>;

  export function getMosquesByCountry(country: string): Promise<
    { slug: string; name: string; city: string; address?: string }[]
  >;

  export function getMosquesByCity(
    country: string,
    city: string,
  ): Promise<{ slug: string; name: string }[]>;

  export function getMosquesByName(
    country: string,
    name: string,
  ): Promise<{ slug: string; name: string }[]>;

  export function getMosquesByRadius(
    country: string,
    lat: number,
    lng: number,
    radiusKm: number,
  ): Promise<{ slug: string; name: string; distance: number }[]>;

  export function getNearestMosques(
    country: string,
    lat: number,
    lng: number,
    limit?: number,
  ): Promise<{ slug: string; name: string; distance: number }[]>;

  export function getIqamaTimes(slug: string): Promise<Record<string, string>>;
  export function getNextPrayer(
    slug: string,
  ): Promise<{ name: string; time: string; tomorrow?: boolean }>;
  export function getJumuaTimes(
    slug: string,
  ): Promise<{ jumua: string; jumua2: string | null; jumuaAsDuhr: boolean }>;
  export function getCalendar(
    slug: string,
  ): Promise<Record<string, { fajr: string; dohr: string; asr: string; maghreb: string; icha: string }[]>>;
  export function getMonth(
    slug: string,
    month: number,
  ): Promise<{ fajr: string; dohr: string; asr: string; maghreb: string; icha: string }[]>;
  export function getDay(
    slug: string,
    month: number,
    day: number,
  ): Promise<{ fajr: string; dohr: string; asr: string; maghreb: string; icha: string }>;

  export function getServices(slug: string): Promise<{
    name?: string;
    label?: string;
    localisation?: string;
    phone?: string;
    email?: string;
    site?: string;
  }>;

  export function getAnnouncements(slug: string): Promise<unknown[]>;
  export function getFlashMessage(slug: string): Promise<string | null>;
  export function getRawConfData(slug: string): Promise<unknown>;

  export function getAllCountryMosquesWithTimes(
    country: string,
  ): Promise<Record<string, unknown>>;
  export function getMultipleMosqueTimes(
    slugs: string[],
  ): Promise<Record<string, unknown>>;

  export function clearCache(): void;
  export function deleteCacheEntry(key: string): void;
  export function getCacheSize(): number;
  export function getCacheKeys(): string[];
  export function hasCache(key: string): boolean;

  export class MawaqitError extends Error {}
  export class MawaqitNotFoundError extends MawaqitError {}
  export class MawaqitParseError extends MawaqitError {}
  export class MawaqitFetchError extends MawaqitError {}
  export class MawaqitValidationError extends MawaqitError {}
  export class MawaqitSearchError extends MawaqitError {}
  export class MawaqitCountryError extends MawaqitError {}
}
