import { createHmac } from "node:crypto";
import { database } from "./database";
import { MAX_OUTPUT_TOKENS } from "./gemini";
import { INTAKE_MODEL } from "./intake";
import { MODELS } from "./pricing/models";

const HOUR = { characters: 13, seconds: 3600 }; // "2026-12-20T17"
const DAY = { characters: 10, seconds: 86_400 }; // "2026-12-20"

const DAILY_AI_BUDGET_DOLLARS = 5;
/** A token is at least one byte. The prompt, schema and longest description are under 10,000 bytes. */
const MAX_INPUT_TOKENS = 10_000;

/** Every call is counted at the most it could cost, so the budget can't be passed. */
export const DAILY_AI_CALLS = (() => {
  const { price } = MODELS.find((model) => model.id === INTAKE_MODEL)!;
  const worstCase = (MAX_INPUT_TOKENS * price.input + MAX_OUTPUT_TOKENS * price.output) / 1_000_000;
  return Math.floor(DAILY_AI_BUDGET_DOLLARS / worstCase);
})();

/** Emails the whole site may send a day. Free email plans stop at around 100. */
const DAILY_EMAILS = 90;

const PER_VISITOR_HOURLY = { intake: 15, report: 20, lead: 5 } as const;
type Action = keyof typeof PER_VISITOR_HOURLY;

/** Adds one use and says whether it is still within the limit. One query, so two requests can't both take the last place. */
async function takeOne(key: string, limit: number, window: typeof HOUR): Promise<boolean> {
  const sql = database();
  const period = new Date().toISOString().slice(0, window.characters);
  const [row] = await sql`
    insert into usage_counts (key, period, count, expires_at)
    values (${key}, ${period}, 1, now() + make_interval(secs => ${window.seconds * 2}))
    on conflict (key, period) do update set count = usage_counts.count + 1
    returning count`;
  if (row.count === 1) await sql`delete from usage_counts where expires_at < now()`;
  return row.count <= limit;
}

/** Vercel sets this header itself, so a visitor can't fake it there. */
function visitorKey(request: Request): string {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  // Keyed with a secret, because a plain hash of an IP address is easy to reverse.
  return createHmac("sha256", process.env.DATABASE_URL!).update(address).digest("hex").slice(0, 32);
}

export function visitorMay(action: Action, request: Request): Promise<boolean> {
  return takeOne(`${action}:${visitorKey(request)}`, PER_VISITOR_HOURLY[action], HOUR);
}

export function aiBudgetLeft(): Promise<boolean> {
  return takeOne("ai-calls", DAILY_AI_CALLS, DAY);
}

export function emailsLeft(): Promise<boolean> {
  return takeOne("emails", DAILY_EMAILS, DAY);
}
