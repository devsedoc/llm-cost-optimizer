import { writeFileSync } from "node:fs";
import { renderPrompts } from "../src/lib/intake.ts";
import { MODELS } from "../src/lib/pricing/models.ts";
import { PRICES_CHECKED_ON, PROVIDERS } from "../src/lib/pricing/providers.ts";
import { renderPricingSources } from "../src/lib/pricing/sources-doc.ts";
import { renderModelTiers } from "../src/lib/tiers.ts";

writeFileSync(
  "PRICING_SOURCES.md",
  renderPricingSources(PROVIDERS, MODELS, PRICES_CHECKED_ON),
);
writeFileSync("MODEL_TIERS.md", renderModelTiers());
writeFileSync("PROMPTS.md", renderPrompts());
