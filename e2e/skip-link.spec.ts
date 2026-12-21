import { test, expect } from "@playwright/test";

const PAGES = ["/", "/projects"];

for (const path of PAGES) {
  test(`skip link focuses main content on ${path}`, async ({ page }) => {
    await page.goto(path);

    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toHaveText("Skip to content");
    await expect(focused).toBeVisible();

    await page.keyboard.press("Enter");
    const activeId = await page.evaluate(() => document.activeElement?.id);
    expect(activeId).toBe("main");
  });
}
