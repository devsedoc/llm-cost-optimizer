# Model tiers

How the cost engine decides which models are good enough for a task. `npm run docs` generates this file from `src/lib/tiers.ts`.

## Evidence

All scores come from Artificial Analysis, checked 2026-12-19:

- General ability: Intelligence Index — https://artificialanalysis.ai/leaderboards/models
- Code: FrontierCode-AA 2.0 — https://artificialanalysis.ai/evaluations/frontiercode-2-0
- Agentic work: AutomationBench-AA — https://artificialanalysis.ai/evaluations/automationbench-aa

I used one source for every model so the scores are comparable.

## Rules

- **Frontier:** at least 80% of the best model's score.
- **Strong:** at least 50% of the best model's score.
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
| GPT-6.3 Astra | 61.5 | 48.4 | 82.4 | frontier | frontier | frontier |
| GPT-6.2 Sol | 53.8 | 44.4 | 68.9 | frontier | frontier | strong |
| GPT-6.1 Terra | 47 | 42.1 | 64 | strong | strong | strong |
| GPT-6 Luna | 24.4 | 25.2 | 45.9 | basic | basic | basic |
| GPT-4.1 | – | – | – | not rated | not rated | not rated |
| GPT-4o | – | – | – | not rated | not rated | not rated |
| GPT-4o mini | – | – | – | not rated | not rated | not rated |
| Claude Fable 5.2 | 61.6 | 48.8 | 81.3 | frontier | frontier | frontier |
| Claude Opus 5.5 | 55.1 | 46.9 | 64.7 | frontier | frontier | strong |
| Claude Sonnet 5.5 | 52 | 41.9 | 69.3 | frontier | frontier | strong |
| Claude Haiku 5.5 | 34.1 | 34.9 | 45.9 | strong | strong | strong |
| Claude Sonnet 4.6 | – | – | – | not rated | not rated | not rated |
| Claude Haiku 4.5 | – | – | – | not rated | not rated | not rated |
| Gemini Carbon | 55.1 | 40.6 | 77.5 | frontier | frontier | frontier |
| Gemini Neon | 59.1 | 44.4 | 89.3 | frontier | frontier | frontier |
| Gemini Helium | 54.8 | 40.2 | 85.2 | frontier | frontier | frontier |
| Gemini 3.5 Flash-Lite | – | – | – | not rated | not rated | not rated |
| Gemini 2.5 Flash-Lite | – | – | – | not rated | not rated | not rated |
| Mistral Large 4 | 24.4 | 15 | 58.8 | basic | basic | basic |
| Mistral 5 Flash | 36.7 | 24.9 | 79.3 | strong | strong | strong |
| Mistral 5 Nano | 33.3 | 28.2 | 75.2 | strong | strong | strong |
| DeepSeek V4 Pro | – | – | – | not rated | not rated | not rated |
| DeepSeek V4.1 Flash | 37.7 | 28.4 | 75.8 | strong | strong | strong |
| GPT-OSS 120B | – | – | – | not rated | not rated | not rated |
| GPT-OSS 20B | – | – | – | not rated | not rated | not rated |

## Known weaknesses

- Scores are for each model's highest effort setting. Lower settings score less, and higher ones use more output tokens than the user may have entered.
- The 80% and 50% cut-offs are my choice, not an industry standard.
- Benchmarks are not the user's workload. Test a cheaper model on real examples before switching.
