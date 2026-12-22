import { MODELS } from "./pricing/models.ts";
import { PROVIDERS } from "./pricing/providers.ts";
import type { Model } from "./pricing/types.ts";
import { SCORES, tierFor, type Task, type Tier } from "./tiers.ts";

export type Quality = "frontier" | "good-enough" | "cheapest";

export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  /** Average tokens per request. */
  inputTokens: number;
  outputTokens: number;
  task: Task;
  quality: Quality;
  /** Share of the input that is the same on every request, 0-100. */
  repeatedPrefixPercent: number;
  /** Share of requests that can wait up to 24 hours, 0-100. */
  delayablePercent: number;
}

/** In the order they are applied. */
export const LEVERS = ["model", "caching", "batch", "routing", "committed"] as const;
export type Lever = (typeof LEVERS)[number];

export interface LeverSaving {
  lever: Lever;
  monthlySavings: number;
  reason: string;
}

export interface ModelOption {
  modelId: string;
  name: string;
  tier: Tier;
  /** Monthly cost with every lever applied. */
  monthlyCost: number;
  tradeOff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentCost: number;
  optimisedCost: number;
  recommendedModelId: string;
  levers: LeverSaving[];
  topOptions: ModelOption[];
  /** Extra saving that would bend "must stay frontier", so it is not in the totals. */
  optionalRouting: { modelId: string; monthlySavings: number; reason: string } | null;
}

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  /** What every change except a new model would save. */
  savingsWithoutSwitching: number;
  savingsByLever: Record<Lever, number>;
  verdict: "already-efficient" | "worth-doing" | "talk-to-meterline";
}

/** We can't see how hard each request is, so we assume half are easy. */
export const ROUTED_SHARE = 0.5;
export const COMMITTED_DISCOUNT = 0.2;

const MINUTES_PER_MONTH = 730 * 60;
const TIER_RANK: Record<Tier, number> = { basic: 0, strong: 1, frontier: 2 };
const LOWEST_TIER: Record<Quality, Tier> = {
  frontier: "frontier",
  "good-enough": "strong",
  cheapest: "basic",
};

interface Plan {
  model: Model;
  caching: boolean;
  batch: boolean;
  /** Takes ROUTED_SHARE of the requests when set. */
  easyModel: Model | null;
  committed: boolean;
}

function findModel(id: string): Model {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}

function cacheRule(model: Model) {
  const rule = PROVIDERS.find((p) => p.id === model.provider)!.cache;
  return { ...rule, minTokens: model.minCacheTokens ?? rule.minTokens };
}

/**
 * Chance that the previous request was recent enough for its prefix to still be
 * cached, if requests arrive at random times through the month.
 */
export function cacheHitRate(requestsPerMonth: number, lifetimeMinutes: number): number {
  return 1 - Math.exp((-requestsPerMonth * lifetimeMinutes) / MINUTES_PER_MONTH);
}

/** Some models charge more per token once a prompt passes a size limit. */
function ratesFor(model: Model, line: WorkloadLine): Pick<Model, "price" | "batch"> {
  const { longContext } = model;
  return longContext && line.inputTokens > longContext.aboveInputTokens ? longContext : model;
}

/** Monthly cost of sending `requests` to one model, either in real time or in batch. */
function costOf(model: Model, line: WorkloadLine, requests: number, plan: Plan, inBatch: boolean) {
  const rates = ratesFor(model, line);
  const price = (inBatch && rates.batch) || rates.price;

  const rule = cacheRule(model);
  const prefix = (line.inputTokens * line.repeatedPrefixPercent) / 100;
  const cacheable =
    plan.caching && price.cachedInput !== null && prefix >= rule.minTokens ? prefix : 0;
  const hitRate = cacheHitRate(requests, rule.lifetimeMinutes);

  const listPriced =
    (line.inputTokens - cacheable) * price.input + line.outputTokens * price.output;
  const cached =
    cacheable *
    (hitRate * (price.cachedInput ?? 0) + (1 - hitRate) * (price.cacheWrite ?? price.input));

  // Batch and cached tokens already have a discount, so the commitment skips them.
  const discount = plan.committed && price === rates.price ? COMMITTED_DISCOUNT : 0;
  return (requests * (listPriced * (1 - discount) + cached)) / 1_000_000;
}

function monthlyCost(line: WorkloadLine, plan: Plan): number {
  const delayed = plan.batch ? line.delayablePercent / 100 : 0;
  const shares: [Model, number][] = plan.easyModel
    ? [
        [plan.model, 1 - ROUTED_SHARE],
        [plan.easyModel, ROUTED_SHARE],
      ]
    : [[plan.model, 1]];

  let total = 0;
  for (const [model, share] of shares) {
    const requests = line.requestsPerMonth * share;
    total += costOf(model, line, requests * (1 - delayed), plan, false);
    total += costOf(model, line, requests * delayed, plan, true);
  }
  return total;
}

function listPricePlan(model: Model): Plan {
  return { model, caching: false, batch: false, easyModel: null, committed: false };
}

/** What the line costs today, before any discount, split the way a bill shows it. */
export function listPriceItems(line: WorkloadLine) {
  const { price } = ratesFor(findModel(line.modelId), line);
  const item = (label: string, tokensPerRequest: number, pricePerMillion: number) => {
    const millionTokens = (line.requestsPerMonth * tokensPerRequest) / 1_000_000;
    return { label, millionTokens, pricePerMillion, cost: millionTokens * pricePerMillion };
  };
  return [
    item("Input", line.inputTokens, price.input),
    item("Output", line.outputTokens, price.output),
  ];
}

