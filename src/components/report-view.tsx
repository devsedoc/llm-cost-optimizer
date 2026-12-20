import type { ReactNode } from "react";
import { buildReport, type LineResult, type Report, type WorkloadLine } from "@/lib/engine";
import { dollars, longDate, wholeDollars } from "@/lib/format";
import { MODELS } from "@/lib/pricing/models";
import { PRICES_CHECKED_ON } from "@/lib/pricing/providers";
import { TASK_LABELS } from "@/lib/workload";
import { SavingsChart } from "./savings-chart";

const TIER_LABELS = { frontier: "Frontier", strong: "Strong", basic: "Basic" } as const;

function modelName(id: string): string {
  return MODELS.find((model) => model.id === id)!.name;
}

interface ReportViewProps {
  lines: WorkloadLine[];
  /** True when the reader may not be the person whose bill this is. */
  shared?: boolean;
  /** True when `children` include the email form, so the page can link to it. */
  canEmail?: boolean;
  /** Shown after the chart, such as the share button. */
  children?: ReactNode;
}

/** Everything a report shows. It needs only the workload, so a shared link can reuse it. */
export function ReportView({ lines, shared = false, canEmail = false, children }: ReportViewProps) {
  const report = buildReport(lines);

  return (
    <>
      <Headline report={report} shared={shared} />
      {report.monthlySavings > 0 && (
        <section aria-labelledby="chart-title" className="mt-12 max-w-2xl sm:mt-16">
          <h2 id="chart-title" className="text-xl font-medium">
            Where the saving comes from each month
          </h2>
          <p className="mt-2 mb-6 text-pretty text-muted">
            Worked out from top to bottom. The model comes first because it sets the price of
            everything below it. Each step counts only what is left.
          </p>
          <SavingsChart report={report} />
        </section>
      )}
      {report.verdict === "talk-to-meterline" && <Meterline report={report} canEmail={canEmail} />}
      {children}

      <section aria-labelledby="lines-title" className="mt-16">
        <h2 id="lines-title" className="text-xl font-medium">
          What to change
        </h2>
        <ol className="mt-4">
          {report.lines.map((result, index) => (
            <li key={index} className="border-t border-line py-8">
              <LineReport number={index + 1} result={result} />
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="trust-title" className="border-t border-line pt-8">
        <h2 id="trust-title" className="text-xl font-medium">
          Before you switch anything
        </h2>
        <ul className="mt-4 max-w-2xl list-disc space-y-2 pl-5">
          <li>
            Run 50 of your own requests through the new model and compare the answers. Benchmark
            scores can&apos;t tell you how it handles your work.
          </li>
          <li>
            These are estimates from the numbers you entered. Models count tokens a little
            differently, so check the first week&apos;s bill against them.
          </li>
          <li>Prices come from each provider&apos;s own page, checked on {longDate(PRICES_CHECKED_ON)}.</li>
        </ul>
      </section>
    </>
  );
}

function Headline({ report, shared }: { report: Report; shared: boolean }) {
  const { currentMonthly, optimisedMonthly, monthlySavings, annualSavings, verdict } = report;
  const switching = report.savingsByLever.model;
  if (verdict === "already-efficient") {
    return (
      <>
        <h1 className="max-w-3xl text-4xl leading-tight font-medium tracking-tight text-balance sm:text-5xl">
          {shared ? "This AI bill is already well priced" : "You're already spending well"}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-pretty text-muted">
          The bill is {dollars(currentMonthly)} a month.{" "}
          {monthlySavings >= 0.01
            ? `The most we could find to cut is ${dollars(monthlySavings)}, which may not be worth the work.`
            : "We couldn't find a cheaper setup that does the same job."}
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className="max-w-3xl text-4xl leading-tight font-medium tracking-tight text-balance sm:text-5xl">
        {shared ? "This AI bill could drop by" : "You could save"}{" "}
        <span className="text-accent">{wholeDollars(annualSavings)}</span> a year
      </h1>
      <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
        <div>
          <dt className="text-muted">Now, each month</dt>
          <dd className="mt-1 font-mono text-2xl font-medium sm:text-3xl">{dollars(currentMonthly)}</dd>
        </div>
        <div>
          <dt className="text-muted">After these changes</dt>
          <dd className="mt-1 font-mono text-2xl font-medium sm:text-3xl">{dollars(optimisedMonthly)}</dd>
        </div>
      </dl>
      {switching > 0 && (
        <p className="mt-8 max-w-xl text-pretty">
          {dollars(switching)} of the {dollars(monthlySavings)} monthly saving comes from changing
          models, so test that first. Without changing models, the other steps would save {dollars(report.savingsWithoutSwitching)} a
          month.
        </p>
      )}
    </>
  );
}

function Meterline({ report, canEmail }: { report: Report; canEmail: boolean }) {
  return (
    <section
      aria-labelledby="meterline-title"
      className="mt-12 max-w-2xl rounded-xl border border-line-strong bg-raised p-6 sm:mt-16"
    >
      <h2 id="meterline-title" className="text-xl font-medium">
        {report.savingsByLever.model > 0
          ? "Want to pay less without switching models?"
          : "At this size, buy capacity in advance"}
      </h2>
      <p className="mt-2">
        Meterline sells AI capacity at a discount to teams that know roughly what they will use.
      </p>
      {canEmail && (
        <a href="#lead-title" className="button mt-4 inline-flex items-center">
          Ask for a call
        </a>
      )}
    </section>
  );
}

function LineReport({ number, result }: { number: number; result: LineResult }) {
  const { line, currentCost, optimisedCost, levers, topOptions, optionalRouting } = result;
  return (
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
      <div>
        <h3 className="text-lg font-medium">
          Use {number}: {TASK_LABELS[line.task]} on {modelName(line.modelId)}
        </h3>
        <p className="mt-1 font-mono">
          {dollars(currentCost)} <span aria-hidden>→</span>
          <span className="sr-only">to</span> {dollars(optimisedCost)}
        </p>
        {levers.length === 0 ? (
          <p className="mt-4">Nothing to change. This is already the cheapest setup we can find.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {levers.map(({ lever, monthlySavings, reason }) => (
              <li key={lever} className="flex items-baseline justify-between gap-6">
                <span className="text-pretty">{reason}</span>
                <span className="font-mono whitespace-nowrap text-accent">−{dollars(monthlySavings)}</span>
              </li>
            ))}
          </ul>
        )}
        {optionalRouting && (
          <p className="mt-4 text-pretty text-muted">
            Optional, {dollars(optionalRouting.monthlySavings)} more a month: {optionalRouting.reason}
          </p>
        )}
      </div>

      {topOptions.length > 0 && (
        <div>
          <h4 className="font-medium">
            {topOptions.length === 1 ? "The model that fits" : `Top ${topOptions.length} models for this`}
          </h4>
          <ol className="mt-3 divide-y divide-line border-y border-line">
            {topOptions.map((option) => (
              <li key={option.modelId} className="py-3">
                <p className="flex items-baseline justify-between gap-4">
                  <span>
                    {option.name}{" "}
                    <span className="text-sm text-muted">{TIER_LABELS[option.tier]}</span>
                  </span>
                  <span className="font-mono">{dollars(option.monthlyCost)}</span>
                </p>
                <p className="mt-1 text-sm text-pretty text-muted">{option.tradeOff}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
