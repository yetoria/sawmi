import { NextResponse } from "next/server";

import { getUser } from "@/lib/auth/get-user";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = (await request.json()) as { subscription?: unknown };
  if (!body.subscription) {
    return NextResponse.json({ error: "subscription requis" }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("reminder_settings")
    .update({ push_subscription: body.subscription as never })
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
