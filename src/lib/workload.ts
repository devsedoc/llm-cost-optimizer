import { z } from "zod";
import { MODELS } from "./pricing/models.ts";
import type { WorkloadLine } from "./engine.ts";

/** Longest plain-English description we read. Limits what one request can cost. */
export const MAX_DESCRIPTION_LENGTH = 2000;

export const MAX_USES = 20;

export const TASK_LABELS = {
  chat: "Chat",
  classification: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "Q&A over documents (RAG)",
  agentic: "Agent with several steps",
} as const;

export const QUALITY_LABELS = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
} as const;

const MODEL_IDS = MODELS.map((model) => model.id);

function wholeNumber(min: number, max: number) {
  const message = `Enter a whole number from ${min.toLocaleString("en-US")} to ${max.toLocaleString("en-US")}.`;
  return z.number({ error: message }).int(message).min(min, message).max(max, message);
}

const percent = z
  .number({ error: "Enter a number from 0 to 100." })
  .min(0, "Enter a number from 0 to 100.")
  .max(100, "Enter a number from 0 to 100.");

/** The only way user input, or a model's output, becomes a line the engine will accept. */
export const workloadLineSchema = z.object({
  modelId: z.enum(MODEL_IDS, { error: "Choose a model." }),
  requestsPerMonth: wholeNumber(1, 1_000_000_000),
  inputTokens: wholeNumber(1, 1_000_000),
  outputTokens: wholeNumber(1, 200_000),
  task: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good-enough", "cheapest"]),
  repeatedPrefixPercent: percent,
  delayablePercent: percent,
}) satisfies z.ZodType<WorkloadLine>;

/** A whole workload, as it is saved and shared. */
export const workloadSchema = z.array(workloadLineSchema).min(1).max(MAX_USES);

/** What the form holds while someone is typing: numbers stay as text so a field can be empty. */
const draftFields = z.object({
  modelId: z.string(),
  requestsPerMonth: z.string(),
  inputTokens: z.string(),
  outputTokens: z.string(),
  task: z.string(),
  quality: z.string(),
  repeatedPrefixPercent: z.string(),
  delayablePercent: z.string(),
});
export type DraftField = keyof z.infer<typeof draftFields>;

export const draftSchema = draftFields.extend({
  id: z.string(),
  /** Fields the AI filled in without finding a value in the description. */
  guessed: z.array(draftFields.keyof()).optional(),
});
export type Draft = z.infer<typeof draftSchema>;

export function blankDraft(id: string): Draft {
  return {
    id,
    modelId: "gpt-6.2-sol",
    requestsPerMonth: "",
    inputTokens: "",
    outputTokens: "",
    task: "chat",
    quality: "good-enough",
    repeatedPrefixPercent: "0",
    delayablePercent: "0",
  };
}

export function isBlank(draft: Draft): boolean {
  return !draft.requestsPerMonth && !draft.inputTokens && !draft.outputTokens;
}

/** Changes one field. A value someone typed is no longer a guess. */
export function editDraft(draft: Draft, field: DraftField, value: string): Draft {
  return { ...draft, [field]: value, guessed: draft.guessed?.filter((name) => name !== field) };
}

/** Accepts "40,000" and "40 000" as well as "40000". Empty text is not zero. */
function toNumber(text: string): number | undefined {
  const digits = text.replace(/[,\s]/g, "");
  return digits === "" ? undefined : Number(digits);
}

export type ParsedDraft =
  | { line: WorkloadLine; errors: null }
  | { line: null; errors: Partial<Record<DraftField, string>> };

export function parseDraft(draft: Draft): ParsedDraft {
  const result = workloadLineSchema.safeParse({
    ...draft,
    requestsPerMonth: toNumber(draft.requestsPerMonth),
    inputTokens: toNumber(draft.inputTokens),
    outputTokens: toNumber(draft.outputTokens),
    repeatedPrefixPercent: toNumber(draft.repeatedPrefixPercent),
    delayablePercent: toNumber(draft.delayablePercent),
  });
  if (result.success) return { line: result.data, errors: null };

  const errors: Partial<Record<DraftField, string>> = {};
  for (const issue of result.error.issues) {
    errors[issue.path[0] as DraftField] ??= issue.message;
  }
  return { line: null, errors };
}

/** Reads saved drafts, or returns null when they are missing, damaged or from an old version. */
export function readSavedDrafts(json: string | null): Draft[] | null {
  if (!json) return null;
  try {
    return z.array(draftSchema).min(1).parse(JSON.parse(json));
  } catch {
    return null;
  }
}
