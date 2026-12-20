# Metrics

## North Star

**Reports each week that show a saving over $1,000 a month and were emailed or shared.**

Each part rules out a false win. The saving means the visitor has a bill worth fixing. Emailing or sharing means they believed the number enough to keep it or show someone.

Daily active users would be the wrong number. People look at an AI bill about once a month, so someone who comes every day is probably confused.

## Three numbers that move it

| Number | My guess | If it's low |
| --- | --- | --- |
| Visits that end in a finished report | 30% | The form asks for something people don't know, probably tokens per request |
| Finished reports that show a saving over $1,000 a month | 20% | We're reaching the wrong people, such as hobby projects or Copilot users |
| Finished reports that are emailed or shared | 15% | People don't believe the number |

The guesses are the same as in [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md). I'd replace them with real figures after the first 200 reports.

## What to record first

**A "report finished" event**, with the size of the saving, the size of the bill after savings, and whether the visitor used the plain-English box or the form.

It isn't recorded today. The database only knows about reports that were emailed or shared, so I can count the successes but not the people who saw a report and left. All three numbers above need it.

It would hold ranges, such as "$1,000 to $5,000", with no email and no exact usage. The FAQ says the numbers stay in the browser until you save them, so that answer would have to change at the same time.

Next I'd record which field people leave the form on.

## The number that would make me change direction

**After 200 finished reports, one or none that shows a saving over $1,000 a month and was emailed or shared.**

My guesses predict six (200 × 20% × 15%). If they were right, seeing one or none would happen about 2% of the time, so I'd believe the result and not blame luck.

What I'd do depends on which number failed:

- **Few large savings:** the audience is wrong. All three people I've asked described coding tools, not a product that pays by the token. I'd build a seat calculator, or look for larger companies.
- **Large savings that nobody keeps:** the trust is wrong. I'd stop estimating quality from benchmarks, and let people compare two models on their own requests.
