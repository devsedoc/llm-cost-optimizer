"use client";

import { listPriceCost } from "@/lib/engine";
import { MODELS } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";
import {
  blankDraft,
  parseDraft,
  QUALITY_LABELS,
  TASK_LABELS,
  type Draft,
  type DraftField,
} from "@/lib/workload";
import { NumberField, SelectField } from "./fields";
import { useDrafts } from "./use-drafts";

const EXAMPLE: Draft[] = [
  {
    ...blankDraft("example-chat"),
    modelId: "gpt-4o",
    requestsPerMonth: "40000",
    inputTokens: "3000",
    outputTokens: "300",
    repeatedPrefixPercent: "70",
  },
  {
    ...blankDraft("example-tags"),
    modelId: "gpt-4o",
    requestsPerMonth: "200000",
    inputTokens: "600",
    outputTokens: "30",
    task: "classification",
    quality: "cheapest",
    repeatedPrefixPercent: "50",
    delayablePercent: "100",
  },
];

function isBlank(draft: Draft): boolean {
  return !draft.requestsPerMonth && !draft.inputTokens && !draft.outputTokens;
}

function dollars(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount < 100 ? 2 : 0,
  });
}

export function WorkloadForm() {
  const [drafts, setDrafts] = useDrafts();
  const costs = drafts.map((draft) => {
    const { line } = parseDraft(draft);
    return line && listPriceCost(line);
  });
  const total = costs.reduce<number>((sum, cost) => sum + (cost ?? 0), 0);
  const unfinished = costs.filter((cost) => cost === null).length;

  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="text-xl font-semibold">Your workload</h2>
        {/* Hidden once someone has typed, so it can't wipe their work. */}
        {drafts.every(isBlank) && (
          <button type="button" className="link min-h-11" onClick={() => setDrafts(EXAMPLE)}>
            Fill in an example
          </button>
        )}
      </div>

      <ol>
        {drafts.map((draft, index) => (
          <li key={draft.id} className="border-t border-line py-8">
            <LineFields
              draft={draft}
              number={index + 1}
              cost={costs[index]}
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

      <button
        type="button"
        className="h-11 rounded-md border border-line-strong px-4 font-medium hover:bg-wash"
        onClick={() => setDrafts([...drafts, blankDraft(crypto.randomUUID())])}
      >
        Add another use of AI
      </button>

      <div className="sticky bottom-0 mt-8 border-t-2 border-ink bg-paper py-4">
        <p className="flex items-baseline justify-between gap-4">
          <span className="font-medium">You pay about</span>
          <output className="text-2xl font-semibold tabular-nums">{dollars(total)} a month</output>
        </p>
        <p className="mt-1 text-sm text-muted">
          {unfinished > 0
            ? `${unfinished} of ${drafts.length} not counted yet. Check for empty or incorrect fields.`
            : "At list price, with no caching or batch discount."}
        </p>
      </div>
    </form>
  );
}

interface LineFieldsProps {
  draft: Draft;
  number: number;
  cost: number | null;
  onChange: (draft: Draft) => void;
  onRemove: () => void;
}

function LineFields({ draft, number, cost, onChange, onRemove }: LineFieldsProps) {
  const { errors } = parseDraft(draft);
  const field = (name: DraftField) => ({
    value: draft[name],
    error: errors?.[name],
    onChange: (value: string) => onChange({ ...draft, [name]: value }),
  });

  return (
    <fieldset>
      <legend className="sr-only">Use {number}</legend>
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p className="font-semibold">
          Use {number}
          {cost !== null && (
            <span className="ml-3 font-normal text-muted tabular-nums">{dollars(cost)} a month</span>
          )}
        </p>
        <button type="button" className="link min-h-11" onClick={onRemove}>
          Remove<span className="sr-only"> use {number}</span>
        </button>
      </div>

      <div className="mt-3 grid gap-x-6 gap-y-5 sm:grid-cols-2">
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
          hint="What the model writes back, including any reasoning."
          {...field("outputTokens")}
        />
        <NumberField
          label="Input that repeats every time"
          hint="Such as the same long instructions on every request."
          unit="%"
          {...field("repeatedPrefixPercent")}
        />
        <NumberField
          label="Requests that can wait a day"
          hint="Such as a nightly job."
          unit="%"
          {...field("delayablePercent")}
        />
      </div>
    </fieldset>
  );
}
