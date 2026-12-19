import { MODELS } from "./pricing/models.ts";

export type Task =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type Tier = "frontier" | "strong" | "basic";

/** The day the scores below were read from the leaderboard. */
export const SCORES_CHECKED_ON = "2026-12-19";
export const LEADERBOARD_URL = "https://artificialanalysis.ai/leaderboards/models";

export interface Scores {
  /** Artificial Analysis Intelligence Index, 0-100. */
  general: number;
  /** FrontierCode-AA 2.0, 0-100. */
  code: number;
  /** AutomationBench-AA, 0-100. */
  agentic: number;
}

/** Each model at its highest published effort setting. Models with no index score are absent. */
export const SCORES: Record<string, Scores> = {
  "claude-fable-5-2": { general: 61.6, code: 48.8, agentic: 81.3 },
  "gpt-6.3-astra": { general: 61.5, code: 48.4, agentic: 82.4 },
  "gemini-4-neon": { general: 59.1, code: 44.4, agentic: 89.3 },
  "claude-opus-5-5": { general: 55.1, code: 46.9, agentic: 64.7 },
  "gemini-4-carbon": { general: 55.1, code: 40.6, agentic: 77.5 },
  "gemini-helium": { general: 54.8, code: 40.2, agentic: 85.2 },
  "gpt-6.2-sol": { general: 53.8, code: 44.4, agentic: 68.9 },
  "claude-sonnet-5-5": { general: 52.0, code: 41.9, agentic: 69.3 },
  "gpt-6.1-terra": { general: 47.0, code: 42.1, agentic: 64.0 },
  "deepseek-flash": { general: 37.7, code: 28.4, agentic: 75.8 },
  "mistral-5-flash": { general: 36.7, code: 24.9, agentic: 79.3 },
  "claude-haiku-5-5": { general: 34.1, code: 34.9, agentic: 45.9 },
  "mistral-5-nano": { general: 33.3, code: 28.2, agentic: 75.2 },
  "gpt-6-luna": { general: 24.4, code: 25.2, agentic: 45.9 },
  "mistral-large-4": { general: 24.4, code: 15.0, agentic: 58.8 },
};

/** A model is in a tier when it reaches this share of the best model's score. */
export const FRONTIER_SHARE = 0.8;
export const STRONG_SHARE = 0.5;

function shareOfBest(modelId: string, metric: keyof Scores): number {
  const best = Math.max(...Object.values(SCORES).map((scores) => scores[metric]));
  return SCORES[modelId][metric] / best;
}

/**
 * Null means we have no score, so we never recommend the model.
 * Code and agentic work must pass both the general index and the task's own
 * benchmark, so one lucky benchmark can't make a model "frontier".
 */
export function tierFor(modelId: string, task: Task): Tier | null {
  if (!(modelId in SCORES)) return null;
  let share = shareOfBest(modelId, "general");
  if (task === "code" || task === "agentic") {
    share = Math.min(share, shareOfBest(modelId, task));
  }
  if (share >= FRONTIER_SHARE) return "frontier";
  if (share >= STRONG_SHARE) return "strong";
  return "basic";
}

export function renderModelTiers(): string {
  const rows = MODELS.map((model) => {
    const scores = SCORES[model.id];
    if (!scores) return `| ${model.name} | – | – | – | not rated | not rated | not rated |`;
    return `| ${model.name} | ${scores.general} | ${scores.code} | ${scores.agentic} | ${tierFor(model.id, "chat")} | ${tierFor(model.id, "code")} | ${tierFor(model.id, "agentic")} |`;
  });

  return `# Model tiers

How the cost engine decides which models are good enough for a task. \`npm run docs\` generates this file from \`src/lib/tiers.ts\`.

## Evidence

All scores come from Artificial Analysis, checked ${SCORES_CHECKED_ON}:

- General ability: Intelligence Index — ${LEADERBOARD_URL}
- Code: FrontierCode-AA 2.0 — https://artificialanalysis.ai/evaluations/frontiercode-2-0
- Agentic work: AutomationBench-AA — https://artificialanalysis.ai/evaluations/automationbench-aa

I used one source for every model so the scores are comparable.

## Rules

- **Frontier:** at least ${FRONTIER_SHARE * 100}% of the best model's score.
- **Strong:** at least ${STRONG_SHARE * 100}% of the best model's score.
- **Basic:** scored, but below that.
- **Not rated:** no current Intelligence Index score. You can enter these as your current model, but the engine never recommends them.

Chat, classification, summarisation and RAG use the general index. Code and agentic work must pass both the general index and their own benchmark, and take the lower of the two tiers.

What the user asks for maps to the lowest tier allowed:

| Quality requirement | Lowest tier allowed |
| --- | --- |
| Must stay frontier | frontier |
| Good enough is fine | strong |
| Cheapest that works | basic |

## Tiers

| Model | General | Code | Agentic | Chat, classification, summarisation, RAG | Code tier | Agentic tier |
| --- | --- | --- | --- | --- | --- | --- |
${rows.join("\n")}

## Known weaknesses

- Scores are for each model's highest effort setting. Lower settings score less, and higher ones use more output tokens than the user may have entered.
- The 80% and 50% cut-offs are my choice, not an industry standard.
- Benchmarks are not the user's workload. Test a cheaper model on real examples before switching.
`;
}
