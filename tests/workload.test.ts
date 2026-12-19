import { describe, expect, it } from "vitest";
import { blankDraft, editDraft, parseDraft, readSavedDrafts, type Draft } from "@/lib/workload";

const filled: Draft = {
  ...blankDraft("a"),
  requestsPerMonth: "40,000",
  inputTokens: "3000",
  outputTokens: "300",
};

describe("parseDraft", () => {
  it("turns a filled form into a line, allowing commas", () => {
    const { line } = parseDraft(filled);
    expect(line).toMatchObject({ requestsPerMonth: 40_000, inputTokens: 3000, modelId: "gpt-6.2-sol" });
    expect(line).not.toHaveProperty("id");
  });

  it("reports only the empty number fields on a new line", () => {
    const { errors } = parseDraft(blankDraft("a"));
    expect(Object.keys(errors!).sort()).toEqual([
      "inputTokens",
      "outputTokens",
      "requestsPerMonth",
    ]);
  });

  it.each([
    ["requestsPerMonth", "-5"],
    ["requestsPerMonth", "1.5"],
    ["inputTokens", "lots"],
    ["inputTokens", "2000000"],
    ["repeatedPrefixPercent", "101"],
    ["modelId", "gpt-99"],
  ])("rejects %s = %s", (field, value) => {
    expect(parseDraft({ ...filled, [field]: value }).errors).toHaveProperty(field);
  });
});

describe("editDraft", () => {
  it("removes the guess mark from the edited field only", () => {
    const draft: Draft = { ...filled, guessed: ["inputTokens", "outputTokens"] };
    const edited = editDraft(draft, "inputTokens", "500");
    expect(edited).toMatchObject({ inputTokens: "500", guessed: ["outputTokens"] });
  });
});

describe("readSavedDrafts", () => {
  it("restores what was saved", () => {
    expect(readSavedDrafts(JSON.stringify([filled]))).toEqual([filled]);
  });

  it.each([null, "", "not json", "[]", '[{"id":"a"}]'])("ignores bad data: %s", (json) => {
    expect(readSavedDrafts(json)).toBeNull();
  });
});
