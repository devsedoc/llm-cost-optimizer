import { useState } from "react";
import { z } from "zod";
import type { WorkloadLine } from "@/lib/engine";

const replySchema = z.object({ id: z.string() });

/** Saves the report and shows its public link. Give it a new `key` when the workload changes. */
export function ShareLink({ lines }: { lines: WorkloadLine[] }) {
  const [status, setStatus] = useState<"idle" | "saving" | "failed" | "too-many">("idle");
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState<"yes" | "blocked" | null>(null);

  async function createLink() {
    if (status === "saving") return;
    setStatus("saving");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
        signal: AbortSignal.timeout(15_000),
      });
      if (response.status === 429) return setStatus("too-many");
      if (!response.ok) throw new Error(`Saving returned ${response.status}`);
      const { id } = replySchema.parse(await response.json());
      setLink(`${location.origin}/r/${id}`);
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  }

  async function copyLink(input: HTMLInputElement) {
    input.select(); // So it can still be copied by hand if the browser blocks us.
    try {
      await navigator.clipboard.writeText(input.value);
      setCopied("yes");
    } catch {
      setCopied("blocked");
    }
  }

  return (
    <section aria-labelledby="share-title" className="mt-12 max-w-2xl">
      <h2 id="share-title" className="text-xl font-medium">
        Share this report
      </h2>
      <p className="mt-2 text-muted">
        Anyone with the link can see these numbers. It doesn&apos;t say who made it.
      </p>
      {link ? (
        <form
          className="mt-4 flex flex-wrap gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void copyLink(event.currentTarget.elements.namedItem("link") as HTMLInputElement);
          }}
        >
          <input
            name="link"
            readOnly
            aria-label="Link to this report"
            className="h-11 min-w-0 flex-1 basis-60 rounded-lg border border-line-strong bg-field px-3"
            value={link}
            onFocus={(event) => event.target.select()}
          />
          <button type="submit" className="button">
            Copy link
          </button>
        </form>
      ) : (
        <button
          type="button"
          className="button mt-4"
          aria-disabled={status === "saving"}
          onClick={() => void createLink()}
        >
          {status === "saving" ? "Creating…" : "Create a link"}
        </button>
      )}
      <p role="status" className="mt-3 empty:hidden">
        {status === "failed" && "Couldn't save the report. Try again in a moment."}
        {status === "too-many" && "You've made a lot of links. Try again in an hour."}
        {copied === "yes" && "Copied."}
        {copied === "blocked" && "Your browser blocked copying. The link is selected, so you can copy it yourself."}
      </p>
    </section>
  );
}
