import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { tryGregorianToHijri } from "@/lib/hijri";
import { fetchPrayerTimes } from "@/lib/mawaqit";
import { createClient } from "@/lib/supabase/server";

const HIJRI_MONTHS_FR = [
  "",
  "Muharram",
  "Safar",
  "Rabiʿ I",
  "Rabiʿ II",
  "Joumada I",
  "Joumada II",
  "Rajab",
  "Chaʿban",
  "Ramadan",
  "Chawwal",
  "Dhu al-Qaʿda",
  "Dhu al-Hijja",
] as const;

export async function TopBar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "display_name, avatar_url, mosque_url, suhoor_margin, latitude, longitude",
    )
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const today = new Date();
  const h = tryGregorianToHijri(today);
  const hijriLabel = h
    ? `${h.day} ${HIJRI_MONTHS_FR[h.month] ?? ""} ${h.year} AH`
    : "Calendrier indisponible";

  let suhoor: string | null = null;
  let maghrib: string | null = null;

  try {
    const times = await fetchPrayerTimes({
      mosqueUrlOrSlug: profile?.mosque_url,
      lat: profile?.latitude,
      lng: profile?.longitude,
      country: "FR",
      suhoorMarginMinutes: profile?.suhoor_margin ?? 10,
    });
    suhoor = times.suhoor;
    maghrib = times.maghrib;
  } catch {
    suhoor = null;
    maghrib = null;
  }

  const initial = profile?.display_name?.slice(0, 1).toUpperCase() ?? "?";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 px-4 py-3">
      <div className="mx-auto flex max-w-[480px] items-center justify-between gap-2">
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-sm font-semibold tracking-tight text-foreground">
            {hijriLabel}
          </p>
          {suhoor && maghrib ? (
            <p className="truncate text-xs text-muted-foreground">
              Suhoor {suhoor} · Iftar {maghrib}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Configurez Mawaqit dans Paramètres
            </p>
          )}
        </div>
        <Avatar className="size-9 border border-border">
          {profile?.avatar_url ? (
            <AvatarImage src={profile.avatar_url} alt="" />
          ) : null}
          <AvatarFallback>
            <span className="sr-only">{profile?.display_name ?? "Profil"}</span>
            <span className="text-sm font-medium text-foreground">{initial}</span>
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
