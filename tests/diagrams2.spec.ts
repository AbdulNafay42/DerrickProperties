import { expect, test, type Page } from "@playwright/test";

const go = (page: Page) => page.evaluate(() => document.getElementById("diagrams")?.scrollIntoView({ block: "start", behavior: "instant" }));

async function open(page: Page, tab: string) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await go(page);
  const d = page.locator("#diagrams");
  if (tab) await d.getByRole("tab", { name: tab }).click();
  return d;
}

test("seven diagram tabs are present", async ({ page }) => {
  const d = await open(page, "");
  await expect(d.getByRole("tab")).toHaveCount(7);
});

test("colour range diagram: 10 named colours drive the configurator, 14 shown as open slots", async ({ page }) => {
  const d = await open(page, "Colour range");
  await expect(d.getByRole("radio")).toHaveCount(10);
  await expect(d.getByText("14 more advertised, not yet named")).toBeVisible();
  await d.locator("label").filter({ has: page.locator("input[name=diagram-colour][value=teal]") }).click();
  await expect(d.getByRole("img", { name: "Teal phenolic swatch photograph" })).toBeVisible();
  await page.evaluate(() => document.getElementById("configurator")?.scrollIntoView({ block: "start", behavior: "instant" }));
  await expect(page.locator("#configurator").getByRole("link", { name: "Request a sample of Teal" })).toBeVisible();
});

test("use-case diagram: zones highlight in the schematic", async ({ page }) => {
  const d = await open(page, "Where it's used");
  await expect(d.getByRole("img", { name: /Highlighted: Lab worktops/ })).toBeVisible();
  await d.locator("label").filter({ hasText: "Fume hood linings" }).click();
  await expect(d.getByRole("img", { name: /Highlighted: Fume hood linings/ })).toBeVisible();
  await d.locator("label").filter({ hasText: "Wet areas" }).click();
  await expect(d.getByRole("img", { name: /Highlighted: Wet areas/ })).toBeVisible();
  await expect(d.getByText("Research facilities")).toBeVisible();
});

test("roll planner: strips, roll metres and rolls follow the room size (2 m x 20 m roll)", async ({ page }) => {
  const d = await open(page, "Roll planner");
  const w = d.getByLabel("Room width");
  const l = d.getByLabel("Room length");
  await w.fill("8");
  await l.fill("12");
  const stat = (label: string) => d.locator("dl > div").filter({ hasText: label }).locator("dd");
  await expect(stat("Strips")).toHaveText("4");
  await expect(stat("Roll metres")).toHaveText("48");
  await expect(stat("Rolls of 20 m")).toContainText("3");
  await w.fill("9");
  await l.fill("25");
  await expect(stat("Strips")).toHaveText("5"); // ceil(9 / 2)
  await expect(stat("Roll metres")).toHaveText("125");
  await expect(stat("Rolls of 20 m")).toContainText("7"); // ceil(125 / 20)
  await expect(d.getByRole("img", { name: /5 strips of the 2 metre wide roll/ })).toBeVisible();
  await expect(d.getByText(/Indicative only/).first()).toBeVisible();
});

test("furniture range diagram: published counts and breakdown", async ({ page }) => {
  const d = await open(page, "Furniture range");
  await expect(d.getByText("laboratory furniture products")).toBeVisible();
  await expect(d.locator("span.numeral").first()).toHaveText("45");
  await d.getByRole("button", { name: /Accessories/ }).click();
  await expect(d.getByText(/24 of 45 products \(53% of the range\)/)).toBeVisible();
  await d.getByRole("button", { name: /P\.P/ }).click();
  await expect(d.getByText(/3 of 45 products/)).toBeVisible();
});

test("hero: large 3D stage with the headline overlaid on wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const canvas = page.locator("section[aria-labelledby=hero-title] canvas");
  await expect(canvas).toHaveCount(1, { timeout: 10000 });
  const box = (await canvas.boundingBox())!;
  expect(box.width).toBeGreaterThan(1100); // full-bleed stage, not a small side panel
  expect(box.height).toBeGreaterThan(650);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const h1 = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
  expect(h1.x + h1.width).toBeLessThan(box.x + box.width * 0.62); // headline stays in the left part of the stage
});
