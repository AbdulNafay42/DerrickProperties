import { expect, test, type Page } from "@playwright/test";

const go = (page: Page) => page.evaluate(() => document.getElementById("diagrams")?.scrollIntoView({ block: "start", behavior: "instant" }));

test("cross-section diagram follows thickness and edge, and stays in sync with the configurator", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await go(page);
  const d = page.locator("#diagrams");
  await expect(d.getByRole("tab", { name: "Sheet cross-section" })).toHaveAttribute("aria-selected", "true");
  const svg = d.getByRole("img", { name: /Cross-section of a 12 millimetre phenolic sheet/ });
  await expect(svg).toBeVisible();
  await expect(svg).toContainText("Flat edge");

  await d.locator("#diagram-thickness").fill("19");
  await expect(d.getByRole("img", { name: /Cross-section of a 19 millimetre/ })).toBeVisible();
  await expect(d.locator("svg[role=img] text").filter({ hasText: "19 mm" })).toBeVisible();

  // pick a thickness from the same-scale bars
  await d.getByRole("button", { name: "Set thickness to 6 millimetres" }).click();
  await expect(d.getByRole("img", { name: /Cross-section of a 6 millimetre/ })).toBeVisible();

  // edge profile
  await d.locator("label").filter({ has: page.locator("input[name=diagram-edge][value=round]") }).click();
  await expect(d.getByRole("img", { name: /with a round edge/ })).toBeVisible();
  await expect(d.locator("svg[role=img]")).toContainText("Round edge");

  // the 3D configurator shares the same state (colour/edge/thickness)
  await page.evaluate(() => document.getElementById("configurator")?.scrollIntoView({ block: "start", behavior: "instant" }));
  await expect(page.locator("#configurator output")).toContainText("6");
  await expect(page.locator("#configurator").getByRole("radio", { name: "Round edge" })).toBeChecked();
  await page.screenshot({ path: "screenshots/diagram-sync.png" });
});

test("flooring build diagram: construction toggle and real-pattern fill", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await go(page);
  const d = page.locator("#diagrams");
  await d.getByRole("tab", { name: "Flooring build" }).click();
  await expect(d.getByRole("button", { name: /Homogeneous/ })).toHaveAttribute("aria-pressed", "true");
  await expect(d.getByText(/Homogeneous through-colour sheet/)).toBeVisible();
  await d.getByRole("button", { name: /Heterogeneous/ }).click();
  await expect(d.getByRole("button", { name: /Heterogeneous/ })).toHaveAttribute("aria-pressed", "true");
  await expect(d.getByText(/Heterogeneous multi-layer vinyl/)).toBeVisible();
  await d.locator("label").filter({ has: page.getByRole("radio", { name: "Terrazzo 02" }) }).first().click();
  await expect(d.getByRole("radio", { name: "Terrazzo 02" })).toBeChecked();
  await expect(d.getByText("2.0 mm").first()).toBeVisible();
});

test("process diagram: steps are selectable and described", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await go(page);
  const d = page.locator("#diagrams");
  await d.getByRole("tab", { name: "Enquiry to site" }).click();
  await expect(d.getByRole("list", { name: "From enquiry to site" }).getByRole("listitem")).toHaveCount(4);
  await d.getByRole("button", { name: /Fabrication & Quality Control/ }).click();
  await expect(d.getByText(/strict quality standards/)).toBeVisible();
  await expect(d.getByRole("button", { name: /Fabrication/ })).toHaveAttribute("aria-pressed", "true");
});

test("diagram tabs are keyboard operable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await go(page);
  const d = page.locator("#diagrams");
  await d.getByRole("tab", { name: "Sheet cross-section" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(d.getByRole("tab", { name: "Colour range" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(d.getByRole("tab", { name: "Enquiry to site" })).toHaveAttribute("aria-selected", "true");
});

test("diagram is legible on a phone: labels render at readable size, no overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await go(page);
  const d = page.locator("#diagrams");
  const size = await d.locator("svg[role=img] text").filter({ hasText: "Solid core" }).evaluate((el) => {
    const t = el as SVGTextElement;
    const r = t.getBoundingClientRect();
    return r.height;
  });
  expect(size).toBeGreaterThanOrEqual(11);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: "screenshots/diagram-390.png" });
});
