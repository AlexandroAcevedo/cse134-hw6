const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");

test("Triton Table showcase works on a narrow screen with keyboard and no JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:8080/projects/triton-table/");
    await page.getByRole("link", { name: "Jump to the showcase" }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#showcase$/);
    const showcase = page.getByRole("region", { name: "Triton Table showcase" });
    await expect(showcase.getByRole("img").first()).toBeVisible();
    await expect(showcase.getByRole("img").first()).toHaveJSProperty("complete", true);
    expect(await showcase.getByRole("img").first().evaluate((img) => img.naturalWidth)).toBe(1320);
    await showcase.getByText("See a restaurant profile").focus();
    await page.keyboard.press("Space");
    await expect(showcase.getByRole("img", { name: /FANFAN’s profile/ })).toBeVisible();
    await showcase.getByRole("link", { name: "Open full-size FANFAN profile screenshot" }).click();
    await expect(page).toHaveURL(/triton-profile\.webp$/);
    await page.goBack();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});

test("Wilds Bot showcase calculates preview payouts, not real rewards", async ({ page }) => {
  await page.goto("/projects/wilds-bot/");
  const showcase = page.getByRole("region", { name: "Wilds Bot showcase" });
  await expect(showcase.getByText(/never connects to Discord/)).toBeVisible();
  await expect(showcase.locator("#quest-xp")).toHaveText("1,000 XP");
  await expect(showcase.locator("#quest-gp")).toHaveText("200 GP");
  const level = showcase.getByLabel("Character level");
  await level.focus();
  await page.keyboard.press("End");
  await expect(showcase.locator("#quest-gp")).toHaveText("800 GP");
  await level.focus();
  await page.keyboard.press("Tab");
  const double = showcase.getByRole("checkbox", { name: "Double Rewards Weekend" });
  await expect(double).toBeFocused();
  await page.keyboard.press("Space");
  await expect(showcase.locator("#quest-xp")).toHaveText("8,000 XP");
  await expect(showcase.locator("#quest-gp")).toHaveText("1,600 GP");
  await expect(showcase.locator("#quest-stars")).toHaveText("2 stars");
  await expect(showcase.getByRole("status")).toContainText("Level 20");
  await page.keyboard.press("Space");
  await expect(showcase.locator("#quest-gp")).toHaveText("800 GP");
});

test("Wilds Bot keeps a readable example without scripts", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:8080/projects/wilds-bot/");
    await expect(page.getByText("1,000 XP")).toBeVisible();
    await expect(page.getByLabel("Character level")).toBeHidden();
    await expect(page.getByRole("heading", { name: "How the roleplay tracker works" })).toBeVisible();
  } finally { await context.close(); }
});

test("both showcases pass automated accessibility checks in light and dark", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: "light" });
  for (const project of ["triton-table", "wilds-bot"]) {
    await page.goto(`/projects/${project}/`);
    for (const theme of ["dark", "light"]) {
      await page.getByRole("button", { name: `Switch to ${theme} theme` }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  }
});
