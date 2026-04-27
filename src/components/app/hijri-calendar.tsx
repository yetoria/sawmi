"use client";

import { getISODay, parseISO, format } from "date-fns";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { enumerateHijriMonth } from "@/lib/hijri";
import type { Database } from "@/types/database";

type Status = Database["public"]["Enums"]["fasting_status"];

const WEEKDAYS = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"] as const;

function specialDayLabel(month: number, day: number): string | null {
  if (month === 1 && day === 10) return "Ashura";
  if (month === 12 && day === 9) return "Arafat";
  if (day >= 13 && day <= 15) return "Bid";
  return null;
}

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

const STATUS_DOT: Record<Status, string> = {
  completed: "bg-status-completed-text",
  broken: "bg-status-broken-text",
  missed: "bg-status-missed-text",
  qadaa_done: "bg-status-qadaa-text",
};

type Props = {
  hijriYear: number;
  hijriMonth: number;
  entries: Record<string, Status>;
  selectedGregorian: string | null;
  onNavigate: (year: number, month: number) => void;
  onSelectDay: (gregorianDate: string) => void;
};

export function HijriCalendar({
  hijriYear,
  hijriMonth,
  entries,
  selectedGregorian,
  onNavigate,
  onSelectDay,
}: Props) {
  let days: { hijriDay: number; gregorianDate: string }[] = [];
  let calendarError = false;
  try {
    days = enumerateHijriMonth(hijriYear, hijriMonth);
  } catch {
    calendarError = true;
  }

  const first = days[0] ? parseISO(days[0].gregorianDate) : new Date();
  const leading = (getISODay(first) + 6) % 7;

  function prevMonth() {
    let y = hijriYear;
    let m = hijriMonth - 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    onNavigate(y, m);
  }

  function nextMonth() {
    let y = hijriYear;
    let m = hijriMonth + 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    onNavigate(y, m);
  }

  const todayStr = format(new Date(), "yyyy-MM-dd");
  const monthLabel = `${HIJRI_MONTHS_FR[hijriMonth] ?? ""} ${hijriYear} AH`;

  if (calendarError) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Calendrier indisponible sur cet appareil.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={prevMonth}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted active:scale-[0.98]"
          aria-label="Mois précédent"
        >
          <CaretLeft className="size-4" weight="bold" />
        </button>
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          {monthLabel}
        </h2>
        <button
          type="button"
          onClick={nextMonth}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted active:scale-[0.98]"
          aria-label="Mois suivant"
        >
          <CaretRight className="size-4" weight="bold" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d) => (
          <div
            key={d}
            className="pb-1 text-[0.65rem] font-medium uppercase tracking-wider text-muted-foreground"
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: leading }, (_, i) => (
          <div key={`pad-${String(i)}`} />
        ))}
        {days.map((d) => {
          const st = entries[d.gregorianDate];
          const sel = selectedGregorian === d.gregorianDate;
          const isToday = d.gregorianDate === todayStr;
          const isFuture = d.gregorianDate > todayStr;
          const weekday = getISODay(parseISO(d.gregorianDate));
          const isMonday = weekday === 1;
          const isThursday = weekday === 4;
          const special = specialDayLabel(hijriMonth, d.hijriDay);

          return (
            <button
              key={d.gregorianDate}
              type="button"
              disabled={isFuture}
              onClick={() => !isFuture && onSelectDay(d.gregorianDate)}
              className={cn(
                "relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-xl border text-xs font-medium transition-all",
                isFuture && "cursor-not-allowed opacity-40",
                !isFuture && "active:scale-[0.96]",
                isToday && !sel && "border-foreground",
                sel && !isToday && "border-foreground ring-1 ring-foreground",
                !isToday && !sel && !isFuture && "border-border bg-card hover:border-muted-foreground/30",
                st === "completed" && !sel && "bg-status-completed-bg",
                st === "broken" && !sel && "bg-status-broken-bg",
                st === "missed" && !sel && "bg-status-missed-bg",
                st === "qadaa_done" && !sel && "bg-status-qadaa-bg",
              )}
            >
              <span
                className={cn(
                  "text-sm font-medium",
                  (isMonday || isThursday) && !isFuture ? "text-primary" : "text-foreground",
                )}
              >
                {d.hijriDay}
              </span>
              {special && !isFuture ? (
                <span className="text-[0.55rem] leading-none text-primary/80">
                  {special}
                </span>
              ) : (isMonday || isThursday) && !isFuture ? (
                <span className="text-[0.55rem] leading-none text-primary/80">
                  {isMonday ? "Lu" : "Je"}
                </span>
              ) : st ? (
                <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[st])} />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-transparent" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
