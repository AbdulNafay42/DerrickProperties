# Derrick Industries — Premium 3D Interactive Website (MVP)

A frontend-only design MVP that shows how Derrick Industries' phenolic sheets, vinyl flooring and laboratory furniture could be presented as an interactive product experience. **It is a demonstration, isolated from the production site.** Nothing is deployed, no enquiry is sent, nothing is stored. Source of truth for all business information: https://derrick.industries (see `docs/MVP-LIMITATIONS.md` for what is verified vs illustrative).

## Stack
Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · three.js · React Three Fiber · drei · GSAP + ScrollTrigger · lucide-react · Playwright (+ axe-core) for testing. No database, auth, CMS or backend.

## Run locally
Requires Node 20+ (developed on Node 24).

```bash
npm install
npm run dev          # http://localhost:3000   (development)

npm run build        # production build + type check
npm run start        # http://localhost:3000   (production server — use this for performance checks)
npm run typecheck    # tsc --noEmit
```

Open the production build on a phone on the same Wi-Fi: `npx next start -H 0.0.0.0 -p 3000`, then browse to `http://<your-PC-ip>:3000`.

### Useful URL flags (QA only)
| Flag | Effect |
|---|---|
| `?nowebgl` | Force the no-WebGL fallback (CSS previews) |
| `?force3d` (or `localStorage derrick:force3d=1`) | Force 3D even on software-rendered / low-power devices |
| `?perf` | Expose per-scene renderer stats for `scripts/perf.mjs` |

## Tests
```bash
npm test                                   # all Playwright suites (builds nothing: run `npm run build` first)
npx playwright test --project=chromium     # full suite on Chromium
npx playwright test --project=firefox --project=webkit   # browser-agnostic suites on Firefox / WebKit
node scripts/perf.mjs http://localhost:3000 mobile        # performance probe (desktop|mobile, add "default" to skip forced 3D)
```
First time only: `npx playwright install chromium firefox webkit`. Playwright starts `next start` itself on port 3100, so run `npm run build` before testing.

## Project layout
```
src/
  app/              routes: / , /products , /about , /contact
  components/
    layout/         Header (mega menu), MobileDrawer, Footer
    home/           Hero, CategoryShowcase, ThicknessComparison, ConstructionSection, FlooringVisualizer, FeaturedProducts, Sectors …
    configurator/   3D phenolic configurator + accessible controls
    products/       FurnitureShowcase, QuickView
    forms/          QuoteForm (demonstration)
    three/          scenes, PhenolicSheet, Studio lighting, Label3D, WebGL / low-power gates
    animations/     Reveal, CountUp
    ui/             Button, SectionHeading
  data/             typed product / colour / thickness / flooring / sector data (CMS-ready)
  hooks/            useConfigurator (shared state), useSceneGate, useReducedMotion
  lib/              procedural sheet geometry, GL diagnostics
public/images, public/textures   the client's own images (see docs/ASSET-INVENTORY.md)
tests/              Playwright suites     scripts/perf.mjs   performance probe
docs/               design, features, 3D architecture, assets, testing, limitations
```

## Documentation
`docs/DESIGN-DIRECTION.md` · `docs/MVP-FEATURES.md` · `docs/3D-ARCHITECTURE.md` · `docs/ASSET-INVENTORY.md` · `docs/TESTING-REPORT.md` · `docs/MVP-LIMITATIONS.md`

## Moving to production later
Data lives in `src/data/*` as typed objects (each with `verified` / `source` information where relevant) shaped like CMS collections, so Payload can replace them without touching components. The quote form is the integration point for real enquiry delivery.
