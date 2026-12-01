import { test } from "@playwright/test";
const sections = ["top", "categories", "configurator", "thickness", "construction", "flooring", "furniture", "featured", "sectors", "support"];
for (const [w, h] of [[1024, 768], [768, 1024], [390, 844], [320, 640]] as const) {
  test(`section screens @${w}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    for (const id of sections) {
      await page.evaluate((i) => (i === "top" ? window.scrollTo(0, 0) : document.getElementById(i)?.scrollIntoView({ block: "start", behavior: "instant" })), id);
      await page.waitForTimeout(id === "top" ? 3500 : 2800);
      await page.screenshot({ path: `screenshots/s${w}-${sections.indexOf(id)}-${id}.png` });
    }
  });
}
