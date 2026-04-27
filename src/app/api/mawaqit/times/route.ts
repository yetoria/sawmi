import { type NextRequest, NextResponse } from "next/server";

export const revalidate = 86400;

export async function GET(request: NextRequest) {
  const mosque = request.nextUrl.searchParams.get("mosque");

  if (!mosque) {
    return NextResponse.json(
      { error: "Slug de mosquée requis" },
      { status: 400 },
    );
  }

  try {
    const m = await import("@max-xoo/mawaqit");
    const [times, info] = await Promise.all([
      m.getPrayerTimesOfTheDay(mosque),
      m.getMosqueInfo(mosque).catch(() => null),
    ]);

    return NextResponse.json(
      {
        times,
        mosqueName: info?.label ?? info?.name ?? null,
        mosqueImage: info?.image ?? null,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200",
        },
      },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erreur Mawaqit";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
