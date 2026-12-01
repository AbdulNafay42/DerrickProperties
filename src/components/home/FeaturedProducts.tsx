"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useConfigurator } from "@/hooks/useConfigurator";
import { featuredProducts, type FeaturedProduct } from "@/data/products/featured";
import { QuickView, type QuickViewData } from "@/components/products/QuickView";

const enquiryFor = (p: FeaturedProduct) => ({
  category: p.category,
  product: p.name,
  configuration: p.specs.map((s) => `${s.label}: ${s.value}`).join(" · "),
  source: "featured" as const,
});

export function FeaturedProducts() {
  const { setEnquiry } = useConfigurator();
  const [quick, setQuick] = useState<QuickViewData | null>(null);

  return (
    <section id="featured" aria-labelledby="featured-title" className="on-paper py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            tone="light"
            index="07"
            eyebrow="Featured products"
            title={<span id="featured-title">A selection from the catalogue.</span>}
            intro="Representative products from each line. Specifications shown are those published by Derrick Industries; full data sheets are available on request."
          />
        </Reveal>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((p) => (
            <li key={p.id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-soft)]">
              <div className={`relative aspect-[4/3] overflow-hidden ${p.image.fit === "contain" ? "bg-surface-2" : "bg-surface-2"}`}>
                <Image
                  src={p.image.src}
                  alt={p.image.alt}
                  fill
                  sizes="(min-width:1024px) 24vw, (min-width:640px) 48vw, 100vw"
                  className={`${p.image.fit === "contain" ? "object-contain p-4" : "object-cover"} transition-transform duration-700 ease-out hover:scale-[1.04]`}
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="label text-accent-text">{p.categoryLabel}</p>
                <h3 className="mt-2 font-display text-2xl leading-none">{p.name}</h3>
                <p className="mt-3 text-sm text-fg-muted">{p.summary}</p>
                <dl className="mt-4 border-t border-line text-sm">
                  {p.specs.map((s) => (
                    <div key={s.label} className="flex justify-between gap-3 border-b border-line py-2">
                      <dt className="label text-fg-muted">{s.label}</dt>
                      <dd className="text-right font-medium">{s.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5">
                  <button
                    type="button"
                    onClick={() =>
                      setQuick({
                        name: p.name,
                        categoryLabel: p.categoryLabel,
                        image: p.image,
                        summary: p.summary,
                        specs: p.specs,
                        exploreHref: p.exploreHref,
                        enquiry: enquiryFor(p),
                      })
                    }
                    className="label min-h-11 border-b border-fg/30 text-fg transition-colors hover:border-accent hover:text-accent-text"
                  >
                    Quick view
                  </button>
                  <Link href={p.exploreHref} className="label inline-flex min-h-11 items-center text-fg hover:text-accent-text">
                    Explore
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setEnquiry(enquiryFor(p))}
                    className="ml-auto inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-on-accent transition-colors hover:bg-fg hover:text-surface"
                  >
                    Quote
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <QuickView data={quick} onClose={() => setQuick(null)} />
    </section>
  );
}
