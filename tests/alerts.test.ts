import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/alerts/route";
import * as stopRoute from "@/app/api/alerts/stop/route";
import { ALERTS_PER_RUN, isWorthAnEmail } from "@/lib/alerts";
import { buildReport } from "@/lib/engine";
import { alertRows, line, query, resetDatabase } from "./fake-database";

vi.mock("@neondatabase/serverless", async () => {
  const { query } = await import("./fake-database");
  return { neon: () => query };
});
const sendMail = vi.hoisted(() => vi.fn());
vi.mock("nodemailer", () => ({ createTransport: () => ({ sendMail }) }));

const KEY = "3f2b8c1e-7a4d-4e6f-9b0a-1c2d3e4f5a6b";
const bill = buildReport([line]).optimisedMonthly;
const signUp = (lowest_bill: number | null, changes: object = {}) =>
  alertRows.push({
    id: alertRows.length + 1,
    email: "cto@example.com",
    report_id: "abcdefghijkl",
    lowest_bill,
    stop_key: KEY,
    lines: [line],
    ...changes,
  });
const run = (authorization = "Bearer secret") =>
  GET(new Request("http://localhost/api/alerts", { headers: { authorization } }));

beforeEach(() => {
  resetDatabase();
  sendMail.mockReset();
  vi.stubEnv("SMTP_URL", "smtp://test");
  vi.stubEnv("EMAIL_FROM", "reports@example.com");
  vi.stubEnv("CRON_SECRET", "secret");
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "modelthrift.test");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("GET /api/alerts", () => {
  it("emails someone whose bill can go lower, once", async () => {
    signUp(bill * 2);
    expect(await (await run()).json()).toEqual({ checked: 1, sent: 1, failed: 0 });
    const mail = sendMail.mock.calls[0][0];
    expect(mail.to).toBe("cto@example.com");
    expect(mail.text).toContain("https://modelthrift.test/r/abcdefghijkl");
    expect(mail.text).toContain(`https://modelthrift.test/api/alerts/stop?key=${KEY}`);

    await run();
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("only remembers the bill the first time it sees a sign-up", async () => {
    signUp(null);
    await run();
    expect(alertRows[0].lowest_bill).toBe(bill);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("says nothing when prices rise, and compares with the higher bill from then on", async () => {
    signUp(bill / 2);
    await run();
    expect(alertRows[0].lowest_bill).toBe(bill);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("keeps the old bill after a tiny drop, so small drops add up", async () => {
    signUp(bill * 1.01);
    await run();
    expect(alertRows[0].lowest_bill).toBe(bill * 1.01);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("tries again the next day when an email fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    signUp(bill * 2);
    sendMail.mockRejectedValueOnce(new Error("refused"));
    expect(await (await run()).json()).toMatchObject({ sent: 0, failed: 1 });
    expect(await (await run()).json()).toMatchObject({ sent: 1, failed: 0 });
  });

  it("leaves part of the daily email limit for reports", async () => {
    for (let i = 0; i < ALERTS_PER_RUN + 5; i++) signUp(bill * 2);
    expect(await (await run()).json()).toMatchObject({ sent: ALERTS_PER_RUN });
    expect(await (await run()).json()).toMatchObject({ sent: 5 });
  });

  it("skips a workload it can no longer read", async () => {
    signUp(bill * 2, { lines: [{ ...line, modelId: "retired-model" }] });
    signUp(bill * 2);
    expect(await (await run()).json()).toEqual({ checked: 1, sent: 1, failed: 0 });
  });

  it("lets nobody in without the secret, or when none is set", async () => {
    expect((await run("Bearer wrong!")).status).toBe(401);
    vi.stubEnv("CRON_SECRET", "");
    expect((await run("Bearer ")).status).toBe(401);
    expect(query).not.toHaveBeenCalled();
  });
});

describe("isWorthAnEmail", () => {
  it.each([
    [100, 94, true],
    [100, 96, false], // under 5%
    [4, 3.5, false], // under $1
    [10, 20, false],
  ])("from $%d to $%d: %s", (before, now, expected) => {
    expect(isWorthAnEmail(before, now)).toBe(expected);
  });
});

describe("/api/alerts/stop", () => {
  const url = (key: string) => new Request(`http://localhost/api/alerts/stop?key=${key}`);

  it("removes nobody when the link is only opened", async () => {
    const response = await stopRoute.GET(url(KEY));
    expect(await response.text()).toContain("Stop the emails");
    expect(query).not.toHaveBeenCalled();
  });

  it("removes every alert for that address, and no others, when the button is pressed", async () => {
    signUp(1);
    signUp(1, { stop_key: "another" });
    signUp(1, { stop_key: "other", email: "someone@example.com" });
    expect((await stopRoute.POST(url(KEY))).status).toBe(200);
    expect(alertRows.map((row) => row.email)).toEqual(["someone@example.com"]);
  });

  it("refuses a broken link", async () => {
    expect((await stopRoute.POST(url("nope"))).status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });
});
