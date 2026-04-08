"use client";

import { getISODay, parseISO } from "date-fns";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { enumerateHijriMonth } from "@/lib/hijri";
import type { Database } from "@/types/database";
import { cn } from "@/lib/utils";

type Status = Database["public"]["Enums"]["fasting_status"];

const WEEKDAYS = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"] as const;

function statusClass(status: Status | undefined): string {
  if (!status) return "bg-muted/40 text-muted-foreground";
  switch (status) {
    case "completed":
      return "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40";
    case "broken":
      return "bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40";
    case "missed":
      return "bg-red-500/20 text-red-200 ring-1 ring-red-500/40";
    case "qadaa_done":
      return "bg-primary/20 text-primary ring-1 ring-primary/40";
    default:
      return "bg-muted/40";
  }
}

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
  const days = enumerateHijriMonth(hijriYear, hijriMonth);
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          aria-label="Mois hijri précédent"
          onClick={prevMonth}
        >
          <CaretLeft className="size-5" weight="bold" />
        </Button>
        <p className="text-center text-sm font-medium">
          {hijriMonth}/{hijriYear} AH
        </p>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          aria-label="Mois hijri suivant"
          onClick={nextMonth}
        >
          <CaretRight className="size-5" weight="bold" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] font-medium text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: leading }, (_, i) => (
          <div key={`pad-${String(i)}`} />
        ))}
        {days.map((d) => {
          const st = entries[d.gregorianDate];
          const sel = selectedGregorian === d.gregorianDate;
          return (
            <button
              key={d.gregorianDate}
              type="button"
              onClick={() => onSelectDay(d.gregorianDate)}
              className={cn(
                "flex h-11 flex-col items-center justify-center rounded-lg text-xs font-medium transition-transform active:scale-[0.98]",
                statusClass(st),
                sel &&
                  "ring-2 ring-primary ring-offset-2 ring-offset-background",
              )}
            >
              <span>{d.hijriDay}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
