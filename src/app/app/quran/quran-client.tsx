"use client";

import { format, subDays } from "date-fns";
import { fr } from "date-fns/locale";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { createQuranEntry, deleteQuranEntry } from "@/app/actions/quran";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Database } from "@/types/database";
import { cn } from "@/lib/utils";

type Row = Database["public"]["Tables"]["quran_entries"]["Row"];
type EntryType = Database["public"]["Enums"]["quran_entry_type"];

const TYPE_OPTIONS: { value: EntryType; label: string }[] = [
  { value: "reading", label: "Lecture" },
  { value: "memorization", label: "Mémorisation" },
  { value: "review", label: "Révision" },
];

const TYPE_CLASS: Record<EntryType, string> = {
  reading: "bg-status-completed-bg text-status-completed-text",
  memorization: "bg-status-qadaa-bg text-status-qadaa-text",
  review: "bg-status-broken-bg text-status-broken-text",
};

type Props = {
  entries: Row[];
};

export function QuranClient({ entries }: Props) {
  const [pending, start] = useTransition();
  const [type, setType] = useState<EntryType>("reading");
  const [pages, setPages] = useState("");
  const [verses, setVerses] = useState("");
  const [notes, setNotes] = useState("");

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const last7 = useMemo(() => {
    const out: { dateStr: string; date: Date }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = subDays(new Date(), i);
      out.push({ dateStr: format(d, "yyyy-MM-dd"), date: d });
    }
    return out;
  }, []);

  const grouped = useMemo(() => {
    const map: Record<string, Row[]> = {};
    for (const e of entries) {
      const arr = map[e.gregorian_date] ?? [];
      arr.push(e);
      map[e.gregorian_date] = arr;
    }
    return map;
  }, [entries]);

  const totalPages = entries.reduce((sum, e) => sum + e.pages_read, 0);
  const streak = useMemo(() => {
    let s = 0;
    for (let i = 0; i < 365; i++) {
      const d = format(subDays(new Date(), i), "yyyy-MM-dd");
      if ((grouped[d]?.length ?? 0) > 0) s++;
      else break;
    }
    return s;
  }, [grouped]);

  function handleSubmit() {
    const pagesNum = Number(pages);
    const versesNum = Number(verses);
    if (!pages && !verses) {
      toast.error("Pages ou versets requis");
      return;
    }
    start(async () => {
      const res = await createQuranEntry({
        gregorian_date: todayStr,
        pages_read: pagesNum || 0,
        verses_read: versesNum || 0,
        type,
        notes: notes || null,
      });
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Enregistré");
      setPages("");
      setVerses("");
      setNotes("");
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight text-foreground">
          Coran
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {totalPages} pages · Série {streak} jour{streak > 1 ? "s" : ""}
        </p>
      </div>

      {/* Input */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
          Aujourd&apos;hui
        </h2>
        <div className="rounded-xl border border-border bg-card p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setType(opt.value)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.05em] transition-all",
                  type === opt.value
                    ? TYPE_CLASS[opt.value] + " ring-1 ring-foreground/20"
                    : "bg-muted text-muted-foreground hover:bg-muted/80",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Pages</label>
              <Input
                type="number"
                min={0}
                max={100}
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                placeholder="0"
                className="h-10 rounded-lg border-border bg-muted text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Versets</label>
              <Input
                type="number"
                min={0}
                value={verses}
                onChange={(e) => setVerses(e.target.value)}
                placeholder="0"
                className="h-10 rounded-lg border-border bg-muted text-sm"
              />
            </div>
          </div>

          <Textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes..."
            className="resize-none rounded-lg border-border bg-muted text-sm"
          />

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={pending}
            className="h-11 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/80 active:scale-[0.98]"
          >
            {pending ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      </section>

      {/* 7 derniers jours */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
          Cette semaine
        </h2>
        <div className="rounded-xl border border-border bg-card">
          {last7.map((day, idx) => {
            const list = grouped[day.dateStr] ?? [];
            const isLast = idx === last7.length - 1;
            const dayPages = list.reduce((s, e) => s + e.pages_read, 0);

            return (
              <div
                key={day.dateStr}
                className={cn(
                  "px-4 py-3",
                  !isLast && "border-b border-border",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {format(day.date, "EEE d MMM", { locale: fr })}
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {dayPages} p
                  </span>
                </div>
                {list.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {list.map((e) => (
                      <span
                        key={e.id}
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider",
                          TYPE_CLASS[e.type],
                        )}
                      >
                        {e.pages_read}p {TYPE_OPTIONS.find((t) => t.value === e.type)?.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
