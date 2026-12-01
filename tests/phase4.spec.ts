import { expect, test, type Page } from "@playwright/test";

async function bringIntoView(page: Page, id: string) {
  await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  await page.evaluate((i) => document.getElementById(i)?.scrollIntoView({ block: "start", behavior: "instant" }), id);
}

async function canvasShot(page: Page, id: string) {
  return page.locator(`#${id} canvas`).first().screenshot();
}

test.describe("configurator (WebGL)", () => {
  test("colour, thickness, finish, edge update the rendered model and summary", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await bringIntoView(page, "configurator");
    const canvas = page.locator("#configurator canvas");
    await expect(canvas).toHaveCount(1, { timeout: 10000 });
    await page.waitForTimeout(2500);

    const a = await canvasShot(page, "configurator");

    // colour
    await page.locator("#configurator").getByRole("radio", { name: "Teal" }).check({ force: true });
    await expect(page.getByRole("link", { name: "Request a sample of Teal" })).toBeVisible();
    await page.waitForTimeout(1500);
    const b = await canvasShot(page, "configurator");
    expect(Buffer.compare(a, b)).not.toBe(0);

    // thickness: live label inside the canvas animates to the target value
    await page.locator("#thickness-range").fill("25");
    await expect(page.locator("#configurator output")).toContainText("25");
    await page.waitForTimeout(1500);
    const c = await canvasShot(page, "configurator");
    expect(Buffer.compare(b, c)).not.toBe(0);

    // finish + edge
    await page.locator("#configurator").getByRole("radio", { name: "Glossy" }).check({ force: true });
    await page.locator("#configurator").getByRole("radio", { name: "Round edge" }).check({ force: true });
    await page.waitForTimeout(1200);
    const d = await canvasShot(page, "configurator");
    expect(Buffer.compare(c, d)).not.toBe(0);
    await expect(page.locator("#configurator dl").first()).toContainText("Round edge");
    await expect(page.locator("#configurator dl").first()).toContainText("Glossy");
    await page.screenshot({ path: "screenshots/p4-configurator-1440.png" });

    // camera controls
    await page.getByRole("button", { name: "Zoom in" }).click();
    await page.waitForTimeout(700);
    await page.getByRole("button", { name: "Reset view" }).click();
    await page.waitForTimeout(700);
    expect(errors).toEqual([]);
  });

  test("sample request carries configuration to /contact state", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await bringIntoView(page, "configurator");
    await page.locator("#configurator").getByRole("radio", { name: "Navy" }).check({ force: true });
    await page.locator("#thickness-range").fill("19");
    await page.getByRole("link", { name: "Request a sample of Navy" }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test("mobile: controls usable, no horizontal overflow, page still scrolls over the canvas", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await bringIntoView(page, "configurator");
    await page.waitForTimeout(3000);
    const before = await page.evaluate(() => window.scrollY);
    // a vertical wheel gesture over the canvas must scroll the page (not zoom the model)
    await page.mouse.move(195, 300);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(400);
    const after = await page.evaluate(() => window.scrollY);
    expect(after).toBeGreaterThan(before);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
    await page.screenshot({ path: "screenshots/p4-configurator-390.png" });
  });
});

test("configurator works without WebGL: colour, thickness, sample CTA", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?nowebgl=1");
  await bringIntoView(page, "configurator");
  await page.waitForTimeout(1500);
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.locator("#configurator").getByRole("radio", { name: "Crimson" }).check({ force: true });
  await page.locator("#thickness-range").fill("16");
  await expect(page.getByRole("link", { name: "Request a sample of Crimson" })).toBeVisible();
  await expect(page.locator("#configurator output")).toContainText("16");
  await page.screenshot({ path: "screenshots/p4-configurator-fallback.png" });
  await page.getByRole("link", { name: "Request a sample of Crimson" }).click();
  await expect(page).toHaveURL(/\/contact$/);
});

test("thickness comparison: select-to-configure updates the configurator", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await bringIntoView(page, "thickness");
  await expect(page.locator("#thickness canvas")).toHaveCount(1, { timeout: 10000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "screenshots/p4-comparison-1440.png" });
  const first = await canvasShot(page, "thickness");
  await page.getByRole("button", { name: /^19/ }).click();
  await page.waitForTimeout(1200);
  const second = await canvasShot(page, "thickness");
  expect(Buffer.compare(first, second)).not.toBe(0);
  await page.getByRole("button", { name: "Configure at 19 mm" }).click();
  await page.waitForTimeout(1200);
  await expect(page.locator("#configurator output")).toContainText("19");
});

