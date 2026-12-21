import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/intake/route";
import { readIntakeReply } from "@/lib/intake";
import { aiBudgetLeft, visitorMay } from "@/lib/limits";
import { MAX_DESCRIPTION_LENGTH, parseDraft } from "@/lib/workload";

vi.mock("@/lib/limits", () => ({
  aiBudgetLeft: vi.fn(async () => true),
  visitorMay: vi.fn(async () => true),
}));

const DESCRIPTION =
  "Our support chatbot runs on GPT-4o and answers about 8,000 chats\n a day. Replies are short.";

const line = {
  modelId: "gpt-4o",
  requests: 8000,
  requestsPer: "day",
  fixedInstructions: { amount: 0, unit: "none" },
  inputTokens: 2500,
  outputTokens: 200,
  task: "chat",
  quality: "good-enough",
  repeatedPrefixPercent: 60,
  delayablePercent: 0,
  quotes: {
    modelId: "GPT-4o",
    requestsPerMonth: "about 8,000 chats a day",
    inputTokens: "",
    outputTokens: "200 tokens each",
    task: "support chatbot",
    quality: "",
    repeatedPrefixPercent: "",
    delayablePercent: "",
  },
};
const reply = (changes: object = {}) => JSON.stringify({ lines: [{ ...line, ...changes }] });

describe("readIntakeReply", () => {
  it("turns a reply into a form row the engine accepts, converting days to months", () => {
    const [draft] = readIntakeReply(reply(), DESCRIPTION)!;
    expect(draft.requestsPerMonth).toBe("240,000");
    expect(parseDraft({ ...draft, id: "a" }).line).toMatchObject({
      modelId: "gpt-4o",
      requestsPerMonth: 240_000,
      inputTokens: 2500,
    });
  });

  it("marks a value as a guess when its quote is empty or isn't in the description", () => {
    const [draft] = readIntakeReply(reply(), DESCRIPTION)!;
    expect(draft.guessed).toEqual([
      "inputTokens",
      "outputTokens", // The model quoted words the visitor never wrote.
      "quality",
      "repeatedPrefixPercent",
      "delayablePercent",
    ]);
  });

  it.each([
    ["a listed model named in full", "modelId", "We run GPT-4o", "GPT-4o", false],
    ["a model that isn't listed", "modelId", "We run Llama 3 70B", "Llama 3 70B", true],
    ["only the brand", "modelId", "We run GPT", "GPT", true],
    ["a skipped word", "requestsPerMonth", "8,000 chats a day.", "8,000 a day", false],
    ["words in another order", "requestsPerMonth", "a day, 8,000 chats", "8,000 a day", true],
    ["an amount from vague words", "repeatedPrefixPercent", "same prompt har baar", "same prompt", true],
    ["waiting described without a number", "delayablePercent", "can wait overnight", "can wait", false],
  ] as const)("handles %s", (_, field, description, quoted, isGuess) => {
    const quotes = { ...line.quotes, [field]: quoted };
    const [draft] = readIntakeReply(reply({ quotes }), description)!;
    expect(draft.guessed!.includes(field)).toBe(isGuess);
  });

  it("adds two pages of instructions to a typical chat and works out the share that repeats", () => {
    const description = "GPT-4o, 8,000 chats a day. Each one sends the same 2-page instructions.";
    const [draft] = readIntakeReply(
      reply({
        inputTokens: 700,
        repeatedPrefixPercent: 50,
        fixedInstructions: { amount: 2, unit: "page" },
        // The digit in this quote must not make the model's 50 look like the visitor's number.
        quotes: { ...line.quotes, repeatedPrefixPercent: "the same 2-page instructions" },
      }),
      description,
    )!;
    // 2 pages x 500 words / 0.75 = 1,333 tokens. 1,333 / (1,333 + 700) = 66%.
    expect(draft).toMatchObject({ inputTokens: "2,033", repeatedPrefixPercent: "66" });
    expect(draft.guessed).toEqual(expect.arrayContaining(["inputTokens", "repeatedPrefixPercent"]));
  });

  it("doesn't add instructions to a total the visitor gave", () => {
    const description = "GPT-4o, 8,000 chats a day, 3,000 tokens each, 2,000 of them instructions.";
    const [draft] = readIntakeReply(
      reply({
        inputTokens: 3000,
        fixedInstructions: { amount: 2000, unit: "token" },
        quotes: { ...line.quotes, inputTokens: "3,000 tokens" },
      }),
      description,
    )!;
    expect(draft).toMatchObject({ inputTokens: "3,000", repeatedPrefixPercent: "67" });
    expect(draft.guessed).not.toContain("inputTokens");
  });

  it("keeps a percentage the visitor gave", () => {
    const description = "GPT-4o, 8,000 chats a day, 2 pages of instructions, 80% of each request repeats.";
    const [draft] = readIntakeReply(
      reply({
        inputTokens: 700,
        repeatedPrefixPercent: 80,
        fixedInstructions: { amount: 2, unit: "page" },
        quotes: { ...line.quotes, repeatedPrefixPercent: "80% of each request repeats" },
      }),
      description,
    )!;
    expect(draft.repeatedPrefixPercent).toBe("80");
    expect(draft.guessed).not.toContain("repeatedPrefixPercent");
  });

  it("accepts a reply that found no workload", () => {
    expect(readIntakeReply('{"lines":[]}', "hello")).toEqual([]);
  });

  it.each([
    ["text that isn't JSON", "Sure! Here is the JSON"],
    ["a cut-off reply", reply().slice(0, 80)],
    ["a made-up model", reply({ modelId: "gpt-99" })],
    ["a number sent as text", reply({ inputTokens: "2500" })],
    ["a percentage over 100", reply({ repeatedPrefixPercent: 140 })],
    ["a missing field", reply({ task: undefined })],
    ["more requests than the form allows", reply({ requests: 1e9 })],
    ["too many lines", JSON.stringify({ lines: Array(7).fill(line) })],
  ])("rejects %s", (_, text) => {
    expect(readIntakeReply(text, DESCRIPTION)).toBeNull();
  });
});

