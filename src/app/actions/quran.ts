"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { getUser } from "@/lib/auth/get-user";
import {
  quranEntrySchema,
  quranEntryUpdateSchema,
} from "@/lib/schemas/quran";
import { createClient } from "@/lib/supabase/server";

function zodErrorMessage(err: { issues: { message: string }[] }): string {
  return err.issues[0]?.message ?? "Données invalides";
}

export async function createQuranEntry(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = quranEntrySchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quran_entries")
    .insert({
      user_id: user.id,
      gregorian_date: parsed.data.gregorian_date,
      pages_read: parsed.data.pages_read,
      verses_read: parsed.data.verses_read,
      surah_start: parsed.data.surah_start ?? null,
      ayah_start: parsed.data.ayah_start ?? null,
      surah_end: parsed.data.surah_end ?? null,
      ayah_end: parsed.data.ayah_end ?? null,
      type: parsed.data.type,
      notes: parsed.data.notes ?? null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { data: null, error: error?.message ?? "Erreur" };
  }

  revalidatePath("/app/quran");
  return { data: { id: data.id }, error: null };
}

export async function updateQuranEntry(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = quranEntryUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("quran_entries")
    .update({
      gregorian_date: parsed.data.gregorian_date,
      pages_read: parsed.data.pages_read,
      verses_read: parsed.data.verses_read,
      surah_start: parsed.data.surah_start ?? null,
      ayah_start: parsed.data.ayah_start ?? null,
      surah_end: parsed.data.surah_end ?? null,
      ayah_end: parsed.data.ayah_end ?? null,
      type: parsed.data.type,
      notes: parsed.data.notes ?? null,
    })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/app/quran");
  return { data: { id: parsed.data.id }, error: null };
}

export async function deleteQuranEntry(
  id: string,
): Promise<ActionResult<{ ok: true }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("quran_entries")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/app/quran");
  return { data: { ok: true }, error: null };
}
