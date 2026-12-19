import type { Model, TokenPrices } from "./types";

/** Keeps the table below readable: input, output, cached input, cache write. */
function usd(
  input: number,
  output: number,
  cachedInput: number | null = null,
  cacheWrite: number | null = null,
): TokenPrices {
  return { input, output, cachedInput, cacheWrite };
}

export const MODELS: Model[] = [
  // OpenAI
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    role: "flagship",
    price: usd(8, 40, 0.4, 10),
    batch: usd(4, 20, 0.2, 5),
    longContext: {
      aboveInputTokens: 272_000,
      price: usd(16, 60, 0.8, 20),
      batch: usd(8, 30, 0.4, 10),
    },
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    role: "mid",
    price: usd(2, 10, 0.1, 2.5),
    batch: usd(1, 5, 0.05, 1.25),
    longContext: {
      aboveInputTokens: 272_000,
      price: usd(4, 15, 0.2, 5),
      batch: usd(2, 7.5, 0.1, 2.5),
    },
  },
  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "openai",
    role: "mid",
    price: usd(1, 5, 0.05, 1.25),
    batch: usd(0.5, 2.5, 0.025, 0.625),
    longContext: {
      aboveInputTokens: 272_000,
      price: usd(2, 7.5, 0.1, 2.5),
      batch: usd(1, 3.75, 0.05, 1.25),
    },
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    role: "smallest",
    price: usd(0.1, 0.5, 0.01, 0.125),
    batch: usd(0.05, 0.25, 0.005, 0.0625),
    longContext: {
      aboveInputTokens: 272_000,
      price: usd(0.2, 0.75, 0.02, 0.25),
      batch: usd(0.1, 0.375, 0.01, 0.125),
    },
  },
  {
    id: "gpt-4.1",
    name: "GPT-4.1",
    provider: "openai",
    role: null,
    price: usd(2, 8, 0.5),
    batch: usd(1, 4),
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    role: null,
    price: usd(2.5, 10, 1.25),
    batch: usd(1.25, 5),
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o mini",
    provider: "openai",
    role: null,
    price: usd(0.15, 0.6, 0.075),
    batch: usd(0.075, 0.3),
  },

  // Anthropic
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "anthropic",
    role: "flagship",
    price: usd(8, 40, 0.2, 10),
    batch: usd(4, 20, 0.1, 5),
  },
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "anthropic",
    role: "mid",
    price: usd(4, 20, 0.2, 5),
    batch: usd(2, 10, 0.1, 2.5),
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "anthropic",
    role: "mid",
    price: usd(2, 10, 0.1, 2.5),
    batch: usd(1, 5, 0.05, 1.25),
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    role: "smallest",
    price: usd(0.1, 0.5, 0.01, 0.125),
    batch: usd(0.05, 0.25, 0.005, 0.0625),
    longContext: {
      aboveInputTokens: 100_000,
      price: usd(0.5, 2.5, 0.05, 0.625),
      batch: usd(0.25, 1.25, 0.025, 0.3125),
    },
  },
  {
    id: "claude-sonnet-4-6",
    name: "Claude Sonnet 4.6",
    provider: "anthropic",
    role: null,
    price: usd(3, 15, 0.3, 3.75),
    batch: usd(1.5, 7.5, 0.15, 1.875),
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    provider: "anthropic",
    role: null,
    minCacheTokens: 4096,
    price: usd(1, 5, 0.1, 1.25),
    batch: usd(0.5, 2.5, 0.05, 0.625),
  },

  // Google
  {
    id: "gemini-4-carbon",
    name: "Gemini Carbon",
    provider: "google",
    role: "flagship",
    price: usd(4, 20, 0.2),
    batch: usd(2, 10, 0.1),
  },
  {
    id: "gemini-4-neon",
    name: "Gemini Neon",
    provider: "google",
    role: "mid",
    price: usd(3, 15, 0.15),
    batch: usd(1.5, 7.5, 0.075),
  },
  {
    id: "gemini-helium",
    name: "Gemini Helium",
    provider: "google",
    role: "mid",
    price: usd(1.5, 7.5, 0.075),
    batch: usd(0.75, 3.75, 0.0375),
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "google",
    role: "smallest",
    price: usd(0.3, 2.5, 0.03),
    batch: usd(0.15, 1.25, 0.015),
  },
  {
    id: "gemini-2.5-flash-lite",
    name: "Gemini 2.5 Flash-Lite",
    provider: "google",
    role: null,
    price: usd(0.1, 0.4, 0.01),
    batch: usd(0.05, 0.2, 0.01),
  },

  // Mistral
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    role: "flagship",
    price: usd(0.7, 2.1, 0.07),
    batch: usd(0.35, 1.05, 0.035),
  },
  {
    id: "mistral-5-flash",
    name: "Mistral 5 Flash",
    provider: "mistral",
    role: "mid",
    price: usd(0.21, 0.6, 0.025),
    batch: usd(0.105, 0.3, 0.0125),
  },
  {
    id: "mistral-5-nano",
    name: "Mistral 5 Nano",
    provider: "mistral",
    role: "smallest",
    price: usd(0.105, 0.3, 0.0125),
    batch: usd(0.0525, 0.15, 0.00625),
  },

  // DeepSeek
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    role: "flagship",
    price: usd(1.32, 3.96, 0.044),
    batch: null,
    offPeak: usd(0.66, 1.98, 0.022),
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    role: "smallest",
    price: usd(0.3, 1.2, 0.006),
    batch: null,
    offPeak: usd(0.15, 0.6, 0.003),
  },

  // Open-weight models hosted by Groq
  {
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B",
    provider: "groq",
    role: "flagship",
    price: usd(0.33, 0.71, 0.165),
    batch: usd(0.165, 0.355),
  },
  {
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B",
    provider: "groq",
    role: "smallest",
    price: usd(0.17, 0.36, 0.085),
    batch: usd(0.085, 0.18),
  },
];
