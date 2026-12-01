import { expect, test, type Page } from "@playwright/test";

const go = (page: Page, id: string) =>
  page.evaluate((i) => document.getElementById(i)?.scrollIntoView({ block: "start", behavior: "instant" }), id);

test.describe("quote form", () => {
  test("validation: errors, focus, counter, accessible messages", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/contact");
    const submit = page.getByRole("button", { name: /Submit enquiry/ });
    await submit.click();
    await expect(page.locator("form [role=alert]")).toContainText("these 4 fields");
    await expect(page.getByLabel(/Full name/)).toBeFocused();
    await expect(page.getByLabel(/Full name/)).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Enter your full name.").first()).toBeVisible();

    await page.getByLabel(/Full name/).fill("A. Tester");
    await page.getByLabel(/^Email/).fill("not-an-email");
    await page.getByLabel(/^Email/).blur();
    await expect(page.getByText(/Enter a valid email address/).first()).toBeVisible();
    await page.getByLabel(/^Email/).fill("a.tester@example.com");

    await page.getByLabel(/^Phone/).fill("12");
    await page.getByLabel(/^Phone/).blur();
    await expect(page.getByText(/Enter a valid phone number/).first()).toBeVisible();
    await page.getByLabel(/^Phone/).fill("+92 300 1234567");

    await page.getByLabel(/Project details/).fill("short");
    await page.getByLabel(/Project details/).blur();
    await expect(page.getByText(/at least 10 characters/).first()).toBeVisible();
    await expect(page.getByText("5/1000")).toBeVisible();
    await page.getByLabel(/Project details/).fill("Fit-out of a 6-bench chemistry lab, Karachi.");
    await page.screenshot({ path: "screenshots/p5-contact-validation-1440.png" });
  });

  test("autofill-style burst: several fields set in one tick are all kept", async ({ page }) => {
    await page.goto("/contact");
    // wait until React has hydrated the form (events dispatched before that are not part of this scenario)
    await page.waitForFunction(() => { const el = document.querySelector("form input"); return !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber")); });
    // Browser autofill dispatches input events for many fields before React re-renders.
    await page.evaluate(() => {
      const set = (label: RegExp, value: string) => {
        const input = [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input,textarea")].find((el) => label.test(document.querySelector(`label[for="${el.id}"]`)?.textContent ?? ""));
        if (!input) throw new Error("field not found " + label);
        const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      };
      set(/Full name/, "A. Tester");
      set(/Company/, "Test Labs");
      set(/^Email/, "a.tester@example.com");
      set(/^Phone/, "+92 300 1234567");
    });
    await expect(page.getByLabel(/Full name/)).toHaveValue("A. Tester");
    await expect(page.getByLabel(/Company/)).toHaveValue("Test Labs");
    await expect(page.getByLabel(/^Email/)).toHaveValue("a.tester@example.com");
    await page.getByLabel(/Product category/).selectOption("flooring");
    await page.getByLabel(/Project details/).fill("Corridor flooring for a 40-bed ward.");
    await page.getByRole("button", { name: /Submit enquiry/ }).click();
    await expect(page.getByRole("heading", { name: "Enquiry prepared." })).toBeVisible();
  });

  test("valid submit shows demo confirmation and makes no outbound POST", async ({ page }) => {
    const posts: string[] = [];
    page.on("request", (r) => r.method() === "POST" && posts.push(r.url()));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/contact");
    await page.getByLabel(/Full name/).fill("A. Tester");
    await page.getByLabel(/Company/).fill("Test Labs");
    await page.getByLabel(/^Email/).fill("a.tester@example.com");
    await page.getByLabel(/Product category/).selectOption("lab-furniture");
    await page.getByLabel(/Project details/).fill("Need 4 stainless steel cabinets and a fume hood.");
    await page.getByRole("button", { name: /Submit enquiry/ }).click();
    const done = page.getByRole("heading", { name: "Enquiry prepared." });
    await expect(done).toBeVisible();
    await expect(done).toBeFocused();
    await expect(page.getByText(/nothing was sent/i)).toBeVisible();
    await expect(page.locator("dl").getByText("Laboratory furniture")).toBeVisible();
    expect(posts).toEqual([]);
    await page.screenshot({ path: "screenshots/p5-contact-done-1440.png" });
    await page.getByRole("button", { name: "Edit enquiry" }).click();
    await expect(page.getByLabel(/Full name/)).toHaveValue("A. Tester");
  });

  test("configurator → sample request carries colour, thickness, finish and edge into the form", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await go(page, "configurator");
    const c = page.locator("#configurator");
    // click the visible label like a user (the radio input itself is visually hidden)
    const pick = (name: string) => c.locator("label").filter({ has: page.getByRole("radio", { name }) }).first().click();
    await pick("Navy");
    await page.locator("#thickness-range").fill("19");
    await pick("Glossy");
    await pick("Round edge");
    await page.getByRole("link", { name: "Request a sample of Navy" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByTestId("prefill-note")).toContainText("the 3D configurator");
    await expect(page.getByLabel(/Selected product/)).toHaveValue("Phenolic sheet — Navy");
    await expect(page.getByLabel(/Selected configuration/)).toHaveValue("Navy · 19 mm · Glossy · Round edge");
    await expect(page.getByLabel(/Product category/)).toHaveValue("phenolic-sheets");
    await page.screenshot({ path: "screenshots/p5-contact-prefilled-1440.png" });
  });

  test("legacy URL params preselect the category", async ({ page }) => {
    await page.goto("/contact?category=flooring");
    await expect(page.getByLabel(/Product category/)).toHaveValue("flooring");
    await expect(page.getByLabel(/Selected product/)).toHaveValue("Vinyl flooring");
  });

  test("mobile 320px: form fully usable, no overflow", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/contact");
    await page.getByRole("button", { name: /Submit enquiry/ }).click();
    await expect(page.locator("form [role=alert]")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.screenshot({ path: "screenshots/p5-contact-320.png", fullPage: true });
  });
});

test.describe("featured products and furniture", () => {
  test("featured: all essentials visible, quick view opens/closes, quote carries product", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await go(page, "featured");
    const f = page.locator("#featured");
    await expect(f.locator("li h3")).toHaveCount(8);
    await expect(f.getByText("6–25 mm").first()).toBeVisible(); // specs are not hover-only
    await f.getByRole("button", { name: "Quick view" }).first().click();
    const dlg = page.getByRole("dialog");
    await expect(dlg).toBeVisible();
    await expect(dlg).toContainText("Solid phenolic compact laminate");
    await page.screenshot({ path: "screenshots/p5-quickview-1440.png" });
    await page.keyboard.press("Escape");
    await expect(dlg).toBeHidden();
    await f.getByRole("link", { name: "Quote" }).nth(3).click(); // S/S lab cabinets
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByLabel(/Selected product/)).toHaveValue("S/S lab cabinets");
    await expect(page.getByLabel(/Product category/)).toHaveValue("lab-furniture");
  });

  test("furniture showcase: material tabs, keyboard, product select, quick view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await go(page, "furniture");
    const s = page.locator("#furniture");
    await expect(s.getByRole("tab")).toHaveCount(4);
    await s.getByRole("tab", { name: /M\/S/ }).click();
    await expect(s.getByRole("heading", { level: 3 })).toContainText("M/S lab cabinets");
    await s.getByRole("button", { name: "M/S lockers" }).click();
    await expect(s.getByRole("heading", { level: 3 })).toContainText("M/S lockers");
    await s.getByRole("tab", { name: /M\/S/ }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(s.getByRole("tab", { name: /S\/S/ })).toHaveAttribute("aria-selected", "true");
    await s.getByRole("button", { name: "Quick view" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.screenshot({ path: "screenshots/p5-furniture-1440.png" });
  });

  test("products page deep links open the right furniture tab", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/products#ms");
    await expect(page.getByRole("tab", { name: /M\/S/ })).toHaveAttribute("aria-selected", "true");
    await page.goto("/products#acc");
    await expect(page.getByRole("tab", { name: /Accessories/ })).toHaveAttribute("aria-selected", "true");
    for (const id of ["phenolic-sheets", "flooring", "lab-furniture"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
  });

  test("mega menu furniture link lands on the right tab", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.getByRole("button", { name: "Products" }).click();
    await page.locator("#mega-menu").getByRole("link", { name: "S/S Furniture" }).click();
    await expect(page).toHaveURL(/\/products#ss$/);
    await expect(page.getByRole("tab", { name: /S\/S/ })).toHaveAttribute("aria-selected", "true");
  });
});

test("about page: verified content only", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Engineering strength");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/99\s*%|15\+|Sara|Ahmed Khan|Nadia Rehman/);
  await page.screenshot({ path: "screenshots/p5-about-1440.png", fullPage: true });
});

test("products page screenshots", async ({ page }) => {
  for (const [w, h] of [[1440, 900], [390, 844]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/products");
    await page.waitForTimeout(800);
    await page.screenshot({ path: `screenshots/p5-products-${w}.png`, fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
});
