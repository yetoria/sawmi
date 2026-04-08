"use client";

import { useMemo, useState } from "react";

import { HijriCalendar } from "@/components/app/hijri-calendar";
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

  const map = useMemo(() => {
    const record: Record<string, Status> = {};
    for (const e of entries) {
      if (!e.deleted_at) record[e.gregorian_date] = e.status;
    }
    return record;
  }, [entries]);

  const filtered = useMemo(
    () => entries.filter((e) => e.hijri_year === y && e.hijri_month === m),
    [entries, y, m],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Calendrier</h1>
        <p className="text-muted-foreground text-sm">
          Vue mensuelle hijri · {filtered.length} entrée
          {filtered.length > 1 ? "s" : ""} sur ce mois
        </p>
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
        }}
      />

      {selected ? (
        <p className="text-muted-foreground text-sm">
          Jour grégorien sélectionné : {selected} — utilisez le Journal pour
          saisir ou modifier une entrée.
        </p>
      ) : null}
    </div>
  );
}
