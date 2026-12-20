import { z } from "zod";
import { askGeminiForJson } from "@/lib/gemini";
import {
  INTAKE_INSTRUCTIONS,
  INTAKE_MODEL,
  readIntakeReply,
  replyJsonSchema,
} from "@/lib/intake";
import { aiBudgetLeft, visitorMay } from "@/lib/limits";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload";

export const maxDuration = 15;

const bodySchema = z.object({
  description: z.string().trim().min(1).max(MAX_DESCRIPTION_LENGTH),
});

export async function POST(request: Request) {
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "bad-request" }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  // Without a database the spending cap can't be kept, so the AI stays off.
  if (!apiKey || !process.env.DATABASE_URL) return Response.json({ error: "unavailable" }, { status: 503 });

  const { description } = body.data;
  try {
    if (!(await visitorMay("intake", request))) {
      return Response.json({ error: "too-many" }, { status: 429 });
    }
    if (!(await aiBudgetLeft())) {
      console.error("Intake: the daily AI budget is used up");
      return Response.json({ error: "unavailable" }, { status: 503 });
    }
    const reply = await askGeminiForJson({
      apiKey,
      model: INTAKE_MODEL,
      instructions: INTAKE_INSTRUCTIONS,
      input: description,
      schema: replyJsonSchema(),
    });
    const drafts = readIntakeReply(reply, description);
    if (drafts) return Response.json({ drafts });
    console.error("Intake: the reply did not pass the checks");
  } catch (error) {
    // Log what went wrong, never what the visitor wrote.
    console.error("Intake:", error instanceof Error ? `${error.name}: ${error.message}` : error);
  }
  return Response.json({ error: "unavailable" }, { status: 502 });
}
