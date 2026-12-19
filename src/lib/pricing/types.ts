export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelRole = "flagship" | "mid" | "smallest";

/** All prices are USD per 1 million tokens. */
export interface TokenPrices {
  input: number;
  output: number;
  /** Price of input tokens read from the cache. Null when no discount is published. */
  cachedInput: number | null;
  /** Price of writing a prefix to the cache. Null when writes cost the normal input price. */
  cacheWrite: number | null;
}

export interface Provider {
  id: ProviderId;
  name: string;
  pricingUrl: string;
  /** Extra official pages that back up the caching or batch rules. */
  supportingUrls: string[];
  /** Shortest prefix the provider will cache, and how long we assume it stays cached. */
  cache: { minTokens: number; lifetimeMinutes: number };
  notes: string[];
}

export interface Model {
  id: string;
  name: string;
  provider: ProviderId;
  /** Null for older models that people still run but we never recommend. */
  role: ModelRole | null;
  price: TokenPrices;
  /** Set when the model needs a longer prefix than the provider's usual minimum. */
  minCacheTokens?: number;
  /** Null when the provider publishes no batch discount. */
  batch: TokenPrices | null;
  /** Higher rates that replace `price` and `batch` above an input-size threshold. */
  longContext?: {
    aboveInputTokens: number;
    price: TokenPrices;
    batch: TokenPrices | null;
  };
  /** Cheaper hours, when the provider has time-of-day pricing. `price` is the peak rate. */
  offPeak?: TokenPrices;
}
