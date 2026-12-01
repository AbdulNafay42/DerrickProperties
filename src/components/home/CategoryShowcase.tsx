"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { categories, type Category, type CategoryId } from "@/data/products/categories";
import { phenolicColours, getColour, TOTAL_ADVERTISED_COLOURS } from "@/data/colours";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { useConfigurator } from "@/hooks/useConfigurator";

const flooringSwatches = [
  ["homogeneous-classic-03", "Classic"],
  ["homogeneous-terrazzo-02", "Terrazzo"],
  ["homogeneous-tile-sheet-04", "Tile sheet"],
  ["heterogeneous-stone-wood-02", "Stone & wood"],
  ["heterogeneous-stone-wood-07", "Stone & wood"],
  ["heterogeneous-speckle-03", "Speckle"],
  ["heterogeneous-speckle-08", "Speckle"],
  ["heterogeneous-linear-05", "Linear"],
] as const;

const STORAGE_KEY = "derrick:category";

export function CategoryShowcase() {
  const uid = useId();
  const [active, setActive] = useState<CategoryId>("phenolic-sheets");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // preserve the selected category across navigation within the session
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY) as CategoryId | null;
      if (saved && categories.some((c) => c.id === saved)) setActive(saved);
    } catch {}
  }, []);

  const select = useCallback((id: CategoryId) => {
    setActive(id);
    try {
      sessionStorage.setItem(STORAGE_KEY, id);
    } catch {}
  }, []);

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = categories.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    select(categories[next]!.id);
    tabRefs.current[next]?.focus();
  };

  const category = categories.find((c) => c.id === active)!;

  return (
    <section id="categories" aria-labelledby="categories-title" className="on-paper py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            tone="light"
            index="01"
            eyebrow="Product lines"
            title={<span id="categories-title">Three product lines, one standard of specification.</span>}
            intro="Choose a line to explore its photography, verified specifications and finishes."
          />
        </Reveal>

        <div role="tablist" aria-label="Product categories" className="mt-12 grid border-y border-line sm:grid-cols-3">
          {categories.map((c, i) => {
            const on = c.id === active;
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`${uid}-tab-${c.id}`}
                aria-selected={on}
                aria-controls={`${uid}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => select(c.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={`relative flex min-h-16 items-baseline gap-4 px-1 py-4 text-left transition-colors sm:px-5 sm:py-6 ${
                  i > 0 ? "border-t border-line sm:border-l sm:border-t-0" : ""
                } ${on ? "text-fg" : "text-fg-muted hover:text-fg"}`}
              >
                <span className={`label ${on ? "text-accent-text" : ""}`}>{c.index}</span>
                <span className="font-display text-2xl md:text-3xl">{c.name}</span>
                <span aria-hidden className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent transition-transform duration-500 ${on ? "scale-x-100" : "scale-x-0"}`} />
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`} className="mt-10 md:mt-14">
          <CategoryPanel key={category.id} category={category} />
        </div>
      </div>
    </section>
  );
}

export function CategoryPanel({ category }: { category: Category }) {
  const [idx, setIdx] = useState(0);
  const img = category.gallery[idx]!;
  const { setEnquiry, config, setColour } = useConfigurator();
  const colour = getColour(config.colourId);

  return (
    <div className="panel-in grid gap-10 lg:grid-cols-12 lg:gap-14">
      {/* gallery */}
      <div className="min-w-0 lg:col-span-7">
        <div className="flex min-w-0 flex-col gap-3 lg:flex-row-reverse">
          <figure className="relative min-w-0 flex-1">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface-2 lg:aspect-[5/4]">
              <Image
                key={img.src}
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width:1024px) 46vw, 100vw"
                className="fade-in object-cover"
                preload={idx === 0 && category.id === "phenolic-sheets"}
              />
              <span aria-hidden className="absolute left-3 top-3 size-4 border-l border-t border-accent" />
              <span aria-hidden className="absolute bottom-3 right-3 size-4 border-b border-r border-accent" />
            </div>
            <figcaption className="label text-fg-muted mt-3 flex justify-between">
              <span>{img.caption}</span>
              <span>
                {String(idx + 1).padStart(2, "0")} / {String(category.gallery.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:w-20 lg:shrink-0 lg:flex-col lg:overflow-visible lg:pb-0" aria-label="Gallery thumbnails">
            {category.gallery.map((g, i) => (
              <li key={g.src} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Show image ${i + 1}: ${g.caption}`}
                  aria-current={i === idx}
                  className={`relative block size-16 overflow-hidden rounded-xl border-2 transition-all lg:size-20 ${
                    i === idx ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={g.src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* details */}
      <div className="min-w-0 lg:col-span-5">
        <h3 className="font-display text-4xl md:text-5xl">{category.headline}</h3>
        <p className="mt-5 text-base text-fg-muted md:text-lg">{category.description}</p>

        <dl className="mt-8 border-t border-line">
          {category.specs.map((s) => (
            <div key={s.label} className="flex items-baseline justify-between gap-6 border-b border-line py-3">
              <dt className="label text-fg-muted">{s.label}</dt>
              <dd className="text-right text-sm font-medium md:text-base">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8">
          <p className="label text-fg-muted mb-3">{category.chipsLabel}</p>
          <ul className="flex flex-wrap gap-2">
            {category.chips.map((c) => (
              <li key={c.label} className="border border-line px-3 py-1.5 text-sm">
                {c.label}
                {c.note && <span className="label text-fg-muted ml-2">{c.note}</span>}
              </li>
            ))}
          </ul>
        </div>

        {category.id === "phenolic-sheets" && (
          <div className="mt-8">
            <p className="label text-fg-muted mb-3 flex justify-between">
              <span>Colours · {colour.name}</span>
              <span>10 of {TOTAL_ADVERTISED_COLOURS} shown</span>
            </p>
            <fieldset className="min-w-0">
              <legend className="sr-only">Phenolic colour</legend>
              <div className="flex flex-wrap gap-2">
                {phenolicColours.map((c) => (
                  <label key={c.id} title={c.name} className="relative cursor-pointer">
                    <input type="radio" name="category-colour" value={c.id} checked={config.colourId === c.id} onChange={() => setColour(c.id)} className="peer sr-only" />
                    <span className="relative block size-11 overflow-hidden rounded-full border-2 border-transparent transition-transform hover:-translate-y-0.5 peer-checked:border-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-text">
                      <Image src={c.swatch} alt="" fill sizes="44px" className="object-cover" />
                    </span>
                    <span className="sr-only">{c.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {category.id === "flooring" && (
          <div className="mt-8">
            <p className="label text-fg-muted mb-3 flex justify-between">
              <span>Swatches</span>
              <span>8 of 67 shown</span>
            </p>
            <ul className="flex flex-wrap gap-2">
              {flooringSwatches.map(([file, name], i) => (
                <li key={file} className="relative size-11 overflow-hidden border border-line">
                  <Image src={`/images/flooring/swatches/${file}-240.webp`} alt={`${name} swatch ${i + 1}`} fill sizes="44px" className="object-cover" />
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={category.exploreHref} variant="outline-dark" arrow>
            Explore {category.name.toLowerCase()}
          </ButtonLink>
          <ButtonLink
            href="/contact"
            arrow
            onClick={() =>
              setEnquiry(
                category.id === "phenolic-sheets"
                  ? { category: category.id, product: "Phenolic sheets", configuration: `${colour.name}`, source: "category" }
                  : { category: category.id, product: category.name, source: "category" },
              )
            }
          >
            {category.quoteLabel}
          </ButtonLink>
        </div>
        {category.id === "phenolic-sheets" && (
          <p className="mt-4 text-sm text-fg-muted">
            Selected colours carry into your quote request.{" "}
            <Link href="/#configurator" className="underline decoration-accent underline-offset-4 hover:text-fg">
              Configure in 3D
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
