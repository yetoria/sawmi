"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { getUser } from "@/lib/auth/get-user";
import { reminderUpdateSchema } from "@/lib/schemas/reminder";
import { createClient } from "@/lib/supabase/server";

function zodErrorMessage(err: { issues: { message: string }[] }): string {
  return err.issues[0]?.message ?? "Données invalides";
}

export async function updateReminderSettings(
  input: unknown,
): Promise<ActionResult<{ ok: true }>> {
  const user = await getUser();
  if (!user) return { data: null, error: "Non authentifié" };

  const parsed = reminderUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: zodErrorMessage(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("reminder_settings")
    .update(parsed.data)
    .eq("user_id", user.id);

  if (error) return { data: null, error: error.message };

  revalidatePath("/app/settings");
  return { data: { ok: true }, error: null };
}
