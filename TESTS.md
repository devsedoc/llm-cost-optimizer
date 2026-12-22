# Tests

123 automated tests: 114 in 8 files for the code, and 9 that click through the site in Chrome. They need no API key, database or internet, because Gemini, Postgres and the mail server are replaced with fakes.

## How to run them

```bash
npm install
npm test                           # everything, in a few seconds
npx vitest run tests/engine.test.ts  # one file
npx vitest run -t "double-counting"  # tests with these words in the name
npm run test:browser               # builds the site and clicks through it, about 30 seconds
```

The browser tests use the Google Chrome already on your computer.

GitHub runs all of them, with lint and type checks, on every push to `main`.

## Cost engine: `tests/engine.test.ts` (22)

| Test | What it covers |
| --- | --- |
| is tokens times list price | The basic bill, checked against a number worked out by hand |
| uses long-context prices above the threshold | Models that charge more for very long prompts |
| matches the items shown on the bill for every model | The bill on screen and the engine agree |
| is zero when there are no requests | No division errors on an empty workload |
| never recommends a model below the quality the user asked for | All six kinds of work, for "must stay frontier" and "good enough" |
| keeps the current model when nothing allowed is cheaper | No pointless switch |
| lists three options, cheapest first | The three suggested models |
| charges the repeated part at the cached price | The caching saving |
| does nothing when the prefix is too short to cache | Each provider's minimum length |
| expects few hits when requests are rare | A cache that expires between requests |
| is skipped when paying for cache writes would cost more than it saves | Caching that would raise the bill |
| halves the price of only the requests that can wait | The batch saving |
| saves nothing on a provider with no batch price | No invented discount |
| takes 20% off list-priced tokens | The committed-volume saving |
| does not discount batch tokens a second time | Batch and commitment don't stack |
| is offered separately and left out of the total for frontier workloads | Routing never bends "must stay frontier" |
| matches a total worked out by hand with caching, batch and commitment stacked | Three savings together |
| makes the lever savings add up to exactly the total, for every model | Nothing lost or counted twice |
| saves less together than the same levers would separately | No double-counting |
| counts only the changes that don't need a new model | The saving for someone who keeps their model, checked by hand |
| never beats the full saving, and equals it when no model changes | The two savings on the page never disagree |
| points large savings to Meterline and says so when there is little to save | The over $1,000 and under $50 messages |

## Checking the AI's output: `tests/intake.test.ts` (35)

**Reading the reply (21)**

| Test | What it covers |
| --- | --- |
| turns a reply into a form row the engine accepts, converting days to months | A good reply |
| marks a value as a guess when its quote is empty or isn't in the description | The AI can't pass off a guess as the visitor's own number |
| handles a listed model named in full, a model that isn't listed, only the brand, a skipped word, words in another order, an amount from vague words, waiting described without a number (7 tests) | When a value counts as stated and when it's a guess |
| adds two pages of instructions to a typical chat and works out the share that repeats | The sum the AI used to get wrong |
| doesn't add instructions to a total the visitor gave | Nothing counted twice |
| keeps a percentage the visitor gave | The visitor's number wins |
| accepts a reply that found no workload | "What's the weather?" gives no rows |
| rejects text that isn't JSON, a cut-off reply, a made-up model, a number sent as text, a percentage over 100, a missing field, more requests than the form allows, too many lines (8 tests) | Bad output never reaches the form |

**The API route (14)**

| Test | What it covers |
| --- | --- |
| returns form rows when Gemini answers properly | The whole route |
| reports a failure when Gemini is over its limit, the request times out, the reply was cut off, the reply fails the checks (4 tests) | The form can take over |
| doesn't call Gemini when this visitor has used it too often | The hourly limit |
| doesn't call Gemini when the daily budget is used up | The $5 cap |
| stays off when the limits can't be checked | No database means no spending |
| says it is unavailable without an API key | A missing key |
| rejects bad input before calling Gemini (5 tests) | Empty, too long or malformed requests cost nothing |

## The form: `tests/workload.test.ts` (15)

| Test | What it covers |
| --- | --- |
| turns a filled form into a line, allowing commas | "240,000" works |
| reports only the empty number fields on a new line | Which errors show |
| rejects a negative, a decimal, a word, a number that's too large, a percentage over 100, an unknown model (6 tests) | Bad values |
| removes the guess mark from the edited field only | Editing a value the AI guessed |
| restores what was saved | The form comes back after a refresh |
| ignores bad data (5 tests) | Damaged saved data can't break the page |

