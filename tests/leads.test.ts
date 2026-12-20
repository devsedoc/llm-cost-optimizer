import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/leads/route";
import { reportEmail } from "@/lib/email";
import { leads, line, query, reports, resetDatabase } from "./fake-database";

vi.mock("@neondatabase/serverless", async () => {
  const { query } = await import("./fake-database");
  return { neon: () => query };
});
const sendMail = vi.hoisted(() => vi.fn());
vi.mock("nodemailer", () => ({ createTransport: () => ({ sendMail }) }));

const lead = {
  wants: "report",
  email: "cto@example.com",
  company: " Acme ",
  role: "",
  monthlySpend: "",
  website: "",
  lines: [line],
};
const post = (changes: object = {}) =>
  POST(
    new Request("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({ ...lead, ...changes }),
    }),
  );

beforeEach(() => {
  resetDatabase();
  sendMail.mockReset();
  vi.stubEnv("SMTP_URL", "smtp://test");
  vi.stubEnv("EMAIL_FROM", "reports@example.com");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/leads", () => {
  it("saves the details and emails a link to the report", async () => {
    const response = await post();
    const { emailed, path } = await response.json();
    expect(emailed).toBe(true);

    const reportId = path.replace("/r/", "");
    expect(reports.get(reportId)).toEqual([line]);
    expect(leads).toEqual([[reportId, "report", "cto@example.com", "Acme", null, null]]);
    expect(sendMail.mock.calls[0][0].to).toBe("cto@example.com");
    expect(sendMail.mock.calls[0][0].text).toContain(`http://localhost${path}`);
  });

  it("keeps the details and still gives the link when the email fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    sendMail.mockRejectedValue(new Error("refused"));
    const response = await post();
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ emailed: false, path: expect.stringMatching(/^\/r\//) });
    expect(leads).toHaveLength(1);
  });

  it("drops a bot that fills in the hidden field, without telling it", async () => {
    expect((await post({ website: "http://spam" })).status).toBe(201);
    expect(query).not.toHaveBeenCalled();
    expect(sendMail).not.toHaveBeenCalled();
  });

  it.each([
    ["a bad email", { email: "nope" }],
    ["two addresses in one field", { email: "a@b.com, c@d.com" }],
    ["an unknown spend band", { monthlySpend: "lots" }],
    ["a very long company name", { company: "x".repeat(101) }],
    ["no workload", { lines: [] }],
  ])("refuses %s", async (_, changes) => {
    expect((await post(changes)).status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  it("stops after five in an hour", async () => {
    for (let use = 1; use <= 5; use++) expect((await post()).status).toBe(201);
    expect((await post()).status).toBe(429);
    expect(sendMail).toHaveBeenCalledTimes(5);
  });
});

describe("reportEmail", () => {
  it("doesn't promise a saving to someone who is already efficient", () => {
    const small = { ...line, modelId: "mistral-5-nano" };
    const { subject, text } = reportEmail({ wants: "price-alert", lines: [small] }, "http://x/r/1");
    expect(subject).toBe("You're on the list for AI price drops");
    expect(text).not.toContain("could");
  });
});
