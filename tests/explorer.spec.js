const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");

const endpoint = "https://api.oq-134b.site/validate-inputs";
const explorer = "/projects/explorer/";
const cards = (page) => page.locator("[data-project]:visible");
const heading = (page, title) => page.getByRole("heading", { name: title, exact: true });

test("submit posts JSON, uses returned filters, and supports share, refresh, Back, and Forward", async ({ page, context }) => {
  let posts = 0;
  await context.route(endpoint, async (route) => {
    const request = route.request();
    expect(request.method()).toBe("POST");
    expect(request.headers()["content-type"]).toBe("application/json");
    expect(request.postDataJSON()).toEqual({ inputs: { topic: "design", type: "coursework" } });
    posts++;
    await new Promise((resolve) => setTimeout(resolve, 300));
    return route.fulfill({ json: { inputs: { topic: "frontend", type: "coursework" } } });
  });
  await page.goto("/projects/");
  await page.getByRole("link", { name: "Try the Project Explorer" }).click();
  await expect(cards(page)).toHaveCount(4);
  await page.getByLabel("Topic", {exact: true}).selectOption("design");
  await page.getByLabel("Project type").selectOption("coursework");
  await page.evaluate(() => { window.explorerDocument = "same document"; });
  await page.getByRole("button", { name: "Show results" }).press("Enter");
  await expect(page.getByRole("status")).toHaveText("Loading results…");
  await expect(heading(page, "Filtered projects")).toBeFocused();
  expect(await page.evaluate(() => window.explorerDocument)).toBe("same document");
  await expect(page).toHaveURL(/\?topic=frontend&type=coursework$/);
  await expect(cards(page)).toHaveCount(2);
  await expect(page.locator("#explorer-summary")).toContainText("Front-end development");
  await expect(page.getByRole("link", { name: "Triton Table" })).toBeVisible();
  const resultUrl = page.url();
  await page.goBack();
  await expect(heading(page, "Choose filters")).toBeVisible();
  await expect(page.getByLabel("Topic", {exact: true})).toHaveValue("design");
  await expect(page.getByLabel("Project type")).toHaveValue("coursework");
  await page.goForward();
  await expect(heading(page, "Filtered projects")).toBeVisible();
  expect(await page.evaluate(() => window.explorerDocument)).toBe("same document");
  await page.reload();
  await expect(cards(page)).toHaveCount(2);
  const shared = await context.newPage();
  await shared.goto(resultUrl);
  await expect(heading(shared, "Filtered projects")).toBeVisible();
  await expect(cards(shared)).toHaveCount(2);
  await shared.getByRole("button", { name: "Edit filters" }).click();
  await expect(shared.getByLabel("Topic", {exact: true})).toHaveValue("frontend");
  await expect(shared.getByLabel("Project type")).toHaveValue("coursework");
  expect(posts).toBe(1);
});

test("blocked request and bad responses keep filters and allow retry; no matches has a clear state", async ({ page }) => {
  let mode = "blocked";
  await page.route(endpoint, (route) => {
    if (mode === "blocked") return route.abort();
    if (mode === "http") return route.fulfill({ status: 400, json: { error: "Test rejection" } });
    if (mode === "malformed") return route.fulfill({ json: { inputs: { topic: "other", type: "personal" } } });
    return route.fulfill({ json: route.request().postDataJSON() });
  });
  await page.goto(explorer);
  await page.getByLabel("Topic", {exact: true}).selectOption("design");
  await page.getByLabel("Project type").selectOption("personal");
  for (const failure of ["blocked", "http", "malformed"]) {
    mode = failure;
    await page.getByRole("button", { name: /^(Show results|Try again)$/ }).click();
    await expect(page.getByRole("status")).toContainText("Your filters are still selected");
    await expect(page.getByLabel("Topic", {exact: true})).toHaveValue("design");
    await expect(page.getByLabel("Project type")).toHaveValue("personal");
  }
  mode = "success";
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(heading(page, "Filtered projects")).toBeVisible();
  await expect(cards(page)).toHaveCount(0);
  await expect(page.getByText(/No projects match these filters/)).toBeVisible();
  await page.getByRole("button", { name: "Edit filters" }).click();
  await expect(page.getByLabel("Topic", {exact: true})).toBeFocused();
  await expect(page.getByLabel("Project type")).toHaveValue("personal");
});

test("invalid shared filter does not run a request; narrow screens and themes pass axe", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "light" });
  let posts = 0;
  await page.route(endpoint, (route) => { posts++; return route.abort(); });
  await page.goto(explorer + "?topic=invalid&type=personal");
  await expect(page.getByRole("status")).toContainText("unknown filter");
  await expect(cards(page)).toHaveCount(4);
  expect(posts).toBe(0);
  for (const theme of ["dark", "light"]) {
    await page.getByRole("button", { name: `Switch to ${theme} theme` }).click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

test("with scripts off, all case studies and normal links still work", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:8080" + explorer + "?topic=automation&type=personal");
    await expect(page.getByText(/Interactive filters need JavaScript/)).toBeVisible();
    await expect(page.getByLabel("Topic", {exact: true})).toBeHidden();
    await expect(cards(page)).toHaveCount(4);
    await page.getByRole("link", { name: "Wilds Bot" }).click();
    await expect(heading(page, "Wilds Bot")).toBeVisible();
  } finally { await context.close(); }
});
