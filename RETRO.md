# Retrospective

## 1. The hardest bug

The plain-English box marks any value the AI guessed, so the visitor knows what to check. On the first live test, some of those marks were wrong.

One test description said "Llama 3 70B on Groq". Llama isn't in my price list, so the AI picked GPT-OSS 120B, which is fine. But the form showed it as the visitor's own choice, with no guess mark. Someone could have read a whole report about a model they don't use.

The prompt was the obvious suspect, because the AI seemed to be ignoring an instruction. But the prompt already said to leave the quote empty after swapping a model, and the AI had quoted "Llama" anyway.

So the real problem was the code that checks the quote. It only asked whether the quoted words were somewhere in the visitor's text. "Llama" was, so the check passed. The AI had quoted real words that proved the wrong thing.

The fix was to make the code ask a better question: do these words name the model that was chosen? "Llama" doesn't name GPT-OSS 120B, so it's now marked as a guess.

The same test showed the opposite mistake. Someone wrote "about 8,000 chats a day", the AI quoted "8,000 a day", and a number they had given was marked as a guess. The code now allows skipped words if the rest are in order.

It was hard because nothing crashed. All 62 tests passed, because my fake replies were better behaved than the real AI.

## 2. A decision I reversed

I started with a report that led with one number: what you could save in a year. It's the number people would share, so I wanted nothing next to it.

I changed that on Day 3. While taking screenshots for the README, the example showed a $780 bill dropping to $11.46. That's 98%, and it looked like a bug. It wasn't. The example uses GPT-4o, which is old and expensive, and the replacement costs a small fraction of the price.

But correct and believable are different things. I had asked three people what would make them trust a tool that says "you can save 40%". One wanted a trial on real work, one wanted savings their team could check, and one would look for reviews first. If 40% needs proof, 98% looks like a scam.

The maths stayed the same. Limiting how far the tool can downgrade a model would make the number look nicer, but it would hide a real saving.

Instead, the report now splits the saving. In the example, $749.40 of the $768.54 depends on changing models, so it says to test that first. It also shows that $327 a month is possible without changing models at all. That smaller number is the one a careful engineer can act on this week.

The big number is still at the top. It just isn't alone any more.

## 3. How the intake prompt evolved

The first version already had the main idea: the AI reads, and the code does the maths. It reports "8,000" and "day", and the code works out the month. For every value it must also copy the words that prove it, so the form can mark guesses.

That version was only tested with fake replies. On Day 2 I ran it on the real Gemini model with 11 descriptions.

This one broke it:

> same system prompt har baar

It's Hinglish for "the same system prompt every time". The AI understood it, which was good. It then filled in 80% as the share of text that repeats, and quoted those words as proof. But nobody had said 80%. The number was invented and the form showed it as a fact.

The prompt already told it to leave the quote empty for vague words. I could have written that more strictly, or added examples. I didn't, because a stricter prompt only makes the mistake rarer. I wanted it to be impossible.

So the fix is one rule in code: an amount only counts as stated if the quote has a digit in it. "har baar" has no digit, so the 80% is now marked as a guess.

What evolved most was how much I trust its answer. The wording only changed on Day 4, when the same description gave three different bills. The prompt now sets the typical sizes, and code does one more sum the AI kept getting wrong. It still sometimes marks a real value as a guess, when the AI rewords its quote. I accept that, because checking a correct number costs a few seconds and trusting a wrong one ruins the report.

## 4. How I used AI tools

I used Claude Code for most of this project. It wrote most of the code and the tests, and the first drafts of these documents. Gemini is used inside the app, only to turn a description into form fields.

I decided what to build next, chose between options such as the itemised bill design, set up the accounts, found the three people to ask and reviewed the results.

**What I didn't trust it with:**

- **Passwords and keys.** I typed every key into the settings file myself and never pasted one into the chat.
- **The customer conversations.** The answers come from three real people. Every quote was compared with their original messages.
- **The maths, on its word alone.** One full example was worked out by hand and is now a test. The calculator was also broken on purpose in three ways, to check that the tests would notice. They did.

**When it was wrong.** At the end of Day 1 the code was on GitHub, but the build log wasn't. The tool had left it for me to finish and moved on. I noticed the next day and had it committed then, which is why the Day 1 entry was committed on 20 December. After that I made it a rule: the log is written and committed every day.

It also told me to create a Resend account for sending email. After I had made one, the tool checked again and found that without my own domain, Resend would only deliver to me. We switched to Gmail.

The lesson is the same both times: check that a thing really happened, and don't just read that it did.

## 5. Self-rating

- **Discipline: 7/10.** I worked every day so far and kept an honest log, but I did too much on Day 2 and committed the first log a day late.
- **Code quality: 7/10.** The calculator is typed, well tested and separate from the page, but the browser tests came last and cover only Chrome.
- **Design sense: 7/10.** The itemised bill makes the cost easy to understand, but I needed a second look to see that the headline saving wasn't believable.
- **Problem-solving: 7/10.** I fixed the AI's false claims with a rule in code and not a longer prompt, but I only found them once I tested with the real model.
- **Product thinking: 6/10.** I changed the product because of what people told me, but I asked three relatives who use coding tools, and I should have found people who pay for an API first.

These ratings matter less to me than one lesson: I tested the maths on Day 1 and the idea on Day 2. Next time I'd talk to people before writing any code, because two of the three conversations showed me something wrong with a page I had already built.
