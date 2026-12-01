"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { CssSheetStack } from "@/components/three/CssSheetStack";
import { useSceneGate } from "@/hooks/useSceneGate";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useConfigurator } from "@/hooks/useConfigurator";
import { thicknessSamples } from "@/data/thicknesses";

const ComparisonScene = dynamic(() => import("@/components/three/ComparisonScene"), { ssr: false });

const availabilityLabel = {
  verified: "Upper limit of published 6–25 mm range",
  "to-confirm": "Representative · availability to be confirmed",
  illustrative: "Illustrative",
} as const;

export function ThicknessComparison() {
  const gate = useSceneGate();
  const reduced = useReducedMotion();
  const { setThickness, config } = useConfigurator();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!gate.load) setReady(false);
  }, [gate.load]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState(() => Math.max(0, thicknessSamples.findIndex((s) => s.mm === config.thickness)));
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const sample = thicknessSamples[selected]!;
  const webgl = gate.gl === "ok";

  const configure = () => {
    setThickness(sample.mm);
    document.getElementById("configurator")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <section id="thickness" aria-labelledby="thickness-title" className="border-t border-line bg-surface-2 py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Thickness comparison"
            title={<span id="thickness-title">See what a few millimetres change.</span>}
            intro="Four representative thicknesses at the same 300 × 200 mm size. Hover or tap a sample to inspect its edge, then open it in the configurator."
          />
        </Reveal>

        <div
          ref={gate.ref}
          className="stage theme-dark canvas-wrap mt-12 h-[420px] sm:h-[460px] md:h-[440px]"
        >
          {/* CSS preview: instant paint + complete fallback without WebGL */}
          <div className={`absolute inset-0 grid grid-cols-2 place-items-center gap-2 p-4 transition-opacity duration-300 md:grid-cols-4 ${webgl && ready ? "opacity-0" : "opacity-100"}`} style={{ perspective: 1200 }}>
            {thicknessSamples.map((s, i) => (
              <button
                key={s.mm}
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={() => setSelected(i)}
                className="grid h-44 place-items-center"
              >
                <div style={{ transform: "scale(0.42) translateY(10%)" }}>
                  <CssSheetStack layers={[{ id: String(s.mm), colour: "#43484b", thickness: s.mm * 2.6, lift: 0 }]} />
                </div>
              </button>
            ))}
          </div>

          {gate.load && (
            <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
              <ComparisonScene
                active={gate.visible}
                reduced={reduced}
                narrow={narrow}
                hovered={hovered}
                selected={selected}
                onHover={setHovered}
                onSelect={setSelected}
                onReady={() => setReady(true)}
              />
            </div>
          )}
          <p className="label pointer-events-none absolute left-4 top-4 text-fg-muted">
            {webgl ? "Isometric · hover to lift, click to select" : "Preview mode"}
          </p>
        </div>

        <ul className="mt-px grid grid-cols-2 border-x border-b border-line md:grid-cols-4" aria-label="Thickness samples">
          {thicknessSamples.map((s, i) => {
            const on = i === selected;
            return (
              <li key={s.mm} className={`border-line ${i % 2 === 1 ? "border-l" : ""} ${i > 0 ? "md:border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""}`}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSelected(i)}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  className={`relative h-full w-full p-4 text-left transition-colors sm:p-6 ${on ? "bg-surface-3/60" : "hover:bg-surface-3/30"}`}
                >
                  <span aria-hidden className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-accent transition-transform duration-500 ${on ? "scale-x-100" : "scale-x-0"}`} />
                  <span className={`font-display text-5xl leading-none sm:text-6xl ${on ? "text-accent-text" : ""}`}>
                    {s.mm}
                    <span className="label ml-1 text-fg-muted">mm</span>
                  </span>
                  <span className="mt-3 block text-sm text-fg-muted">{s.description}</span>
                  <span className={`label mt-3 block ${s.availability === "verified" ? "text-accent-text" : "text-fg-muted"}`}>{availabilityLabel[s.availability]}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="max-w-2xl text-sm text-fg-muted">
            Representative comparison for visualisation. Derrick Industries publishes a 6–25 mm range; the availability of each individual thickness is to be confirmed. The dark surface and core are illustrative.
          </p>
          <Button type="button" arrow onClick={configure} className="shrink-0">
            Configure at {sample.mm} mm
          </Button>
        </div>
      </div>
    </section>
  );
}
