import { useState } from "react";
import { z } from "zod";
import { draftSchema, isBlank, MAX_DESCRIPTION_LENGTH, type Draft } from "@/lib/workload";

const replySchema = z.object({ drafts: z.array(draftSchema.omit({ id: true })) });
const CLIENT_TIMEOUT_MS = 15_000;

type Status =
  | { kind: "idle" | "reading" | "failed" | "too-many" | "nothing-found" }
  | { kind: "done"; count: number; before: Draft[] };

interface DescribeBoxProps {
  drafts: Draft[];
  setDrafts: (drafts: Draft[]) => void;
}

export function DescribeBox({ drafts, setDrafts }: DescribeBoxProps) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const reading = status.kind === "reading";

  async function fillForm() {
    if (reading || text.trim() === "") return;
    setStatus({ kind: "reading" });
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: text }),
        signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
      });
      if (response.status === 429) return setStatus({ kind: "too-many" });
      if (!response.ok) throw new Error(`Intake returned ${response.status}`);
      const found = replySchema.parse(await response.json()).drafts;
      if (found.length === 0) {
        setStatus({ kind: "nothing-found" });
        return;
      }
      setDrafts(found.map((draft) => ({ ...draft, id: crypto.randomUUID() })));
      setStatus({ kind: "done", count: found.length, before: drafts });
    } catch {
      setStatus({ kind: "failed" });
    }
  }

  return (
    <form
      className="mb-12"
      onSubmit={(event) => {
        event.preventDefault();
        void fillForm();
      }}
    >
      <label htmlFor="description" className="text-xl font-medium">
        Describe it in your own words
      </label>
      <textarea
        id="description"
        rows={4}
        maxLength={MAX_DESCRIPTION_LENGTH}
        className="mt-4 block w-full rounded-lg border border-line-strong bg-field p-3 text-base placeholder:text-muted"
        placeholder="Our support chatbot runs on GPT-4o and answers about 8,000 chats a day. Each one sends the same 2-page instructions."
        aria-describedby="description-note"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <p id="description-note" className="mt-2 text-sm text-muted">
        Google&apos;s Gemini reads this text to fill in the form below, so leave out anything
        confidential.
      </p>
      <button
        type="submit"
        aria-disabled={reading || text.trim() === ""}
        className="mt-4 h-11 rounded-lg bg-ink px-4 font-medium text-page transition-opacity hover:opacity-90 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
      >
        {reading ? "Reading…" : "Fill in the form"}
      </button>
      <div role="status" className="mt-4 empty:hidden">
        <StatusMessage
          status={status}
          guesses={drafts.reduce((sum, draft) => sum + (draft.guessed?.length ?? 0), 0)}
          onUndo={(before) => {
            setDrafts(before);
            setStatus({ kind: "idle" });
          }}
        />
      </div>
    </form>
  );
}

interface StatusMessageProps {
  status: Status;
  guesses: number;
  onUndo: (before: Draft[]) => void;
}

function StatusMessage({ status, guesses, onUndo }: StatusMessageProps) {
  switch (status.kind) {
    case "idle":
    case "reading":
      return null;
    case "failed":
      return <p>Couldn&apos;t read that right now. Try again, or fill in the form below yourself.</p>;
    case "too-many":
      return <p>You&apos;ve used this a lot in the past hour. Fill in the form below yourself for now.</p>;
    case "nothing-found":
      return (
        <p>
          Couldn&apos;t find any paid AI requests in that. Say which model you use, what for, and
          how often.
        </p>
      );
    case "done":
      return (
        <p>
          Filled in {status.count === 1 ? "1 use" : `${status.count} uses`} of AI.{" "}
          {guesses > 0 &&
            (guesses === 1
              ? "1 value is a guess, marked below. "
              : `${guesses} values are guesses, marked below. `)}
          {!status.before.every(isBlank) && (
            <button type="button" className="link" onClick={() => onUndo(status.before)}>
              Bring back what was there
            </button>
          )}
        </p>
      );
  }
}
