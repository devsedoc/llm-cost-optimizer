import Link from "next/link";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import type { WorkloadLine } from "@/lib/engine";
import { SPEND_BANDS, type Lead } from "@/lib/leads";

const replySchema = z.object({ emailed: z.boolean(), path: z.string() });

const COPY = {
  report: {
    title: "Email me this report",
    note: "We'll send one email with a link to this page. If your saving is over $1,000 a month, Meterline may also write to offer a call.",
    button: "Send it",
  },
  "price-alert": {
    title: "Tell me when prices drop for my stack",
    note: "You're already paying a fair price. We'll write only when a price change would lower your bill.",
    button: "Tell me",
  },
} as const;

type Status =
  | { kind: "idle" | "sending" | "failed" | "too-many" }
  | { kind: "done"; emailed: boolean; path: string };

export function LeadForm({ lines, wants }: { lines: WorkloadLine[]; wants: Lead["wants"] }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const copy = COPY[wants];

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "sending") return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, wants, lines }),
        signal: AbortSignal.timeout(25_000),
      });
      if (response.status === 429) return setStatus({ kind: "too-many" });
      if (!response.ok) throw new Error(`Sending returned ${response.status}`);
      setStatus({ kind: "done", ...replySchema.parse(await response.json()) });
    } catch {
      setStatus({ kind: "failed" });
    }
  }

  return (
    <section aria-labelledby="lead-title" className="mt-12 max-w-2xl">
      <h2 id="lead-title" className="scroll-mt-8 text-xl font-medium">
        {copy.title}
      </h2>
      <p className="mt-2 text-pretty text-muted">{copy.note}</p>

      {status.kind !== "done" && (
        <form className="mt-4 grid gap-6 sm:grid-cols-2" onSubmit={(event) => void send(event)}>
          <label className="font-medium sm:col-span-2">
            Email
            <input name="email" type="email" required maxLength={254} autoComplete="email" className="control" />
          </label>
          <label className="font-medium">
            Company <span className="font-normal text-muted">(optional)</span>
            <input name="company" maxLength={100} autoComplete="organization" className="control" />
          </label>
          <label className="font-medium">
            Your role <span className="font-normal text-muted">(optional)</span>
            <input name="role" maxLength={100} autoComplete="organization-title" className="control" />
          </label>
          <label className="font-medium sm:col-span-2">
            What you spend on AI each month <span className="font-normal text-muted">(optional)</span>
            <select name="monthlySpend" className="control">
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((band) => (
                <option key={band}>{band}</option>
              ))}
            </select>
          </label>
          <div hidden>
            <label>
              Leave this empty
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div>
            <button type="submit" className="button" aria-disabled={status.kind === "sending"}>
              {status.kind === "sending" ? "Sending…" : copy.button}
            </button>
          </div>
        </form>
      )}

      <div role="status" className="mt-4 empty:hidden">
        {status.kind === "failed" && <p>Something went wrong on our side. Try again in a moment.</p>}
        {status.kind === "too-many" && <p>That&apos;s a lot of requests. Try again in an hour.</p>}
        {status.kind === "done" && (
          <p>
            {status.emailed
              ? "Sent. It can take a minute, and it may land in spam."
              : "Your details are saved, but the email didn't go out. Keep this link instead:"}{" "}
            <Link href={status.path} className="link">
              Open the saved report
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
