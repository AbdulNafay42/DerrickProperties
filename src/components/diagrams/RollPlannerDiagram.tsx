"use client";

import { useId, useState } from "react";
import { Check } from "lucide-react";
import { flooringSwatches } from "@/data/flooring";

/** Published roll size: 2 m × 20 m (derrick.industries). */
const ROLL_W = 2;
const ROLL_L = 20;

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/**
 * Top-down roll layout for a rectangular room using the published 2 m × 20 m vinyl roll.
 * Strips run along the room's length; the last strip is trimmed. Indicative only: real layouts depend on
 * seams, pattern matching and the project, so this is not a quotation.
 */
export function RollPlannerDiagram() {
  const uid = useId().replace(/:/g, "");
  const [w, setW] = useState(8);
  const [l, setL] = useState(12);
  const [swatchId, setSwatchId] = useState("heterogeneous-speckle-03");
  const swatch = flooringSwatches.find((s) => s.id === swatchId)!;

  const strips = Math.ceil(w / ROLL_W);
  const linear = strips * l;
  const rolls = Math.ceil(linear / ROLL_L);
  const area = w * l;
  const trim = strips * ROLL_W * l - area;

  // drawing geometry (viewBox 600 × 380), room centred with room for dimension text
  const maxW = 470;
  const maxH = 270;
  const s = Math.min(maxW / (strips * ROLL_W), maxH / l);
  const x0 = 96;
  const y0 = 50;
  const rw = w * s;
  const rh = l * s;
  const vbW = Math.max(x0 + strips * ROLL_W * s + 28, 330);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <svg
          viewBox={`0 0 ${vbW} 380`}
          className="mx-auto h-auto max-h-[440px] w-full"
          role="img"
          aria-label={`Roll layout for a ${fmt(w)} by ${fmt(l)} metre room: ${strips} strips of the 2 metre wide roll, ${fmt(linear)} metres of roll, about ${rolls} rolls of 20 metres. Indicative.`}
        >
          <defs>
            <pattern id={`${uid}-tex`} patternUnits="userSpaceOnUse" width="70" height="70">
              <image href={swatch.texture} width="70" height="70" preserveAspectRatio="xMidYMid slice" />
            </pattern>
            <pattern id={`${uid}-hatch`} patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="var(--color-fg-muted)" strokeWidth="1.2" opacity="0.6" />
            </pattern>
            <clipPath id={`${uid}-room`}>
              <rect x={x0} y={y0} width={rw} height={rh} />
            </clipPath>
          </defs>

          {/* strips, clipped to the room */}
          <g clipPath={`url(#${uid}-room)`}>
            {Array.from({ length: strips }, (_, i) => (
              <rect key={i} x={x0 + i * ROLL_W * s} y={y0} width={ROLL_W * s} height={rh} fill={`url(#${uid}-tex)`} opacity={i % 2 ? 0.9 : 1} style={{ transition: "all .4s cubic-bezier(0.16,1,0.3,1)" }} />
            ))}
          </g>
          {/* trimmed off-cut of the last strip */}
          {trim > 0.001 && (
            <rect x={x0 + rw} y={y0} width={strips * ROLL_W * s - rw} height={rh} fill={`url(#${uid}-hatch)`} stroke="var(--color-fg-muted)" strokeWidth="1" strokeDasharray="5 4" opacity="0.8" />
          )}
          {/* seams */}
          {Array.from({ length: strips - 1 }, (_, i) => (
            <line key={i} x1={x0 + (i + 1) * ROLL_W * s} y1={y0} x2={x0 + (i + 1) * ROLL_W * s} y2={y0 + rh} stroke="var(--color-fg)" strokeWidth="1.4" opacity="0.7" />
          ))}
          <rect x={x0} y={y0} width={rw} height={rh} fill="none" stroke="var(--color-fg)" strokeWidth="2.4" />

          {/* dimensions */}
          <g stroke="var(--color-fg)" strokeWidth="1.2" fill="none">
            <line x1={x0} y1={y0 - 18} x2={x0 + rw} y2={y0 - 18} />
            <line x1={x0} y1={y0 - 24} x2={x0} y2={y0 - 12} />
            <line x1={x0 + rw} y1={y0 - 24} x2={x0 + rw} y2={y0 - 12} />
            <line x1={x0 - 22} y1={y0} x2={x0 - 22} y2={y0 + rh} />
            <line x1={x0 - 28} y1={y0} x2={x0 - 16} y2={y0} />
            <line x1={x0 - 28} y1={y0 + rh} x2={x0 - 16} y2={y0 + rh} />
          </g>
          <text x={x0 + rw / 2} y={y0 - 28} textAnchor="middle" fontSize="23" fontWeight="600" fill="var(--color-accent-text)">{fmt(w)} m</text>
          <text x={x0 - 38} y={y0 + rh / 2} textAnchor="middle" fontSize="23" fontWeight="600" fill="var(--color-accent-text)" transform={`rotate(-90 ${x0 - 38} ${y0 + rh / 2})`}>{fmt(l)} m</text>
          
        </svg>
        <p className="mt-2 text-sm text-fg-muted">
          Indicative only: seams, pattern matching and wastage are confirmed per project. Hatched area is the trimmed off-cut of the last strip.
        </p>
      </div>

      <div className="min-w-0 space-y-7 lg:col-span-5">
        <div className="space-y-5">
          <div>
            <label htmlFor={`${uid}-w`} className="flex items-end justify-between">
              <span className="label text-fg-muted">Room width</span>
              <output htmlFor={`${uid}-w`} className="numeral text-4xl">{fmt(w)}<span className="ml-1 font-sans text-base text-accent-text">m</span></output>
            </label>
            <input id={`${uid}-w`} type="range" className="range" min={2} max={30} step={0.5} value={w} aria-valuetext={`${fmt(w)} metres`} style={{ ["--pct" as string]: `${((w - 2) / 28) * 100}%` }} onChange={(e) => setW(Number(e.target.value))} />
          </div>
          <div>
            <label htmlFor={`${uid}-l`} className="flex items-end justify-between">
              <span className="label text-fg-muted">Room length</span>
              <output htmlFor={`${uid}-l`} className="numeral text-4xl">{fmt(l)}<span className="ml-1 font-sans text-base text-accent-text">m</span></output>
            </label>
            <input id={`${uid}-l`} type="range" className="range" min={2} max={40} step={0.5} value={l} aria-valuetext={`${fmt(l)} metres`} style={{ ["--pct" as string]: `${((l - 2) / 38) * 100}%` }} onChange={(e) => setL(Number(e.target.value))} />
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-3 text-center" aria-live="polite">
          {[
            ["Strips", String(strips)],
            ["Roll metres", fmt(linear)],
            ["Rolls of 20 m", `≈ ${rolls}`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-surface p-3">
              <dd className="numeral text-4xl">{v}</dd>
              <dt className="mt-1 text-xs text-fg-muted">{k}</dt>
            </div>
          ))}
        </dl>
        <p className="text-sm text-fg-muted">
          Floor area {fmt(area)} m². Roll size 2 m × 20 m (40 m²).
        </p>

        <fieldset className="min-w-0">
          <legend className="label mb-3 text-fg-muted">Pattern</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {flooringSwatches.map((sw) => (
              <label key={sw.id} className="relative cursor-pointer" title={sw.name}>
                <input type="radio" name="roll-swatch" value={sw.id} checked={swatchId === sw.id} onChange={() => setSwatchId(sw.id)} className="peer sr-only" />
                <span className="relative block aspect-square overflow-hidden rounded-lg border border-line peer-checked:ring-2 peer-checked:ring-accent peer-checked:ring-offset-2 peer-checked:ring-offset-card peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg" style={{ backgroundImage: `url(${sw.swatch})`, backgroundSize: "cover" }} />
                <span aria-hidden className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-accent text-on-accent opacity-0 peer-checked:opacity-100">
                  <Check size={10} strokeWidth={3} />
                </span>
                <span className="sr-only">{sw.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
