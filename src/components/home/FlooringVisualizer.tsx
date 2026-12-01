"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Segmented } from "@/components/configurator/controls";
import { useSceneGate } from "@/hooks/useSceneGate";
import { useConfigurator } from "@/hooks/useConfigurator";
import {
  constructionCopy,
  environments,
  flooringSpecs,
  flooringSwatches,
  TOTAL_FLOORING_SWATCHES,
  type EnvironmentId,
  type FlooringConstruction,
} from "@/data/flooring";

const FlooringScene = dynamic(() => import("@/components/three/FlooringScene"), { ssr: false });

type View = "room" | "photo";

export function FlooringVisualizer() {
  const gate = useSceneGate();
  const { setEnquiry } = useConfigurator();
  const [construction, setConstruction] = useState<FlooringConstruction>("heterogeneous");
  const [swatchId, setSwatchId] = useState("heterogeneous-speckle-03");
  const [env, setEnv] = useState<EnvironmentId>("laboratory");
  const [view, setView] = useState<View>("room");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!gate.load) setReady(false);
  }, [gate.load]);

  const swatch = flooringSwatches.find((s) => s.id === swatchId)!;
  const list = useMemo(() => flooringSwatches.filter((s) => s.construction === construction), [construction]);
  const webgl = gate.gl === "ok";
  const envLabel = environments.find((e) => e.id === env)!.label;

  // keep a valid selection when switching construction
  useEffect(() => {
    if (swatch.construction !== construction) setSwatchId(list[0]!.id);
  }, [construction, swatch.construction, list]);

  // photo view needs a photo; fall back to the room (or CSS floor) when the pattern has none
  const effectiveView: View = view === "photo" && swatch.photo ? "photo" : "room";

  return (
    <section id="flooring" aria-labelledby="flooring-title" className="border-t border-line bg-surface-2 py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            index="05"
            eyebrow="Flooring visualiser"
            title={<span id="flooring-title">Try a vinyl floor in the room.</span>}
            intro="Pick a construction and pattern, then look around a laboratory, hospital corridor or industrial workspace. Patterns update instantly."
          />
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* viewport */}
          <div className="min-w-0 lg:col-span-8">
            <div ref={gate.ref} className="stage theme-dark canvas-wrap h-[380px] sm:h-[500px] lg:h-[600px]">
              {/* CSS floor: instant paint and the no-WebGL fallback */}
              <CssFloor texture={swatch.texture} hidden={effectiveView === "photo" || (webgl && ready)} />

              {gate.load && effectiveView === "room" && (
                <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
                  <FlooringScene active={gate.visible} env={env} swatchId={swatchId} onReady={() => setReady(true)} />
                </div>
              )}

              {effectiveView === "photo" && swatch.photo && (
                <Image
                  key={swatch.photo.src}
                  src={swatch.photo.src}
                  alt={swatch.photo.alt}
                  fill
                  sizes="(min-width:1024px) 62vw, 100vw"
                  className="fade-in object-cover"
                />
              )}

              <p className="label pointer-events-none absolute left-4 top-4 bg-surface/80 px-2 py-1 text-fg-muted">
                {effectiveView === "photo" ? "Photograph · Derrick Industries" : webgl ? `${envLabel} · drag to look around` : "Preview mode · 3D unavailable"}
              </p>
              <p className="pointer-events-none absolute bottom-4 left-4 bg-surface/85 px-3 py-2">
                <span className="label block text-accent-text">{swatch.construction}</span>
                <span className="font-display text-2xl">{swatch.name}</span>
              </p>

              <div className="absolute bottom-4 right-4 flex" role="group" aria-label="View">
                {(["room", "photo"] as const).map((v) => {
                  const disabled = v === "photo" && !swatch.photo;
                  return (
                    <button
                      key={v}
                      type="button"
                      disabled={disabled}
                      aria-pressed={effectiveView === v}
                      title={disabled ? "No photograph available for this pattern" : undefined}
                      onClick={() => setView(v)}
                      className={`label min-h-11 border border-line px-4 transition-colors disabled:opacity-35 ${
                        v === "photo" ? "-ml-px" : ""
                      } ${effectiveView === v ? "border-accent bg-accent text-on-accent" : "bg-surface/85 hover:border-fg/50"}`}
                    >
                      {v === "room" ? (webgl ? "3D room" : "Floor") : "Photo"}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="label mt-3 text-fg-muted">
              Simplified room · pattern scale and colour are illustrative · pattern names derived from file names
            </p>
          </div>

          {/* controls */}
          <div className="min-w-0 space-y-8 lg:col-span-4">
            <Segmented<FlooringConstruction>
              legend="Construction"
              name="flooring-construction"
              options={[
                { id: "homogeneous", label: "Homogeneous" },
                { id: "heterogeneous", label: "Heterogeneous" },
              ]}
              value={construction}
              onChange={setConstruction}
            />
            <p className="-mt-4 text-sm text-fg-muted">{constructionCopy[construction]}</p>

            <fieldset className="min-w-0">
              <legend className="label mb-3 flex w-full justify-between text-fg-muted">
                <span>Pattern</span>
                <span>
                  {list.length} of {TOTAL_FLOORING_SWATCHES} shown
                </span>
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {list.map((s) => (
                  <label key={s.id} className="relative cursor-pointer" title={s.name}>
                    <input type="radio" name="flooring-pattern" value={s.id} checked={s.id === swatchId} onChange={() => setSwatchId(s.id)} className="peer sr-only" />
                    <span className="relative block aspect-square overflow-hidden border border-line peer-checked:ring-2 peer-checked:ring-accent peer-checked:ring-offset-2 peer-checked:ring-offset-surface-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-fg">
                      <Image src={s.swatch} alt="" fill sizes="120px" className="object-cover" />
                    </span>
                    <span aria-hidden className="absolute -right-1 -top-1 grid size-4 place-items-center bg-accent text-on-accent opacity-0 peer-checked:opacity-100">
                      <Check size={11} strokeWidth={3} />
                    </span>
                    <span className="label mt-1.5 block text-fg-muted peer-checked:text-fg">{s.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="min-w-0">
              <legend className="label mb-3 text-fg-muted">Environment</legend>
              <div className="grid gap-px">
                {environments.map((e) => (
                  <label key={e.id} className="cursor-pointer">
                    <input type="radio" name="flooring-env" value={e.id} checked={env === e.id} onChange={() => { setEnv(e.id); setView("room"); }} className="peer sr-only" />
                    <span className="label flex min-h-12 items-center justify-between border border-line px-4 transition-colors hover:border-fg/50 peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg">
                      {e.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <dl className="border-t border-line">
              {flooringSpecs.map((r) => (
                <div key={r.label} className="flex justify-between gap-4 border-b border-line py-3">
                  <dt className="label text-fg-muted">{r.label}</dt>
                  <dd className="text-sm">{r.value}</dd>
                </div>
              ))}
            </dl>

            <ButtonLink
              href="/contact"
              arrow
              className="w-full"
              onClick={() =>
                setEnquiry({
                  category: "flooring",
                  product: `Vinyl flooring — ${swatch.name}`,
                  configuration: `${swatch.construction} · ${swatch.range} · previewed in ${envLabel.toLowerCase()}`,
                  source: "category",
                })
              }
            >
              Request a quote for {swatch.name}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Perspective CSS floor using the pattern as a repeating tile. */
function CssFloor({ texture, hidden }: { texture: string; hidden: boolean }) {
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden transition-opacity duration-300 ${hidden ? "opacity-0" : "opacity-100"}`}>
      <div className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-surface-3 to-surface-2" />
      <div className="absolute inset-x-0 bottom-0 h-[58%] overflow-hidden" style={{ perspective: 520, perspectiveOrigin: "50% 0%" }}>
        <div
          className="absolute left-[-50%] top-0 h-[260%] w-[200%] origin-top"
          style={{ transform: "rotateX(68deg)", backgroundImage: `url(${texture})`, backgroundSize: "180px 180px" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-surface-2/80 via-transparent to-transparent" />
      </div>
    </div>
  );
}
