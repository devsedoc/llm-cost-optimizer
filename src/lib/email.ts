import { createTransport } from "nodemailer";
import { buildReport } from "./engine";
import { dollars, wholeDollars } from "./format";
import type { Lead } from "./leads";
import { SITE_NAME } from "./site";

export function canSendEmail(): boolean {
  return Boolean(process.env.SMTP_URL && process.env.EMAIL_FROM);
}

/** The words of the email. It holds nothing the visitor typed, so it can't be used to send spam. */
export function reportEmail(lead: Pick<Lead, "wants" | "lines">, link: string) {
  const { currentMonthly, optimisedMonthly, annualSavings } = buildReport(lead.lines);
  const paragraphs =
    lead.wants === "price-alert"
      ? [
          `Your AI bill is ${dollars(currentMonthly)} a month, which is already well priced.`,
          "You're on the list for an email when a price change would lower it.",
        ]
      : [
          `Your AI bill could go from ${dollars(currentMonthly)} to ${dollars(optimisedMonthly)} a month. That is ${wholeDollars(annualSavings)} a year.`,
          "Your report shows each change and how much it saves. Try a new model on some of your own requests before you switch.",
        ];
  const subject =
    lead.wants === "price-alert"
      ? "You're on the list for AI price drops"
      : `Your AI bill could drop by ${wholeDollars(annualSavings)} a year`;
  const footer = `You got this because someone entered your address on ${SITE_NAME}. If that wasn't you, ignore it.`;

  return {
    subject,
    text: [...paragraphs, `Your report: ${link}`, footer].join("\n\n"),
    html: `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5;color:#171b1a;max-width:34rem">
${paragraphs.map((text) => `<p>${text}</p>`).join("\n")}
<p><a href="${link}" style="color:#0b6b50">Open your report</a></p>
<p style="font-size:14px;color:#59615e">${footer}</p>
</div>`,
  };
}

/** Throws when the mail server refuses the message or doesn't answer. */
export async function sendReportEmail(lead: Lead, link: string): Promise<void> {
  const transport = createTransport(process.env.SMTP_URL!, {
    from: process.env.EMAIL_FROM,
    connectionTimeout: 8000,
    socketTimeout: 8000,
  } as Parameters<typeof createTransport>[1]);
  await transport.sendMail({ to: lead.email, ...reportEmail(lead, link) });
}