describe("POST /api/intake", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const post = (description: unknown) =>
    POST(
      new Request("http://localhost/api/intake", {
        method: "POST",
        body: JSON.stringify({ description }),
      }),
    );

  function stubGemini(answer: () => Promise<Response>) {
    const gemini = vi.fn<typeof fetch>(answer);
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("DATABASE_URL", "postgres://test");
    vi.stubGlobal("fetch", gemini);
    vi.spyOn(console, "error").mockImplementation(() => {});
    return gemini;
  }
  const interaction = (text: string, status = "completed") => async () =>
    Response.json({
      status,
      steps: [
        { type: "thought", signature: "x" },
        { type: "model_output", content: [{ type: "text", text }] },
      ],
    });

  it("returns form rows when Gemini answers properly", async () => {
    const gemini = stubGemini(interaction(reply()));
    const response = await post(DESCRIPTION);
    expect(response.status).toBe(200);
    expect((await response.json()).drafts).toHaveLength(1);

    const sent = JSON.parse(gemini.mock.calls[0][1]!.body as string);
    expect(sent).toMatchObject({ input: DESCRIPTION, store: false });
  });

  it.each([
    ["Gemini is over its limit", async () => new Response("", { status: 429 })],
    ["the request times out", () => Promise.reject(new DOMException("", "TimeoutError"))],
    ["the reply was cut off", interaction(reply(), "incomplete")],
    ["the reply fails the checks", interaction(reply({ modelId: "gpt-99" }))],
  ])("reports a failure when %s", async (_, answer) => {
    stubGemini(answer);
    expect((await post(DESCRIPTION)).status).toBe(502);
  });

  it.each([
    ["this visitor has used it too often", visitorMay, 429],
    ["the daily budget is used up", aiBudgetLeft, 503],
  ])("doesn't call Gemini when %s", async (_, check, status) => {
    const gemini = stubGemini(interaction(reply()));
    vi.mocked(check).mockResolvedValueOnce(false);
    expect((await post(DESCRIPTION)).status).toBe(status);
    expect(gemini).not.toHaveBeenCalled();
  });

  it("stays off when the limits can't be checked", async () => {
    const gemini = stubGemini(interaction(reply()));
    vi.mocked(visitorMay).mockRejectedValueOnce(new Error("database down"));
    expect((await post(DESCRIPTION)).status).toBe(502);
    expect(gemini).not.toHaveBeenCalled();
  });

  it("says it is unavailable without an API key", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    expect((await post(DESCRIPTION)).status).toBe(503);
  });

  it.each([["", "  ", "x".repeat(MAX_DESCRIPTION_LENGTH + 1), 5, undefined]].flat())(
    "rejects bad input before calling Gemini",
    async (description) => {
      const gemini = stubGemini(interaction(reply()));
      expect((await post(description)).status).toBe(400);
      expect(gemini).not.toHaveBeenCalled();
    },
  );
});
