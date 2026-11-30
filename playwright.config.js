const { defineConfig } = require("@playwright/test");
if (
  process.env.SAADRENT_E2E !== "1" ||
  !process.env.SAADRENT_DEMO_PASSWORD ||
  process.env.SAADRENT_TEST_API_URL !== "http://127.0.0.1:8011/api" ||
  process.env.SAADRENT_TEST_URL !== "http://127.0.0.1:3011"
) {
  throw new Error(
    "Run npm run test:e2e to create isolated test servers and a disposable database.",
  );
}
module.exports = defineConfig({
  testDir: "./tests/e2e",
  timeout: 60000,
  expect: { timeout: 10000 },
  workers: 1,
  reporter: "list",
  use: {
    actionTimeout: 10000,
    baseURL: process.env.SAADRENT_TEST_URL,
    channel: "chrome",
    headless: true,
    viewport: { width: 1488, height: 1056 },
    screenshot: "only-on-failure",
  },
});
