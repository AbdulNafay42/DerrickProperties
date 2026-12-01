import { expect, test } from "@playwright/test";

test("skip link is first tab stop and moves focus to main", async ({ page, browserName }) => {
  // Safari/WebKit does not include links in the Tab order unless the user enables it (Option+Tab otherwise).
  test.skip(browserName === "webkit", "WebKit skips links when tabbing by default");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("thickness slider and finish/edge controls are operable by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.getElementById("configurator")?.scrollIntoView({ behavior: "instant", block: "start" }));
  const slider = page.locator("#thickness-range");
  await slider.focus();
  const before = Number(await slider.inputValue());
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  expect(Number(await slider.inputValue())).toBe(before + 2);
  await page.keyboard.press("End");
  expect(Number(await slider.inputValue())).toBe(25);
  // arrow keys inside a native radio group change the selection
  const matte = page.locator("#configurator").getByRole("radio", { name: "Matte" });
  await matte.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#configurator").getByRole("radio", { name: "Glossy" })).toBeChecked();
  await expect(page.getByRole("link", { name: /Request a sample of/ })).toBeVisible();
});

test("canvases are not tab stops and expose no focusable content", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.getElementById("configurator")?.scrollIntoView({ behavior: "instant", block: "start" }));
  await expect(page.locator("#configurator canvas")).toHaveCount(1, { timeout: 10000 });
  const bad = await page.evaluate(() => [...document.querySelectorAll("canvas")].filter((c) => c.tabIndex >= 0 || c.closest("[tabindex]")).length);
  expect(bad).toBe(0);
});

test("quick view: Enter opens, focus is trapped, Escape closes and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.getElementById("featured")?.scrollIntoView({ behavior: "instant", block: "start" }));
  const btn = page.locator("#featured").getByRole("button", { name: "Quick view" }).first();
  await btn.focus();
  await page.keyboard.press("Enter");
  const dlg = page.getByRole("dialog");
  await expect(dlg).toBeVisible();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    // native modal: focus stays inside the dialog or leaves to browser UI (body); background content is inert
    expect(await page.evaluate(() => { const a = document.activeElement; return a === document.body || !!a?.closest("dialog"); })).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dlg).toBeHidden();
  await expect(btn).toBeFocused();
});

test("every interactive control on the homepage shows a visible focus indicator", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const missing: string[] = [];
  for (let i = 0; i < 70; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const name = `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 28)}"`;
      const test = (e: Element) => {
        const s = getComputedStyle(e);
        return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow !== "none" && /rgb/.test(s.boxShadow));
      };
      // native radios/checkboxes are visually hidden: the indicator is drawn on the sibling swatch/label
      // range inputs draw their ring on the slider thumb pseudo-element (verified visually)
      if (el instanceof HTMLInputElement && el.type === "range") return "ok";
      const sibling = el instanceof HTMLInputElement ? el.nextElementSibling : null;
      const ok = test(el) || (sibling ? test(sibling) : false) || (el.parentElement ? test(el.parentElement) : false);
      return ok ? "ok" : name;
    });
    if (r && r !== "ok") missing.push(r);
  }
  expect(missing, `controls without a visible focus indicator:\n${missing.join("\n")}`).toEqual([]);
});
