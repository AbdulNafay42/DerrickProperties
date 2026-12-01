import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const routes = ["/", "/products", "/about", "/contact"];

async function scrollThrough(page: Page) {
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 800) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(100);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1200);
}

for (const [label, w, h] of [["desktop", 1440, 900], ["mobile", 390, 844]] as const) {
  for (const route of routes) {
    test(`axe ${label} ${route}`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: w, height: h });
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      await scrollThrough(page);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      const summary = results.violations.map((v) => `${v.impact?.toUpperCase()} ${v.id}: ${v.help} (${v.nodes.length})\n` + v.nodes.slice(0, 4).map((n) => `    ${n.target.join(" ")}  ${(n.failureSummary ?? "").split("\n")[1] ?? ""}`).join("\n"));
      expect(summary, summary.join("\n")).toEqual([]);
    });
  }
}
