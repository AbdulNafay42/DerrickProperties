"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Layers } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CssSheetStack } from "@/components/three/CssSheetStack";
import { useSceneGate } from "@/hooks/useSceneGate";
import { useLowPower } from "@/components/three/useWebGL";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useConfigurator } from "@/hooks/useConfigurator";
import { getColour } from "@/data/colours";

const ExplodedScene = dynamic(() => import("@/components/three/ExplodedScene"), { ssr: false });

const layers = [
  { name: "Surface layer", body: "Carries the colour and finish you selected in the configurator." },
  { name: "Solid core", body: "Shown dark. Core colour and layer proportions are illustrative." },
  { name: "Surface layer", body: "The opposite face of the same sheet." },
];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function ConstructionSection() {
  const gate = useSceneGate<HTMLDivElement>();
  const reduced = useReducedMotion();
  const lowPower = useLowPower();
  const { config } = useConfigurator();
  const colour = getColour(config.colourId);

  const outer = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const target = useRef(0);
  const [exploded, setExploded] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!gate.load) setReady(false);
  }, [gate.load]);
  const gap = exploded ? 26 : 0;

  const setTarget = useCallback((v: number) => {
    target.current = v;
    if (range.current) range.current.value = String(Math.round(v * 100));
    setExploded(v > 0.5);
  }, []);

  const onProgress = useCallback((p: number) => stage.current?.style.setProperty("--p", p.toFixed(3)), []);

  // scroll-controlled progression (GSAP ScrollTrigger, loaded lazily, cleaned up on unmount)
  useEffect(() => {
    if (reduced || !outer.current) return;
    let kill: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled || !outer.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const st = ScrollTrigger.create({
        trigger: outer.current,
        start: "top top+=72",
        end: "bottom bottom",
        onUpdate: (self) => setTarget(smooth(0.1, 0.6, self.progress)),
      });
      kill = () => st.kill();
    })();
    return () => {
      cancelled = true;
      kill?.();
    };
  }, [reduced, setTarget]);

  return (
    <section
      ref={outer}
      id="construction"
      aria-labelledby="construction-title"
      className="relative h-[230svh] border-t border-line bg-surface md:h-[250svh]"
    >
      <div className="sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] overflow-hidden">
        <div ref={stage} className="container-x grid h-full grid-rows-[minmax(0,1fr)_auto] gap-4 py-4 lg:grid-cols-12 lg:grid-rows-1 lg:gap-10 lg:py-10" style={{ ["--p" as string]: 0 }}>
          {/* scene */}
          <div ref={gate.ref} className="stage theme-dark canvas-wrap min-h-0 lg:col-span-8">
            <div className={`absolute inset-0 grid place-items-center transition-opacity duration-300 ${gate.gl === "ok" && ready ? "opacity-0" : "opacity-100"}`} style={{ perspective: 1400 }}>
              <div className="[--s:0.6] sm:[--s:0.9]" style={{ transform: "scale(var(--s)) translateY(6%)" }}>
                <CssSheetStack
                  layers={[
                    { id: "b", colour: colour.hex, thickness: 10, lift: 0 },
                    { id: "c", colour: "#1c1814", thickness: 40, lift: 10 + gap },
                    { id: "t", colour: colour.hex, thickness: 10, lift: 10 + gap + 40 + gap },
                  ]}
                />
              </div>
            </div>
            {gate.load && !lowPower && (
              <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
                <ExplodedScene active={gate.visible} reduced={reduced} colour={colour.hex} progress={target} onProgress={onProgress} onReady={() => setReady(true)} />
              </div>
            )}
            <p className="label pointer-events-none absolute left-4 top-4 text-fg-muted">Illustrative · surface and core</p>
          </div>

          {/* copy + controls */}
          <div className="flex min-h-0 flex-col justify-center lg:col-span-4">
            <p className="label mb-3 text-accent-text lg:mb-5">
              <span aria-hidden>04 / </span>Material construction
            </p>
            <h2 id="construction-title" className="display-md !text-[clamp(1.75rem,3.4vw,3.25rem)]">
              Surface and core, taken apart.
            </h2>
            <p className="mt-3 hidden text-fg-muted sm:block lg:mt-5">
              Derrick Industries supplies solid phenolic compact laminate. This diagram separates the coloured surface layers from a dark core to explain the structure of the sheet.
            </p>

            <div className="mt-4 flex items-center gap-3 lg:mt-7">
              <Button type="button" variant="outline" aria-pressed={exploded} onClick={() => setTarget(exploded ? 0 : 1)} className="shrink-0">
                <Layers size={14} aria-hidden /> {exploded ? "Assemble" : "Explode"}
              </Button>
              <label className="flex min-w-0 flex-1 items-center gap-3">
                <span className="label text-fg-muted">Scrub</span>
                <input
                  ref={range}
                  type="range"
                  min={0}
                  max={100}
                  defaultValue={0}
                  className="range"
                  aria-label="Explode amount"
                  onChange={(e) => setTarget(Number(e.target.value) / 100)}
                />
              </label>
            </div>
            <p className="label mt-2 text-fg-muted lg:mt-3">{reduced ? "Use the controls" : "Scroll to explode · drag to rotate"}</p>

            <dl className="mt-5 hidden border-t border-line lg:block" style={{ opacity: "clamp(0, calc((var(--p) - 0.25) * 4), 1)" } as React.CSSProperties}>
              {layers.map((l, i) => (
                <div key={i} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line py-3">
                  <dt className="label text-accent-text">{l.name}</dt>
                  <dd className="text-sm text-fg-muted">{l.body}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 hidden text-xs text-fg-muted sm:block">
              Illustrative surface-and-core diagram. Layer proportions are exaggerated and are not manufacturing data.
            </p>
            <p className="sr-only" aria-live="polite">{exploded ? "Sheet exploded into surface layers and core" : "Sheet assembled"}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
