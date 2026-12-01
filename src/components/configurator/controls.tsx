"use client";

import { Check, Minus, Plus } from "lucide-react";
import { THICKNESS_RANGE, thicknessSamples } from "@/data/thicknesses";
import type { PhenolicColour } from "@/types";

export function ColourSwatches({
  colours,
  value,
  onChange,
  total,
}: {
  colours: PhenolicColour[];
  value: string;
  onChange: (id: string) => void;
  total: number;
}) {
  const current = colours.find((c) => c.id === value) ?? colours[0]!;
  return (
    <fieldset className="min-w-0">
      <legend className="label mb-3 flex w-full justify-between text-fg-muted">
        <span>Surface colour</span>
        <span className="text-fg">
          {current.name} <span className="text-fg-muted">· {colours.length} of {total} shown</span>
        </span>
      </legend>
      <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {colours.map((c) => (
          <label key={c.id} className="relative shrink-0 cursor-pointer snap-start" title={c.name}>
            <input
              type="radio"
              name="phenolic-colour"
              value={c.id}
              checked={value === c.id}
              onChange={() => onChange(c.id)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="block size-12 rounded-full border border-fg/15 shadow-sm transition-transform peer-checked:ring-2 peer-checked:ring-accent peer-checked:ring-offset-2 peer-checked:ring-offset-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-fg hover:-translate-y-0.5"
              style={{ background: c.hex }}
            />
            <span aria-hidden className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-accent text-on-accent opacity-0 transition-opacity peer-checked:opacity-100">
              <Check size={11} strokeWidth={3} />
            </span>
            <span className="sr-only">{c.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ThicknessSlider({ value, onChange, id = "thickness-range" }: { value: number; onChange: (mm: number) => void; id?: string }) {
  const { min, max, step } = THICKNESS_RANGE;
  const pct = ((value - min) / (max - min)) * 100;
  const marks = [min, ...thicknessSamples.map((s) => s.mm).filter((m) => m !== max), max];
  return (
    <fieldset className="min-w-0">
      <div className="flex items-end justify-between">
        <legend className="label text-fg-muted">Thickness</legend>
        <output htmlFor={id} aria-live="off" className="font-display text-5xl leading-none">
          {value}
          <span className="label ml-1 text-accent-text">mm</span>
        </output>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          aria-label="Decrease thickness by 1 millimetre"
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line hover:border-accent hover:text-accent-text disabled:opacity-30"
        >
          <Minus size={16} aria-hidden />
        </button>
        <input
          id={id}
          aria-label="Thickness in millimetres"
          type="range"
          className="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={`${value} millimetres`}
          style={{ ["--pct" as string]: `${pct}%` }}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <button
          type="button"
          aria-label="Increase thickness by 1 millimetre"
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line hover:border-accent hover:text-accent-text disabled:opacity-30"
        >
          <Plus size={16} aria-hidden />
        </button>
      </div>
      <div aria-hidden className="relative mx-[3.25rem] mt-0 h-6">
        {marks.map((m) => (
          <span
            key={m}
            className={`label absolute top-0 -translate-x-1/2 ${m === value ? "text-accent-text" : "text-fg-muted"}`}
            style={{ left: `${((m - min) / (max - min)) * 100}%` }}
          >
            {m}
          </span>
        ))}
      </div>
    </fieldset>
  );
}

export function Segmented<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="label mb-3 text-fg-muted">{legend}</legend>
      <div className="grid gap-1 rounded-full bg-surface-2 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <label key={o.id} className="relative cursor-pointer">
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
            <span className="flex min-h-11 items-center justify-center rounded-full px-3 text-center text-sm font-medium transition-colors hover:bg-surface-3 peer-checked:bg-accent peer-checked:text-on-accent peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
