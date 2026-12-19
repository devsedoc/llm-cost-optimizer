import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/pricing/models";
import { PRICES_CHECKED_ON, PROVIDERS } from "@/lib/pricing/providers";
import { renderPrompts } from "@/lib/intake";
import { renderPricingSources } from "@/lib/pricing/sources-doc";
import { renderModelTiers } from "@/lib/tiers";

describe("pricing data", () => {
  it("has a flagship and a smallest model for all six providers", () => {
    expect(PROVIDERS).toHaveLength(6);
    for (const provider of PROVIDERS) {
      const roles = MODELS.filter((m) => m.provider === provider.id).map((m) => m.role);
      expect(roles, provider.name).toContain("flagship");
      expect(roles, provider.name).toContain("smallest");
    }
  });

  it("uses each model id once", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("never prices cached or batch tokens at or above the normal rate", () => {
    for (const { name, price, batch } of MODELS) {
      expect(price.cachedInput ?? 0, name).toBeLessThan(price.input);
      if (!batch) continue;
      expect(batch.input, name).toBeLessThan(price.input);
      expect(batch.output, name).toBeLessThan(price.output);
    }
  });

  it("does not stack batch and caching discounts on Groq", () => {
    const groq = MODELS.filter((m) => m.provider === "groq");
    expect(groq.length).toBeGreaterThan(0);
    for (const model of groq) {
      expect(model.batch?.cachedInput, model.name).toBeNull();
    }
  });

  it("matches the generated Markdown files", () => {
    const read = (file: string) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
    expect(read("PRICING_SOURCES.md")).toBe(
      renderPricingSources(PROVIDERS, MODELS, PRICES_CHECKED_ON),
    );
    expect(read("MODEL_TIERS.md")).toBe(renderModelTiers());
    expect(read("PROMPTS.md")).toBe(renderPrompts());
  });
});
