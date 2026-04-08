"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { signOut } from "@/app/actions/auth";
import { updateProfile, updateQadaaDebt } from "@/app/actions/profile";
import { updateReminderSettings } from "@/app/actions/reminder";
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
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  profileUpdateSchema,
  qadaaDebtUpdateSchema,
} from "@/lib/schemas/profile";
import { reminderUpdateSchema } from "@/lib/schemas/reminder";
import { setTheme } from "@/components/app/theme-provider";
import type { Database } from "@/types/database";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type DebtRow = Database["public"]["Tables"]["qadaa_debts"]["Row"];
type ReminderRow = Database["public"]["Tables"]["reminder_settings"]["Row"];

type Props = {
  profile: ProfileRow;
  debt: DebtRow;
  reminders: ReminderRow;
};

export function SettingsClient({ profile, debt, reminders }: Props) {
  const [pending, start] = useTransition();

  const profileForm = useForm<z.infer<typeof profileUpdateSchema>>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      display_name: profile.display_name,
      avatar_url: profile.avatar_url ?? "",
      mosque_url: profile.mosque_url ?? "",
      suhoor_margin: profile.suhoor_margin,
      latitude: profile.latitude,
      longitude: profile.longitude,
    },
  });

  const debtForm = useForm<z.infer<typeof qadaaDebtUpdateSchema>>({
    resolver: zodResolver(qadaaDebtUpdateSchema),
    defaultValues: {
      initial_debt: debt.initial_debt,
      notes: debt.notes ?? "",
    },
  });

  const reminderForm = useForm<z.infer<typeof reminderUpdateSchema>>({
    resolver: zodResolver(reminderUpdateSchema),
    defaultValues: {
      enabled: reminders.enabled,
      evening_time: reminders.evening_time.slice(0, 5),
      remind_monday: reminders.remind_monday,
      remind_thursday: reminders.remind_thursday,
      remind_ramadan: reminders.remind_ramadan,
      remind_occasions: reminders.remind_occasions,
    },
  });

  async function testMawaqit() {
    const mosque = profileForm.getValues("mosque_url")?.trim();
    const lat = profileForm.getValues("latitude");
    const lng = profileForm.getValues("longitude");
    const margin = profileForm.getValues("suhoor_margin") ?? 10;
    const params = new URLSearchParams();
    if (mosque) params.set("mosque", mosque);
    if (lat != null && lng != null) {
      params.set("lat", String(lat));
      params.set("lng", String(lng));
    }
    params.set("margin", String(margin));
    const res = await fetch(`/api/mawaqit?${params.toString()}`);
    const json = (await res.json()) as { error?: string; fajr?: string };
    if (!res.ok) {
      toast.error(json.error ?? "Erreur Mawaqit");
      return;
    }
    toast.success(
      `Fajr ${json.fajr ?? "?"} · Maghrib visible en réponse réseau`,
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Paramètres</h1>
        <p className="text-muted-foreground text-sm">
          Profil, horaires et préférences.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Thème</h2>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setTheme("dark")}
          >
            Sombre
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setTheme("light")}
          >
            Clair
          </Button>
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-sm font-medium">Profil</h2>
        <Form {...profileForm}>
          <form
            className="space-y-4"
            onSubmit={profileForm.handleSubmit((values) => {
              start(async () => {
                const res = await updateProfile(values);
                if (res.error) toast.error(res.error);
                else toast.success("Profil enregistré");
              });
            })}
          >
            <FormField
              control={profileForm.control}
              name="display_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom affiché</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={profileForm.control}
              name="avatar_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avatar (URL)</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={profileForm.control}
              name="mosque_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL Mawaqit (mosquée)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://mawaqit.net/…"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={profileForm.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.0001"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={profileForm.control}
                name="longitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Longitude</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.0001"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={profileForm.control}
              name="suhoor_margin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Marge Suhoor (minutes avant Fajr)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={pending}>
                Enregistrer le profil
              </Button>
              <Button type="button" variant="outline" onClick={testMawaqit}>
                Tester Mawaqit
              </Button>
            </div>
          </form>
        </Form>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-sm font-medium">Qadaʾ</h2>
        <Form {...debtForm}>
          <form
            className="space-y-4"
            onSubmit={debtForm.handleSubmit((values) => {
              start(async () => {
                const res = await updateQadaaDebt(values);
                if (res.error) toast.error(res.error);
                else toast.success("Dette initiale enregistrée");
              });
            })}
          >
            <FormField
              control={debtForm.control}
              name="initial_debt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dette initiale (jours)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={pending}>
              Enregistrer la dette
            </Button>
          </form>
        </Form>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-sm font-medium">Rappels</h2>
        <Form {...reminderForm}>
          <form
            className="space-y-4"
            onSubmit={reminderForm.handleSubmit((values) => {
              start(async () => {
                const res = await updateReminderSettings({
                  ...values,
                  evening_time: `${values.evening_time}:00`,
                });
                if (res.error) toast.error(res.error);
                else toast.success("Rappels enregistrés");
              });
            })}
          >
            <FormField
              control={reminderForm.control}
              name="enabled"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-3">
                  <FormLabel>Rappels activés</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={reminderForm.control}
              name="evening_time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Heure (soir)</FormLabel>
                  <FormControl>
                    <Input type="time" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-3">
              {(
                [
                  ["remind_monday", "Lundi"],
                  ["remind_thursday", "Jeudi"],
                  ["remind_ramadan", "Ramadan"],
                  ["remind_occasions", "Occasions"],
                ] as const
              ).map(([name, label]) => (
                <FormField
                  key={name}
                  control={reminderForm.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between gap-3">
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <Button type="submit" disabled={pending}>
              Enregistrer les rappels
            </Button>
          </form>
        </Form>
      </section>

      <Separator />

      <section>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            Se déconnecter
          </Button>
        </form>
      </section>
    </div>
  );
}
