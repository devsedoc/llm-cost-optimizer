# Dev log

The technical side of each day: what changed in the code, and why. [BUILD_LOG.md](BUILD_LOG.md) is the daily log, with hours, what I learned and where I got stuck.

I added this file on 24 December, when I saw that the submission form asks for it. It is put together from the commits and BUILD_LOG.md, not written day by day. The letters and numbers in brackets are commits.

## Day 1 — 2026-12-19

- **Prices as code.** They live in `src/lib/pricing`, and PRICING_SOURCES.md is generated from them. A test fails if the two differ (`ef13399`, `b25483f`).
- **Savings in a fixed order.** Each one is measured on what the one before it left, so nothing is counted twice (`f02cd2b`).
- **One check for all input.** The form and the AI's reply go through the same Zod schema (`caa93d2`).
- **The AI reads, code calculates.** Gemini only reports what the text says. Code turns it into monthly numbers (`f9fbe7f`).

## Day 2 — 2026-12-20

- **Guess marks were wrong on the real model.** It quoted "Llama" as proof after choosing GPT-OSS. Code now checks that the quote names the chosen model, and that a quoted amount has a digit in it (`0231b54`).
- **A share link stores the workload, not the result.** The numbers are worked out again when it opens, so a fix reaches old links (`513356c`).
- **Limits before launch.** Each visitor has an hourly limit. Every AI call is counted at its highest possible cost, so $5 a day is a real cap (`8357a64`).
- **SMTP instead of Resend.** Without my own domain, Resend only delivers to me (`8357a64`).

## Day 3 — 2026-12-21

- **A second, smaller saving.** The example bill dropped by 98%, which is correct but hard to believe. The report now also shows what you'd save without changing models (`15b1e8b`).
- **Price alerts.** A daily job works out each signed-up bill again. It saves the new bill before sending, so nobody gets the same alert twice (`6564014`).

## Day 4 — 2026-12-22

- **Same text, same numbers.** One description gave bills of $2,182, $2,475 and $847. The prompt now sets typical sizes, and code adds up the lengths (`fc078bd`).
- **Browser tests.** Nine tests click through the production build in Chrome, on my laptop and in CI, with the API replies faked (`22d6bf4`).

## Day 5 — 2026-12-23

- **Prices checked again** on the evening of 22 December. None had changed. I noted new and deprecated models instead of adding them, because the engine needs a benchmark score before it can recommend one (`4d922fd`).
- **Link preview for the home page.** Only shared reports had one before (`ce597e9`).
- **Routing hardly ever adds to the total.** I ran 67,500 made-up workloads through the engine. For "good enough is fine", routing only helped people already on Gemini 2.5 Flash-Lite. I explained why in ARCHITECTURE.md and left the engine alone (`91fe324`).

## Day 6 — 2026-12-24

- **Added this file.** The assignment form lists it as required and my repo didn't have it.
- **Set CRON_SECRET in Vercel.** The alert job refuses every call without it, so it had never run on the live site.
- **No change to the app.**

## Known problems

- An alert is only as fresh as the prices in this repository, which I update by hand.
- A report email that fails is not sent again.
- Model quality comes from public benchmarks, not from the visitor's own requests.
