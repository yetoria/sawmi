"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { getUser } from "@/lib/auth/get-user";
import { prayerEntryUpsertSchema } from "@/lib/schemas/prayer";
import { createClient } from "@/lib/supabase/server";

function zodErrorMessage(err: { issues: { message: string }[] }): string {
  return err.issues[0]?.message ?? "Données invalides";
}

export async function upsertPrayerEntry(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = prayerEntryUpsertSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("prayer_entries")
    .select("id")
    .eq("user_id", user.id)
    .eq("gregorian_date", parsed.data.gregorian_date)
    .maybeSingle();

  const payload = {
    user_id: user.id,
    gregorian_date: parsed.data.gregorian_date,
    fajr_status: parsed.data.fajr_status ?? null,
    dhuhr_status: parsed.data.dhuhr_status ?? null,
    asr_status: parsed.data.asr_status ?? null,
    maghrib_status: parsed.data.maghrib_status ?? null,
    isha_status: parsed.data.isha_status ?? null,
    notes: parsed.data.notes ?? null,
  };

  if (existing) {
    const { error } = await supabase
      .from("prayer_entries")
      .update(payload)
      .eq("id", existing.id)
      .eq("user_id", user.id);

    if (error) return { data: null, error: error.message };
    revalidatePath("/app/prayers");
    return { data: { id: existing.id }, error: null };
  }

  const { data, error } = await supabase
    .from("prayer_entries")
    .insert(payload)
    .select("id")
    .single();

  if (error || !data) {
    return { data: null, error: error?.message ?? "Erreur" };
  }

  revalidatePath("/app/prayers");
  return { data: { id: data.id }, error: null };
}

export async function deletePrayerEntry(
  id: string,
): Promise<ActionResult<{ ok: true }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("prayer_entries")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/app/prayers");
  return { data: { ok: true }, error: null };
}
