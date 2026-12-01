import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { HeroStage } from "./HeroStage";
import { heroLayers } from "@/components/three/heroLayers";
import { company } from "@/data/company";

const lines = ["Built surfaces", "& lab systems,"];

const lineShortcuts = [
  { href: "#categories", label: "Phenolic sheets", sub: "6–25 mm", img: "/images/phenolic/phenolic-sheet-01-480.webp" },
  { href: "#flooring", label: "Vinyl flooring", sub: "2.0 mm", img: "/images/flooring/swatches/homogeneous-tile-sheet-04-240.webp" },
  { href: "#furniture", label: "Lab furniture", sub: "P.P · M/S · S/S", img: "/images/furniture/ss-fume-hood-01-480.webp" },
];

/**
 * Immersive hero: one large dark stage. The 3D stack is full-bleed behind the headline on wide screens
 * (right half) and sits in the lower half beneath the text on phones.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="container-x pb-14 pt-[calc(var(--header-h)+12px)] xl:pb-20">
        <div className="stage theme-dark hero-in min-h-[820px] sm:min-h-[860px] xl:min-h-[min(88svh,840px)]" style={{ "--d": "0ms" } as React.CSSProperties}>
          {/* 3D: bottom half on phones, full-bleed on desktop */}
          <div className="absolute inset-x-0 bottom-0 h-[330px] sm:h-[400px] xl:inset-0 xl:h-full">
            <HeroStage />
          </div>
          {/* readability scrim behind the headline (desktop) */}
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#14161a] via-[#14161a]/70 to-transparent xl:block" style={{ width: "62%" }} />

          <div className="relative z-10 flex h-full min-h-[inherit] flex-col justify-between gap-10 p-7 pb-[350px] sm:p-10 sm:pb-[420px] xl:max-w-[56%] xl:p-14 xl:pb-14">
            <div>
              <p className="label hero-in mb-6 flex items-center gap-3 text-accent-text" style={{ "--d": "100ms" } as React.CSSProperties}>
                <span aria-hidden className="h-px w-8 bg-accent" />
                Phenolic · Flooring · Lab furniture
              </p>
              <h1 id="hero-title" className="display-xl !text-[clamp(2.6rem,6vw,5.6rem)]">
                {lines.map((l, i) => (
                  <span key={l} className="block overflow-hidden pb-[0.08em]">
                    <span className="hero-line block" style={{ "--d": `${180 + i * 110}ms` } as React.CSSProperties}>
                      {l}
                    </span>
                  </span>
                ))}
                <span className="block overflow-hidden pb-[0.08em]">
                  <span className="hero-line block" style={{ "--d": "400ms" } as React.CSSProperties}>
                    engineered <em>to spec.</em>
                  </span>
                </span>
              </h1>
              <p className="hero-in mt-7 max-w-lg text-lg text-fg-muted md:text-xl md:leading-relaxed" style={{ "--d": "560ms" } as React.CSSProperties}>
                {company.description}
              </p>
              <div className="hero-in mt-8 flex flex-wrap gap-3" style={{ "--d": "680ms" } as React.CSSProperties}>
                <ButtonLink href="#configurator" arrow>Configure a sheet in 3D</ButtonLink>
                <ButtonLink href="/contact" variant="outline">Request a Quote</ButtonLink>
              </div>
            </div>

            <ul className="hero-in hidden max-w-xl grid-cols-3 gap-3 xl:grid" style={{ "--d": "800ms" } as React.CSSProperties} aria-label="Product lines">
              {lineShortcuts.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="group flex items-center gap-3 rounded-2xl border border-line bg-surface-2/80 p-2 pr-3 backdrop-blur-sm transition-colors hover:border-accent">
                    <span className="relative block size-12 shrink-0 overflow-hidden rounded-xl bg-surface-3">
                      <Image src={l.img} alt="" fill sizes="48px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-tight">{l.label}</span>
                      <span className="mt-0.5 block text-xs text-fg-muted">{l.sub}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* annotation chips */}
          <ul className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap justify-start gap-2 xl:left-auto xl:right-6 xl:max-w-[46%] xl:justify-end" aria-label="Layers shown in the visual">
            {[...heroLayers].reverse().map((l) => (
              <li key={l.colourId} className="flex items-center gap-2 rounded-full border border-line bg-surface/80 py-1.5 pl-2 pr-3 text-xs font-medium backdrop-blur-sm">
                <span aria-hidden className="size-3 rounded-full border border-fg/25" style={{ background: l.colour.hex }} />
                {l.colour.name}
                <span className="text-fg-muted">{l.mm} mm</span>
              </li>
            ))}
          </ul>
          <p className="label absolute right-6 top-6 z-10 hidden text-fg-muted xl:block">Sample 300 × 200 mm · illustrative</p>
        </div>
      </div>

      <a href="#stats" aria-label="Scroll to content" className="label absolute bottom-3 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-fg-muted hover:text-accent-text xl:flex">
        Scroll <ArrowDown size={12} aria-hidden />
      </a>
    </section>
  );
}
