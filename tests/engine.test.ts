import { describe, expect, it } from "vitest";
import {
  buildReport,
  cacheHitRate,
  LEVERS,
  listPriceItems,
  optimiseLine,
  type WorkloadLine,
} from "@/lib/engine";
import { MODELS } from "@/lib/pricing/models";
import { tierFor, type Task } from "@/lib/tiers";

/** 1M requests of 1,000 input and 100 output tokens: 1,000M in, 100M out. */
function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 1_000_000,
    inputTokens: 1_000,
    outputTokens: 100,
    task: "chat",
    quality: "frontier",
    repeatedPrefixPercent: 0,
    delayablePercent: 0,
    ...overrides,
  };
}

function saving(workload: WorkloadLine, lever: string): number {
  return optimiseLine(workload).levers.find((l) => l.lever === lever)?.monthlySavings ?? 0;
}

describe("current cost", () => {
  it("is tokens times list price", () => {
    // 1,000M x $2 + 100M x $10
    expect(optimiseLine(line()).currentCost).toBeCloseTo(3000);
  });

  it("uses long-context prices above the threshold", () => {
    const long = line({ requestsPerMonth: 1_000, inputTokens: 300_000, outputTokens: 1_000 });
    // 300M x $4 + 1M x $15
    expect(optimiseLine(long).currentCost).toBeCloseTo(1215);
  });

  it("matches the items shown on the bill for every model", () => {
    for (const { id } of MODELS) {
      for (const inputTokens of [1_000, 300_000]) {
        const workload = line({ modelId: id, inputTokens });
        const billed = listPriceItems(workload).reduce((sum, item) => sum + item.cost, 0);
        expect(billed, id).toBeCloseTo(optimiseLine(workload).currentCost, 4);
      }
    }
  });

  it("is zero when there are no requests", () => {
    const report = buildReport([line({ requestsPerMonth: 0 })]);
    expect(report.currentMonthly).toBe(0);
    expect(report.verdict).toBe("already-efficient");
  });
});

