"use client";

import { format, subDays } from "date-fns";
import { fr } from "date-fns/locale";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { upsertPrayerEntry } from "@/app/actions/prayer";
import type { Database } from "@/types/database";
import { cn } from "@/lib/utils";

type Row = Database["public"]["Tables"]["prayer_entries"]["Row"];
type Status = Database["public"]["Enums"]["prayer_status"];

const PRAYERS = [
  { key: "fajr_status" as const, label: "Fajr", icon: "F" },
  { key: "dhuhr_status" as const, label: "Dhuhr", icon: "D" },
  { key: "asr_status" as const, label: "Asr", icon: "A" },
  { key: "maghrib_status" as const, label: "Maghrib", icon: "M" },
  { key: "isha_status" as const, label: "Isha", icon: "I" },
];

const STATUS_META: Record<Status, { label: string; dot: string; text: string; border: string }> = {
  on_time: {
    label: "À l'heure",
    dot: "bg-status-completed-text",
    text: "text-status-completed-text",
    border: "border-status-completed-text/30",
  },
  mosque: {
    label: "Mosquée",
    dot: "bg-status-qadaa-text",
    text: "text-status-qadaa-text",
    border: "border-status-qadaa-text/30",
  },
  late: {
    label: "En retard",
    dot: "bg-status-broken-text",
    text: "text-status-broken-text",
    border: "border-status-broken-text/30",
  },
  missed: {
    label: "Manquée",
    dot: "bg-status-missed-text",
    text: "text-status-missed-text",
    border: "border-status-missed-text/30",
  },
  excused: {
    label: "Excusée",
    dot: "bg-muted-foreground",
    text: "text-muted-foreground",
    border: "border-muted-foreground/30",
  },
};

const STATUS_CYCLE: Status[] = ["on_time", "mosque", "late", "missed", "excused"];

type Props = { entries: Row[] };

