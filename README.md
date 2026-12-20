# ModelThrift

A free tool for teams that pay for LLM APIs. Describe your workload and it shows what you spend each month, what you could spend, and which changes get you there.

**Live site:** https://modelthrift.vercel.app

Work in progress. You can describe a workload, see its monthly bill and get a report on how to cut it. The maths is in `src/lib/engine.ts`. Every price is listed in [PRICING_SOURCES.md](PRICING_SOURCES.md), and [MODEL_TIERS.md](MODEL_TIERS.md) explains how models are rated. [ARCHITECTURE.md](ARCHITECTURE.md) shows how it fits together, [TESTS.md](TESTS.md) lists every test, and [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) has what three people told me.

## Quick start

Needs Node.js 24.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Everything below is optional. Without it, the matching part of the page is hidden and the form still works.

**Database.** Share links, emails and usage limits need Postgres. Create a free database at [Neon](https://neon.tech), put its connection string in `.env.local` as `DATABASE_URL`, then run `npm run db:setup`.

**Plain-English box.** It needs the database, because that is where the daily spending cap is kept, and a Gemini API key, which is free from [Google AI Studio](https://aistudio.google.com/apikey). Put it in `.env.local` as `GEMINI_API_KEY`.

**Email.** It needs the database, and any mail service that supports SMTP. Set `SMTP_URL` and `EMAIL_FROM` in `.env.local`.

## Checks

```bash
npm run lint
npm run typecheck
npm test
```

After changing a price or a model score, run `npm run docs` to update PRICING_SOURCES.md and MODEL_TIERS.md. Do the same after changing the prompt, which is copied to PROMPTS.md.
