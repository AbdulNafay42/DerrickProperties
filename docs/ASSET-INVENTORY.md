# Asset Inventory

All assets below are the client's own, copied from `https://derrick.industries/assets/` into `public/images/` for this isolated demo, with approval from the project owner. Nothing is hotlinked. Source paths are relative to `https://derrick.industries/assets/`.

| Local folder | Contents | Source |
|---|---|---|
| `brand/` | `logo.png` (light wordmark, intended for dark backgrounds) | `logo.png` |
| `sectors/` | `sector_lab/industry/healthcare.webp` (converted from the original PNGs, quality 78) | `sector_*.png` |
| `phenolic/` | `phenolic-application-01/04/06/10.webp`, `phenolic-sheet-01-480.webp` | `img/products/phenolic-sheets/` |
| `phenolic/colours/` | 10 swatches (`phenolic-colour-01,05,06,12,13,15,16,19,22,23-240.webp`) | `img/products/phenolic-sheets/colours/` |
| `flooring/` | 5 scene photos (stone-wood, tile-sheet, speckle, classic, linear) | `img/products/flooring/` |
| `flooring/swatches/` | 8 swatches (classic, terrazzo, tile-sheet, stone-wood ×2, speckle ×2, linear) | `img/products/flooring/swatches/` |
| `furniture/` | P.P, M/S and S/S cabinet photos, lockers, plus 480 px thumbs for fume hoods, bio-safety cabinet, cross-over bench, pass-through window, eye wash, emergency shower, gown cabinet | `img/products/{pp,ms,ss}-furniture/`, `accessories/` |

| `../textures/flooring/` | 8 flooring textures: the swatches above cropped by 10 px per edge to remove borders; used as mirrored-repeat tiles in the 3D room | derived from the swatches |

Notes
- Swatch names come from the alt text on derrick.industries. Flooring swatch names come only from file names; the site prints no flooring pattern names.
- Render colours in `src/data/colours.ts` are approximations tuned for 3D; they are not measured product colours.
- No AI-generated product imagery is used.
- Procedural textures (finish noise/bump) are generated at runtime; no texture files are downloaded for them.
| `furniture/` addition | `ms-fume-hood-01-480.webp` (M/S fume hood thumbnail, about page) | `img/products/ms-furniture/` |
| `brand/` addition | `logo-header.webp`, `logo-footer.webp`: resized derivatives of `logo.png` (served unoptimized for LCP) | derived from `logo.png` |
| `brand/` addition | `logo-header-dark.webp`, `logo-footer-dark.webp`: recoloured derivatives of `logo.png` (wordmark to ink) for the light header | derived from `logo.png` |
