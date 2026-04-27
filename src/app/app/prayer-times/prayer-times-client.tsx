"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { updateProfile } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const PRAYER_LABELS: Record<string, string> = {
  fajr: "Fajr",
  sunrise: "Lever du soleil",
  dohr: "Dhuhr",
  asr: "Asr",
  maghreb: "Maghrib",
  icha: "Isha",
};

type MosqueResult = { slug: string; label: string; localisation?: string };
type Times = Record<string, string>;

export function PrayerTimesClient({
  initialMosqueUrl,
}: {
  initialMosqueUrl: string | null;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MosqueResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [times, setTimes] = useState<Times | null>(null);
  const [mosqueName, setMosqueName] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [saving, startSave] = useTransition();

  const slug = selectedSlug ?? (initialMosqueUrl ? extractSlug(initialMosqueUrl) : null);

  const loadTimes = useCallback(async (s: string) => {
    try {
      const res = await fetch(`/api/mawaqit/times?mosque=${encodeURIComponent(s)}`);
      const json = (await res.json()) as {
        times?: Times;
        mosqueName?: string | null;
        error?: string;
      };
      if (!res.ok) {
        toast.error(json.error ?? "Erreur");
        return;
      }
      setTimes(json.times ?? null);
      setMosqueName(json.mosqueName ?? null);
    } catch {
      toast.error("Impossible de charger les horaires");
    }
  }, []);

  useEffect(() => {
    if (slug) {
      loadTimes(slug);
    }
  }, [slug, loadTimes]);

  async function search() {
    if (!query || query.length < 2) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/mawaqit/search?q=${encodeURIComponent(query)}`,
      );
      const json = (await res.json()) as {
        results?: MosqueResult[];
        error?: string;
      };
      if (!res.ok) {
        toast.error(json.error ?? "Erreur");
        setResults([]);
        return;
      }
      setResults(json.results ?? []);
    } catch {
      toast.error("Erreur de recherche");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function saveMosque(s: string) {
    const url = `https://mawaqit.net/fr/${s}`;
    startSave(async () => {
      const res = await updateProfile({ mosque_url: url });
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Mosquée enregistrée");
      setSelectedSlug(s);
      setResults([]);
    });
  }

  const orderedKeys = ["fajr", "sunrise", "dohr", "asr", "maghreb", "icha"];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight text-foreground">
          Horaires
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mosqueName ?? "Recherchez votre mosquée"}
        </p>
      </div>

      {/* Search */}
      <section className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Nom de la mosquée ou ville..."
            className="h-11 flex-1 rounded-lg border-border bg-muted text-sm"
          />
          <Button
            type="button"
            onClick={search}
            disabled={loading || query.length < 2}
            className="h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80 active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "..." : "Chercher"}
          </Button>
        </div>

        {results.length > 0 && (
          <div className="flex flex-col gap-1.5">
            {results.map((r) => (
              <button
                key={r.slug}
                type="button"
                onClick={() => saveMosque(r.slug)}
                disabled={saving}
                className="flex flex-col rounded-lg border border-border bg-card px-3 py-2.5 text-left transition-colors hover:bg-muted active:scale-[0.98] disabled:opacity-50"
              >
                <span className="text-sm font-medium text-foreground">
                  {r.label}
                </span>
                {r.localisation && (
                  <span className="text-xs text-muted-foreground">
                    {r.localisation}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Times grid */}
      {times && (
        <section className="grid grid-cols-2 gap-2">
          {orderedKeys.map((key) => {
            const label = PRAYER_LABELS[key] ?? key;
            const time = times[key];
            const isCurrent = false; // could be enhanced later
            return (
              <div
                key={key}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border bg-card px-3 py-4",
                  isCurrent
                    ? "border-foreground ring-1 ring-foreground"
                    : "border-border",
                  key === "maghreb" && "bg-status-broken-bg/30",
                )}
              >
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {label}
                </span>
                <span className="mt-1 text-xl font-semibold tabular-nums text-foreground">
                  {time ?? "—"}
                </span>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}

function extractSlug(input: string): string | null {
  const t = input.trim();
  const m = t.match(/mawaqit\.net\/(?:[a-z]{2}\/)?([a-z0-9-]+)\/?$/i);
  if (m?.[1]) return m[1];
  if (t && !t.includes("/") && !t.includes(".")) return t;
  return null;
}
