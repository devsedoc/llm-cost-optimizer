# Architecture

## The system

```mermaid
flowchart LR
  subgraph Browser
    form[Workload form]
    engine[Cost engine]
    results[Results page]
  end
  subgraph Vercel
    intake[POST /api/intake]
    reports[POST /api/reports]
    leads[POST /api/leads]
    public["/r/:id page and preview image"]
    alerts[GET /api/alerts, once a day]
  end
  gemini[Gemini API]
  db[(Postgres on Neon)]
  mail[Gmail SMTP]

  form -- plain English --> intake --> gemini
  intake -- checked form rows --> form
  form --> engine --> results
  results -- create a link --> reports --> db
  results -- email me --> leads --> db
  leads --> mail
  intake -. limits .-> db
  db --> public
  db --> alerts --> mail
```

The calculator runs in the browser. The server is only needed to read plain English, save a report, send an email or show a shared link. If Gemini, the database and the mail server all stop, a visitor can still fill in the form and see their saving.

## From input to saving

1. **Input.** The visitor fills in the form, or describes their use of AI and Gemini fills it in. Gemini only reports what it read, such as "8,000 a day" or "2 pages", and code turns that into monthly requests and tokens. Either way it becomes the same form rows, and the visitor can edit them.
2. **Check.** One Zod schema in `src/lib/workload.ts` decides what a valid row is. The form, the AI's reply, the API and saved reports all go through it.
3. **Current bill.** Requests × tokens × list price, from `src/lib/pricing/`.
4. **Savings.** `src/lib/engine.ts` applies five changes in a fixed order: cheaper model, caching, batch, routing, committed volume. Each saving is measured on what's left after the one before it, so nothing is counted twice and they add up to the total. The order follows what depends on what:
   - **Model first.** Caching and batch prices belong to a model, so savings on a model you're about to leave aren't real.
   - **Caching, then batch.** Both lower the token price on the chosen model.
   - **Routing.** Moving easy requests only helps if the small model beats the price that's left. With today's prices it almost never does for "good enough is fine", because the first step already picks the cheapest model rated strong, and no model rated basic is cheaper than that. On 23 December I ran 67,500 made-up workloads through the engine, and routing only added to the total when the visitor already used Gemini 2.5 Flash-Lite. It matters for "must stay frontier", where the report shows it as an optional extra, outside the total.
   - **Committed volume last.** It skips batch and cached tokens, which already have a discount.
5. **Result.** A saved report stores the workload, not the result. Opening a link works the numbers out again with the current prices and code.

That last choice keeps the database small and lets a fix reach old reports. The cost is that a shared number can change when a price does.

## Price alerts

Someone whose bill is already low can ask to hear when it could go lower. Vercel calls `/api/alerts` once a day. It works out each of those bills again with the prices in the code and compares it with the last one.

- **An email needs a real drop:** at least 5% and at least $1 a month. Smaller drops aren't thrown away, so they can add up to an email later.
- **A price rise is remembered but not emailed.** The next drop is measured from the higher bill.
- **Nobody gets the same alert twice.** The new bill is saved before the email goes out, and only one run can save it. If sending fails, the old bill is put back and it tries again the next day.
- **At most 40 alerts a day,** so they can't use up the 90 emails that people asking for a report also need.
- **Every alert has a link to stop.** Opening it only shows a button, because mail scanners open links. Pressing the button deletes that address from the list.

## Why this stack

| Choice | Reason |
| --- | --- |
| Next.js on Vercel | Shared links need a page and preview image made on the server, because LinkedIn and X don't run JavaScript. One project covers the site and the API. |
| TypeScript and Zod | The same definition checks data while I write code and while the site runs. |
| Postgres on Neon | Reports and leads are simple rows. It connects over HTTP, which suits functions that start and stop. |
| Gemini 3.5 Flash-Lite | Turning a short text into fields is easy work, so a small model is enough. |
| Gmail over SMTP | Resend was my first choice, but without a domain it only delivers to its owner. Any SMTP service can replace Gmail by changing two variables. |
| No AI in the calculator | A saving has to be the same every time and checkable by hand. |

## Limits on the AI

| | Limit |
| --- | --- |
| Description length | 2,000 characters |
| Reply length | 3,000 tokens |
| Time | 10 seconds, then the visitor is told to use the form |
| One visitor | 15 an hour |
| Whole site | 476 calls a day |

**Cost.** On 22 December, a description with two uses of AI took 587 tokens in and 427 out. At $0.30 and $2.50 per million, that is about $0.0012. Three calls took 3.5 to 6.1 seconds. The worst case is 10,000 tokens in and 3,000 out, which is $0.0105.

**The $5 cap.** Every call is counted at its worst case, and $5 ÷ $0.0105 is 476 calls. Real spending at the cap is nearer 60 cents. I chose to stop early because the alternative is trusting an estimate.

**When the cap is reached,** the box says it's unavailable and the form works as usual. The count resets at midnight UTC. If the database can't be reached, the AI stays off, because the cap can't be checked.

## Keeping things private

- API keys are only read on the server.
- Emails and company names are in a different table from reports, and the public page never reads it.
- Link ids are 72 random bits, so they can't be guessed. Search engines are told not to list them.
- Visitor addresses are stored only as a keyed hash, to count uses.
- Error logs leave out what the visitor wrote.

## At 10,000 reports a day

That averages one report every 9 seconds, and perhaps two a second at busy times. The calculator wouldn't notice, because it runs in each visitor's browser. These would break, in this order:

1. **The AI cap.** 476 calls would be gone early in the day. If every report used the box, real cost would be about $12 a day, or $105 at worst. I'd move to a paid Gemini plan, count the tokens each call really used, and raise the cap. I'd also save replies to repeated descriptions, such as the example.
2. **Email.** The site stops at 90 a day. At 15% of reports I'd need 1,500, so I'd use a proper mail service with our own domain, and send from a queue that retries. Today a failed email isn't sent again.
3. **Shared pages.** Every view reads the database, and preview images are slow to draw. I'd cache both and clear them when prices change.
4. **The database.** Two writes a second is easy for Postgres. At about 1 KB a report it grows by 300 MB a month, so I'd delete unopened reports after 90 days.
5. **Hosting.** Vercel's free plan is for personal projects, so this would need a paid one.

I'd also add error alerts. Today I'd only find out about a failure by reading the logs.
