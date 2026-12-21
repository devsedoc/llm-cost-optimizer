import { z } from "zod";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const TIMEOUT_MS = 10_000;
/** Also caps what one call can cost. Thinking tokens count towards it. */
export const MAX_OUTPUT_TOKENS = 3000;

const interactionSchema = z.object({
  status: z.literal("completed"),
  steps: z.array(
    z.object({
      type: z.string(),
      content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
    }),
  ),
});

interface JsonRequest {
  apiKey: string;
  model: string;
  instructions: string;
  input: string;
  schema: object;
}

/** Asks Gemini for JSON and returns its text. Throws on a timeout, an error or a cut-off reply. */
export async function askGeminiForJson(request: JsonRequest): Promise<string> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "x-goog-api-key": request.apiKey,
      "Content-Type": "application/json",
      "Api-Revision": "2026-05-20",
    },
    body: JSON.stringify({
      model: request.model,
      system_instruction: request.instructions,
      input: request.input,
      response_format: { type: "text", mime_type: "application/json", schema: request.schema },
      generation_config: { temperature: 0, thinking_level: "minimal", max_output_tokens: MAX_OUTPUT_TOKENS },
      store: false,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Gemini returned ${response.status}`);

  const { steps } = interactionSchema.parse(await response.json());
  return steps
    .filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? [])
    .map((part) => part.text ?? "")
    .join("");
}
