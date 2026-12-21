import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:3100";

export default defineConfig({
  testDir: "tests/browser",
  forbidOnly: Boolean(process.env.CI),
  // Uses the Chrome that is already installed, on this laptop and on GitHub's machines.
  use: { ...devices["Desktop Chrome"], channel: "chrome", baseURL: url, trace: "retain-on-failure" },
  webServer: {
    command: "npm run build && npm run start -- --port 3100",
    url,
    timeout: 180_000,
    // Made-up settings, so every part of the page shows but nothing real can be reached.
    // They win over .env.local.
    env: {
      GEMINI_API_KEY: "test",
      DATABASE_URL: "postgres://test:test@db.invalid/test",
      SMTP_URL: "smtp://mail.invalid",
      EMAIL_FROM: "test@example.com",
    },
  },
});
