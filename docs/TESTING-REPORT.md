# Testing Report

_Final report for the MVP (Phases 1–7 plus the editorial redesign). Everything here was actually run. Items not run are listed under "Not tested"._

## Summary
| Check | Result |
|---|---|
| `npm run typecheck` (strict TypeScript) | clean |
| `npm run build` (production) | clean; 6 static routes |
| Playwright, full suite on Chromium + Firefox + WebKit | **137 passed, 1 skipped, 0 failed** (after the redesign, bigger hero and seven diagrams) |
| Layout audit, 9 widths × 4 routes | pass |
| axe-core (WCAG 2.0 / 2.1 / 2.2 A+AA + best practices), 4 routes × desktop + mobile | **0 violations** |
| Lighthouse (real Chrome) accessibility / best practices | **100 / 100** on the homepage and contact page |
| Lighthouse performance (new design) | desktop **98**; mobile **91** (slow-4G, 4× CPU); `/contact` mobile **100** |
| Console errors / hydration errors / broken images / horizontal overflow | none found |

The skipped test is the WebKit skip-link check: Safari's engine does not Tab to links by default (Option+Tab), so it is a browser behaviour, not a defect.

## Automated tests (`npx playwright test`)
- **foundation**: no overflow, console errors or broken images on all routes at 1920, 1440, 1280, 1024, 768, 430, 390, 375, 320 px; mega menu, mobile drawer (focus trap, Escape), header scroll state.
- **home / phase4**: hero canvas draws; `?nowebgl` fallback; category tabs and gallery; configurator (colour, thickness, finish and edge each change the rendered pixels; camera controls; mobile scroll is not trapped); comparison select-to-configure; construction explode and scroll progression; flooring pattern / construction / environment / photo view; canvas lifecycle (≤ 3 live, ≤ 2 at page end); full-page scroll with no console errors; software-GL → CSS fallback.
- **phase5**: quote form validation, focus and counter; demo confirmation with **no outbound POST**; configurator → form prefill; legacy URL params; autofill-burst regression; 320 px form; featured quick view; furniture tabs, deep links and mega menu; about page has no unverified claims.
- **responsive** (Phase 6): every route at all nine required widths after scrolling the whole page: horizontal overflow, clipped or off-screen headings, elements sticking out, broken images, and **44 px touch targets at ≤ 768 px**.
- **a11y** (Phase 7): axe-core on every route at desktop and mobile.
- **keyboard** (Phase 7): skip link, slider arrow/End keys, native radio arrows, canvases are not tab stops, quick-view focus handling and focus restore, visible focus indicator on every tab stop of the homepage.
- Cross-browser: foundation, phase5 and keyboard also run on Firefox and WebKit.

## Redesign verification
The editorial redesign (light theme, serif headlines, dark 3D stages, new diagrams section) was verified with the same suites: the nine-width layout audit, axe-core **including colour contrast on the new light theme** (0 violations), keyboard and focus-indicator tests, plus `tests/diagrams.spec.ts` (cross-section follows thickness / edge and stays in sync with the 3D configurator; flooring build; process steps; keyboard tabs; phone legibility). The redesign fixed itself one regression found by the audit (thickness-bar tap targets at 320 px).

## Bugs found by testing and fixed
- 48 px overflow at 320 px (gallery strip, then `<fieldset>` min-width); duplicate element id; `removeChild` runtime errors from drei `<Html>` portals when scenes unmounted (replaced by in-canvas sprite labels).
- Touch targets under 44 px (footer, products and contact links); construction label clipped at 320 px; flooring camera looked at the ceiling; laboratory room too dim.
- axe: `aria-label` on a span, unlabeled thickness slider, `<li>` inside a radiogroup (swatches now native radios).
- **Quote form race condition** (found by WebKit): fields set in the same tick (browser autofill) overwrote each other from a stale closure; fixed with a synchronous ref and covered by a regression test.
- **Quote form lost text typed before hydration**; fields are now disabled until the form is interactive.
- Console error from a missing favicon; deprecated `priority` image prop.

## Performance (Phase 6)
Tools: `node scripts/perf.mjs` (headless Chromium, software WebGL, `?perf` renderer stats) and Lighthouse with real Google Chrome (`--throttling-method=simulate` and `devtools`).

| Homepage, mobile | Before | After |
|---|---|---|
| Lighthouse performance (simulated) | 66 | **89** |
| Total blocking time | 929 ms | **94 ms** (simulated) / 388 ms (applied) |
| Time to interactive | 7.0 s | **3.9 s** (simulated) / 3.6 s (applied) |
| LCP (applied 4× CPU + slow-4G) | 2.8 s | 2.7 s |

Root cause: three.js (263 KB gz) evaluating and creating the hero scene cost ~2 s of main-thread time on a throttled mobile CPU. Fixes: the 3D hero is desktop-only and starts 1.5 s after `load`; phones keep the CSS isometric stack and load 3D only for the sections the user scrolls to. Other measured facts: idle scenes render 0 frames (on-demand loop); CPU time inside `render()` is ~15–30 ms per 2.5 s; heap stays at 12–18 MB across a full scroll; scenes release their WebGL context beyond 1600 px; software-rendered and low-end devices get the CSS fallback. Page without 3D: 211 KB JS, 138 ms blocking over a whole scroll, 60 fps. Other fixes: static pre-sized logo for LCP, mono font not preloaded, favicon.

## Not tested
- **Real phones.** Lighthouse and the probes ran on the development PC; no iPhone / Android handset (real GPU frame rate, thermal behaviour, shader-compile jank on first scroll to a 3D section).
- Real iOS Safari / Android Chrome; screen readers (NVDA / VoiceOver); the real 3D scenes on Firefox and WebKit (their headless builds use software WebGL, so the app correctly shows the CSS fallback there).
- Lighthouse SEO (63) is lowered only by the intentional `noindex`.
- Load testing, production hosting, and any real enquiry delivery (none exists in the MVP).
