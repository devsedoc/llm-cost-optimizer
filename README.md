# LLM Cost Optimizer

A free tool for teams that pay for LLM APIs. Describe your workload and it shows what you spend each month, what you could spend, and which changes get you there.

Work in progress. So far the repo has the cost engine (`src/lib/engine.ts`) and its data. Every price is listed in [PRICING_SOURCES.md](PRICING_SOURCES.md), and [MODEL_TIERS.md](MODEL_TIERS.md) explains how models are rated.

## Quick start

Needs Node.js 24.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm run lint
npm run typecheck
npm test
```

After changing a price or a model score, run `npm run docs` to update PRICING_SOURCES.md and MODEL_TIERS.md.
