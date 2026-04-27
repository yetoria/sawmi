"use client";

import { useMemo, useState } from "react";

import { HijriCalendar } from "@/components/app/hijri-calendar";
import { DaySheet } from "@/components/app/day-sheet";
import type { Database } from "@/types/database";

type Row = Database["public"]["Tables"]["fasting_entries"]["Row"];
type Status = Database["public"]["Enums"]["fasting_status"];

type Props = {
  initialYear: number;
  initialMonth: number;
  entries: Row[];
};

export function CalendarClient({ initialYear, initialMonth, entries }: Props) {
  const [y, setY] = useState(initialYear);
  const [m, setM] = useState(initialMonth);
  const [selected, setSelected] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const map = useMemo(() => {
    const record: Record<string, Status> = {};
    for (const e of entries) {
      if (!e.deleted_at) record[e.gregorian_date] = e.status;
    }
    return record;
  }, [entries]);

  const selectedEntry = useMemo(() => {
    if (!selected) return null;
    return entries.find((e) => e.gregorian_date === selected && !e.deleted_at) ?? null;
  }, [entries, selected]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight text-foreground">
          Calendrier
        </h1>
      </div>

      <HijriCalendar
        hijriYear={y}
        hijriMonth={m}
        entries={map}
        selectedGregorian={selected}
        onNavigate={(ny, nm) => {
          setY(ny);
          setM(nm);
        }}
        onSelectDay={(d) => {
          setSelected(d);
          setSheetOpen(true);
        }}
      />

      <DaySheet
        open={sheetOpen}
        onOpenChange={(v) => {
          setSheetOpen(v);
          if (!v) setSelected(null);
        }}
        date={selected ?? ""}
        entry={selectedEntry}
      />
    </div>
  );
}
