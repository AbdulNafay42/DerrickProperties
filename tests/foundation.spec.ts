import { expect, test } from "@playwright/test";

const widths = [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320];
const routes = ["/", "/products", "/about", "/contact"];

for (const w of widths) {
  test(`no overflow / console errors @${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    for (const r of routes) {
      await page.goto(r);
      await page.waitForLoadState("networkidle");
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, `${r} horizontal overflow`).toBeLessThanOrEqual(0);
      const broken = await page.evaluate(() =>
        [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
      );
      expect(broken, `${r} broken images`).toEqual([]);
    }
    await page.goto("/");
    await page.screenshot({ path: `screenshots/foundation-${w}.png` });
    expect(errors).toEqual([]);
  });
}

test("desktop mega menu opens, Escape closes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const btn = page.getByRole("button", { name: "Products" });
  await btn.click();
  await expect(page.locator("#mega-menu")).toBeVisible();
  await page.screenshot({ path: "screenshots/foundation-mega.png" });
  await page.keyboard.press("Escape");
  await expect(page.locator("#mega-menu")).toBeHidden();
});

test("mobile drawer opens, traps focus, closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Site menu" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "screenshots/foundation-drawer.png" });
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await dialog.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(dialog).toBeHidden();
});

test("header turns solid on scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto("/");
  const header = page.locator("header").first();
  await expect(header).toHaveClass(/from-surface/);
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(header).toHaveClass(/backdrop-blur/);
});
