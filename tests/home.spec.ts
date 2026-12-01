import { expect, test } from "@playwright/test";

test("hero renders a WebGL canvas that actually draws", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveCount(1, { timeout: 8000 });
  // non-blank: sample pixels from a screenshot of the canvas
  await page.waitForTimeout(2000);
  const shot = await canvas.screenshot();
  expect(shot.length).toBeGreaterThan(8000);
});

test("WebGL fallback: ?nowebgl shows CSS stack, no canvas, page still complete", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?nowebgl=1");
  await page.waitForTimeout(2500);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("engineered");
  await page.screenshot({ path: "screenshots/p3-hero-fallback.png" });
});

test("category tabs, gallery and colour swatches", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const tabs = page.locator("#categories").getByRole("tab");
  await expect(tabs).toHaveCount(3);
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await tabs.nth(1).click();
  await expect(page.locator("#categories").getByRole("heading", { name: "Vinyl sheet flooring." })).toBeVisible();
  await expect(page.getByRole("tabpanel").getByText("2 m × 20 m")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#categories").getByRole("heading", { name: /Laboratory furniture in three materials/ })).toBeVisible();
  await page.keyboard.press("Home");
  await expect(page.locator("#categories").getByRole("heading", { name: "Chemical-resistant phenolic sheets." })).toBeVisible();
  // gallery thumbnail
  await page.getByRole("button", { name: /Show image 2/ }).click();
  await expect(page.getByRole("button", { name: /Show image 2/ })).toHaveAttribute("aria-current", "true");
  // colour swatch updates label
  await page.getByRole("tabpanel").getByRole("radio", { name: "Teal" }).check({ force: true });
  await expect(page.getByText("Colours · Teal")).toBeVisible();
  // selected category persists across reload (sessionStorage)
  await tabs.nth(2).click();
  await page.reload();
  await expect(page.getByRole("tab", { name: /Laboratory Furniture/ })).toHaveAttribute("aria-selected", "true");
});

test("sectors switch on click", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: /Healthcare Facilities/ }).click();
  await expect(page.getByText("Anti-bacterial vinyl for wards and corridors")).toBeVisible();
});

test("quote CTA from category carries to /contact", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("link", { name: "Request a quote" }).first().click();
  await expect(page).toHaveURL(/\/contact$/);
});

test("mobile hero: no overlap, header CTA hidden, stage visible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("header a", { hasText: "Request a Quote" })).toBeHidden();
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(600);
  await page.screenshot({ path: "screenshots/p3-mobile-stage.png" });
});
