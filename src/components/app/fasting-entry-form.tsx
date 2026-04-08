"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { createFastingEntry, updateFastingEntry } from "@/app/actions/fasting";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { fastingEntryCreateSchema } from "@/lib/schemas/fasting";

type Values = z.infer<typeof fastingEntryCreateSchema>;

type Props = {
  mode: "create" | "edit";
  defaultGregorianDate: string;
  entryId?: string;
  defaultValues?: Partial<Values>;
};

export function FastingEntryForm({
  mode,
  defaultGregorianDate,
  entryId,
  defaultValues,
}: Props) {
  const [pending, start] = useTransition();

  const form = useForm<Values>({
    resolver: zodResolver(fastingEntryCreateSchema),
    defaultValues: {
      gregorian_date: defaultGregorianDate,
      type: defaultValues?.type ?? "nafil",
      status: defaultValues?.status ?? "completed",
      missed_reason: defaultValues?.missed_reason ?? undefined,
      notes: defaultValues?.notes ?? "",
    },
  });

  const status = form.watch("status");
  const needsReason = status === "missed" || status === "broken";

  useEffect(() => {
    if (!needsReason) {
      form.setValue("missed_reason", null);
    }
  }, [needsReason, form]);

  function onSubmit(values: Values) {
    start(async () => {
      if (mode === "edit" && entryId) {
        const res = await updateFastingEntry({ ...values, id: entryId });
        if (res.error) {
          toast.error(res.error);
          return;
        }
        toast.success("Jeûne mis à jour");
        return;
      }
      const res = await createFastingEntry(values);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Jeûne enregistré");
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <FormField
          control={form.control}
          name="gregorian_date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date (grégorien)</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Type</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="ramadan">Ramadan</SelectItem>
                  <SelectItem value="shawwal">Chawwāl (6 jours)</SelectItem>
                  <SelectItem value="monday_thursday">Lundi / jeudi</SelectItem>
                  <SelectItem value="qadaa">Qadaʾ</SelectItem>
                  <SelectItem value="nafil">Nāfilah</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Statut</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="completed">Jeûné</SelectItem>
                  <SelectItem value="broken">Rompu</SelectItem>
                  <SelectItem value="missed">Manqué</SelectItem>
                  <SelectItem value="qadaa_done">Qadaʾ effectué</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {needsReason ? (
          <FormField
            control={form.control}
            name="missed_reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Raison</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="illness">Maladie</SelectItem>
                    <SelectItem value="travel">Voyage</SelectItem>
                    <SelectItem value="intentional">Volontaire</SelectItem>
                    <SelectItem value="menstruation">Menstruation</SelectItem>
                    <SelectItem value="other">Autre</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea rows={3} {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={pending} className="w-full">
          {pending
            ? "Enregistrement…"
            : mode === "edit"
              ? "Mettre à jour"
              : "Enregistrer"}
        </Button>
      </form>
    </Form>
  );
}
