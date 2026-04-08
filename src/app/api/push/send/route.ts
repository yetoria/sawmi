import { NextResponse } from "next/server";

import { createClient } from "@supabase/supabase-js";

function authorize(request: Request): boolean {
  const bearer = request.headers.get("authorization");
  if (bearer === `Bearer ${process.env.CRON_SECRET}`) return true;
  const secret = new URL(request.url).searchParams.get("secret");
  return Boolean(process.env.CRON_SECRET && secret === process.env.CRON_SECRET);
}

async function handle(request: Request) {
  if (!authorize(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return NextResponse.json(
      { error: "Configuration serveur incomplète" },
      { status: 500 },
    );
  }

  const admin = createClient(url, key);
  const { count, error } = await admin
    .from("reminder_settings")
    .select("id", { count: "exact", head: true })
    .eq("enabled", true);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, candidates: count ?? 0, sent: 0 });
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
