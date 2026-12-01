"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { useConfigurator } from "@/hooks/useConfigurator";
import { getColour, phenolicColours, TOTAL_ADVERTISED_COLOURS } from "@/data/colours";

/**
 * The advertised 24-colour range as a chart: the 10 colours Derrick Industries names publicly are real,
 * selectable chips (they drive the 3D configurator); the other 14 are shown as open slots, because the
 * public site advertises them but does not name them.
 */
export function ColourRangeDiagram() {
  const { config, setColour } = useConfigurator();
  const current = getColour(config.colourId);
  const unnamed = TOTAL_ADVERTISED_COLOURS - phenolicColours.length;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <fieldset className="min-w-0">
          <legend className="sr-only">Phenolic colour range</legend>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
            {phenolicColours.map((c) => (
              <label key={c.id} className="relative cursor-pointer" title={c.name}>
                <input type="radio" name="diagram-colour" value={c.id} checked={config.colourId === c.id} onChange={() => setColour(c.id)} className="peer sr-only" />
                <span
                  aria-hidden
                  className="block aspect-square rounded-full border border-fg/15 shadow-sm transition-transform duration-300 hover:-translate-y-1 peer-checked:scale-110 peer-checked:ring-2 peer-checked:ring-accent peer-checked:ring-offset-2 peer-checked:ring-offset-card peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-fg"
                  style={{ background: c.hex }}
                />
                <span aria-hidden className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-accent text-on-accent opacity-0 transition-opacity peer-checked:opacity-100">
                  <Check size={12} strokeWidth={3} />
                </span>
                <span className="sr-only">{c.name}</span>
              </label>
            ))}
            {Array.from({ length: unnamed }, (_, i) => (
              <span key={i} aria-hidden className="grid aspect-square place-items-center rounded-full border-2 border-dashed border-line text-lg text-fg-muted/60">
                +
              </span>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-muted">
          <span className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-full bg-fg" /> {phenolicColours.length} named on the site</span>
          <span className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-full border-2 border-dashed border-fg-muted" /> {unnamed} more advertised, not yet named</span>
        </div>
        <p className="mt-3 max-w-xl text-sm text-fg-muted">
          Derrick Industries advertises {TOTAL_ADVERTISED_COLOURS} solid colours. Render colours are approximated from the swatch photographs.
        </p>
      </div>

      <div className="min-w-0 lg:col-span-5">
        <div className="overflow-hidden rounded-3xl border border-line bg-surface">
          <div className="relative aspect-[16/10] bg-surface-2">
            <Image key={current.id} src={current.swatch} alt={`${current.name} phenolic swatch photograph`} fill sizes="(min-width:1024px) 40vw, 100vw" className="fade-in object-cover" />
          </div>
          <div className="flex items-end justify-between gap-4 p-5">
            <div>
              <p className="label text-fg-muted">Selected colour</p>
              <p className="mt-1 font-display text-4xl leading-none" aria-live="polite">{current.name}</p>
            </div>
            <span aria-hidden className="size-10 shrink-0 rounded-full border border-fg/15 shadow-sm" style={{ background: current.hex }} />
          </div>
        </div>
        <ButtonLink href="#configurator" variant="outline" arrow className="mt-5 w-full sm:w-auto">
          View {current.name} in 3D
        </ButtonLink>
      </div>
    </div>
  );
}