describe("model change", () => {
  it("never recommends a model below the quality the user asked for", () => {
    const tasks: Task[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
    for (const task of tasks) {
      const frontier = optimiseLine(line({ modelId: "claude-fable-5-2", task }));
      expect(tierFor(frontier.recommendedModelId, task), task).toBe("frontier");
      const goodEnough = optimiseLine(
        line({ modelId: "claude-fable-5-2", task, quality: "good-enough" }),
      );
      expect(tierFor(goodEnough.recommendedModelId, task), task).not.toBe("basic");
    }
  });

  it("keeps the current model when nothing allowed is cheaper", () => {
    const result = optimiseLine(line({ modelId: "claude-haiku-5-5" }));
    expect(result.recommendedModelId).toBe("claude-haiku-5-5");
    expect(result.levers.map((l) => l.lever)).not.toContain("model");
  });

  it("lists three options, cheapest first", () => {
    const costs = optimiseLine(line()).topOptions.map((o) => o.monthlyCost);
    expect(costs).toHaveLength(3);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
  });
});

describe("caching", () => {
  const cached = line({
    modelId: "gemini-helium",
    inputTokens: 10_000,
    repeatedPrefixPercent: 80,
  });

  it("charges the repeated part at the cached price", () => {
    // 8,000M tokens drop from $1.50 to $0.075 at this volume, where almost every request hits.
    expect(saving(cached, "caching")).toBeCloseTo(8_000 * (1.5 - 0.075), 0);
  });

  it("does nothing when the prefix is too short to cache", () => {
    expect(saving({ ...cached, inputTokens: 2_000 }, "caching")).toBe(0);
  });

  it("expects few hits when requests are rare", () => {
    expect(cacheHitRate(100, 5)).toBeLessThan(0.02);
    expect(cacheHitRate(1_000_000, 5)).toBeGreaterThan(0.99);
  });

  it("is skipped when paying for cache writes would cost more than it saves", () => {
    const rare = line({
      modelId: "claude-haiku-5-5",
      requestsPerMonth: 100,
      inputTokens: 10_000,
      repeatedPrefixPercent: 80,
    });
    expect(saving(rare, "caching")).toBe(0);
  });
});

describe("batch", () => {
  it("halves the price of only the requests that can wait", () => {
    const workload = line({ modelId: "gemini-helium", delayablePercent: 40 });
    // Helium costs $2,250 for this load, and 40% of it gets 50% off.
    expect(saving(workload, "batch")).toBeCloseTo(2250 * 0.4 * 0.5);
  });

  it("saves nothing on a provider with no batch price", () => {
    const workload = line({
      modelId: "deepseek-flash",
      quality: "frontier",
      delayablePercent: 100,
    });
    expect(optimiseLine(workload).recommendedModelId).toBe("deepseek-flash");
    expect(saving(workload, "batch")).toBe(0);
  });
});

describe("committed capacity", () => {
  it("takes 20% off list-priced tokens", () => {
    expect(saving(line({ modelId: "gemini-helium" }), "committed")).toBeCloseTo(2250 * 0.2);
  });

  it("does not discount batch tokens a second time", () => {
    const workload = line({ modelId: "gemini-helium", delayablePercent: 100 });
    expect(saving(workload, "committed")).toBe(0);
  });
});

describe("routing", () => {
  it("is offered separately and left out of the total for frontier workloads", () => {
    const result = optimiseLine(line({ modelId: "claude-fable-5-2" }));
    expect(result.optionalRouting?.monthlySavings).toBeGreaterThan(0);
    expect(result.levers.map((l) => l.lever)).not.toContain("routing");
  });
});

describe("no double-counting", () => {
  it("matches a total worked out by hand with caching, batch and commitment stacked", () => {
    const result = optimiseLine(
      line({
        modelId: "gemini-helium",
        inputTokens: 10_000,
        repeatedPrefixPercent: 80,
        delayablePercent: 50,
      }),
    );
    // Real time, 500k requests: new input 1,000M x $1.50 and output 50M x $7.50, less 20%.
    const realTime = (1_500 + 375) * 0.8;
    const realTimeCached = 4_000 * 0.075;
    // Batch, 500k requests: every rate is halved, with no further 20% off.
    const batch = 1_000 * 0.75 + 50 * 3.75 + 4_000 * 0.0375;
    expect(result.recommendedModelId).toBe("gemini-helium");
    expect(result.optimisedCost).toBeCloseTo(realTime + realTimeCached + batch, 2);
  });

  it("makes the lever savings add up to exactly the total, for every model", () => {
    for (const model of MODELS) {
      for (const quality of ["frontier", "good-enough", "cheapest"] as const) {
        const report = buildReport([
          line({
            modelId: model.id,
            quality,
            inputTokens: 8_000,
            repeatedPrefixPercent: 70,
            delayablePercent: 50,
          }),
        ]);
        const sum = LEVERS.reduce((total, lever) => total + report.savingsByLever[lever], 0);
        expect(sum, `${model.id} ${quality}`).toBeCloseTo(report.monthlySavings, 6);
        expect(report.monthlySavings).toBeGreaterThanOrEqual(0);
        expect(report.optimisedMonthly).toBeGreaterThan(0);
      }
    }
  });

  it("saves less together than the same levers would separately", () => {
    const both = { modelId: "gemini-helium", inputTokens: 10_000 };
    const together = optimiseLine(
      line({ ...both, repeatedPrefixPercent: 80, delayablePercent: 50 }),
    );
    const total = together.currentCost - together.optimisedCost;
    const separately =
      saving(line({ ...both, repeatedPrefixPercent: 80 }), "caching") +
      saving(line({ ...both, delayablePercent: 50 }), "batch") +
      saving(line(both), "committed");
    expect(total).toBeLessThan(separately);
  });
});

describe("keeping the current model", () => {
  it("counts only the changes that don't need a new model", () => {
    const report = buildReport([line({ modelId: "gpt-4o", quality: "cheapest" })]);
    // 1,000M in x $2.50 and 100M out x $10 is $3,500. Only the 20% commitment applies.
    expect(report.savingsByLever.model).toBeGreaterThan(0);
    expect(report.savingsWithoutSwitching).toBeCloseTo(700, 6);
  });

  it("never beats the full saving, and equals it when no model changes", () => {
    for (const model of MODELS) {
      for (const quality of ["frontier", "good-enough", "cheapest"] as const) {
        const report = buildReport([
          line({
            modelId: model.id,
            quality,
            inputTokens: 8_000,
            repeatedPrefixPercent: 70,
            delayablePercent: 50,
          }),
        ]);
        const name = `${model.id} ${quality}`;
        const { savingsByLever, savingsWithoutSwitching, monthlySavings } = report;
        expect(savingsWithoutSwitching, name).toBeLessThanOrEqual(monthlySavings + 1e-6);
        if (savingsByLever.model === 0 && savingsByLever.routing === 0) {
          expect(savingsWithoutSwitching, name).toBeCloseTo(monthlySavings, 6);
        }
      }
    }
  });
});

describe("verdict", () => {
  it("points large savings to Meterline and says so when there is little to save", () => {
    expect(buildReport([line({ modelId: "claude-fable-5-2" })]).verdict).toBe("talk-to-meterline");
    expect(buildReport([line({ requestsPerMonth: 1_000 })]).verdict).toBe("already-efficient");
  });
});
