import { z } from "zod";

export const prayerStatusSchema = z.enum([
  "on_time",
  "late",
  "mosque",
  "missed",
  "excused",
]);

export const prayerEntryUpsertSchema = z.object({
  gregorian_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  fajr_status: prayerStatusSchema.optional().nullable(),
  dhuhr_status: prayerStatusSchema.optional().nullable(),
  asr_status: prayerStatusSchema.optional().nullable(),
  maghrib_status: prayerStatusSchema.optional().nullable(),
  isha_status: prayerStatusSchema.optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
});
