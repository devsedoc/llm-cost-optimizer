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
  return layout(subject, paragraphs, link, footer);
}

/** Sent when prices change. The stop link is what lets people leave the list. */
export function alertEmail(before: number, now: number, link: string, stopLink: string) {
  const email = layout(
    `Your AI bill could drop to ${dollars(now)} a month`,
    [
      `Prices have changed. The lowest bill we can find for your setup was ${dollars(before)} a month. Now it is ${dollars(now)}.`,
      "Your report shows what to change. Try a new model on some of your own requests before you switch.",
    ],
    link,
    `You got this because someone signed this address up for price alerts on ${SITE_NAME}.`,
    stopLink,
  );
  return {
    ...email,
    headers: {
      "List-Unsubscribe": `<${stopLink}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

function layout(subject: string, paragraphs: string[], link: string, footer: string, stopLink?: string) {
  const stop = stopLink ? [`Stop these emails: ${stopLink}`] : [];
  const stopHtml = stopLink ? ` <a href="${stopLink}" style="color:#59615e">Stop these emails</a>` : "";
  return {
    subject,
    text: [...paragraphs, `Your report: ${link}`, footer, ...stop].join("\n\n"),
    html: `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5;color:#171b1a;max-width:34rem">
${paragraphs.map((text) => `<p>${text}</p>`).join("\n")}
<p><a href="${link}" style="color:#0b6b50">Open your report</a></p>
<p style="font-size:14px;color:#59615e">${footer}${stopHtml}</p>
</div>`,
  };
}

/** Throws when the mail server refuses the message or doesn't answer. */
export async function sendEmail(to: string, email: { subject: string; text: string; html: string }): Promise<void> {
  const transport = createTransport(process.env.SMTP_URL!, {
    from: process.env.EMAIL_FROM,
    connectionTimeout: 8000,
    socketTimeout: 8000,
  } as Parameters<typeof createTransport>[1]);
  await transport.sendMail({ to, ...email });
}
