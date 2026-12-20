import { listPriceItems, type WorkloadLine } from "@/lib/engine";
import { compactNumber, dollars, longDate, unitPrice } from "@/lib/format";
import { MODELS } from "@/lib/pricing/models";
import { PRICES_CHECKED_ON } from "@/lib/pricing/providers";
import { TASK_LABELS } from "@/lib/workload";

export interface BillRow {
  id: string;
  /** Null while the form for this row is incomplete. */
  line: WorkloadLine | null;
}

export function Bill({ rows, total }: { rows: BillRow[]; total: number }) {
  return (
    <section id="bill" aria-labelledby="bill-title" className="bill-shadow scroll-mt-8">
      <div className="bill px-6 pt-6 pb-10">
        <h2 id="bill-title" className="text-lg font-medium">
          Monthly AI bill
        </h2>
        <p className="mt-1 text-sm text-bill-muted">
          List price, before any caching or batch discount
        </p>

        <ol className="mt-6 border-t border-bill-ink">
          {rows.map((row, index) => (
            <li key={row.id} className="border-b border-bill-line py-4">
              <BillLine number={index + 1} line={row.line} />
            </li>
          ))}
        </ol>

        <p className="mt-6 flex items-baseline justify-between gap-4">
          <span className="font-medium">Total a month</span>
          <output className="font-mono text-2xl font-medium">{dollars(total)}</output>
        </p>
        <p className="mt-6 text-sm text-bill-muted">
          Prices checked on {longDate(PRICES_CHECKED_ON)}
        </p>
      </div>
    </section>
  );
}

function BillLine({ number, line }: { number: number; line: WorkloadLine | null }) {
  if (!line) {
    return (
      <p>
        Use {number}
        <span className="mt-1 block text-sm text-bill-muted">Waiting for its numbers</span>
      </p>
    );
  }

  const model = MODELS.find((m) => m.id === line.modelId)!;
  return (
    <>
      <p className="font-medium">{model.name}</p>
      <p className="text-sm text-bill-muted">
        Use {number}, {TASK_LABELS[line.task].toLowerCase()}
      </p>
      <dl className="mt-3 space-y-1 text-sm">
        {listPriceItems(line).map((item) => (
          <div key={item.label} className="flex items-baseline gap-2">
            <dt>
              {item.label}{" "}
              <span className="text-bill-muted">
                {compactNumber(item.millionTokens * 1_000_000)} × {unitPrice(item.pricePerMillion)}/M
              </span>
            </dt>
            <dd className="ml-auto font-mono">{dollars(item.cost)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
