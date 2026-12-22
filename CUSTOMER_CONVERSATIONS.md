# Customer conversations

I asked three people the same ten questions on 19 and 20 December 2026. All three are family, so they had a reason to be kind. They replied in writing. On 23 December I asked D.S. a second round of questions. These weren't the live 10 to 15 minute calls I'd want, and only D.S. got follow-up questions. Quotes are copied from their messages. All three agreed to be quoted, and I've left out company names.

**None of them clearly matches the user I built this for**, who pays for a model by the token inside a product. All three described coding tools. Finding someone who does match is the first thing I'd do next.

## 1. V.B., backend developer (my brother)

- **Company:** early-stage startup, Series A
- **AI spend:** $20 a month, on an individual plan
- **Uses it for:** coding and debugging, mostly with Claude Opus

V.B. picked the model on quality alone: "These models deliver the best results for coding-related tasks." The price is fixed, so there is no bill to worry about. What can run out is the plan's usage limit.

> "Cost reduction isn't a major concern since I use an individual plan."

> "I've improved my prompting techniques to optimize usage and avoid exhausting Claude's limits unnecessarily."

I asked what would make a "you can save 40%" claim believable. The answer wasn't about the maths:

> "I'll first check user reviews and feedback before considering whether to use it."

**Most surprising:** V.B. already does what my tool recommends, which is sending less to the model, but to stay under a limit and not to save money. I had assumed that people who care about tokens care about cost.

**What it changed:** it ruled out a group I might have aimed at. GTM.md now says the tool is not for people on a personal plan, and the FAQ says so too. The reviews answer is a problem I haven't solved. I have no real users to quote, so the page shows no testimonials and links to the source of every price instead.

## 2. K.S., software engineer (my sister)

- **Company:** large enterprise, where she works through a services firm
- **AI spend:** paid by the company. She didn't know the team's total, and pointed to GitHub's list price of $19 to $39 per person a month
- **Uses it for:** coding, debugging, understanding codebases and documentation, through GitHub Copilot

I expected a per-person plan to mean a predictable bill. It didn't:

> "During a busy development cycle, our team's usage costs went above expectations."

Her team was using advanced models for large codebase questions and repeated debugging. They moved routine questions to cheaper models and kept the advanced ones for hard problems. It helped, "although we haven't measured the exact savings yet."

She had the strictest test for a 40% claim:

> "The 40% should be net savings after the tool's fees, with results our team can independently verify."

She gave a rough guess for requests and tokens, then said she had no confirmed figures.

**Most surprising:** a per-person plan can still produce a surprise bill. My FAQ said the opposite, that using fewer tokens doesn't change the price.

**What it changed:** I corrected that FAQ answer. It now says some plans charge extra for heavy use, and that this tool doesn't cover them. Her team's fix, cheaper models for routine work, is the same as the routing step in the cost engine, so I know a real team does it.

## 3. D.S., head of engineering (my brother)

- **Company:** growth stage, 80 to 100 people, 15 to 20 of them engineers
- **AI spend:** ₹65,000 to ₹70,000 a month for the engineering team, "excluding AI infrastructure costs". About ₹50,000 of that is tool subscriptions and ₹15,000 to ₹20,000 is direct API use
- **Uses it for:** coding, architecture, documentation, QA automation and more, with Claude, GPT models, Claude Code, Codex and Cursor

He is the only one of the three who knew what a whole team spends. His surprise came in a November cost review, "when Claude alone accounted for nearly 90% of our AI tool expenditure."

> "We track monthly expenditure but lack consolidated visibility into token consumption and cost per task across providers."

To believe a 40% claim he'd want "a pilot using our actual workloads, transparent calculations and measurable savings".

**Follow-up on 23 December.** I asked him the questions again, mainly the ones about caching and cheaper models. The team doesn't plan caching or batch: "Most of our usage is through ready-made tools, so we don't control those settings directly." He'd move "documentation, basic test cases, simple code and summaries" to a cheaper model and keep "architecture, hard debugging and complex coding on the stronger models." What would stop a switch: "Data privacy concerns, weaker output, slower replies, integration effort, vendor lock-in, and unclear savings calculations."

**Most surprising:** the head of engineering can see the bill but not the tokens behind it.

**What it changed:** the form now tells people who don't know their token numbers how to work them out from their provider's usage page. The follow-up showed that only the ₹15,000 to ₹20,000 of direct API use is something this tool can work on. The subscriptions are outside it, and I haven't changed the product for that.

## What I'd take from all three

- **Nobody had measured their savings.** Two had tried to cut costs, and neither could say by how much.
- **Nobody could give me confirmed token numbers**, which is what my form needs most.
- **I asked the wrong people first.** I asked who I knew, not who has the problem. Next I'd find three people who pay OpenAI or Anthropic for a product they run, and talk to them live.
