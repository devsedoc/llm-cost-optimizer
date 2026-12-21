import { database } from "@/lib/database";
import { canSendEmail, reportEmail, sendEmail } from "@/lib/email";
import { leadSchema } from "@/lib/leads";
import { emailsLeft, visitorMay } from "@/lib/limits";
import { saveReport } from "@/lib/reports";

export const maxDuration = 20;

export async function POST(request: Request) {
  const body = leadSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "bad-request" }, { status: 400 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "unavailable" }, { status: 503 });

  const lead = body.data;
  // Looks like success, so a bot doesn't learn to skip the hidden field.
  if (lead.website !== "") return Response.json({ emailed: true, path: "/" }, { status: 201 });

  let path: string;
  try {
    if (!(await visitorMay("lead", request))) {
      return Response.json({ error: "too-many" }, { status: 429 });
    }
    const reportId = await saveReport(lead.lines);
    await database()`
      insert into leads (report_id, wants, email, company, role, monthly_spend)
      values (${reportId}, ${lead.wants}, ${lead.email}, ${lead.company}, ${lead.role}, ${lead.monthlySpend})`;
    path = `/r/${reportId}`;
  } catch (error) {
    console.error("Save lead:", error instanceof Error ? error.message : error);
    return Response.json({ error: "unavailable" }, { status: 502 });
  }

  // The details are saved by now, so a mail problem is reported but doesn't lose them.
  let emailed = false;
  try {
    if (canSendEmail() && (await emailsLeft())) {
      await sendEmail(lead.email, reportEmail(lead, new URL(path, request.url).href));
      emailed = true;
    }
  } catch (error) {
    // Mail errors can contain the address, so log only the kind of error.
    console.error("Send email:", error instanceof Error && "code" in error ? error.code : "failed");
  }
  return Response.json({ emailed, path }, { status: 201 });
}
