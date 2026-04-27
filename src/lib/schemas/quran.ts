import { z } from "zod";

export const quranEntryTypeSchema = z.enum([
  "reading",
  "memorization",
  "review",
]);

export const quranEntrySchema = z.object({
  gregorian_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pages_read: z.number().int().min(0).max(700).optional().default(0),
  verses_read: z.number().int().min(0).optional().default(0),
  surah_start: z.number().int().min(1).max(114).optional().nullable(),
  ayah_start: z.number().int().min(1).optional().nullable(),
  surah_end: z.number().int().min(1).max(114).optional().nullable(),
  ayah_end: z.number().int().min(1).optional().nullable(),
  type: quranEntryTypeSchema.optional().default("reading"),
  notes: z.string().max(2000).optional().nullable(),
});

export const quranEntryUpdateSchema = quranEntrySchema.extend({
  id: z.string().uuid(),
});