/** Switches on each change only if it makes the line cheaper. */
function improve(line: WorkloadLine, plan: Plan, changes: Partial<Plan>[]): Plan {
  let best = plan;
  for (const change of changes) {
    const next = { ...best, ...change };
    if (monthlyCost(line, next) < monthlyCost(line, best)) best = next;
  }
  return best;
}

function bestCost(line: WorkloadLine, model: Model): number {
  const plan = improve(line, listPricePlan(model), [
    { caching: true },
    { batch: true },
    { committed: true },
  ]);
  return monthlyCost(line, plan);
}

/** Models whose tier for this task is at least `lowest`, cheapest first. */
function modelsAtLeast(line: WorkloadLine, lowest: Tier): Model[] {
  return MODELS.filter((model) => {
    const tier = tierFor(model.id, line.task);
    return tier !== null && TIER_RANK[tier] >= TIER_RANK[lowest];
  }).sort((a, b) => bestCost(line, a) - bestCost(line, b));
}

function describeSwitch(from: Model, to: Model): string {
  if (from.id === to.id) return "Your current model, so nothing to migrate.";
  const before = SCORES[from.id]?.general;
  const after = SCORES[to.id].general;
  const quality =
    before === undefined
      ? `Scores ${after} on the Intelligence Index; your current model has no current score.`
      : `Scores ${after} on the Intelligence Index, against ${before} for your current model.`;
  return from.provider === to.provider ? quality : `${quality} Needs a new provider.`;
}

function reasonFor(lever: Lever, line: WorkloadLine, after: Plan): string {
  switch (lever) {
    case "model": {
      const tier = LOWEST_TIER[line.quality];
      const allowed = tier === "frontier" ? tier : `${tier} or better`;
      return `${after.model.name} is the cheapest model we rate ${allowed} for this work.`;
    }
    case "caching":
      return `${Math.round(line.repeatedPrefixPercent)}% of your input repeats, and cached tokens cost less than new ones.`;
    case "batch":
      return `${Math.round(line.delayablePercent)}% of requests can wait up to 24 hours, so they can use the cheaper batch price.`;
    case "routing":
      return `We assume ${ROUTED_SHARE * 100}% of requests are easy enough for ${after.easyModel!.name}, because we can't see how hard yours are.`;
    case "committed":
      return `Assumes ${COMMITTED_DISCOUNT * 100}% off list price for committing to a volume, except on batch and cached tokens, which are already discounted.`;
  }
}

export function optimiseLine(line: WorkloadLine): LineResult {
  const current = findModel(line.modelId);
  const start = listPricePlan(current);
  const currentCost = monthlyCost(line, start);

  // Only switch to a model that is cheaper at list price and still cheaper at the end.
  const allowed = modelsAtLeast(line, LOWEST_TIER[line.quality]);
  const replacement = allowed.find(
    (model) =>
      monthlyCost(line, listPricePlan(model)) < currentCost &&
      bestCost(line, model) < bestCost(line, current),
  );

  const easyModel = line.quality === "good-enough" ? modelsAtLeast(line, "basic")[0] : null;
  const changes: Record<Lever, Partial<Plan>> = {
    model: { model: replacement ?? current },
    caching: { caching: true },
    batch: { batch: true },
    routing: { easyModel },
    committed: { committed: true },
  };

  // Each saving is measured on what is left after the one before it, so they add up.
  let plan = start;
  const levers: LeverSaving[] = [];
  for (const lever of LEVERS) {
    const next = improve(line, plan, [changes[lever]]);
    if (next === plan) continue;
    levers.push({
      lever,
      monthlySavings: monthlyCost(line, plan) - monthlyCost(line, next),
      reason: reasonFor(lever, line, next),
    });
    plan = next;
  }
  const optimisedCost = monthlyCost(line, plan);

  return {
    line,
    currentCost,
    optimisedCost,
    recommendedModelId: plan.model.id,
    levers,
    topOptions: allowed.slice(0, 3).map((model) => ({
      modelId: model.id,
      name: model.name,
      tier: tierFor(model.id, line.task)!,
      monthlyCost: bestCost(line, model),
      tradeOff: describeSwitch(current, model),
    })),
    optionalRouting: optionalRouting(line, plan),
  };
}

function optionalRouting(line: WorkloadLine, plan: Plan): LineResult["optionalRouting"] {
  if (line.quality !== "frontier") return null;
  const easyModel = modelsAtLeast(line, "strong")[0];
  const monthlySavings = monthlyCost(line, plan) - monthlyCost(line, { ...plan, easyModel });
  if (monthlySavings <= 0) return null;
  return {
    modelId: easyModel.id,
    monthlySavings,
    reason: `If ${ROUTED_SHARE * 100}% of these requests are easy, ${easyModel.name} could handle them. You asked to stay on frontier models, so this isn't in your total.`,
  };
}

export function buildReport(lines: WorkloadLine[]): Report {
  const results = lines.map(optimiseLine);
  const savingsByLever = { model: 0, caching: 0, batch: 0, routing: 0, committed: 0 };
  let currentMonthly = 0;
  let optimisedMonthly = 0;
  let savingsWithoutSwitching = 0;
  for (const result of results) {
    currentMonthly += result.currentCost;
    optimisedMonthly += result.optimisedCost;
    savingsWithoutSwitching +=
      result.currentCost - bestCost(result.line, findModel(result.line.modelId));
    for (const { lever, monthlySavings } of result.levers) {
      savingsByLever[lever] += monthlySavings;
    }
  }

  const monthlySavings = currentMonthly - optimisedMonthly;
  let verdict: Report["verdict"] = "worth-doing";
  if (monthlySavings > 1000) verdict = "talk-to-meterline";
  if (monthlySavings < 50) verdict = "already-efficient";

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsWithoutSwitching,
    savingsByLever,
    verdict,
  };
}
