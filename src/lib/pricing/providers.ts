import type { Provider } from "./types";

/** The day every price in models.ts was read from the provider's own page. */
export const PRICES_CHECKED_ON = "2026-12-19";

export const PROVIDERS: Provider[] = [
  {
    id: "openai",
    name: "OpenAI",
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    supportingUrls: [],
    notes: [
      "Cache write is the 30-minute write rate, the cheaper of the two published.",
      "Requests above 272,000 input tokens pay the long-context rate on every token.",
      "No cached batch rate is listed for GPT-4o, GPT-4o mini or GPT-4.1, so the engine applies none.",
    ],
  },
  {
    id: "anthropic",
    name: "Anthropic",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    supportingUrls: [
      "https://platform.claude.com/docs/en/build-with-claude/batch-processing",
    ],
    notes: [
      "Cache write is the 5-minute write rate.",
      "Batch is 50% off and stacks with caching, so batch cache prices are half the standard ones.",
      "Claude Haiku 5.5 costs more for prompts over 100,000 tokens.",
    ],
  },
  {
    id: "google",
    name: "Google Gemini",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    supportingUrls: [],
    notes: [
      "From 2027-01-12, cache writes on Gemini 4 models will cost 1.25x the input price. Until then they cost the normal input price.",
      "Gemini 2.5 Flash-Lite cached reads cost the same in batch as in standard.",
      "Hourly cache storage fees on the Flash-Lite models are not modelled.",
      "Gemini 3.6 and 3.8 Flash are left out because their prices double on 2027-01-01.",
    ],
  },
  {
    id: "mistral",
    name: "Mistral",
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    supportingUrls: ["https://docs.mistral.ai/inference/batch-processing"],
    notes: ["These are global endpoint prices. Regional inference costs 10% more."],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    supportingUrls: [],
    notes: [
      "DeepSeek lists two chat models, so there is no mid-tier entry.",
      "The main price is the peak rate. Off-peak is half of it.",
      "No batch discount is published.",
    ],
  },
  {
    id: "groq",
    name: "Groq (open-weight models)",
    pricingUrl: "https://console.groq.com/docs/models",
    supportingUrls: [
      "https://console.groq.com/docs/prompt-caching",
      "https://console.groq.com/docs/batch",
    ],
    notes: [
      "Cached input is 50% off, and batch is 50% off.",
      "The two do not stack: batch tokens are billed at the batch rate even on a cache hit.",
      "Only two general-purpose production models have public prices, so there is no mid-tier entry. Qwen3.8-27B is a preview model and Llama is contact-sales.",
    ],
  },
];
