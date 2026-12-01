"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { furnitureMaterials, furnitureProducts, type FurnitureFamily } from "@/data/products/furniture";

const TOTAL = furnitureMaterials.reduce((a, m) => a + m.count, 0); // 3 + 6 + 12 + 24 = 45 (published)

/** Colour per family: tonal ramp of the brand palette so the proportional bar reads at a glance. */
const tone: Record<FurnitureFamily, string> = {
  pp: "#c9a24a",
  ms: "#8696a8",
  ss: "#5b6a7b",
  acc: "#1a1c1f",
};

/** The published 45-product laboratory furniture range, broken down by material family. */
export function FurnitureRangeDiagram() {
  const [active, setActive] = useState<FurnitureFamily>("ss");
  const m = furnitureMaterials.find((x) => x.id === active)!;
  const samples = furnitureProducts.filter((p) => p.family === active).slice(0, 4);

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <p>
          <span className="numeral text-6xl md:text-7xl">{TOTAL}</span>
          <span className="ml-2 text-fg-muted">laboratory furniture products</span>
        </p>
      </div>

      {/* proportional bar (decorative; selection happens with the cards below) */}
      <div aria-hidden className="mt-5 flex h-14 gap-1 overflow-hidden rounded-2xl">
        {furnitureMaterials.map((f) => (
          <div
            key={f.id}
            className={`grid place-items-center text-sm font-semibold text-white transition-all duration-500 ${active === f.id ? "opacity-100" : "opacity-45"}`}
            style={{ width: `${(f.count / TOTAL) * 100}%`, background: tone[f.id], flexGrow: 0 }}
          >
            {f.count >= 6 ? f.count : ""}
          </div>
        ))}
      </div>

      <div role="group" aria-label="Material families" className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {furnitureMaterials.map((f) => {
          const on = f.id === active;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(f.id)}
              className={`rounded-2xl border p-4 text-left transition-all duration-300 ${on ? "border-accent bg-surface shadow-[var(--shadow-soft)]" : "border-line hover:border-fg/30"}`}
            >
              <span aria-hidden className="block h-1.5 w-10 rounded-full" style={{ background: tone[f.id] }} />
              <span className="mt-3 block font-display text-3xl leading-none">{f.tab}</span>
              <span className="mt-1 block text-sm text-fg-muted">{f.count} products</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 rounded-3xl bg-surface p-5 md:grid-cols-12 md:p-8" aria-live="polite">
        <div className="md:col-span-5">
          <p className="label text-accent-text">{m.name}</p>
          <p className="mt-2 font-display text-3xl leading-tight md:text-4xl">{m.blurb}.</p>
          <p className="mt-3 text-sm text-fg-muted">
            {m.count} of {TOTAL} products ({Math.round((m.count / TOTAL) * 100)}% of the range).
          </p>
          <Link href={`/products#${m.id}`} className="mt-5 inline-flex min-h-11 items-center text-sm font-medium underline decoration-accent underline-offset-4 hover:text-accent-text">
            Browse {m.tab} furniture
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:col-span-7 md:grid-cols-4" aria-label={`${m.name} examples`}>
          {samples.map((p) => (
            <li key={p.id} className="overflow-hidden rounded-2xl border border-line bg-card">
              <span className="relative block aspect-square bg-surface-2">
                <Image src={p.image.src} alt="" fill sizes="(min-width:768px) 12vw, 40vw" className={p.image.fit === "contain" ? "object-contain p-2" : "object-cover"} />
              </span>
              <span className="block px-3 py-2 text-xs font-medium leading-tight">{p.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