## Prices: `tests/pricing.test.ts` (5)

| Test | What it covers |
| --- | --- |
| has a flagship and a smallest model for all six providers | Nothing missing |
| uses each model id once | No duplicates |
| never prices cached or batch tokens at or above the normal rate | Typing mistakes in a price |
| does not stack batch and caching discounts on Groq | Groq's own rule |
| matches the generated Markdown files | The price, model rating and prompt documents can't drift from the code |

## Shared reports: `tests/reports.test.ts` (8)

| Test | What it covers |
| --- | --- |
| saves a workload and finds it again by its id | The share link |
| saves only workload fields, so an email or name can't end up on a public page | Privacy |
| refuses no lines, too many lines, an invalid line, no body (4 tests) | Bad requests never reach the database |
| reports a failure when there is no database or it can't be reached | An outage |
| finds nothing for an unknown id, a malformed id or damaged data | Bad links |

## Emails and sign-ups: `tests/leads.test.ts` (10)

| Test | What it covers |
| --- | --- |
| saves the details and emails a link to the report | The whole route |
| keeps the details and still gives the link when the email fails | A mail outage doesn't lose a lead |
| drops a bot that fills in the hidden field, without telling it | Spam |
| refuses a bad email, two addresses in one field, an unknown spend band, a very long company name, no workload (5 tests) | Bad requests |
| stops after five in an hour | The hourly limit |
| doesn't promise a saving to someone who is already efficient | The email's wording |

## Price alerts: `tests/alerts.test.ts` (15)

| Test | What it covers |
| --- | --- |
| emails someone whose bill can go lower, once | The whole daily run, and no repeats |
| only remembers the bill the first time it sees a sign-up | There is something to compare with |
| says nothing when prices rise, and compares with the higher bill from then on | Price rises |
| keeps the old bill after a tiny drop, so small drops add up | Slow changes aren't lost |
| tries again the next day when an email fails | A mail outage |
| leaves part of the daily email limit for reports | The 40-a-day limit |
| skips a workload it can no longer read | A model that was removed |
| lets nobody in without the secret, or when none is set | Strangers can't start a run |
| from one bill to another: worth an email or not (4 tests) | The 5% and $1 limits |
| removes nobody when the link is only opened | Mail scanners |
| removes every alert for that address, and no others, when the button is pressed | Leaving the list |
| refuses a broken link | Bad links |

## Usage limits: `tests/limits.test.ts` (4)

| Test | What it covers |
| --- | --- |
| stops one visitor without stopping others, and starts again the next hour | The hourly limit |
| never stores the visitor's address | Privacy |
| stops the AI for everyone at the daily budget, until the next day | The $5 cap |
| assumes more input than the longest request can hold, so $5 is a real cap | The sums behind the cap |

## In the browser: `tests/browser/site.spec.ts` (9)

These run against the production build. Replies from the API are faked in the browser, and the server gets made-up settings, so nothing real can be reached. Every test also fails if the page throws an error.

| Test | What it covers |
| --- | --- |
| adds up the bill while someone types, and keeps the form after a reload | A bill checked by hand, and saved work |
| explains a bad number and leaves it out of the bill | The error message, also for screen readers |
| goes from the example to a report with the right savings | The main path through the site |
| fills in the form from a description and marks the guess | The plain-English box |
| still works by hand when the AI is down | The form doesn't depend on Gemini |
| creates a share link | The share button |
| emails the report once the address is valid | The email form |
| explains a broken share link | The "not found" page |
| fits a phone without scrolling sideways | A 360-pixel-wide screen |

To check that these tests can fail, I broke the share button, the saving of the form and the guess marks. The three tests that cover them failed.

## Checked by hand, not automatically

- The real Gemini model on 11 descriptions, with `npm run try-intake`. It isn't in CI because it needs a key and the answers vary.
- One description sent to the real model 8 times, on 22 December 2026. The numbers were the same each time.
- Filling in the form, sharing and emailing on the live site, on 20 December 2026.
- Eight email requests sent at once against the real database. Exactly five got through.
- Price alerts, from sign-up to stopping them, against the real database with a pretend mail server.
- Lighthouse on mobile, against the live site, on 23 December 2026. Performance was 94 on the home page and 100 on a shared report. Accessibility and best practices were 100 on both.

The browser tests use Chrome only, and they don't open a real shared report, because that page reads the database on the server.
