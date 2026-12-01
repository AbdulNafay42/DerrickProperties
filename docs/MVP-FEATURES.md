# MVP Features

Everything under **Implemented** exists in the repository and is covered by automated tests (see `TESTING-REPORT.md`). **Production-only** items are listed separately so the demo is never mistaken for the finished product.

## Implemented

**Design:** light premium editorial (serif headlines, Inter text, warm surfaces, rounded photography, dark 3D stages); see `DESIGN-DIRECTION.md`.

**Interactive technical diagrams (`#diagrams`), seven in total:** sheet cross-section with magnified edge detail (thickness, edge and colour shared with the 3D configurator); colour range (10 named colours as chips, 14 advertised-but-unnamed as open slots); where phenolic is used (lab bench schematic: worktops, fume hood linings, wet areas); flooring build (homogeneous vs heterogeneous, filled with real swatches); roll planner (strips, roll metres and rolls from the published 2 m × 20 m roll, indicative only); furniture range (the published 45-product breakdown); and an animated enquiry-to-site process.

**Hero:** a large immersive dark stage. From 1280 px the 3D stack fills the right half behind the headline; below that the text sits above a centred stack; phones and low-power devices get the CSS stack.

### Site shell
- Sticky header that turns solid on scroll, active states, product mega menu (categories + furniture materials with deep links), accessible mobile drawer (focus trap, Escape, scroll lock), skip link, full footer with verified contact details.
- Design system "Light premium editorial": semantic light / dark tokens, one gold accent (the logo's), Instrument Serif + Inter, rounded photography and pill controls, dark 3D stages. Reduced-motion respected throughout.

### Homepage (`/`)
1. **Hero**: lazily loaded 3D stack of five phenolic samples (6/12/16/19/25 mm), pointer parallax, scroll-driven layer separation, CSS first paint and fallback.
2. **Verified figures**: only numbers published by Derrick Industries, with count-up.
3. **Product lines**: Phenolic / Flooring / Lab furniture tabs, gallery with thumbnails, verified spec tables, swatches (the phenolic swatch selection is shared with the configurator), selection remembered across reloads.
4. **3D phenolic configurator**: 10 verified colours, 6–25 mm thickness (real geometry), matte/glossy/textured finish, flat/round edge, orbit camera with zoom/reset, live dimension guides, accessible controls, "Request a sample of …" carrying the configuration.
5. **Thickness comparison**: 12/16/19/25 mm in one shared canvas (isometric), hover lift, select, "Configure at N mm".
6. **Material construction**: exploded surface-and-core view driven by scroll, slider or button (labelled illustrative).
7. **Flooring visualiser**: 8 real patterns on a tiled 3D floor in laboratory, hospital corridor and industrial workspace rooms, look-around control, photo view, specs, quote.
8. **Laboratory furniture showcase**: P.P / M/S / S/S / Accessories tabs, 15 representative products from the client's photography, detail preview with subtle pointer depth, quick view, quote.
9. **Featured products**: 8 products across the three lines; specs always visible (nothing hover-only); quick view dialog; explore and quote actions.
10. **Industry sectors**: four sectors in the client's wording with image transitions.
11. **Specification support** and **closing CTA**.

### Pages
- `/products`: category sections with deep links (`#phenolic-sheets`, `#flooring`, `#lab-furniture`, `#pp`, `#ms`, `#ss`, `#acc`), sticky jump navigation.
- `/about`: the client's own wording (vision, mission, process, materials). No unverified statistics or testimonials.
- `/contact`: verified contact details and the quote form.

### Quote flow (demonstration)
- Fields: name, company, email, phone, category, selected product, selected configuration, project details (1000-character counter).
- Client-side validation with an error summary, field-level messages, `aria-invalid` / `aria-describedby`, focus management and a clear completion state.
- Preselection from the configurator, category CTAs, featured products, furniture showcase and the legacy `?category=` / `?product=` URL parameters.
- **Nothing is sent or stored**; the form and the confirmation both say so, and a test asserts no outbound POST.

### Resilience and performance
- Software/low-power fallbacks (CSS isometric previews, CSS floor, photo view) that keep every control working.
- Scenes mount near the viewport and release their WebGL context when far away; on-demand rendering; 30 fps cap on continuous scenes. See `3D-ARCHITECTURE.md`.

## Production-only (not in this MVP)
- Real enquiry delivery, spam protection, CRM or email integration.
- CMS (data is structured to move to Payload without changing components), search, per-product pages, the full 45-product catalogue and 67 flooring / 24 colour swatches.
- Authorised 3D furniture models, certified technical data, downloadable data sheets.
- Analytics, cookie/consent, privacy and terms pages, Urdu localisation, SEO (the demo is `noindex`).
