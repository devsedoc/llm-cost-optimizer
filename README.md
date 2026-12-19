# LLM Cost Optimizer

A free tool for teams that pay for LLM APIs. Describe your workload and it shows what you spend each month, what you could spend, and which changes get you there.

Work in progress. So far the repo has the price data for six providers, with a source for every price in [PRICING_SOURCES.md](PRICING_SOURCES.md).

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

After changing a price in `src/lib/pricing`, run `npm run docs:pricing` to update PRICING_SOURCES.md.
