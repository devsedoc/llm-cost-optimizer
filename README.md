# ModelThrift

ModelThrift shows a startup what it pays for LLM APIs each month, what it could pay, and which changes get it there. It's for the CTO or first backend engineer whose product calls a model and pays by the token. It's free and needs no signup.

**Live site:** https://modelthrift.vercel.app

**Demo video (1 min):** https://www.youtube.com/watch?v=AaVxza98kHQ

## What it looks like

**1. Describe your use of AI.** The bill adds up as you type.

![The workload form, with an itemised monthly bill beside it](docs/screenshots/form.png)

**2. See what you could save,** and which change saves how much.

![A report showing the yearly saving and a chart of where it comes from](docs/screenshots/report.png)

**3. Send the link to whoever decides.** It never shows who made it.

<img src="docs/screenshots/shared-mobile.png" alt="A shared report on a phone" width="320">

## Quick start

Needs Node.js 24.

```bash
git clone https://github.com/devsedoc/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
npm run dev
```

Open http://localhost:3000. The calculator works with no setup.

The other features need keys. Run `cp .env.example .env.local` and fill in the ones you want. Anything left empty is hidden on the page.

| Variable | What it turns on | Where to get it |
| --- | --- | --- |
| `DATABASE_URL` | Share links and usage limits. The other two need it as well. | A free database at [Neon](https://neon.tech). Then run `npm run db:setup`. |
| `GEMINI_API_KEY` | The box that fills in the form from plain English | Free from [Google AI Studio](https://aistudio.google.com/apikey) |
| `SMTP_URL`, `EMAIL_FROM` | Emailing a report | Any mail service that supports SMTP |
| `CRON_SECRET` | The daily price alerts, only on Vercel | Any long random text you make up |

**To deploy,** import the repository in [Vercel](https://vercel.com), add the same variables and press Deploy. Every push to `main` updates the site.

**To check a change,** run `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:browser` (it needs Google Chrome). After changing a price, a model score or the prompt, run `npm run docs` to update the documents made from them.

## Decisions

Five choices where I gave something up.

1. **The calculator is ordinary code, not AI.** A model could explain savings in a friendlier way, but it could also get the sum wrong or change its answer. AI only turns a description into form fields, and the visitor can correct them. The cost is that advice comes from fixed rules and can't cover an unusual setup.

2. **Savings are applied in order, not added together.** Two changes that each save 50% leave 25% of the bill, not zero. Each saving is measured on what the one before it left. The total is smaller and less exciting, and the size of each bar depends on the order I chose.

3. **A shared report stores the workload, not the result.** The numbers are worked out again each time someone opens the link. That keeps the database small, and a fix reaches old reports. The cost is that a number someone shared can change when a price does.

4. **Every AI call counts as the most it could cost.** That keeps the AI under $5 a day without trusting an estimate. The cost is that the box stops after 476 calls, when the real spending is nearer 50 cents. The form still works after that.

5. **Only models with a current benchmark score are recommended.** GPT-OSS on Groq is cheap, but it has no current score in the source I used, so the tool never suggests it. Some visitors will miss a cheaper option. I preferred that to recommending a model I couldn't defend.

## What's missing

- **Price alerts depend on me updating the prices.** Every day the site works out each signed-up bill again and emails people whose bill can go lower. It uses the prices in this repository, which I check by hand, so an alert is only as quick as I am.
- **Savings can look too good.** Moving off an old model can cut the list price by over 90%. Benchmark scores can't show how a new model handles your work, so the report says how much depends on switching and asks you to test first.
- **The browser tests cover Chrome only.** I haven't tested the site in Safari or Firefox. [TESTS.md](TESTS.md) lists what is automated.
- **It doesn't cover per-person plans** such as Copilot or Claude Pro.
- **Email goes through Gmail, not Resend, Postmark or SES.** Without my own domain, Resend only delivers to its owner. The site sends at most 90 a day, to stay inside free sending limits. Any SMTP service can replace it by changing two settings.
- **DeepSeek and Groq have no middle model.** Each publishes prices for only two suitable models. [PRICING_SOURCES.md](PRICING_SOURCES.md) explains why.

## More

| Document | What's in it |
| --- | --- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | How it fits together, and what breaks at 10,000 reports a day |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Every price, with its source and date |
| [MODEL_TIERS.md](MODEL_TIERS.md) | How models are rated |
| [PROMPTS.md](PROMPTS.md) | The AI prompt, and what went wrong with it |
| [TESTS.md](TESTS.md) | Every automated test |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | What three people told me |
| [GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md), [METRICS.md](METRICS.md), [LANDING_COPY.md](LANDING_COPY.md) | The business side |
| [BUILD_LOG.md](BUILD_LOG.md) | What I did each day |
| [DEVLOG.md](DEVLOG.md) | The technical changes behind each day |
| [RETRO.md](RETRO.md) | What went wrong, what I changed my mind on, and how I used AI tools |
