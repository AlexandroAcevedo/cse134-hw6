const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const route = "**/repos/AlexandroAcevedo/cse134-hw5/commits?**";
const url = "/projects/portfolio-capstone/";
const fixtures = ["<img src=x onerror=alert(1)>", "Add shared footer", "Improve keyboard focus"].map((message, i) => ({
  sha: String(i + 1).repeat(40), commit: { message, committer: { date: "2026-12-01T00:00:00Z" } },
}));

test("mobile layout, ordinary navigation, and keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  expect(await skip.evaluate((link) => getComputedStyle(link).outlineStyle)).toBe("solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await page.getByRole("navigation").getByRole("link", { name: "Projects" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
  await page.getByRole("link", { name: "Triton Table" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Triton Table");
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("keyboard, API success, escaped data, preference, failure and retry", async ({ page }) => {
  let mode = "loading";
  await page.route(route, async (request) => {
    if (mode === "network") return request.abort();
    if (mode === "http") return request.fulfill({ status: 404, json: { message: "Not Found" } });
    if (mode === "malformed") return request.fulfill({ json: { items: [] } });
    if (mode === "loading") await new Promise((resolve) => setTimeout(resolve, 350));
    return request.fulfill({ json: fixtures });
  });
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Projects" }).click();
  await page.getByRole("link", { name: "Portfolio Capstone" }).click();
  const panel = page.locator("build-history");
  await page.getByLabel("Show", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("button")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(panel.getByRole("status")).toContainText("Loading");
  await expect(panel.getByRole("listitem")).toHaveCount(1);
  await expect(panel.getByRole("link")).toHaveText(fixtures[0].commit.message);
  await expect(panel.locator("img")).toHaveCount(0);
  await page.getByLabel("Show", { exact: true }).focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(panel.getByRole("listitem")).toHaveCount(3);
  await page.reload();
  await expect(page.getByLabel("Show", { exact: true })).toHaveValue("3");
  mode = "network";
  await panel.getByRole("button", { name: "Load recent changes" }).click();
  await expect(panel.getByRole("status")).toContainText("Couldn’t load");
  mode = "success";
  await panel.getByRole("button", { name: "Try again" }).click();
  await expect(panel.getByRole("listitem")).toHaveCount(3);
  for (const failure of ["http", "malformed"]) {
    mode = failure;
    await panel.getByRole("button").click();
    await expect(panel.getByRole("status")).toContainText("previous results are still shown");
    await expect(panel.getByRole("listitem")).toHaveCount(3);
  }
});

test("theme applies to widget and automated accessibility checks pass in both themes", async ({ page }) => {
  await page.route(route, (request) => request.fulfill({ json: fixtures }));
  await page.emulateMedia({ colorScheme: "light" });
  for (const path of ["/", "/projects/", "/about/", "/experience/", "/contact/", url]) {
    await page.goto(path);
    if (path === url) await page.getByRole("button", { name: "Load recent changes" }).click();
    for (const theme of ["dark", "light"]) {
      await page.getByRole("button", { name: `Switch to ${theme} theme` }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  }
});

test("JavaScript disabled: project index, detail, and GitHub fallback work", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    await page.goto("http://localhost:8080/");
    await page.getByRole("navigation").getByRole("link", { name: "Projects" }).click();
    await page.getByRole("link", { name: "Portfolio Capstone" }).click();
    await expect(page.getByRole("heading", { name: "What I built" })).toBeVisible();
    await expect(page.getByText("If the live list is unavailable", { exact: false })).toBeVisible();
    await expect(page.getByRole("link", { name: "Browse the full HW5 source history on GitHub" }))
      .toHaveAttribute("href", /github\.com\/AlexandroAcevedo\/cse134-hw5\/commits\/main/);
    await page.getByRole("link", { name: "All projects" }).click();
    await expect(page).toHaveURL(/\/projects\/$/);
  } finally { await context.close(); }
});

test("live GitHub request succeeds from the portfolio", async ({ page }) => {
  test.skip(!process.env.TEST_LIVE_API, "Set TEST_LIVE_API=1 to test the external GitHub API");
  page.on("requestfailed", (request) => {
    if (request.url().startsWith("https://api.github.com/")) console.warn(request.failure()?.errorText);
  });
  await page.goto(url);
  const panel = page.locator("build-history");
  await panel.getByRole("button", { name: "Load recent changes" }).click();
  await expect(panel.getByRole("listitem")).toHaveCount(1, { timeout: 12000 });
});

test("Kurimanju’s mug works with taps and the keyboard and respects reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const mug = page.getByRole("button", { name: "Tap Kurimanju’s mug" });
  await mug.click();
  const status = page.locator(".mascot").getByRole("status");
  await expect(status).toHaveText("Cheers! Kurimanju raises his mug.");
  await mug.focus();
  await page.keyboard.press("Space");
  await expect(status).toHaveText("Sip… Kurimanju takes a little drink.");
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Haaah! Kurimanju lets out a satisfied sigh.");
  await mug.click();
  await expect(status).toHaveText("Fresh foam! Kurimanju is ready for another round.");
  await expect(page.locator(".mascot img")).toHaveCSS("animation-name", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
