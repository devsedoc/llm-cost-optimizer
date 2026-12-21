import { vi } from "vitest";

/** Stands in for Postgres. It remembers rows the way the real tables would. */
export const reports = new Map<string, unknown>();
export const leads: unknown[][] = [];
/** Price alert sign-ups, joined with their report. */
export const alertRows: Record<string, unknown>[] = [];
export const counts = new Map<string, number>();

export const query = vi.fn(async (parts: TemplateStringsArray, ...values: unknown[]) => {
  const text = parts.join("?").trim();
  if (text.startsWith("insert into reports")) reports.set(values[0] as string, JSON.parse(values[1] as string));
  if (text.startsWith("insert into leads")) leads.push(values);
  if (text.startsWith("insert into usage_counts")) {
    const key = `${values[0]} ${values[1]}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    return [{ count: counts.get(key) }];
  }
  if (text.startsWith("select lines") && reports.has(values[0] as string)) {
    return [{ lines: reports.get(values[0] as string) }];
  }
  if (text.startsWith("select leads.id")) return alertRows.map((row) => ({ ...row }));
  if (text.startsWith("update leads")) {
    const [bill, id, before] = values;
    const row = alertRows.find((row) => row.id === id && (before === undefined || row.lowest_bill === before));
    if (row) row.lowest_bill = bill;
    return row ? [{ id }] : [];
  }
  if (text.startsWith("delete from leads")) {
    const email = alertRows.find((row) => row.stop_key === values[0])?.email;
    alertRows.splice(0, Infinity, ...alertRows.filter((row) => row.email !== email));
  }
  return [];
});

export function resetDatabase() {
  reports.clear();
  leads.length = 0;
  alertRows.length = 0;
  counts.clear();
  query.mockClear();
  vi.stubEnv("DATABASE_URL", "postgres://test");
}

export const line = {
  modelId: "gpt-4o",
  requestsPerMonth: 40_000,
  inputTokens: 3000,
  outputTokens: 300,
  task: "chat" as const,
  quality: "good-enough" as const,
  repeatedPrefixPercent: 70,
  delayablePercent: 0,
};
