# Build log

## Day 1 — 2026-12-19

**Hours worked:** 3

**Shipped today:** Set up the Next.js and TypeScript project with linting, type checks, tests and a CI workflow. Collected prices for 25 models from six providers and generated PRICING_SOURCES.md from the same data the cost engine will use. Built the cost engine: model change, caching, batch, routing and committed discount, applied in that order, with each saving measured on what the one before it left. Rated 15 models from public benchmark scores in MODEL_TIERS.md. Built the workload form, which keeps its data across reloads and an itemised bill that adds up the current monthly cost while you type. Built the plain-English box that fills in the form through Gemini and marks guessed values. So far it has only been tested with fake replies, not the live model. 62 tests pass. Assumptions I made: DeepSeek and Groq publish only two suitable models each, so neither has a mid-tier entry. The brief suggests Llama on Groq, but Groq no longer publishes a Llama price, so I used GPT-OSS as the open-weight option. DeepSeek costs use the higher peak rate. Models with no current benchmark score are never recommended. The committed discount skips batch and cached tokens, because those are already discounted. For "must stay frontier", routing is shown as an optional extra and left out of the total.

**Learned:** Savings can't simply be added together. Two changes that each save 50% leave 25% of the bill, not zero, so each one has to be measured on what the last one left. Caching also depends on traffic: a cached prompt expires after a few minutes, so a quiet app saves much less than a busy one.

**Stuck on:** Finding model ratings I could defend. LMArena blocked automated reading, so I used the Artificial Analysis scores instead and left unscored models out of the recommendations. Testing the form also showed that "Fill in an example" could wipe what someone had typed. It now appears only while the form is empty.

**Tomorrow:** Test the plain-English box with a real Gemini key, then start the results page.

## Day 2 — 2026-12-20

**Hours worked:** 5

**Shipped today:** Ran the plain-English box on the real Gemini model with 11 test descriptions and fixed how it marks guesses. Built the results page: yearly saving, a chart of which change saves how much, the steps for each use of AI with a reason, and the three best models for it. A small bill gets an honest "you're already spending well", and a large one points to Meterline. Added share links: reports are saved in a Postgres database on Neon, and each gets a public page and a preview image with the yearly saving. Added a form that emails the report, or signs up a visitor with a small bill for price alerts. Each visitor now has an hourly limit, and the AI stops for the day before it could cost $5. A real report email arrived through Gmail. Price alerts are saved, but nothing sends them yet. 94 tests pass. Named the app ModelThrift, after finding that TokenTrim was taken, and put it online at https://modelthrift.vercel.app. Lighthouse on mobile: 99 for performance on the home page and 100 on a shared report, with 100 for accessibility and best practices on both. Wrote first versions of the go-to-market, unit economics, landing copy and metrics documents, and changed the headline to match. Added the FAQ to the site, and wrote the architecture and test documents. Wrote up three customer conversations and made two changes from them: the FAQ now says some per-person plans charge extra for heavy use, and the form explains how to work out tokens per request. Took screenshots of the live site for the README. One real AI call costs about $0.0011 and takes 3.1 seconds.

**Learned:** Telling a model what to do isn't the same as making sure of it. The prompt asked for an empty quote when it swapped in another model, but it still quoted "Llama" after choosing GPT-OSS. Checking the quote in code fixed that, and it works every time.

**Stuck on:** Gemini's free plan returned error 429 when the test script sent 11 descriptions at once. It now sends them one at a time. The same limit could affect visitors, so the form has to work without the AI. All three people I asked talked about coding tools, so none of them clearly matches who this tool is for. I still need someone who pays by the token. They replied in writing, so I couldn't ask follow-up questions. Resend was my plan for email, but without a domain of your own it only delivers to your own address. I used plain SMTP instead, which works with Gmail.

**Tomorrow:** Finish the README, with the five main decisions.

## Day 3 — 2026-12-21

**Hours worked:** 3

**Shipped today:** Started just after midnight. The report now says how much of the saving depends on changing models, and how much is possible without it. In the example, $749.40 of the $768.54 a month needs a new model, and keeping the current one would still save $327.00. Finished the README, with screenshots, setup steps, the five main decisions and what's missing. Checked the project against the assignment and fixed four gaps: large savings now offer a call, the monthly cost before and after is big enough to read at a glance, the report says why the savings go in that order, and the architecture document explains why email goes through Gmail. 96 tests pass. Wrote the retrospective. Went through the live site from description to report, and it worked with no errors. Ran Lighthouse on mobile again after the changes: 93 for performance on the home page and 99 on a shared report. One earlier run on the shared report scored 65 while my laptop was busy, so I ran it three more times on its own and got 99 each time. Planned the demo video. Built the price alerts I had left out: once a day the site checks each signed-up bill again, emails people whose bill can go lower, and gives them a link to stop. 111 tests pass.

