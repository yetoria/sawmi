import { z } from "zod";

export const reminderUpdateSchema = z.object({
  enabled: z.boolean().optional(),
  evening_time: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  remind_monday: z.boolean().optional(),
  remind_thursday: z.boolean().optional(),
  remind_ramadan: z.boolean().optional(),
  remind_occasions: z.boolean().optional(),
});
