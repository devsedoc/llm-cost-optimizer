import type { Provider } from "./types";

/** The day every price in models.ts was read from the provider's own page. */
export const PRICES_CHECKED_ON = "2026-12-22";

export const PROVIDERS: Provider[] = [
  {
    id: "openai",
    name: "OpenAI",
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
    supportingUrls: [
      "https://developers.openai.com/api/docs/guides/prompt-caching",
    ],
    cache: { minTokens: 1024, lifetimeMinutes: 30 },
    notes: [
      "Cache write is the 30-minute write rate, the cheaper of the two published.",
      "Requests above 272,000 input tokens pay the long-context rate on every token.",
      "No cached batch rate is listed for GPT-4o, GPT-4o mini or GPT-4.1, so the engine applies none.",
      "OpenAI now marks GPT-4o, GPT-4o mini and GPT-4.1 as deprecated. You can still enter them as your current model, and the engine never recommends them.",
    ],
  },
  {
    id: "anthropic",
    name: "Anthropic",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    supportingUrls: [
      "https://platform.claude.com/docs/en/build-with-claude/batch-processing",
      "https://platform.claude.com/docs/en/build-with-claude/prompt-caching",
    ],
    cache: { minTokens: 1024, lifetimeMinutes: 5 },
    notes: [
      "Cache write is the 5-minute write rate.",
      "Batch is 50% off and stacks with caching, so batch cache prices are half the standard ones.",
      "Claude Haiku 5.5 costs more for prompts over 100,000 tokens.",
      "The newest models can cache prefixes from 512 tokens. The engine uses 1,024, and 4,096 for Haiku 4.5.",
      "Claude Opus 5.6 and Sonnet 5.6 are listed at the same prices as Opus 5.5 and Sonnet 5.5. The engine keeps the 5.5 models because they have benchmark scores, so the savings are the same.",
    ],
  },
  {
    id: "google",
    name: "Google Gemini",
    pricingUrl: "https://aistudio.google.com/docs/pricing",
    supportingUrls: [
      "https://aistudio.google.com/docs/caching",
    ],
    cache: { minTokens: 4096, lifetimeMinutes: 5 },
    notes: [
      "From 2027-01-12, cache writes on Gemini 4 models will cost 1.25x the input price. Until then they cost the normal input price.",
      "Gemini 2.5 Flash-Lite cached reads cost the same in batch as in standard.",
      "Hourly cache storage fees on the Flash-Lite models are not modelled.",
      "Gemini 3.6 and 3.8 Flash are left out because their prices double on 2027-01-01.",
      "Gemini Hydrogen is listed at the same prices as Gemini Helium and is not in the engine yet.",
    ],
  },
  {
    id: "mistral",
    name: "Mistral",
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
    supportingUrls: [
      "https://docs.mistral.ai/inference/batch-processing",
      "https://docs.mistral.ai/inference/conversations/advanced/prompt-caching",
    ],
    cache: { minTokens: 64, lifetimeMinutes: 5 },
    notes: [
      "These are global endpoint prices. Regional inference costs 10% more.",
      "No cache lifetime is published. The engine assumes five minutes.",
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    supportingUrls: [
      "https://api-docs.deepseek.com/guides/kv_cache",
    ],
    cache: { minTokens: 1024, lifetimeMinutes: 60 },
    notes: [
      "DeepSeek lists two chat models, so there is no mid-tier entry.",
      "The main price is the peak rate. Off-peak is half of it.",
      "No batch discount is published.",
      "No minimum prefix or exact cache lifetime is published, only 'a few hours to a few days'. The engine assumes 1,024 tokens and one hour.",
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
    cache: { minTokens: 1024, lifetimeMinutes: 120 },
    notes: [
      "Cached input is 50% off, and batch is 50% off.",
      "The two do not stack: batch tokens are billed at the batch rate even on a cache hit.",
      "Only two general-purpose production models have public prices, so there is no mid-tier entry. Qwen3.8-27B is a preview model and Llama is contact-sales.",
    ],
  },
];