export function PrayerClient({ entries }: Props) {
  const [quickPending, startQuick] = useTransition();
  const todayStr = format(new Date(), "yyyy-MM-dd");

  const map = useMemo(() => {
    const record: Record<string, Row> = {};
    for (const e of entries) record[e.gregorian_date] = e;
    return record;
  }, [entries]);

  const todayEntry = map[todayStr] ?? null;

  const last7 = useMemo(() => {
    const out: { dateStr: string; date: Date }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = subDays(new Date(), i);
      out.push({ dateStr: format(d, "yyyy-MM-dd"), date: d });
    }
    return out;
  }, []);

  function cycleStatus(prayerKey: typeof PRAYERS[number]["key"]) {
    if (quickPending) return;
    startQuick(async () => {
      const current = map[todayStr];
      const currentStatus = (current?.[prayerKey] as Status | null | undefined) ?? null;

      let nextStatus: Status | null = null;
      if (!currentStatus) {
        nextStatus = "on_time";
      } else {
        const idx = STATUS_CYCLE.indexOf(currentStatus);
        const candidate = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
        nextStatus = candidate ?? null;
      }

      const payload = {
        gregorian_date: todayStr,
        fajr_status: prayerKey === "fajr_status" ? nextStatus : (current?.fajr_status ?? null),
        dhuhr_status: prayerKey === "dhuhr_status" ? nextStatus : (current?.dhuhr_status ?? null),
        asr_status: prayerKey === "asr_status" ? nextStatus : (current?.asr_status ?? null),
        maghrib_status: prayerKey === "maghrib_status" ? nextStatus : (current?.maghrib_status ?? null),
        isha_status: prayerKey === "isha_status" ? nextStatus : (current?.isha_status ?? null),
        notes: current?.notes ?? null,
      };

      const res = await upsertPrayerEntry(payload);
      if (res.error) {
        toast.error(res.error);
        return;
      }
    });
  }

  function setStatus(prayerKey: typeof PRAYERS[number]["key"], status: Status | null) {
    if (quickPending) return;
    startQuick(async () => {
      const current = map[todayStr];
      const payload = {
        gregorian_date: todayStr,
        fajr_status: prayerKey === "fajr_status" ? status : (current?.fajr_status ?? null),
        dhuhr_status: prayerKey === "dhuhr_status" ? status : (current?.dhuhr_status ?? null),
        asr_status: prayerKey === "asr_status" ? status : (current?.asr_status ?? null),
        maghrib_status: prayerKey === "maghrib_status" ? status : (current?.maghrib_status ?? null),
        isha_status: prayerKey === "isha_status" ? status : (current?.isha_status ?? null),
        notes: current?.notes ?? null,
      };
      const res = await upsertPrayerEntry(payload);
      if (res.error) {
        toast.error(res.error);
        return;
      }
    });
  }

  const completedToday = PRAYERS.filter((p) => {
    const s = todayEntry?.[p.key] as Status | null | undefined;
    return s === "on_time" || s === "mosque";
  }).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight text-foreground">
          Prières
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {completedToday}/5 aujourd&apos;hui
        </p>
      </div>

      {/* Aujourd'hui — 5 cartes prières */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
          Aujourd&apos;hui · tapez pour changer
        </h2>
        <div className="flex flex-col gap-2">
          {PRAYERS.map((p) => {
            const status = todayEntry?.[p.key] as Status | null | undefined;
            const meta = status ? STATUS_META[status] : null;

            return (
              <button
                key={p.key}
                type="button"
                onClick={() => cycleStatus(p.key)}
                disabled={quickPending}
                className={cn(
                  "flex items-center justify-between rounded-xl border bg-card px-4 py-3.5 text-left transition-all active:scale-[0.98] disabled:opacity-60",
                  meta ? cn("border-l-4", meta.border) : "border-border",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold",
                      meta
                        ? cn("bg-muted", meta.text)
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {p.icon}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-foreground">
                      {p.label}
                    </span>
                    <span className={cn("text-[11px] font-medium", meta ? meta.text : "text-muted-foreground")}>
                      {meta ? meta.label : "Non renseigné"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {meta && (
                    <span className={cn("h-2.5 w-2.5 rounded-full", meta.dot)} />
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    {meta ? "Modifier" : "Renseigner"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Shortcuts rapides */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
          Raccourcis rapides
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={quickPending}
            onClick={() => {
              PRAYERS.forEach((p) => setStatus(p.key, "on_time"));
            }}
            className="h-12 rounded-lg border border-border bg-card text-sm font-medium text-foreground transition-all hover:bg-muted active:scale-[0.98] disabled:opacity-50"
          >
            Toutes à l&apos;heure
          </button>
          <button
            type="button"
            disabled={quickPending}
            onClick={() => {
              PRAYERS.forEach((p) => setStatus(p.key, "mosque"));
            }}
            className="h-12 rounded-lg border border-border bg-card text-sm font-medium text-foreground transition-all hover:bg-muted active:scale-[0.98] disabled:opacity-50"
          >
            Toutes en mosquée
          </button>
          <button
            type="button"
            disabled={quickPending}
            onClick={() => {
              PRAYERS.forEach((p) => setStatus(p.key, null));
            }}
            className="h-12 rounded-lg border border-border bg-card text-sm font-medium text-muted-foreground transition-all hover:bg-muted active:scale-[0.98] disabled:opacity-50"
          >
            Réinitialiser
          </button>
        </div>
      </section>

      {/* Cette semaine */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
          Cette semaine
        </h2>
        <div className="rounded-xl border border-border bg-card">
          {last7.map((day, idx) => {
            const e = map[day.dateStr];
            const isLast = idx === last7.length - 1;
            const dayCompleted = PRAYERS.filter((p) => {
              const s = e?.[p.key] as Status | null | undefined;
              return s === "on_time" || s === "mosque";
            }).length;

            return (
              <div
                key={day.dateStr}
                className={cn(
                  "flex items-center justify-between px-4 py-3",
                  !isLast && "border-b border-border",
                )}
              >
                <span className="text-sm font-medium text-foreground">
                  {format(day.date, "EEE d MMM", { locale: fr })}
                </span>
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    {PRAYERS.map((p) => {
                      const s = e?.[p.key] as Status | null | undefined;
                      return (
                        <span
                          key={p.key}
                          className={cn(
                            "h-2 w-2 rounded-full",
                            s === "on_time" || s === "mosque"
                              ? "bg-status-completed-text"
                              : s === "missed"
                                ? "bg-status-missed-text"
                                : s === "late"
                                  ? "bg-status-broken-text"
                                  : s === "excused"
                                    ? "bg-muted-foreground/30"
                                    : "bg-muted",
                          )}
                          title={`${p.label}: ${s ?? "—"}`}
                        />
                      );
                    })}
                  </div>
                  <span className="w-6 text-right text-xs tabular-nums text-muted-foreground">
                    {dayCompleted}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
