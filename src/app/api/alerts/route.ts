import { timingSafeEqual } from "node:crypto";
import { sendPriceAlerts } from "@/lib/alerts";
import { canSendEmail } from "@/lib/email";

export const maxDuration = 120;

/** Vercel sends this header with its daily call. Without a secret set, nobody gets in. */
function isFromVercel(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Runs once a day. The time is in vercel.json. */
export async function GET(request: Request) {
  if (!isFromVercel(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL || !canSendEmail()) {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }

  // The daily call can use a private address, so links need the public one.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const siteUrl = host ? `https://${host}` : new URL(request.url).origin;
  try {
    return Response.json(await sendPriceAlerts(siteUrl));
  } catch (error) {
    console.error("Price alerts:", error instanceof Error ? error.message : error);
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
