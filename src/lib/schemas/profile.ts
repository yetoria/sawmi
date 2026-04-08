import { z } from "zod";

export const profileUpdateSchema = z.object({
  display_name: z.string().min(1).max(120).optional(),
  avatar_url: z.string().url().optional().nullable().or(z.literal("")),
  mosque_url: z.string().max(500).optional().nullable().or(z.literal("")),
  suhoor_margin: z.number().int().min(0).max(120).optional(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
});

export const qadaaDebtUpdateSchema = z.object({
  initial_debt: z.number().int().min(0).max(366),
  notes: z.string().max(2000).optional().nullable(),
});
