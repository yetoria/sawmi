import { z } from "zod";

export const fastingTypeSchema = z.enum([
  "ramadan",
  "shawwal",
  "monday_thursday",
  "qadaa",
  "nafil",
]);

export const fastingStatusSchema = z.enum([
  "completed",
  "broken",
  "missed",
  "qadaa_done",
]);

export const missedReasonSchema = z.enum([
  "illness",
  "travel",
  "intentional",
  "menstruation",
  "other",
]);

const fastingEntryFields = z.object({
  gregorian_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: fastingTypeSchema,
  status: fastingStatusSchema,
  missed_reason: missedReasonSchema.optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
});

function refineFastingEntry(
  val: z.infer<typeof fastingEntryFields>,
  ctx: z.RefinementCtx,
) {
  if (
    (val.status === "missed" || val.status === "broken") &&
    !val.missed_reason
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "La raison est requise pour ce statut",
      path: ["missed_reason"],
    });
  }
  if (
    (val.status === "completed" || val.status === "qadaa_done") &&
    val.missed_reason
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Ne pas renseigner de raison pour ce statut",
      path: ["missed_reason"],
    });
  }
}

export const fastingEntryCreateSchema =
  fastingEntryFields.superRefine(refineFastingEntry);

export const fastingEntryUpdateSchema = fastingEntryFields
  .extend({
    id: z.string().uuid(),
  })
  .superRefine(refineFastingEntry);
