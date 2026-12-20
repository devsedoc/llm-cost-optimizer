import type { ReactNode } from "react";
import { COMMITTED_DISCOUNT, ROUTED_SHARE } from "@/lib/engine";
import { PRICES_URL } from "@/lib/site";

// The same words are in LANDING_COPY.md.
const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "Is my data stored?",
    answer:
      "Not while you fill in the form. Your numbers stay in your browser until you create a link or ask for an email. Then we save the numbers, and anyone with the link can see them. Your email and company are stored separately and never appear on that page. To stop overuse, we also keep a scrambled version of your IP address for a short time. If you use the plain-English box, Google's Gemini reads your text, so leave out anything confidential.",
  },
  {
    question: "How accurate is this?",
    answer: (
      <>
        Your current bill is your usage multiplied by the list price, so it&apos;s as accurate as
        the numbers you enter. The saving is an estimate. It assumes a {COMMITTED_DISCOUNT * 100}%
        discount for committing to a volume. If you say &ldquo;good enough is fine&rdquo;, it also
        assumes {ROUTED_SHARE * 100}% of your requests are easy enough for a smaller model. Every
        price has a source and a date in our{" "}
        <a href={PRICES_URL} className="link">
          public price list
        </a>
        .
      </>
    ),
  },
  {
    question: "Will a cheaper model give worse answers?",
    answer:
      "Sometimes. We compare models by public benchmark scores, and those can't see your work. Run 50 of your own requests through the new model and compare the answers before you switch.",
  },
  {
    question: "Does it work for Copilot, ChatGPT or Claude subscriptions?",
    answer:
      "No. Those charge a price per person, and some add extra charges for heavy use. This tool doesn't cover either. It's for products that call a model through an API and pay by the token.",
  },
  {
    question: "Why is it free?",
    answer:
      "Meterline sells AI capacity at a discount, and some people with large bills will want that. If your saving is small, the report says so and doesn't try to sell you anything.",
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="mt-20 border-t border-line pt-12">
      <h2 id="faq-title" className="text-xl font-medium">
        Questions
      </h2>
      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        {QUESTIONS.map(({ question, answer }) => (
          <div key={question}>
            <h3 className="font-medium">{question}</h3>
            <p className="mt-2 max-w-prose text-pretty text-muted">{answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
