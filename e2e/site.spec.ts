import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const colorScheme of ["dark", "light"] as const) {
  for (const path of ["/", "/projects"]) {
    test(`${path} has no WCAG 2.2 AA violations (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test("home shows the essentials on the first screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Andrew Goldstein" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Get in touch" })).toBeVisible();
  await expect(page.getByRole("link", { name: /GitHub/ }).first()).toBeVisible();
});

test("skip link is the first focusable element", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

test("theme toggle switches and remembers the theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("content is visible without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Skills" })).toBeVisible();
  await expect(page.getByText("Playwright", { exact: true }).first()).toBeVisible();
  await context.close();
});

test("archive filters by type", async ({ page }) => {
  await page.goto("/projects");
  await page.getByRole("button", { name: /Games/ }).click();
  await expect(page.getByRole("status")).toHaveText("4 projects shown");
  await expect(page.getByRole("cell", { name: /QA Automation Suite/ })).toHaveCount(0);
});

test("unknown pages return 404", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
});

test("nothing scrolls horizontally at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/", "/projects"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test.describe("articles stay hidden until one is published", () => {
  // The only article in the repo is the sample draft.
  test("no Articles link in the nav", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('header a[href="/articles"]')).toHaveCount(0);
  });

  test("the articles list returns 404", async ({ page }) => {
    const response = await page.goto("/articles");
    expect(response?.status()).toBe(404);
  });

  test("a draft's page shows the not-found page, not the draft", async ({ page }) => {
    // Unknown article URLs stream the not-found page (with noindex); the 404 status
    // applies from the second visit, once it's cached. The draft never renders.
    await page.goto("/articles/organizing-playwright-tests-with-tags");
    await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    await expect(page.getByText("Organizing Playwright tests with tags")).toHaveCount(0);
  });
});
