// Performance probe. Usage: node scripts/perf.mjs [baseUrl] [desktop|mobile]
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3200";
const profile = process.argv[3] ?? "mobile";
const mobile = profile === "mobile";
// third arg "default" = no 3D override (software GL then falls back to CSS); otherwise force 3D to measure scene cost
const forceThreeD = process.argv[4] !== "default";

const browser = await chromium.launch({ args: ["--enable-precise-memory-info"] });
const ctx = await browser.newContext(
  mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
);
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);

if (mobile) {
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
}

if (forceThreeD) await page.addInitScript(() => localStorage.setItem("derrick:force3d", "1"));
await page.addInitScript(() => {
  window.__perf = { lcp: 0, cls: 0, fcp: 0, long: [] };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-contentful-paint") window.__perf.fcp = e.startTime; }).observe({ type: "paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true });
});

// network accounting
const reqs = new Map();
await cdp.send("Network.enable");
cdp.on("Network.responseReceived", (e) => reqs.set(e.requestId, { url: e.response.url, type: e.type }));
cdp.on("Network.loadingFinished", (e) => { const r = reqs.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });

const fmt = (n) => (n / 1024).toFixed(0) + " KB";
const sum = (arr) => arr.reduce((a, b) => a + (b.bytes ?? 0), 0);
const group = () => {
  const all = [...reqs.values()];
  const t = (types) => all.filter((r) => types.includes(r.type));
  return { requests: all.length, total: sum(all), js: sum(t(["Script"])), css: sum(t(["Stylesheet"])), img: sum(t(["Image"])), font: sum(t(["Font"])), doc: sum(t(["Document"])), other: sum(all.filter((r) => !["Script", "Stylesheet", "Image", "Font", "Document"].includes(r.type))) };
};
const show = (label, g) => console.log(`${label.padEnd(22)} req=${String(g.requests).padStart(3)} total=${fmt(g.total).padStart(7)}  js=${fmt(g.js).padStart(7)} css=${fmt(g.css).padStart(6)} img=${fmt(g.img).padStart(7)} font=${fmt(g.font).padStart(6)}`);

console.log(`\n=== ${profile.toUpperCase()} ${mobile ? "(4x CPU throttle, slow-4G, DPR 2)" : "(no throttle, DPR 1)"} ===`);
await page.goto(base + "/?perf", { waitUntil: "load" });
await page.waitForTimeout(500);
const atLoad = group();
show("at load event", atLoad);
await page.waitForTimeout(6000); // let idle-loaded hero scene arrive
show("after 6s idle", group());
const m0 = await page.evaluate(() => ({ ...window.__perf, canvases: document.querySelectorAll("canvas").length, heap: performance.memory?.usedJSHeapSize ?? 0 }));
const tbt = (long) => long.reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
console.log(`FCP=${m0.fcp.toFixed(0)}ms  LCP=${m0.lcp.toFixed(0)}ms  CLS=${m0.cls.toFixed(3)}  longtasks=${m0.long.length} TBT≈${tbt(m0.long)}ms  canvases=${m0.canvases}  heap=${(m0.heap / 1048576).toFixed(0)}MB`);

const glStats = () =>
  page.evaluate(() =>
    Object.fromEntries(
      Object.entries(window.__gl ?? {})
        .filter(([, g]) => g.domElement.isConnected)
        .map(([k, g]) => [k, { frame: g.info.render.frame, calls: g.info.render.calls, tris: g.info.render.triangles, rms: g.__stat?.ms ?? 0, rn: g.__stat?.n ?? 0, geo: g.info.memory.geometries, tex: g.info.memory.textures, prog: g.info.programs?.length ?? 0 }]),
    ),
  );

const fps = (ms = 2500) =>
  page.evaluate(
    (ms) =>
      new Promise((res) => {
        let n = 0, worst = 0, last = performance.now();
        const start = last;
        const long0 = window.__perf.long.length;
        const tick = (t) => {
          n++;
          worst = Math.max(worst, t - last);
          last = t;
          if (t - start < ms) requestAnimationFrame(tick);
          else res({ fps: (n / (t - start)) * 1000, worstFrame: worst, long: window.__perf.long.slice(long0).reduce((a, [, d]) => a + Math.max(0, d - 50), 0) });
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );

console.log("\nsection        canvases  fps    worst-frame  blocking   heap   (headless = software GL: treat fps as a pessimistic floor)");
const ids = ["top", "categories", "configurator", "thickness", "construction", "flooring", "sectors"];
for (const id of ids) {
  await page.evaluate((i) => (i === "top" ? window.scrollTo(0, 0) : document.getElementById(i)?.scrollIntoView({ block: "start", behavior: "instant" })), id);
  await page.waitForTimeout(2500);
  const g0 = await glStats();
  const r = await fps();
  const g1 = await glStats();
  const s = await page.evaluate(() => ({ c: document.querySelectorAll("canvas").length, heap: performance.memory?.usedJSHeapSize ?? 0 }));
  console.log(`${id.padEnd(14)} ${String(s.c).padStart(5)}   ${r.fps.toFixed(0).padStart(4)}   ${r.worstFrame.toFixed(0).padStart(7)} ms  ${String(r.long.toFixed(0)).padStart(6)} ms  ${(s.heap / 1048576).toFixed(0)}MB`);
  for (const [k, v] of Object.entries(g1)) console.log(`     └ ${k.padEnd(13)} rendered=${String(v.frame - (g0[k]?.frame ?? v.frame)).padStart(3)} frames/2.5s  cpu-in-render=${(v.rms - (g0[k]?.rms ?? v.rms)).toFixed(0).padStart(4)}ms/2.5s  calls=${String(v.calls).padStart(3)}  tris=${String(v.tris).padStart(6)}  programs=${v.prog}  geometries=${v.geo}  textures=${v.tex}`);
}
show("after full scroll", group());
const end = await page.evaluate(() => ({ ...window.__perf }));
console.log(`final CLS=${end.cls.toFixed(3)}  total TBT≈${tbt(end.long)}ms over ${end.long.length} long tasks`);

// longest tasks in the whole session
const longest = [...end.long].sort((a, b) => b[1] - a[1]).slice(0, 8);
console.log("longest tasks [start ms, duration ms]:", JSON.stringify(longest));

// biggest assets
const big = [...reqs.values()].filter((r) => r.bytes).sort((a, b) => b.bytes - a.bytes).slice(0, 8);
console.log("\nlargest transfers:");
for (const r of big) console.log("  ", fmt(r.bytes).padStart(7), r.type.padEnd(10), r.url.replace(base, "").slice(0, 70));
await browser.close();
