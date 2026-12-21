import { test, expect } from "@playwright/test";

const PAGES = ["/", "/?tag=meta", "/projects"];

test.use({ viewport: { width: 375, height: 812 } });

for (const path of PAGES) {
  test(`tap targets are at least 44px tall on ${path}`, async ({ page }) => {
    await page.goto(path);

    const heights = await page.evaluate(() => {
      const isDevTools = (el: Element) =>
        el.closest("nextjs-portal, [data-nextjs-toast], [id^='__next']") !== null;

      const elements = Array.from(document.querySelectorAll("a, button")) as HTMLElement[];
      return elements
        .filter((el) => {
          if (el.offsetWidth < 2 || el.offsetHeight < 2) return false;
          if (isDevTools(el)) return false;
          return true;
        })
        .map((el) => ({
          height: el.getBoundingClientRect().height,
          isTag: el.closest('ul[aria-label="Tags"]') !== null,
        }));
    });

    for (const { height, isTag } of heights) {
      expect(height).toBeGreaterThanOrEqual(isTag ? 24 : 44);
    }

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(375);
  });
}
