import { SettingsClient } from "@/app/app/settings/settings-client";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: debt }, { data: reminders }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("qadaa_debts").select("*").eq("user_id", user.id).single(),
      supabase
        .from("reminder_settings")
        .select("*")
        .eq("user_id", user.id)
        .single(),
    ]);

  if (!profile || !debt || !reminders) {
    return (
      <p className="text-muted-foreground text-sm">
        Profil incomplet — reconnectez-vous.
      </p>
    );
  }

  return <SettingsClient profile={profile} debt={debt} reminders={reminders} />;
}
