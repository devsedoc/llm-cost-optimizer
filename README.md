# LLM Cost Optimizer

A free tool for teams that pay for LLM APIs. Describe your workload and it shows what you spend each month, what you could spend, and which changes get you there.

Work in progress. So far the repo has the cost engine (`src/lib/engine.ts`) and its data. Every price is listed in [PRICING_SOURCES.md](PRICING_SOURCES.md), and [MODEL_TIERS.md](MODEL_TIERS.md) explains how models are rated.

## Quick start

Needs Node.js 24.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

The plain-English box needs a Gemini API key, which is free from [Google AI Studio](https://aistudio.google.com/apikey). Put it in `.env.local`. Without one, the box is hidden and the form works as usual.

## Checks

```bash
npm run lint
npm run typecheck
npm test
```

After changing a price or a model score, run `npm run docs` to update PRICING_SOURCES.md and MODEL_TIERS.md. Do the same after changing the prompt, which is copied to PROMPTS.md.
