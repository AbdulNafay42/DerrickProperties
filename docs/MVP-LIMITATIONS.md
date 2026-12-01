# MVP Limitations

Read this before presenting the demo. These are known, deliberate or unverified limits.

## Content accuracy (what is and is not verified)
- **Verified from derrick.industries**: company identity and contact details, three product lines, phenolic 6–25 mm / Grade 5 / matte-glossy-textured / round-or-flat / 24 colours (10 named), vinyl 2.0 mm / 2 m × 20 m / Bfl-s1 / anti-bacterial, lab furniture materials and counts (3 + 6 + 12 + 24 = 45), the four industry sectors, about-page vision / mission / process wording.
- **Not published, therefore not claimed**: sheet sizes, which thicknesses / finishes / edges are actually stocked, density or other technical data, core and surface composition, certifications other than Bfl-s1, per-product furniture specifications, flooring pattern names, company statistics beyond the figures used.
- **Illustrative, and labelled as such in the UI**: the 300 × 200 mm sample size; the 12 / 16 / 19 mm comparison samples ("availability to be confirmed"); the dark core and exaggerated surface layer; the whole construction diagram; room models and pattern scale in the flooring visualiser; render colours for the ten phenolic colours (approximated from photos, not measured).
- **Roll planner:** an indicative strip layout using the published 2 m × 20 m roll size only. It ignores seams, pattern matching and project-specific wastage and is not a quotation. The use-case schematic and the colour chips for the 14 unnamed colours are illustrative / placeholders.
- **Diagrams:** the layer proportions, 2 mm surface layer, edge radius and the heterogeneous layer names are illustrative (the diagrams say so). Process step titles are the client's; the one-line explanations are paraphrased.
- **Logo:** the header uses a recoloured copy of the client's logo (wordmark to dark ink) so it reads on a light background; confirm with the client or request an official dark version.
- **Deliberately omitted**: the about page's "99% positive feedback", "15+ years" and three testimonials, because they could not be verified.
- Flooring pattern names ("Speckle 08", …) are derived from the client's image file names.
- The 14 unnamed phenolic colours and 59 further flooring swatches are not shown; the data files are structured so they can be added.

## Technical
- **Phone performance is still unmeasured on real handsets.** Lighthouse (real Google Chrome on the development PC, simulated mobile CPU/network) and a headless software-WebGL probe are the only measurements. Test the 3D sections on a mid-range Android and an iPhone before relying on them (see `TESTING-REPORT.md`).
- **The 3D hero is desktop-only.** Phones and tablets (coarse pointer), software renderers and low-end devices keep the CSS isometric stack: three.js costs ~2 s of main-thread time on a throttled mobile CPU. The configurator, comparison, construction and flooring scenes still load 3D on demand when scrolled to.
- Software-rendered browsers and low-end devices intentionally get the CSS previews instead of 3D; they cannot orbit the sheet or look around a room.
- The orbit control on touch rotates horizontally only (vertical drags scroll the page by design).
- **Browser coverage:** the full suite runs on Chromium. Firefox and WebKit (Safari engine) run the browser-agnostic suites (layout, navigation, quote flow, keyboard); their headless builds render WebGL in software, so the real 3D scenes were not exercised there. Safari does not Tab to links by default, so the skip link needs Option+Tab (browser behaviour, not a defect). No real iOS Safari or Android Chrome device has been tested.
- **Lighthouse SEO shows 63** only because the demo is intentionally `noindex` ("page is blocked from indexing"). Remove the robots setting for production.
- A screen-reader walkthrough (NVDA / VoiceOver) has not been done; automated axe-core and keyboard-only tests pass.
- Static prerendered build, no backend: no real form submission, no persistence beyond `sessionStorage` (selected category / furniture tab) and in-memory configurator state (lost on a hard reload, except legacy URL params).
- Images are the client's own, copied locally for this isolated demo; 480 px furniture thumbnails are shown on neutral backgrounds, not enlarged.
- Demo hosting: a temporary tunnel to a local machine is not a deployment. No deployment, repository push or production work has been done.
