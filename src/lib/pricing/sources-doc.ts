import type { Model, Provider, TokenPrices } from "./types";

function priceLines(label: string, prices: TokenPrices, source: string): string[] {
  const lines = [
    `- ${label}: input $${prices.input} / output $${prices.output} per 1M tokens — ${source}`,
  ];
  if (prices.cachedInput !== null) {
    const write = prices.cacheWrite ?? prices.input;
    lines.push(
      `- ${label}, prompt caching: write $${write} / read $${prices.cachedInput} per 1M tokens — ${source}`,
    );
  }
  return lines;
}

function modelLines(model: Model, source: string): string[] {
  const variants: [string, TokenPrices | null | undefined][] = [
    [model.name, model.price],
    [`${model.name} (batch)`, model.batch],
    [`${model.name} (off-peak)`, model.offPeak],
  ];
  if (model.longContext) {
    const above = `over ${model.longContext.aboveInputTokens.toLocaleString("en-US")} input tokens`;
    variants.push(
      [`${model.name} (${above})`, model.longContext.price],
      [`${model.name} (batch, ${above})`, model.longContext.batch],
    );
  }
  return variants.flatMap(([label, prices]) =>
    prices ? priceLines(label, prices, source) : [],
  );
}

/** Builds PRICING_SOURCES.md from the data the engine uses, so the two can't disagree. */
export function renderPricingSources(
  providers: Provider[],
  models: Model[],
  checkedOn: string,
): string {
  const sections = providers.map((provider) => {
    const source = `${provider.pricingUrl} — checked ${checkedOn}`;
    const prices = models
      .filter((model) => model.provider === provider.id)
      .flatMap((model) => modelLines(model, source));
    const notes = [
      `Caching needs a repeated prefix of at least ${provider.cache.minTokens.toLocaleString("en-US")} tokens. The engine assumes it stays cached for ${provider.cache.lifetimeMinutes} minutes.`,
      ...provider.notes,
      ...provider.supportingUrls.map((url) => `Also checked: ${url}`),
    ].map((note) => `- ${note}`);
    return [`## ${provider.name}`, "", ...prices, "", "Notes:", "", ...notes, ""].join("\n");
  });

  return [
    "# Pricing sources",
    "",
    "Every price the cost engine uses, in USD per 1 million tokens. `npm run docs` generates this file from `src/lib/pricing`, and a test fails if the two drift apart.",
    "",
    ...sections,
  ].join("\n");
}
