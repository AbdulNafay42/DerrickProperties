"use client";

import Image from "next/image";
import { useState } from "react";
import { Check } from "lucide-react";
import { constructionCopy, flooringSpecs, flooringSwatches, type FlooringConstruction } from "@/data/flooring";

const builds: { id: FlooringConstruction; title: string; tag: string }[] = [
  { id: "homogeneous", title: "Homogeneous", tag: "Through-colour" },
  { id: "heterogeneous", title: "Heterogeneous", tag: "Multi-layer" },
];

/**
 * Side-by-side cross-sections of the two vinyl constructions, filled with the real swatch you pick.
 * Homogeneous = one through-colour sheet; heterogeneous = multi-layer (layer names are illustrative).
 */
export function FlooringBuildDiagram() {
  const [active, setActive] = useState<FlooringConstruction>("homogeneous");
  const [swatchId, setSwatchId] = useState("homogeneous-classic-03");
  const swatch = flooringSwatches.find((s) => s.id === swatchId)!;
  const tex = { backgroundImage: `url(${swatch.texture})`, backgroundSize: "120px 120px" };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <div role="group" aria-label="Flooring construction" className="grid gap-4 sm:grid-cols-2">
          {builds.map((b) => {
            const on = active === b.id;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(b.id)}
                className={`group rounded-2xl border p-5 text-left transition-all duration-300 ${on ? "border-accent bg-surface shadow-[var(--shadow-soft)]" : "border-line hover:border-fg/30"}`}
              >
                <span className="label text-accent-text">{b.tag}</span>
                <span className="mt-1 block font-display text-3xl">{b.title}</span>

                {/* cross-section */}
                <span aria-hidden className="mt-5 block">
                  <span className="relative block overflow-hidden rounded-lg border border-fg/20 shadow-sm">
                    {b.id === "homogeneous" ? (
                      <span className="block h-28 transition-transform duration-500 group-hover:scale-[1.02]" style={tex} />
                    ) : (
                      <>
                        <span className="block h-7 bg-gradient-to-b from-white/70 to-white/30" style={{ backgroundColor: "#e9eef2" }} />
                        <span className="block h-14" style={tex} />
                        <span className="block h-7 bg-[#9aa1a8]" />
                      </>
                    )}
                    <span className="absolute inset-0 bg-gradient-to-b from-white/18 to-transparent" />
                  </span>
                  <span className="mt-2 flex items-center justify-between text-xs font-medium text-fg-muted">
                    <span>2.0 mm</span>
                    <span>{b.id === "homogeneous" ? "same colour all the way through" : "layers illustrative"}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-5 max-w-xl text-fg-muted" aria-live="polite">
          {constructionCopy[active]}
        </p>
      </div>

      <div className="min-w-0 space-y-7 lg:col-span-5">
        <fieldset className="min-w-0">
          <legend className="label mb-3 text-fg-muted">Fill with a real pattern</legend>
          <div className="grid grid-cols-4 gap-2">
            {flooringSwatches.map((s) => (
              <label key={s.id} className="relative cursor-pointer" title={s.name}>
                <input type="radio" name="diagram-swatch" value={s.id} checked={swatchId === s.id} onChange={() => setSwatchId(s.id)} className="peer sr-only" />
                <span className="relative block aspect-square overflow-hidden rounded-xl border border-line peer-checked:ring-2 peer-checked:ring-accent peer-checked:ring-offset-2 peer-checked:ring-offset-card peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg">
                  <Image src={s.swatch} alt="" fill sizes="80px" className="object-cover" />
                </span>
                <span aria-hidden className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-accent text-on-accent opacity-0 peer-checked:opacity-100">
                  <Check size={12} strokeWidth={3} />
                </span>
                <span className="sr-only">{s.name}</span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-fg-muted">{swatch.name}</p>
        </fieldset>
        <dl className="border-t border-line">
          {flooringSpecs.map((r) => (
            <div key={r.label} className="flex justify-between gap-4 border-b border-line py-3">
              <dt className="label text-fg-muted">{r.label}</dt>
              <dd className="text-sm font-medium">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
