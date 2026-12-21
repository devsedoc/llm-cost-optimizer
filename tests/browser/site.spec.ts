import { expect, test, type Page } from "@playwright/test";

/** Answers an API call with a fake reply, and returns the bodies the page sent. */
async function fakeApi(page: Page, path: string, reply: object, status = 200) {
  const sent: unknown[] = [];
  await page.route(path, async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status, json: reply });
  });
  return sent;
}

async function openExampleReport(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Fill in an example" }).click();
  await page.getByRole("link", { name: "See how to cut this bill" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("You could save");
}

let pageErrors: Error[];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error));
  // A test that forgets to fake a call fails, instead of reaching the server.
  await page.route("/api/**", (route) => route.abort());
});

test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

test("adds up the bill while someone types, and keeps the form after a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Model you use now").selectOption("gpt-4o");
  await page.getByLabel("Requests per month").fill("40,000");
  await page.getByLabel("Input tokens per request").fill("3,000");
  await page.getByLabel("Output tokens per request").fill("300");

  // 120M input tokens at $2.50 and 12M output tokens at $10.
  await expect(page.getByRole("status").filter({ hasText: "$" })).toHaveText("$420.00");

  await page.reload();
  await expect(page.getByLabel("Requests per month")).toHaveValue("40,000");
  await expect(page.getByRole("status").filter({ hasText: "$" })).toHaveText("$420.00");
});

test("explains a bad number and leaves it out of the bill", async ({ page }) => {
  await page.goto("/");
  const requests = page.getByLabel("Requests per month");
  await requests.fill("-5");
  await expect(requests).toHaveAttribute("aria-invalid", "true");
  await expect(requests).toHaveAccessibleDescription(/Enter a whole number from 1/);
  await expect(page.getByRole("link", { name: "See how to cut this bill" })).toBeHidden();
});

test("goes from the example to a report with the right savings", async ({ page }) => {
  await openExampleReport(page);
  const report = page.getByRole("main");
  await expect(report).toContainText("of the $768.54 monthly saving");
  await expect(report).toContainText("the other steps would save $327.00 a month");
  await expect(page.getByRole("heading", { name: "What to change" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Use \d: / })).toHaveCount(2);
});

test("fills in the form from a description and marks the guess", async ({ page }) => {
  const sent = await fakeApi(page, "/api/intake", {
    drafts: [
      {
        modelId: "gpt-4o",
        requestsPerMonth: "240,000",
        inputTokens: "1,500",
        outputTokens: "300",
        task: "chat",
        quality: "good-enough",
        repeatedPrefixPercent: "0",
        delayablePercent: "0",
        guessed: ["outputTokens"],
      },
    ],
  });
  await page.goto("/");
  await page.getByLabel("Describe it in your own words").fill("Our chatbot answers 8,000 chats a day on GPT-4o.");
  await page.getByRole("button", { name: "Fill in the form" }).click();

  await expect(page.getByText("1 value is a guess, marked below.")).toBeVisible();
  await expect(page.getByLabel("Requests per month")).toHaveValue("240,000");
  await expect(page.getByLabel("Output tokens per request")).toHaveAccessibleDescription(/Guess, please check/);
  expect(sent).toEqual([{ description: "Our chatbot answers 8,000 chats a day on GPT-4o." }]);
});

test("still works by hand when the AI is down", async ({ page }) => {
  await fakeApi(page, "/api/intake", { error: "unavailable" }, 502);
  await page.goto("/");
  await page.getByLabel("Describe it in your own words").fill("Our chatbot");
  await page.getByRole("button", { name: "Fill in the form" }).click();
  await expect(page.getByText("Couldn't read that right now.")).toBeVisible();

  await page.getByRole("button", { name: "Fill in an example" }).click();
  await expect(page.getByRole("link", { name: "See how to cut this bill" })).toBeVisible();
});

test("creates a share link", async ({ page, baseURL }) => {
  const sent = await fakeApi(page, "/api/reports", { id: "abcdefghijkl" }, 201);
  await openExampleReport(page);
  await page.getByRole("button", { name: "Create a link" }).click();
  await expect(page.getByLabel("Link to this report")).toHaveValue(`${baseURL}/r/abcdefghijkl`);
  expect(sent).toHaveLength(1);
});

test("emails the report once the address is valid", async ({ page }) => {
  const sent = await fakeApi(page, "/api/leads", { emailed: true, path: "/r/abcdefghijkl" }, 201);
  await openExampleReport(page);
  const send = page.getByRole("button", { name: "Send it" });

  await page.getByLabel("Email", { exact: true }).fill("not an email");
  await send.click();
  expect(sent).toHaveLength(0);

  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await send.click();
  await expect(page.getByText("Sent. It can take a minute")).toBeVisible();
  expect(sent).toEqual([expect.objectContaining({ email: "visitor@example.com", wants: "report" })]);
});

test("explains a broken share link", async ({ page }) => {
  await page.goto("/r/broken");
  await expect(page.getByRole("heading", { name: "We can't find that report" })).toBeVisible();
});

test("fits a phone without scrolling sideways", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const sideways = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.goto("/");
  await page.getByRole("button", { name: "Fill in an example" }).click();
  expect(await sideways()).toBe(0);
  await page.getByRole("link", { name: "See how to cut this bill" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("You could save");
  expect(await sideways()).toBe(0);
});