**Learned:** A number can be correct and still hard to believe. The example bill drops by 98%, because GPT-4o is an old model and its replacement costs far less. All three people I asked said they'd want proof or trust before using a tool like this. Showing the smaller saving that needs no new model is more useful than only showing the big one.

**Stuck on:** Deciding what to do about the 98%. I checked that it follows from the list prices and the model ratings, so I left the maths alone and changed how the page explains it.

**Tomorrow:** Record the demo video, add its link to the README, and add browser tests.

## Day 4 — 2026-12-22

**Hours worked:** 3

**Shipped today:** Fixed the plain-English box giving different numbers for the same text. The prompt now sets typical sizes for each kind of work, and code adds up the lengths instead of the AI. My demo description gave the same numbers 8 times out of 8 on my laptop and 3 out of 3 on the live site. Recorded and edited the demo video and added it to the README. Added 9 browser tests that click through the site in Chrome, written on the evening of 21 December. They now run on GitHub with every push. Checked the project against the assignment again and added the AI's output schema to PROMPTS.md, which was missing. Measured the cost of an AI call again after the prompt change: about $0.0012, in 3.5 to 6.1 seconds. 123 tests pass: 114 for the code and 9 in the browser. Assumption I made: the typical sizes, such as 700 tokens in for a chat message, are my own estimates, so the form marks them as guesses.

**Learned:** Testing something once doesn't show whether it's steady. I had tried 11 descriptions on the real model, but each only once, so I never saw the answers change. Using the site like a visitor showed it straight away.

**Stuck on:** The demo numbers kept changing between recordings. The same text gave bills of $2,182, $2,475 and $847. The bill's maths was right, but the AI was choosing different typical values. Clearer rules made the answers steady, but it still added the lengths up wrong, so I moved that sum into code. The longer prompt then went past the size my $5 daily cap allows for, and a test caught it, so I shortened the prompt.

**Tomorrow:** Check the prices again and try to talk to someone who pays for an API by the token.

## Day 5 — 2026-12-23

**Hours worked:** 4

**Shipped today:** On the evening of 22 December I checked every price again on each provider's own page, including the batch, long-context and caching rates, not just the main table. All 25 models still match, so no numbers changed. The site now says prices were checked on 22 December. Google moved its pricing page to Google AI Studio, so the source link points there now. Added notes for three changes I found: OpenAI now marks GPT-4o, GPT-4o mini and GPT-4.1 as deprecated; Anthropic released Claude Opus 5.6 and Sonnet 5.6 at the same prices as the 5.5 models; and Google lists a new Gemini Hydrogen at the same price as Gemini Helium. 123 tests pass: 114 for the code and 9 in the browser. On 23 December I checked the submission against the assignment and asked D.S. a second round of questions about caching, cheaper models and what would stop him switching. His answers are now in CUSTOMER_CONVERSATIONS.md. Later I ran every check again and tested the live site from description to share link. I fixed two small things: the home page now shows a title and description when its link is shared, and the report says "frontier" instead of "frontier or better". I also found that routing almost never adds to the total for "good enough is fine", and wrote down why in ARCHITECTURE.md.

**Learned:** A price check takes longer than reading the main table. Most of the OpenAI prices sit behind the batch and long-context switches on the page, and Anthropic's batch prices are far down the page, so I had to open each view to be sure.

**Stuck on:** Whether to add the new Claude and Gemini models. Each one needs a benchmark score before the engine can recommend it, and adding them changes "25 models" in the README, the landing copy and the docs. Their prices are the same as models already in the app, so the savings don't change. With two days left I wrote notes instead and kept the 5.5 models, which have scores.

**Tomorrow:** Look again for someone who pays for an API inside their own product, add CRON_SECRET in Vercel, and submit.

## Day 6 — 2026-12-24

**Hours worked:** 2

**Shipped today:** Compared the repo with the submission form and found that DEVLOG.md was missing. Wrote it from the commits and this log, and it says that it was added today. Set CRON_SECRET in Vercel, which the daily price alerts need. Until today it wasn't set, so the live site turned away every daily run and no alert could have been sent. Checked that the live site, the demo video and the public repo all open. No change to the app. 123 tests still pass.

**Learned:** Tests passing doesn't mean a feature is running. The price alerts were tested and deployed on 21 December, but the live site was missing a setting, and nothing on the page showed it. I should have checked the live job on the day I built it.

**Stuck on:** The three people I asked are family and replied in writing, and none of them pays by the token inside a product. I didn't find anyone who does. CUSTOMER_CONVERSATIONS.md says so.

**Tomorrow:** The assignment is due today. Next I'd talk to someone who pays for an API inside their own product, and let visitors compare two models on their own requests.
