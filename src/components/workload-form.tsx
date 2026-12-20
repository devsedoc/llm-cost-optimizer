"use client";

import Link from "next/link";
import { listPriceItems } from "@/lib/engine";
import { dollars } from "@/lib/format";
import { MODELS } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";
import {
  blankDraft,
  editDraft,
  isBlank,
  MAX_USES,
  parseDraft,
  QUALITY_LABELS,
  TASK_LABELS,
  type Draft,
  type DraftField,
} from "@/lib/workload";
import { Bill } from "./bill";
import { DescribeBox } from "./describe-box";
import { NumberField, SelectField } from "./fields";
import { useDrafts } from "./use-drafts";

const EXAMPLE: Draft[] = [
  {
    ...blankDraft("example-chat"),
    modelId: "gpt-4o",
    requestsPerMonth: "40,000",
    inputTokens: "3,000",
    outputTokens: "300",
    repeatedPrefixPercent: "70",
  },
  {
    ...blankDraft("example-tags"),
    modelId: "gpt-4o",
    requestsPerMonth: "200,000",
    inputTokens: "600",
    outputTokens: "30",
    task: "classification",
    quality: "cheapest",
    repeatedPrefixPercent: "50",
    delayablePercent: "100",
  },
];

export function WorkloadForm({ canDescribe }: { canDescribe: boolean }) {
  const [drafts, setDrafts] = useDrafts();
  const rows = drafts.map((draft) => ({ id: draft.id, line: parseDraft(draft).line }));
  const total = rows
    .flatMap(({ line }) => (line ? listPriceItems(line) : []))
    .reduce((sum, item) => sum + item.cost, 0);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
      <div>
        {canDescribe && <DescribeBox drafts={drafts} setDrafts={setDrafts} />}
        <form onSubmit={(event) => event.preventDefault()}>
          <div className="flex min-h-11 items-center justify-between gap-6">
            <h2 className="text-xl font-medium">Your workload</h2>
            {/* Hidden once someone has typed, so it can't wipe their work. */}
            {drafts.every(isBlank) && (
              <button type="button" className="link min-h-11" onClick={() => setDrafts(EXAMPLE)}>
                Fill in an example
              </button>
            )}
          </div>
          <p className="mt-2 max-w-prose text-sm text-pretty text-muted">
            Don&apos;t know your tokens? Find the month&apos;s total input and output tokens on your
            provider&apos;s usage page, then divide each by your number of requests.
          </p>

          <ol className="mt-6">
            {drafts.map((draft, index) => (
              <li key={draft.id} className="border-t border-line pt-6 pb-10">
                <LineFields
                  draft={draft}
                  number={index + 1}
                  onChange={(changed) =>
                    setDrafts(drafts.map((d) => (d.id === changed.id ? changed : d)))
                  }
                  onRemove={() => {
                    const rest = drafts.filter((d) => d.id !== draft.id);
                    setDrafts(rest.length > 0 ? rest : [blankDraft(crypto.randomUUID())]);
                  }}
                />
              </li>
            ))}
          </ol>

          {drafts.length < MAX_USES && (
            <button
              type="button"
              className="button"
              onClick={() => setDrafts([...drafts, blankDraft(crypto.randomUUID())])}
            >
              Add another use of AI
            </button>
          )}

          {/* On small screens the bill is below the form, so keep its total in view. */}
          <p className="sticky bottom-0 mt-8 flex min-h-16 items-center justify-between gap-4 border-t border-line-strong bg-page lg:hidden">
            <a href="#bill" className="link">
              See the bill
            </a>
            <span className="font-mono text-xl font-medium">{dollars(total)}</span>
          </p>
        </form>
      </div>

      <div className="lg:sticky lg:top-8 lg:self-start">
        <Bill rows={rows} total={total} />
        {total > 0 && (
          <Link
            href="/report"
            className="mt-6 flex h-12 items-center justify-center rounded-lg bg-ink px-4 font-medium text-page transition-opacity hover:opacity-90"
          >
            See how to cut this bill
          </Link>
        )}
      </div>
    </div>
  );
}

interface LineFieldsProps {
  draft: Draft;
  number: number;
  onChange: (draft: Draft) => void;
  onRemove: () => void;
}

function LineFields({ draft, number, onChange, onRemove }: LineFieldsProps) {
  const { errors } = parseDraft(draft);
  const field = (name: DraftField) => ({
    value: draft[name],
    error: errors?.[name],
    guessed: draft.guessed?.includes(name),
    onChange: (value: string) => onChange(editDraft(draft, name, value)),
  });

  return (
    <fieldset>
      <legend className="sr-only">Use {number}</legend>
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p className="font-medium">Use {number}</p>
        <button type="button" className="link min-h-11" onClick={onRemove}>
          Remove<span className="sr-only"> use {number}</span>
        </button>
      </div>

      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <SelectField label="Model you use now" {...field("modelId")}>
          {PROVIDERS.map((provider) => (
            <optgroup key={provider.id} label={provider.name}>
              {MODELS.filter((model) => model.provider === provider.id).map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </optgroup>
          ))}
        </SelectField>
        <SelectField label="What it does" {...field("task")}>
          {Object.entries(TASK_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <NumberField label="Requests per month" {...field("requestsPerMonth")} />
        <SelectField label="Quality you need" {...field("quality")}>
          {Object.entries(QUALITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <NumberField
          label="Input tokens per request"
          hint="Everything you send. 750 words is about 1,000 tokens."
          {...field("inputTokens")}
        />
        <NumberField
          label="Output tokens per request"
          hint="What the model writes back, including any reasoning"
          {...field("outputTokens")}
        />
        <NumberField
          label="Input that repeats every time"
          hint="Such as the same long instructions on every request"
          unit="%"
          {...field("repeatedPrefixPercent")}
        />
        <NumberField
          label="Requests that can wait a day"
          hint="Such as a nightly job"
          unit="%"
          {...field("delayablePercent")}
        />
      </div>
    </fieldset>
  );
}
