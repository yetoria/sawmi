import { type NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");
  const country = request.nextUrl.searchParams.get("country") ?? "FR";

  if (!q || q.length < 2) {
    return NextResponse.json(
      { error: "Requête trop courte" },
      { status: 400 },
    );
  }

  try {
    const m = await import("@max-xoo/mawaqit");
    const results = await m.searchByName(q);
    return NextResponse.json({ results: results ?? [] }, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erreur de recherche";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
