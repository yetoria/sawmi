"use client";

import { format, parseISO, subDays } from "date-fns";
import { fr } from "date-fns/locale";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { upsertFastingEntry } from "@/app/actions/fasting";
import { DaySheet } from "@/components/app/day-sheet";
import { QadaaProgress } from "@/components/app/qadaa-progress";
import type { Database } from "@/types/database";
import { tryGregorianToHijri } from "@/lib/hijri";
import { cn } from "@/lib/utils";

type Row = Database["public"]["Tables"]["fasting_entries"]["Row"];
type Status = Database["public"]["Enums"]["fasting_status"];

const STATUS_META: Record<
  Status,
  { label: string; cls: string }
> = {
  completed: { label: "Jeûné", cls: "bg-status-completed-bg text-status-completed-text" },
  broken: { label: "Rompu", cls: "bg-status-broken-bg text-status-broken-text" },
  missed: { label: "Manqué", cls: "bg-status-missed-bg text-status-missed-text" },
  qadaa_done: { label: "Qadaʾ", cls: "bg-status-qadaa-bg text-status-qadaa-text" },
};

const QUICK_STATUS: { value: Status; label: string }[] = [
  { value: "completed", label: "Jeûné" },
  { value: "qadaa_done", label: "Qadaʾ" },
  { value: "broken", label: "Rompu" },
  { value: "missed", label: "Manqué" },
];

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

type Props = {
  hijriYear: number;
  hijriMonth: number;
  hijriDay: number;
  entries: Row[];
  qadaaBalance: number;
  monthCompletedCount: number;
};

export function JournalClient({
  hijriYear,
  hijriMonth,
  hijriDay,
  entries,
  qadaaBalance,
  monthCompletedCount,
}: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetDate, setSheetDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [sheetEntry, setSheetEntry] = useState<Row | null>(null);
  const [quickPending, startQuick] = useTransition();

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const map = useMemo(() => {
    const record: Record<string, Row> = {};
    for (const e of entries) {
      if (!e.deleted_at) record[e.gregorian_date] = e;
    }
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

  function openSheet(dateStr: string) {
    setSheetDate(dateStr);
    setSheetEntry(map[dateStr] ?? null);
    setSheetOpen(true);
  }

  function quickSet(status: Status) {
    startQuick(async () => {
      const res = await upsertFastingEntry({
        gregorian_date: todayStr,
        type: "nafil",
        status,
        missed_reason: null,
        notes: null,
      });
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success(STATUS_META[status].label);
    });
  }

  const hijriLabel = `${hijriDay} ${HIJRI_MONTHS_FR[hijriMonth] ?? ""} ${hijriYear} AH`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight text-foreground">
          Suivi
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {hijriLabel} · {monthCompletedCount} jour{monthCompletedCount > 1 ? "s" : ""} ce mois
        </p>
      </div>

      {/* Aujourd'hui */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
          Aujourd&apos;hui
        </h2>
        <div className="rounded-xl border border-border bg-card p-4">
          {todayEntry ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-foreground">
                  {format(parseISO(todayEntry.gregorian_date), "EEEE d MMMM", { locale: fr })}
                </span>
                <span className="text-xs text-muted-foreground">
                  {todayEntry.type === "ramadan"
                    ? "Ramadan"
                    : todayEntry.type === "shawwal"
                      ? "Chawwāl"
                      : todayEntry.type === "monday_thursday"
                        ? "Lundi / jeudi"
                        : todayEntry.type === "qadaa"
                          ? "Qadaʾ"
                          : "Nāfilah"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.05em]",
                    STATUS_META[todayEntry.status].cls,
                  )}
                >
                  {STATUS_META[todayEntry.status].label}
                </span>
                <button
                  type="button"
                  onClick={() => openSheet(todayStr)}
                  className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted"
                >
                  Modifier
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                Rien d&apos;enregistré.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_STATUS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={quickPending}
                    onClick={() => quickSet(opt.value)}
                    className={cn(
                      "h-11 rounded-lg border text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50",
                      opt.value === "completed" && "border-border bg-status-completed-bg text-status-completed-text hover:brightness-95",
                      opt.value === "qadaa_done" && "border-border bg-status-qadaa-bg text-status-qadaa-text hover:brightness-95",
                      opt.value === "broken" && "border-border bg-status-broken-bg text-status-broken-text hover:brightness-95",
                      opt.value === "missed" && "border-border bg-status-missed-bg text-status-missed-text hover:brightness-95",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7 derniers jours — mini grille */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
          Cette semaine
        </h2>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {last7.map((day) => {
            const e = map[day.dateStr];
            const hd = tryGregorianToHijri(day.date);
            const isToday = day.dateStr === todayStr;

            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => openSheet(day.dateStr)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition-all active:scale-[0.96]",
                  isToday && !e && "border-foreground",
                  e?.status === "completed" && "border-status-completed-bg bg-status-completed-bg",
                  e?.status === "broken" && "border-status-broken-bg bg-status-broken-bg",
                  e?.status === "missed" && "border-status-missed-bg bg-status-missed-bg",
                  e?.status === "qadaa_done" && "border-status-qadaa-bg bg-status-qadaa-bg",
                  !e && !isToday && "border-border bg-card hover:border-muted-foreground/30",
                )}
              >
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {format(day.date, "EEE", { locale: fr })}
                </span>
                <span className="text-base font-semibold tabular-nums text-foreground">
                  {format(day.date, "d")}
                </span>
                <span className="text-[9px] text-muted-foreground">
                  {hd ? `${hd.day}` : "—"}
                </span>
                {e ? (
                  <span
                    className={cn(
                      "mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.05em]",
                      STATUS_META[e.status].cls,
                    )}
                  >
                    {STATUS_META[e.status].label}
                  </span>
                ) : (
                  <span className="mt-0.5 h-4 w-4 rounded-full border border-dashed border-muted-foreground/30" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <QadaaProgress balance={qadaaBalance} />

      <DaySheet
        open={sheetOpen}
        onOpenChange={(v) => {
          setSheetOpen(v);
          if (!v) setSheetEntry(null);
        }}
        date={sheetDate}
        entry={sheetEntry}
      />
    </div>
  );
}
