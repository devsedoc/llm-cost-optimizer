import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INTAKE_INSTRUCTIONS, replyJsonSchema } from "@/lib/intake";
import { aiBudgetLeft, DAILY_AI_CALLS, visitorMay } from "@/lib/limits";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/workload";
import { counts, resetDatabase } from "./fake-database";

vi.mock("@neondatabase/serverless", async () => {
  const { query } = await import("./fake-database");
  return { neon: () => query };
});

beforeEach(resetDatabase);
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const from = (address: string) =>
  new Request("http://localhost", { headers: { "x-forwarded-for": address } });

describe("limits", () => {
  it("stops one visitor without stopping others, and starts again the next hour", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-20T10:59:00Z") });
    for (let use = 1; use <= 5; use++) expect(await visitorMay("lead", from("1.1.1.1"))).toBe(true);
    expect(await visitorMay("lead", from("1.1.1.1"))).toBe(false);
    expect(await visitorMay("lead", from("2.2.2.2"))).toBe(true);

    vi.setSystemTime(new Date("2026-12-20T11:00:00Z"));
    expect(await visitorMay("lead", from("1.1.1.1"))).toBe(true);
  });

  it("never stores the visitor's address", async () => {
    await visitorMay("intake", from("203.0.113.7"));
    expect([...counts.keys()].join()).not.toContain("203.0.113.7");
  });

  it("stops the AI for everyone at the daily budget, until the next day", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-20T23:00:00Z") });
    for (let call = 1; call <= DAILY_AI_CALLS; call++) await aiBudgetLeft();
    expect(await aiBudgetLeft()).toBe(false);

    vi.setSystemTime(new Date("2026-12-21T00:00:00Z"));
    expect(await aiBudgetLeft()).toBe(true);
  });

  it("assumes more input than the longest request can hold, so $5 is a real cap", () => {
    // UTF-8 needs at most 3 bytes for each unit of a JavaScript string's length.
    const longest =
      Buffer.byteLength(INTAKE_INSTRUCTIONS + JSON.stringify(replyJsonSchema())) +
      MAX_DESCRIPTION_LENGTH * 3;
    expect(longest).toBeLessThan(10_000);
    expect(DAILY_AI_CALLS).toBe(476); // $5 at $0.0105 a call: 10,000 tokens in, 3,000 out.
  });
});
