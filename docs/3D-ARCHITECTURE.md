# 3D Architecture

## Scenes
| Scene | File | Camera | Render loop | Purpose |
|---|---|---|---|---|
| Hero stack | `three/HeroScene.tsx` | Perspective, framed by aspect | `demand` + 30 fps ticker while visible (static when reduced-motion) | Five layered samples (6/12/16/19/25 mm), pointer parallax, scroll-driven layer separation |
| Configurator | `three/ConfiguratorScene.tsx` | Perspective + `OrbitControls` | `demand` | Colour, thickness, finish and edge on one sheet, with live dimension guides |
| Thickness comparison | `three/ComparisonScene.tsx` | Orthographic (isometric) | `demand` | Four samples in **one shared canvas**; hover lift, select |
| Construction | `three/ExplodedScene.tsx` | Perspective + limited orbit | `demand` + 30 fps ticker while visible | Surface / core / surface exploded view, driven by scroll (GSAP ScrollTrigger), slider or button |
| Flooring | `three/FlooringScene.tsx` | Perspective, first-person look-around | `demand` | Parametric lab / hospital / industrial rooms with the selected vinyl pattern |

## Shared building blocks
- **`lib/sheetGeometry.ts`**: procedural sheet. 1 unit = 100 mm, so the demo sample is 300 × 200 mm and 25 mm = 0.25 units. `ExtrudeGeometry` of a rounded rectangle with a circular bevel (edge radius is `ratio × thickness`; flat uses a 0.6 mm micro-bevel), centred on the origin, with creased normals so bevels are smooth and faces stay crisp.
- **`three/PhenolicSheet.tsx`**: one mesh and one `MeshPhysicalMaterial` per sheet.
  - *Surface vs core*: a small `onBeforeCompile` patch mixes the dark core colour into the surface colour by local height (`|y| < half − skin`). The edge profile (flat or round) therefore always shows surface / core / surface bands with no extra meshes.
  - *Thickness*: damped (`MathUtils.damp`, frame-rate independent). Geometry is rebuilt only when the value crosses a 0.25 mm step, then disposed.
  - *Colour / finish*: damped lerp of colour, roughness, clearcoat and bump. Textured finish is a 128 px canvas noise texture generated at runtime (no download).
- **`three/Studio.tsx`**: lighting from procedural `Lightformer`s baked once into the environment. **No HDR file is downloaded.**
- **`three/Label3D.tsx`**: technical labels drawn into a canvas texture on a sprite, sized in screen pixels. Chosen over drei `<Html>` because DOM portals threw `removeChild` errors when scenes unmounted on scroll.
- **`three/ThicknessDim.tsx`**: animated dimension line with end ticks and a counting label.
- **`three/CssSheetStack.tsx`**: pure-CSS isometric stack used as instant first paint and as the no-WebGL fallback.

## Loading and lifecycle
1. `useWebGL()` probes WebGL once; `?nowebgl=1` forces the fallback for testing.
2. `useSceneGate(mount = 600, unmount = 1600)`: a scene's canvas mounts 600 px before it enters the viewport and **unmounts beyond 1600 px**, releasing the WebGL context. `visible` pauses rendering (`frameloop="never"`) when the section is off-screen.
3. Every scene is a `next/dynamic` import (`ssr: false`), so three.js stays out of the initial bundle. GSAP and ScrollTrigger are imported lazily inside the construction section.
4. CSS fallback paints first, then crossfades to the canvas after two rendered frames, so there is no blank flash and no layout shift.
5. DPR is capped at 1.5–1.75. Textures, geometries and materials are disposed on unmount.

## Performance guards
- **Hero 3D is a progressive enhancement**, never part of the critical load: coarse-pointer devices (phones / tablets) keep the CSS stack; desktops upgrade 1.5 s after `load`, at an idle moment. Measured: this took mobile Lighthouse from 66 to 85–89 and blocking time from 929 ms to under 400 ms.
- The LCP element (header logo) is a pre-sized static WebP served unoptimized with `fetchPriority="high"`; JetBrains Mono is not preloaded.
- `useWebGL()` rejects software renderers (SwiftShader, llvmpipe, …) and failIfMajorPerformanceCaveat contexts → CSS fallback. Override: `?force3d` or `localStorage derrick:force3d=1`.
- `useLowPower()` (data-saver, ≤ 2 cores, ≤ 2 GB) skips the continuous scenes (hero, construction).
- `three/Ticker.tsx`: 30 fps frame limiter and `ThrottledShadows` (shadow depth/blur passes ~4×/s instead of every frame).
- `lib/glDebug.ts` + `scripts/perf.mjs` (`?perf`): frames rendered, CPU time in `render()`, draw calls, triangles, programs and GPU object counts per scene.

## Interaction rules
- Touch: canvases use `touch-action: pan-y`. Vertical drags scroll the page, horizontal drags rotate, pinch zooms.
- Wheel: the configurator only zooms on Ctrl/⌘ + scroll (or the on-screen buttons) so the page never gets trapped.
- Reduced motion: no idle sway, no hover rotation, instant material changes; scroll-scrubbing is disabled (the slider and button still work).

## Shared state
`hooks/useConfigurator.tsx` holds `{colour, thickness, finish, edge}` plus the enquiry prefill. The category swatches, configurator, comparison ("Configure at N mm"), construction colour and quote CTAs all read and write it.

## Known limits
See `MVP-LIMITATIONS.md`.
