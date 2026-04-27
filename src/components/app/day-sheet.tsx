"use client";

import { format, parseISO, isValid } from "date-fns";
import { fr } from "date-fns/locale";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteFastingEntry, upsertFastingEntry } from "@/app/actions/fasting";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import type { Database } from "@/types/database";
import { cn } from "@/lib/utils";

type Row = Database["public"]["Tables"]["fasting_entries"]["Row"];
type Status = Database["public"]["Enums"]["fasting_status"];
type FastingType = Database["public"]["Enums"]["fasting_type"];
type MissedReason = Database["public"]["Enums"]["missed_reason"];

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "completed", label: "Jeûné" },
  { value: "qadaa_done", label: "Qadaʾ" },
  { value: "broken", label: "Rompu" },
  { value: "missed", label: "Manqué" },
];

const STATUS_BTN_CLASS: Record<Status, string> = {
  completed: "bg-status-completed-bg text-status-completed-text",
  qadaa_done: "bg-status-qadaa-bg text-status-qadaa-text",
  broken: "bg-status-broken-bg text-status-broken-text",
  missed: "bg-status-missed-bg text-status-missed-text",
};

const TYPE_OPTIONS: { value: FastingType; label: string }[] = [
  { value: "ramadan", label: "Ramadan" },
  { value: "shawwal", label: "Chawwāl" },
  { value: "monday_thursday", label: "Lundi / jeudi" },
  { value: "qadaa", label: "Qadaʾ" },
  { value: "nafil", label: "Nāfilah" },
];

const REASON_OPTIONS: { value: MissedReason; label: string }[] = [
  { value: "illness", label: "Maladie" },
  { value: "travel", label: "Voyage" },
  { value: "intentional", label: "Volontaire" },
  { value: "menstruation", label: "Menstruation" },
  { value: "other", label: "Autre" },
];

function statusNeedsReason(status: Status) {
  return status === "missed" || status === "broken";
}

function statusForbidsReason(status: Status) {
  return status === "completed" || status === "qadaa_done";
}

function formatDateLabel(dateStr: string) {
  const d = parseISO(dateStr);
  if (!isValid(d)) return { full: dateStr, short: dateStr };
  return {
    full: format(d, "EEEE d MMMM yyyy", { locale: fr }),
    short: format(d, "d MMM", { locale: fr }),
  };
}

export function DaySheet({
  open,
  onOpenChange,
  date,
  entry,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  date: string;
  entry?: Row | null;
}) {
  const [pending, start] = useTransition();

  const [status, setStatus] = useState<Status>(entry?.status ?? "completed");
  const [type, setType] = useState<FastingType>(entry?.type ?? "nafil");
  const [reason, setReason] = useState<MissedReason | null>(entry?.missed_reason ?? null);
  const [notes, setNotes] = useState(entry?.notes ?? "");
  const [showType, setShowType] = useState(false);

  useEffect(() => {
    if (open) {
      setStatus(entry?.status ?? "completed");
      setType(entry?.type ?? "nafil");
      setReason(entry?.missed_reason ?? null);
      setNotes(entry?.notes ?? "");
      setShowType(false);
    }
  }, [open, entry]);

  useEffect(() => {
    if (statusForbidsReason(status)) {
      setReason(null);
    } else if (statusNeedsReason(status) && !reason) {
      setReason("other");
    }
  }, [status]);

  const dateLabel = useMemo(() => formatDateLabel(date), [date]);

  function handleSubmit() {
    if (statusNeedsReason(status) && !reason) {
      toast.error("Précisez une raison");
      return;
    }
    start(async () => {
      const payload = {
        gregorian_date: date,
        type,
        status,
        missed_reason: reason,
        notes: notes || null,
      };
      const res = await upsertFastingEntry(payload);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success(entry ? "Mis à jour" : "Enregistré");
      onOpenChange(false);
    });
  }

  function handleDelete() {
    if (!entry) return;
    start(async () => {
      const res = await deleteFastingEntry(entry.id);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Supprimé");
      onOpenChange(false);
    });
  }

  const reasonRequired = statusNeedsReason(status);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[92dvh] rounded-t-xl border-t border-border bg-card">
        <SheetHeader className="pb-2">
          <SheetTitle className="font-sans text-lg font-semibold tracking-tight text-card-foreground">
            {dateLabel.full}
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-6 overflow-y-auto px-4 pb-8">
          {/* Statut */}
          <section className="flex flex-col gap-3">
            <h3 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
              Statut
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={cn(
                      "relative rounded-lg border px-3 py-3 text-sm font-medium transition-all",
                      active
                        ? "border-foreground ring-1 ring-foreground"
                        : "border-border hover:border-muted-foreground/30",
                      active && STATUS_BTN_CLASS[opt.value],
                      !active && "bg-card text-foreground",
                    )}
                  >
                    <span className="block text-center">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Type (plié par défaut) */}
          <section className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setShowType((s) => !s)}
              className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground"
            >
              <span>Type de jeûne</span>
              <span className="text-[10px]">{showType ? "Moins" : "Modifier"}</span>
            </button>
            {showType && (
              <div className="flex flex-wrap gap-2">
                {TYPE_OPTIONS.map((opt) => {
                  const active = type === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setType(opt.value)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.05em] transition-all",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted/80",
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Raison */}
          {reasonRequired && (
            <section className="flex flex-col gap-3">
              <h3 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
                Raison
              </h3>
              <div className="flex flex-wrap gap-2">
                {REASON_OPTIONS.map((opt) => {
                  const active = reason === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setReason(opt.value)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.05em] transition-all",
                        active
                          ? "bg-status-missed-bg text-status-missed-text ring-1 ring-status-missed-text/20"
                          : "bg-muted text-muted-foreground hover:bg-muted/80",
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Notes */}
          <section className="flex flex-col gap-3">
            <h3 className="text-xs font-medium uppercase tracking-[0.05em] text-muted-foreground">
              Notes
            </h3>
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observations..."
              className="resize-none rounded-lg border-border bg-muted text-sm focus-visible:ring-foreground"
            />
          </section>

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-2">
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={pending}
              className="h-12 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/80 active:scale-[0.98]"
            >
              {pending ? "Enregistrement…" : entry ? "Mettre à jour" : "Enregistrer"}
            </Button>
            {entry ? (
              <Button
                type="button"
                variant="ghost"
                onClick={handleDelete}
                disabled={pending}
                className="h-10 w-full text-sm font-medium text-destructive hover:bg-status-missed-bg hover:text-destructive"
              >
                Supprimer
              </Button>
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
