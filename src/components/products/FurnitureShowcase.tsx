"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { useConfigurator } from "@/hooks/useConfigurator";
import {
  furnitureMaterials,
  furnitureProducts,
  furnitureSpecs,
  getMaterial,
  hashToFamily,
  type FurnitureFamily,
  type FurnitureProduct,
} from "@/data/products/furniture";
import { QuickView, type QuickViewData } from "./QuickView";

const STORAGE_KEY = "derrick:furniture";

/** Subtle pointer-driven depth on the product photo. Disabled for touch, coarse pointers and reduced motion. */
function DepthFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = useRef(false);
  useEffect(() => {
    enabled.current = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
  }, []);
  const move = (e: PointerEvent) => {
    const el = ref.current;
    if (!el || !enabled.current) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 4}deg) scale(1.015)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`transition-transform duration-300 ease-out will-change-transform ${className}`}>
      {children}
    </div>
  );
}

export function FurnitureShowcase() {
  const uid = useId();
  const { setEnquiry } = useConfigurator();
  const [family, setFamily] = useState<FurnitureFamily>("ss");
  const [selectedId, setSelectedId] = useState<string>("ss-lab-cabinets");
  const [quick, setQuick] = useState<QuickViewData | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const list = useMemo(() => furnitureProducts.filter((p) => p.family === family), [family]);
  const material = getMaterial(family);
  const selected: FurnitureProduct = list.find((p) => p.id === selectedId) ?? list[0]!;

  const choose = useCallback((id: FurnitureFamily) => {
    setFamily(id);
    setSelectedId(furnitureProducts.find((p) => p.family === id)!.id);
    try {
      sessionStorage.setItem(STORAGE_KEY, id);
    } catch {}
  }, []);

  // restore selection, and honour #pp / #ms / #ss / #acc deep links from the menu
  useEffect(() => {
    const fromHash = () => {
      const k = window.location.hash.replace("#", "");
      const fam = hashToFamily[k];
      if (fam) choose(fam);
    };
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY) as FurnitureFamily | null;
      if (saved && furnitureMaterials.some((m) => m.id === saved)) choose(saved);
    } catch {}
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [choose]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = furnitureMaterials.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    choose(furnitureMaterials[next]!.id);
    tabRefs.current[next]?.focus();
  };

  const enquiryFor = (p: FurnitureProduct) => ({
    category: "lab-furniture" as const,
    product: p.name,
    configuration: `${getMaterial(p.family).name} · ${getMaterial(p.family).blurb}`,
    source: "featured" as const,
  });

  return (
    <div>
      {/* anchors for menu deep links */}
      {furnitureMaterials.map((m) => (
        <span key={m.id} id={m.id} className="block h-0 scroll-mt-28" />
      ))}

      <div role="tablist" aria-label="Furniture materials" className="grid grid-cols-2 border-y border-line sm:grid-cols-4">
        {furnitureMaterials.map((m, i) => {
          const on = m.id === family;
          return (
            <button
              key={m.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`${uid}-tab-${m.id}`}
              aria-selected={on}
              aria-controls={`${uid}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => choose(m.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`relative min-h-16 px-4 py-4 text-left transition-colors ${i % 2 === 1 ? "border-l border-line" : ""} ${i > 0 ? "sm:border-l sm:border-line" : ""} ${i > 1 ? "border-t border-line sm:border-t-0" : ""} ${on ? "text-fg" : "text-fg-muted hover:text-fg"}`}
            >
              <span className="block font-display text-2xl">{m.tab}</span>
              <span className="label mt-1 block">{m.count} products</span>
              <span aria-hidden className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent transition-transform duration-500 ${on ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${family}`} className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* detail preview */}
        <div className="min-w-0 lg:col-span-7">
          <DepthFrame>
            <div key={selected.id} className={`fade-in relative aspect-[4/3] overflow-hidden rounded-3xl ${selected.image.fit === "contain" ? "bg-surface-2" : "bg-surface-2"}`}>
              <Image
                src={selected.image.src}
                alt={selected.image.alt}
                fill
                sizes="(min-width:1024px) 58vw, 100vw"
                className={selected.image.fit === "contain" ? "object-contain p-8" : "object-cover"}
              />
              <span aria-hidden className="absolute left-3 top-3 size-4 border-l border-t border-accent" />
              <span aria-hidden className="absolute bottom-3 right-3 size-4 border-b border-r border-accent" />
            </div>
          </DepthFrame>
          <p className="label mt-3 flex justify-between text-fg-muted">
            <span>{selected.image.alt}</span>
            <span>
              {list.indexOf(selected) + 1} / {list.length}
            </span>
          </p>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <p className="label text-accent-text">{material.name}</p>
          <h3 className="mt-3 font-display text-4xl leading-none md:text-5xl">{selected.name}</h3>
          <p className="mt-4 text-fg-muted">{material.blurb}.</p>
          <dl className="mt-6 border-t border-line">
            {furnitureSpecs(selected).map((s) => (
              <div key={s.label} className="flex justify-between gap-4 border-b border-line py-3">
                <dt className="label text-fg-muted">{s.label}</dt>
                <dd className="text-right text-sm">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/contact" arrow onClick={() => setEnquiry(enquiryFor(selected))}>
              Request a quote
            </ButtonLink>
            <button
              type="button"
              onClick={() =>
                setQuick({
                  name: selected.name,
                  categoryLabel: `Lab furniture · ${material.tab}`,
                  image: selected.image,
                  summary: `${material.name} furniture: ${material.blurb.toLowerCase()}.`,
                  specs: furnitureSpecs(selected),
                  exploreHref: `/products#${family}`,
                  enquiry: enquiryFor(selected),
                })
              }
              className="label inline-flex min-h-12 items-center border border-fg/40 px-6 transition-colors hover:border-accent hover:text-accent-text"
            >
              Quick view
            </button>
          </div>
        </div>
      </div>

      {/* product cards */}
      <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5" aria-label={`${material.name} products`}>
        {list.map((p) => {
          const on = p.id === selected.id;
          return (
            <li key={p.id} className="overflow-hidden rounded-2xl border border-line bg-card">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setSelectedId(p.id)}
                className={`group block h-full w-full text-left transition-colors ${on ? "bg-surface-3/50" : "hover:bg-surface-3/30"}`}
              >
                <span className={`relative block aspect-[4/3] overflow-hidden ${p.image.fit === "contain" ? "bg-surface-2" : "bg-surface-2"}`}>
                  <Image
                    src={p.image.src}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 20vw, (min-width:768px) 33vw, 50vw"
                    className={`${p.image.fit === "contain" ? "object-contain p-3" : "object-cover"} transition-transform duration-500 group-hover:scale-[1.04]`}
                  />
                </span>
                <span className="relative block p-4">
                  <span aria-hidden className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-accent transition-transform duration-500 ${on ? "scale-x-100" : "scale-x-0"}`} />
                  <span className="label block text-fg-muted">{material.tab}</span>
                  <span className="mt-1 block text-sm font-medium">{p.name}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="label mt-3 text-fg-muted">
        Showing {list.length} representative {list.length === 1 ? "product" : "products"} of {material.count} in this range · full catalogue on request
      </p>

      <QuickView data={quick} onClose={() => setQuick(null)} />
    </div>
  );
}