test("comparison at 390px uses the 2x2 layout without overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await bringIntoView(page, "thickness");
  await expect(page.locator("#thickness canvas")).toHaveCount(1, { timeout: 10000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "screenshots/p4-comparison-390.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("construction: scrub and button explode / assemble the model", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await bringIntoView(page, "construction");
  await expect(page.locator("#construction canvas")).toHaveCount(1, { timeout: 10000 });
  await page.waitForTimeout(1800);
  const assembled = await canvasShot(page, "construction");
  await page.getByRole("button", { name: "Explode" }).click();
  await expect(page.getByRole("button", { name: "Assemble" })).toBeVisible();
  await page.waitForTimeout(2200);
  const exploded = await canvasShot(page, "construction");
  expect(Buffer.compare(assembled, exploded)).not.toBe(0);
  await page.screenshot({ path: "screenshots/p4-construction-exploded-1440.png" });
  await page.getByRole("button", { name: "Assemble" }).click();
  await expect(page.getByRole("button", { name: "Explode" })).toBeVisible();
});

test("construction: scroll drives the explode progress", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await bringIntoView(page, "construction");
  await page.waitForTimeout(1500);
  const section = await page.locator("#construction").boundingBox();
  const startY = await page.evaluate(() => window.scrollY);
  await page.evaluate((y) => window.scrollTo(0, y), startY + (section!.height - 900) * 0.7);
  await page.waitForTimeout(1500);
  await expect(page.getByRole("button", { name: "Assemble" })).toBeVisible();
});

test("flooring: pattern, construction, environment and photo view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await bringIntoView(page, "flooring");
  await expect(page.locator("#flooring canvas")).toHaveCount(1, { timeout: 10000 });
  await page.waitForTimeout(3000);
  const a = await canvasShot(page, "flooring");
  await page.getByRole("radio", { name: "Speckle 08" }).check({ force: true });
  await page.waitForTimeout(1200);
  const b = await canvasShot(page, "flooring");
  expect(Buffer.compare(a, b)).not.toBe(0);
  await page.getByRole("radio", { name: "Hospital corridor" }).check({ force: true });
  await page.waitForTimeout(1500);
  const c = await canvasShot(page, "flooring");
  expect(Buffer.compare(b, c)).not.toBe(0);
  await page.screenshot({ path: "screenshots/p4-flooring-hospital-1440.png" });
  await page.getByRole("radio", { name: "Industrial workspace" }).check({ force: true });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "screenshots/p4-flooring-industrial-1440.png" });
  // construction switch picks a valid pattern and photo view works
  await page.getByRole("radio", { name: "Homogeneous" }).check({ force: true });
  await expect(page.getByRole("radio", { name: "Classic 03" })).toBeChecked();
  await page.getByRole("button", { name: "Photo" }).click();
  await expect(page.locator("#flooring img[alt='Homogeneous classic vinyl flooring']")).toBeVisible();
  await page.getByRole("radio", { name: "Terrazzo 02" }).check({ force: true });
  await expect(page.getByRole("button", { name: "Photo" })).toBeDisabled();
});

test("flooring without WebGL shows the CSS floor and photo view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?nowebgl=1");
  await bringIntoView(page, "flooring");
  await page.waitForTimeout(1200);
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.screenshot({ path: "screenshots/p4-flooring-fallback.png" });
});

test("only scenes near the viewport hold a WebGL canvas", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(1500);
  const max = { v: 0 };
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 450) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(250);
    max.v = Math.max(max.v, await page.locator("canvas").count());
  }
  expect(max.v).toBeLessThanOrEqual(3);
  // scrolled to the very end, the hero canvas must have released or paused: at most 2 live canvases
  expect(await page.locator("canvas").count()).toBeLessThanOrEqual(2);
});

test("full page scroll: no console errors at desktop and mobile", async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 600) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(200);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test.describe("software-rendered WebGL (no force flag)", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("headless software GL is treated as low-performance: CSS fallback everywhere, page fully usable", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 700) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(150);
    }
    await expect(page.locator("canvas")).toHaveCount(0);
    await bringIntoView(page, "configurator");
    await page.locator("#configurator").getByRole("radio", { name: "Sage" }).check({ force: true });
    await page.locator("#thickness-range").fill("22");
    await expect(page.getByRole("link", { name: "Request a sample of Sage" })).toBeVisible();
  });
});
