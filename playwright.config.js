const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.js",
  use: {
    baseURL: "http://localhost:8080",
    proxy: process.env.BROWSER_TEST_PROXY
      ? { server: process.env.BROWSER_TEST_PROXY, bypass: "localhost,127.0.0.1" }
      : undefined,
    ignoreHTTPSErrors: process.env.BROWSER_TEST_TRUST_PROXY === "1",
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: {
    command: "node tests/serve.cjs",
    url: "http://localhost:8080",
    reuseExistingServer: false,
  },
});
