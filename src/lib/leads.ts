import { z } from "zod";
import { workloadSchema } from "./workload.ts";

export const SPEND_BANDS = ["Under $500", "$500 to $5,000", "$5,000 to $50,000", "Over $50,000"] as const;

const optionalText = z
  .string()
  .trim()
  .max(100)
  .transform((text) => text || null);

export const leadSchema = z.object({
  wants: z.enum(["report", "price-alert"]),
  email: z.email().max(254),
  company: optionalText,
  role: optionalText,
  monthlySpend: z.enum(SPEND_BANDS).or(z.literal("").transform(() => null)),
  lines: workloadSchema,
  /** Hidden from people. Only a bot fills it in. */
  website: z.string(),
});
export type Lead = z.output<typeof leadSchema>;
