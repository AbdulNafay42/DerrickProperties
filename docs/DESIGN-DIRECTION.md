# Design Direction — "Light premium editorial"

_Revised after client-facing feedback on the first build (a dark, monospace "spec sheet" look): the brief became a warmer, more premium, more visual site where **diagrams and 3D** carry the experience._

## Concept
A high-end architectural-materials brand: warm white pages, generous space, large serif headlines, big rounded photography and a few dramatic dark "stages" where the 3D objects live. The engineering credibility now comes from interactive **diagrams and 3D** rather than from a technical-drawing aesthetic.

## Typography
- **Display:** Instrument Serif (400 + italic), large and tightly set. One italic gold word per headline for emphasis (`<em>` is styled in the accent).
- **Text and UI:** Inter at readable sizes (body 17 px). The tiny uppercase monospace labels were removed; small tags are 12 px semibold Inter with tracking.
- Two font files only (the previous build loaded three).

## Colour (semantic tokens in `src/app/globals.css`)
| Role | Light | Dark (`.theme-dark`) |
|---|---|---|
| `surface` / `surface-2` / `surface-3` | `#f7f4ef` / `#efebe3` / `#e4dfd5` | `#14161a` / `#1d2024` / `#2b3036` |
| `card` | `#ffffff` | `#1d2024` |
| `fg` / `fg-muted` | `#1a1c1f` / `#5b6068` | `#f2efe9` / `#a0a7b0` |
| `accent` (fills) | brand gold `#e0a526` | same |
| `accent-text` | `#86590a` (AA on light) | `#e0a526` |
| `danger` | `#b42318` | `#ff8f8f` |

Components use the **roles** (`bg-surface`, `text-fg`, `text-accent-text`), never fixed colours. Wrapping any block in `.theme-dark` re-defines the roles, so everything inside (labels, buttons, chips) adapts automatically. 3D stages use `.stage .theme-dark`: a rounded dark panel with a soft radial gradient. The footer and the closing call-to-action are dark bands for a strong finish.

## Shape and motion
- Pill buttons and segmented controls, round colour swatches, 16–28 px radii on photography, cards and stages, soft layered shadows. No hairline "blueprint" borders or crop marks.
- Page rhythm alternates warm surface, white card sections and dark stages. Motion is purposeful (headline reveal, scroll reveals, diagram transitions) and disabled under `prefers-reduced-motion`.

## Where the wow comes from
- **3D:** a larger hero stack, the configurator, thickness comparison, exploded construction and the flooring room, each in a dark stage.
- **Diagrams (new, `components/diagrams/`):** sheet cross-section with magnified edge detail (shares thickness, edge and colour with the 3D configurator), flooring build (homogeneous vs heterogeneous, filled with the real swatches), and an animated enquiry-to-site process.

## Logo
`logo-header-dark.webp` is a recoloured version of the client's logo (off-white wordmark → ink, pale steel-blue → deeper steel, gold mark unchanged) so it reads on a light header. The footer keeps the original light-on-dark logo.
