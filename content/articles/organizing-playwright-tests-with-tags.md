---
title: Organizing Playwright tests with tags
published: false
publishedAt: 2026-12-01
summary: >-
  A sample draft for trying the editor: how tagging end-to-end tests by feature
  and type keeps a suite fast to run and easy to read.
tags:
  - Playwright
  - TypeScript
---

This is a **sample draft** so you can try the editor. It isn't published, so it never appears on the live site. Edit it, publish it, or delete it.

## Why tag tests?

A growing end-to-end suite gets slow to run and hard to scan. Tags let you run just the tests that matter for a change, like `@smoke` before a deploy.

## Tagging a test

Playwright reads tags from the test details:

```ts
import { expect, test } from "@playwright/test";

test("checkout succeeds", { tag: ["@smoke", "@checkout"] }, async ({ page }) => {
  await page.goto("/cart");
  await page.getByRole("button", { name: "Check out" }).click();
  await expect(page.getByText("Thanks for your order")).toBeVisible();
});
```

Then run only those tests:

```bash
npx playwright test --grep @smoke
```

## What to tag

- **Speed:** `@smoke` for the few tests that must pass on every deploy.
- **Feature:** `@checkout`, `@search`, so a change runs its own area.
- **Status:** `@flaky` while you fix one, so it doesn't block a release.

> Keep the list of tags short and written down. A tag nobody remembers is a tag nobody runs.
