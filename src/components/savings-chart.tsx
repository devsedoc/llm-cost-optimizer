import type { ReactNode } from "react";
import { LEVERS, type Report } from "@/lib/engine";
import { dollars } from "@/lib/format";

const LEVER_LABELS = {
  model: "Use a cheaper model",
  caching: "Cache text that repeats",
  batch: "Batch what can wait",
  routing: "Send easy requests to a smaller model",
  committed: "Commit to a volume",
} as const;

/** Steps down from today's cost to the new one. Every amount is printed, so colour isn't needed to read it. */
export function SavingsChart({ report }: { report: Report }) {
  const { currentMonthly, optimisedMonthly, savingsByLever } = report;
  const used = LEVERS.filter((lever) => savingsByLever[lever] > 0);
  const steps = used.map((lever, index) => {
    const before = used.slice(0, index).reduce((sum, name) => sum + savingsByLever[name], 0);
    const saving = savingsByLever[lever];
    return { lever, saving, left: currentMonthly - before - saving };
  });
  const percent = (amount: number) => `${(amount / currentMonthly) * 100}%`;

  return (
    <ol className="space-y-5">
      <Step label="You pay now" amount={dollars(currentMonthly)} strong>
        <div className="h-full rounded-r bg-ink" style={{ width: "100%" }} />
      </Step>
      {steps.map(({ lever, saving, left }) => (
        <Step key={lever} label={LEVER_LABELS[lever]} amount={`−${dollars(saving)}`}>
          <div
            className="h-full min-w-0.5 rounded-l bg-accent"
            style={{ marginLeft: percent(left), width: percent(saving) }}
          />
        </Step>
      ))}
      <Step label="You could pay" amount={dollars(optimisedMonthly)} strong>
        <div className="h-full min-w-0.5 rounded-r bg-ink" style={{ width: percent(optimisedMonthly) }} />
      </Step>
    </ol>
  );
}

interface StepProps {
  label: string;
  amount: string;
  strong?: boolean;
  children: ReactNode;
}

function Step({ label, amount, strong, children }: StepProps) {
  return (
    <li className={strong ? "font-medium" : undefined}>
      <div className="flex items-baseline justify-between gap-4">
        <span>{label}</span>
        <span className="font-mono">{amount}</span>
      </div>
      <div aria-hidden className="mt-2 h-4 overflow-hidden">
        {children}
      </div>
    </li>
  );
}
