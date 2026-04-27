"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import crypto from "crypto";

export async function createGuestCredentials() {
  const supabase = createAdminClient();

  const id = crypto.randomUUID();
  const email = `guest-${id}@localhost.local`;
  const password = crypto.randomBytes(32).toString("hex");

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Échec de la création du compte invité." };
  }

  return { email, password, error: null };
}
