import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/reports/route";
import { findReport, saveReport } from "@/lib/reports";
import { MAX_USES } from "@/lib/workload";

// Stands in for the database: remembers rows by id, like the real table.
const rows = new Map<string, unknown>();
const query = vi.fn(async (parts: TemplateStringsArray, ...values: string[]) => {
  if (!parts[0].startsWith("insert")) return rows.has(values[0]) ? [{ lines: rows.get(values[0]) }] : [];
  rows.set(values[0], JSON.parse(values[1]));
  return [];
});
vi.mock("@neondatabase/serverless", () => ({ neon: () => query }));

const line = {
  modelId: "gpt-4o",
  requestsPerMonth: 40_000,
  inputTokens: 3000,
  outputTokens: 300,
  task: "chat" as const,
  quality: "good-enough" as const,
  repeatedPrefixPercent: 70,
  delayablePercent: 0,
};
const post = (body: unknown) =>
  POST(new Request("http://localhost/api/reports", { method: "POST", body: JSON.stringify(body) }));

beforeEach(() => {
  rows.clear();
  query.mockClear();
  vi.stubEnv("DATABASE_URL", "postgres://test");
  return () => vi.unstubAllEnvs();
});

describe("shared reports", () => {
  it("saves a workload and finds it again by its id", async () => {
    const response = await post({ lines: [line] });
    expect(response.status).toBe(201);
    expect(await findReport((await response.json()).id)).toEqual([line]);
  });

  it("saves only workload fields, so an email or name can't end up on a public page", async () => {
    await post({ lines: [{ ...line, email: "a@b.com" }], company: "Acme" });
    expect([...rows.values()]).toEqual([[line]]);
  });

  it.each([
    ["no lines", { lines: [] }],
    ["too many lines", { lines: Array(MAX_USES + 1).fill(line) }],
    ["an invalid line", { lines: [{ ...line, inputTokens: -1 }] }],
    ["no body", null],
  ])("refuses %s without touching the database", async (_, body) => {
    expect((await post(body)).status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  it("reports a failure when there is no database or it can't be reached", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    query.mockRejectedValueOnce(new Error("offline"));
    expect((await post({ lines: [line] })).status).toBe(502);

    vi.stubEnv("DATABASE_URL", "");
    expect((await post({ lines: [line] })).status).toBe(503);
  });

  it("finds nothing for an unknown id, a malformed id or damaged data", async () => {
    expect(await findReport("AAAAAAAAAAAA")).toBeNull();
    expect(await findReport("../../etc")).toBeNull();
    const id = await saveReport([line]);
    rows.set(id, [{ modelId: "gone" }]);
    expect(await findReport(id)).toBeNull();
  });
});
