import { database } from "./database";
import { alertEmail, sendEmail } from "./email";
import { buildReport } from "./engine";
import { emailsLeft } from "./limits";
import { workloadSchema } from "./workload";

/** Leaves room in the daily email limit for people asking for a report. The rest go out the next day. */
export const ALERTS_PER_RUN = 40;

/** A drop smaller than this isn't worth an email. */
const MIN_DROP_DOLLARS = 1;
const MIN_DROP_SHARE = 0.05;

export function isWorthAnEmail(before: number, now: number): boolean {
  const drop = before - now;
  return drop >= MIN_DROP_DOLLARS && drop >= before * MIN_DROP_SHARE;
}

/**
 * Works out every signed-up bill again with today's prices and emails the people whose bill can go lower.
 * The first check of a sign-up only remembers the bill, so there is something to compare with.
 */
export async function sendPriceAlerts(siteUrl: string) {
  const sql = database();
  const rows = await sql`
    select leads.id, leads.email, leads.report_id, leads.lowest_bill, leads.stop_key, reports.lines
    from leads join reports on reports.id = leads.report_id
    where leads.wants = 'price-alert' order by leads.id`;
  const totals = { checked: 0, sent: 0, failed: 0 };

  for (const row of rows) {
    // A workload can stop being valid, for example when a model is removed.
    const lines = workloadSchema.safeParse(row.lines).data;
    if (!lines) continue;
    totals.checked++;

    const before: number | null = row.lowest_bill;
    const now = buildReport(lines).optimisedMonthly;
    if (before === null || now > before) {
      await sql`update leads set lowest_bill = ${now} where id = ${row.id}`;
      continue;
    }
    // The old bill is kept, so several small drops can still add up to an email.
    if (!isWorthAnEmail(before, now)) continue;
    if (totals.sent + totals.failed >= ALERTS_PER_RUN || !(await emailsLeft())) break;

    // Saved before sending, and only by one run, so nobody gets the same alert twice.
    const claimed = await sql`
      update leads set lowest_bill = ${now}
      where id = ${row.id} and lowest_bill = ${before} returning id`;
    if (claimed.length === 0) continue;
    try {
      const stopLink = `${siteUrl}/api/alerts/stop?key=${row.stop_key}`;
      await sendEmail(row.email, alertEmail(before, now, `${siteUrl}/r/${row.report_id}`, stopLink));
      totals.sent++;
    } catch (error) {
      totals.failed++;
      // Mail errors can contain the address, so log only the kind of error.
      console.error("Send alert:", error instanceof Error && "code" in error ? error.code : "failed");
      await sql`update leads set lowest_bill = ${before} where id = ${row.id}`; // Try again tomorrow.
    }
  }
  return totals;
}

/** Removes every price alert for the address that got this key. */
export async function stopPriceAlerts(key: string): Promise<void> {
  await database()`
    delete from leads
    where wants = 'price-alert' and email = (select email from leads where stop_key = ${key})`;
}
