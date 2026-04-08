"use client";

import { format } from "date-fns";
import { useMemo, useState } from "react";

import { deleteFastingEntry } from "@/app/actions/fasting";
import { FastingEntryForm } from "@/components/app/fasting-entry-form";
import { QadaaProgress } from "@/components/app/qadaa-progress";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Database } from "@/types/database";
import { toast } from "sonner";

type Row = Database["public"]["Tables"]["fasting_entries"]["Row"];

type Props = {
  hijriYear: number;
  hijriMonth: number;
  entries: Row[];
  qadaaBalance: number;
  monthCompletedCount: number;
};

export function JournalClient({
  hijriYear,
  hijriMonth,
  entries,
  qadaaBalance,
  monthCompletedCount,
}: Props) {
  const [selected, setSelected] = useState<string>(() =>
    format(new Date(), "yyyy-MM-dd"),
  );
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const selectedEntry = useMemo(
    () => entries.find((e) => e.gregorian_date === selected) ?? null,
    [entries, selected],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Journal</h1>
        <p className="text-muted-foreground text-sm">
          {hijriMonth}/{hijriYear} AH · {monthCompletedCount} jour
          {monthCompletedCount > 1 ? "s" : ""} jeûné
          {monthCompletedCount > 1 ? "s" : ""} (complété)
        </p>
      </div>

      <QadaaProgress balance={qadaaBalance} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Saisie</CardTitle>
          <CardDescription>
            Sélectionnez une date puis enregistrez ou modifiez l’entrée.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="pick-day">
              Jour sélectionné
            </label>
            <input
              id="pick-day"
              type="date"
              className="border-input bg-background ring-ring/50 h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-3"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            />
          </div>

          {selectedEntry ? (
            <div className="space-y-3">
              <FastingEntryForm
                mode="edit"
                entryId={selectedEntry.id}
                defaultGregorianDate={selectedEntry.gregorian_date}
                defaultValues={{
                  type: selectedEntry.type,
                  status: selectedEntry.status,
                  missed_reason: selectedEntry.missed_reason ?? undefined,
                  notes: selectedEntry.notes ?? "",
                }}
              />
              <Button
                type="button"
                variant="destructive"
                className="w-full"
                onClick={() => setDeleteId(selectedEntry.id)}
              >
                Supprimer (corbeille)
              </Button>
            </div>
          ) : (
            <FastingEntryForm mode="create" defaultGregorianDate={selected} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Mois en cours</CardTitle>
          <CardDescription>Entrées actives pour ce mois hijri.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {entries.length === 0 ? (
            <p className="text-muted-foreground text-sm">Aucune entrée.</p>
          ) : (
            <ul className="space-y-2">
              {entries.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    className="hover:bg-muted/40 w-full rounded-lg border border-border px-3 py-2 text-left text-sm transition-colors"
                    onClick={() => setSelected(e.gregorian_date)}
                  >
                    <span className="font-medium">{e.gregorian_date}</span> ·{" "}
                    <span className="text-muted-foreground">{e.status}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(deleteId)} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer cette entrée ?</DialogTitle>
            <DialogDescription>
              L’entrée sera mise en corbeille (soft delete) et pourra être
              exclue des statistiques.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteId(null)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={async () => {
                if (!deleteId) return;
                const res = await deleteFastingEntry(deleteId);
                if (res.error) {
                  toast.error(res.error);
                  return;
                }
                toast.success("Entrée supprimée");
                setDeleteId(null);
              }}
            >
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
