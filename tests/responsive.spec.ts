import { expect, test, type Page } from "@playwright/test";

const widths = [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320];
const routes = ["/", "/products", "/about", "/contact"];

async function scrollThrough(page: Page) {
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 800) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(90);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

/** Layout audit executed in the page. Returns human-readable problems. */
async function audit(page: Page, checkTouch: boolean) {
  return page.evaluate((checkTouch) => {
    const problems: string[] = [];
    const vw = window.innerWidth;
    const name = (el: Element) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${(el.getAttribute("class") || "").split(/\s+/).slice(0, 3).join(".")} "${(el.textContent || "").trim().slice(0, 30)}"`;
    const clipped = (el: Element) => {
      for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
        const s = getComputedStyle(n);
        if (["auto", "scroll", "hidden", "clip"].includes(s.overflowX)) return true;
        if (s.position === "fixed") return true;
      }
      return false;
    };
    if (document.documentElement.scrollWidth > vw) problems.push(`page overflows horizontally by ${document.documentElement.scrollWidth - vw}px`);

    // headings must not be clipped or run off-screen
    document.querySelectorAll("h1,h2,h3").forEach((h) => {
      const r = h.getBoundingClientRect();
      if (r.width === 0) return;
      if ((h as HTMLElement).scrollWidth > (h as HTMLElement).clientWidth + 1 && getComputedStyle(h).overflowX !== "visible") problems.push(`heading clipped: ${name(h)}`);
      if (r.right > vw + 1 || r.left < -1) problems.push(`heading off-screen: ${name(h)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
    });

    // any in-flow element sticking out past the viewport (not inside a scroller / clipped area)
    document.querySelectorAll("body *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (r.right > vw + 1 && !clipped(el)) problems.push(`sticks out: ${name(el)} right=${Math.round(r.right)}`);
    });

    // broken images
    document.querySelectorAll("img").forEach((i) => {
      if (i.complete && i.naturalWidth === 0 && (i.currentSrc || i.src)) problems.push(`broken image: ${i.currentSrc || i.src}`);
    });

    if (checkTouch) {
      document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,summary,[role=tab],[role=radio]").forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") return;
        let r = el.getBoundingClientRect();
        // sr-only radios/checkboxes are activated through their visible label
        if (el instanceof HTMLInputElement && (r.width <= 2 || r.height <= 2)) return;
        if (r.width === 0 || r.height === 0) return;
        // inline links inside running text are exempt (WCAG 2.5.8 inline exception)
        if (el.tagName === "A" && cs.display === "inline" && el.closest("p,li,dd,span")) return;
        const label = el.closest("label");
        if (label) r = label.getBoundingClientRect();
        if (r.bottom < 0) return;
        if (r.width < 44 - 0.5 || r.height < 44 - 0.5) problems.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: ${name(el)}`);
      });
    }
    return Array.from(new Set(problems));
  }, checkTouch);
}

for (const w of widths) {
  test(`layout audit @${w}px`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: w, height: w <= 430 ? 844 : 900 });
    const report: string[] = [];
    for (const r of routes) {
      await page.goto(r);
      await page.waitForLoadState("networkidle");
      await scrollThrough(page);
      await page.waitForTimeout(300);
      const problems = await audit(page, w <= 768);
      problems.forEach((p) => report.push(`${r}  ${p}`));
    }
    expect(report, report.join("\n")).toEqual([]);
  });
}
