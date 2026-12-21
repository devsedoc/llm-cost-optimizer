import { z } from "zod";
import { stopPriceAlerts } from "@/lib/alerts";
import { SITE_NAME } from "@/lib/site";

function page(status: number, title: string, body: string) {
  const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="robots" content="noindex">
<title>${title} | ${SITE_NAME}</title>
<body style="font:16px/1.5 system-ui,sans-serif;color:#171b1a;max-width:34rem;margin:4rem auto;padding:0 1rem">
<h1 style="font-size:1.5rem;font-weight:500">${title}</h1>
${body}
<p><a href="/" style="color:#0b6b50">Go to ${SITE_NAME}</a></p>
</body>
</html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

const badLink = () =>
  page(400, "This link isn't complete", "<p>Copy the whole link from the email and try again.</p>");

function readKey(request: Request) {
  return z.uuid().safeParse(new URL(request.url).searchParams.get("key"));
}

/** Only asks. Mail scanners open links, and that mustn't remove anyone. */
export async function GET(request: Request) {
  if (!readKey(request).success) return badLink();
  return page(
    200,
    "Stop price alerts?",
    `<form method="post"><button style="font:inherit;padding:.6rem 1rem;border:0;border-radius:8px;background:#0b6b50;color:#fff">Stop the emails</button></form>`,
  );
}

/** Mail apps with their own unsubscribe button call this too. */
export async function POST(request: Request) {
  const key = readKey(request);
  if (!key.success) return badLink();
  try {
    await stopPriceAlerts(key.data);
  } catch (error) {
    console.error("Stop alerts:", error instanceof Error ? error.message : error);
    return page(502, "That didn't work", "<p>Something went wrong on our side. Try again in a moment.</p>");
  }
  return page(200, "You won't get price alerts any more", "<p>Your address has been removed from the list.</p>");
}
