"use server";

import { parseISO } from "date-fns";
import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { getUser } from "@/lib/auth/get-user";
import { gregorianToHijri } from "@/lib/hijri";
import {
  fastingEntryCreateSchema,
  fastingEntryUpdateSchema,
} from "@/lib/schemas/fasting";
import { createClient } from "@/lib/supabase/server";

function zodErrorMessage(err: { issues: { message: string }[] }): string {
  return err.issues[0]?.message ?? "Données invalides";
}

export async function createFastingEntry(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = fastingEntryCreateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("fasting_entries")
    .select("id")
    .eq("user_id", user.id)
    .eq("gregorian_date", parsed.data.gregorian_date)
    .is("deleted_at", null)
    .maybeSingle();

  if (existing) {
    return {
      data: null,
      error: "Une entrée existe déjà pour ce jour — utilisez la modification",
    };
  }

  const g = parseISO(parsed.data.gregorian_date);
  const h = gregorianToHijri(g);

  const { data, error } = await supabase
    .from("fasting_entries")
    .insert({
      user_id: user.id,
      gregorian_date: parsed.data.gregorian_date,
      hijri_day: h.day,
      hijri_month: h.month,
      hijri_year: h.year,
      type: parsed.data.type,
      status: parsed.data.status,
      missed_reason: parsed.data.missed_reason ?? null,
      notes: parsed.data.notes ?? null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      data: null,
      error: error?.message ?? "Erreur lors de la création",
    };
  }

  revalidatePath("/app/journal");
  revalidatePath("/app/calendar");
  revalidatePath("/app/stats");
  return { data: { id: data.id }, error: null };
}

export async function updateFastingEntry(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = fastingEntryUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { data: row } = await supabase
    .from("fasting_entries")
    .select("id, user_id, deleted_at")
    .eq("id", parsed.data.id)
    .maybeSingle();

  if (!row || row.user_id !== user.id || row.deleted_at) {
    return { data: null, error: "Entrée introuvable" };
  }

  const g = parseISO(parsed.data.gregorian_date);
  const h = gregorianToHijri(g);

  const { error } = await supabase
    .from("fasting_entries")
    .update({
      gregorian_date: parsed.data.gregorian_date,
      hijri_day: h.day,
      hijri_month: h.month,
      hijri_year: h.year,
      type: parsed.data.type,
      status: parsed.data.status,
      missed_reason: parsed.data.missed_reason ?? null,
      notes: parsed.data.notes ?? null,
    })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id);

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath("/app/journal");
  revalidatePath("/app/calendar");
  revalidatePath("/app/stats");
  return { data: { id: parsed.data.id }, error: null };
}

export async function upsertFastingEntry(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = fastingEntryCreateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("fasting_entries")
    .select("id")
    .eq("user_id", user.id)
    .eq("gregorian_date", parsed.data.gregorian_date)
    .is("deleted_at", null)
    .maybeSingle();

  const g = parseISO(parsed.data.gregorian_date);
  const h = gregorianToHijri(g);

  const payload = {
    user_id: user.id,
    gregorian_date: parsed.data.gregorian_date,
    hijri_day: h.day,
    hijri_month: h.month,
    hijri_year: h.year,
    type: parsed.data.type,
    status: parsed.data.status,
    missed_reason: parsed.data.missed_reason ?? null,
    notes: parsed.data.notes ?? null,
  };

  if (existing) {
    const { error } = await supabase
      .from("fasting_entries")
      .update(payload)
      .eq("id", existing.id)
      .eq("user_id", user.id);

    if (error) {
      return { data: null, error: error.message };
    }

    revalidatePath("/app/journal");
    revalidatePath("/app/calendar");
    revalidatePath("/app/stats");
    return { data: { id: existing.id }, error: null };
  }

  const { data, error } = await supabase
    .from("fasting_entries")
    .insert(payload)
    .select("id")
    .single();

  if (error || !data) {
    return {
      data: null,
      error: error?.message ?? "Erreur lors de la création",
    };
  }

  revalidatePath("/app/journal");
  revalidatePath("/app/calendar");
  revalidatePath("/app/stats");
  return { data: { id: data.id }, error: null };
}

export async function deleteFastingEntry(
  id: string,
): Promise<ActionResult<{ ok: true }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("fasting_entries")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/app/journal");
  revalidatePath("/app/calendar");
  revalidatePath("/app/stats");
  return { data: { ok: true }, error: null };
}
