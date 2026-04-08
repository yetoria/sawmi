declare module "@max-xoo/mawaqit" {
  export function getNearestMosque(
    country: string,
    lat: number,
    lng: number,
  ): Promise<{ slug: string } | null>;

  export function getPrayerTimesOfTheDay(slug: string): Promise<{
    fajr: string;
    maghreb: string;
  }>;
}
