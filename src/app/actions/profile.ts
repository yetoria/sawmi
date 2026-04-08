"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { getUser } from "@/lib/auth/get-user";
import {
  profileUpdateSchema,
  qadaaDebtUpdateSchema,
} from "@/lib/schemas/profile";
import { createClient } from "@/lib/supabase/server";

function zodErrorMessage(err: { issues: { message: string }[] }): string {
  return err.issues[0]?.message ?? "Données invalides";
}

export async function updateProfile(
  input: unknown,
): Promise<ActionResult<{ ok: true }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = profileUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const payload = {
    ...parsed.data,
    mosque_url: parsed.data.mosque_url === "" ? null : parsed.data.mosque_url,
    avatar_url: parsed.data.avatar_url === "" ? null : parsed.data.avatar_url,
  };

  const { error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/app/settings");
  return { data: { ok: true }, error: null };
}

export async function updateQadaaDebt(
  input: unknown,
): Promise<ActionResult<{ ok: true }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = qadaaDebtUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("qadaa_debts")
    .update({
      initial_debt: parsed.data.initial_debt,
      notes: parsed.data.notes ?? null,
    })
    .eq("user_id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/app/settings");
  revalidatePath("/app/journal");
  return { data: { ok: true }, error: null };
}
