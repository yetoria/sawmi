import { type NextRequest, NextResponse } from "next/server";

import { fetchPrayerTimes } from "@/lib/mawaqit";

export const revalidate = 86400;

export async function GET(request: NextRequest) {
  const lat = request.nextUrl.searchParams.get("lat");
  const lng = request.nextUrl.searchParams.get("lng");
  const mosque = request.nextUrl.searchParams.get("mosque");
  const country = request.nextUrl.searchParams.get("country") ?? "FR";
  const margin = request.nextUrl.searchParams.get("margin");

  try {
    const data = await fetchPrayerTimes({
      mosqueUrlOrSlug: mosque,
      lat: lat ? Number(lat) : null,
      lng: lng ? Number(lng) : null,
      country,
      suhoorMarginMinutes: margin ? Number(margin) : undefined,
    });
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200",
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erreur Mawaqit";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
