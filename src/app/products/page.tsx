import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { CategoryPanel } from "@/components/home/CategoryShowcase";
import { FurnitureShowcase } from "@/components/products/FurnitureShowcase";
import { ClosingCta } from "@/components/home/ClosingCta";
import { categories, getCategory } from "@/data/products/categories";

export const metadata: Metadata = { title: "Products" };

const jump = [
  { href: "#phenolic-sheets", label: "Phenolic sheets" },
  { href: "#flooring", label: "Flooring" },
  { href: "#lab-furniture", label: "Lab furniture" },
  { href: "#pp", label: "P.P" },
  { href: "#ms", label: "M/S" },
  { href: "#ss", label: "S/S" },
  { href: "#acc", label: "Accessories" },
];

export default function ProductsPage() {
  const phenolic = getCategory("phenolic-sheets");
  const flooring = getCategory("flooring");
  const furniture = getCategory("lab-furniture");
  void categories;

  return (
    <>
      <section className="container-x pb-12 pt-[calc(var(--header-h)+48px)]">
        <SectionHeading
          as="h1"
          index="00"
          eyebrow="Product range"
          title={
            <>
              Specified by performance, not just <span className="text-accent-text">pattern.</span>
            </>
          }
          intro="Three product categories: phenolic sheets, vinyl flooring and laboratory furniture. Ask for the data sheet before you specify."
        />
      </section>

      <nav aria-label="On this page" className="sticky top-[var(--header-h)] z-30 border-y border-line bg-surface/95 backdrop-blur-md">
        <ul className="container-x flex gap-1 overflow-x-auto py-1">
          {jump.map((j) => (
            <li key={j.href} className="shrink-0">
              <a href={j.href} className="label flex min-h-11 items-center px-3 text-fg-muted transition-colors hover:text-accent-text">
                {j.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="phenolic-sheets" aria-labelledby="phenolic-title" className="on-paper scroll-mt-28 py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading tone="light" index="01" eyebrow="Phenolic sheets" title={<span id="phenolic-title">{phenolic.headline}</span>} />
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm md:ml-[25%]">
              <Link href="/#configurator" className="inline-flex min-h-11 items-center underline decoration-accent underline-offset-4 hover:text-accent-text">Configure in 3D</Link>
              <Link href="/#thickness" className="inline-flex min-h-11 items-center underline decoration-accent underline-offset-4 hover:text-accent-text">Compare thicknesses</Link>
              <Link href="/#construction" className="inline-flex min-h-11 items-center underline decoration-accent underline-offset-4 hover:text-accent-text">See the construction</Link>
            </p>
          </Reveal>
          <div className="mt-12">
            <CategoryPanel category={phenolic} />
          </div>
        </div>
      </section>

      <section id="flooring" aria-labelledby="flooring-page-title" className="on-paper scroll-mt-28 border-t border-line py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading tone="light" index="02" eyebrow="Vinyl flooring" title={<span id="flooring-page-title">{flooring.headline}</span>} />
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm md:ml-[25%]">
              <Link href="/#flooring" className="inline-flex min-h-11 items-center underline decoration-accent underline-offset-4 hover:text-accent-text">Try it in a room</Link>
              <span id="homogeneous" className="scroll-mt-28" />
              <span id="heterogeneous" className="scroll-mt-28" />
            </p>
          </Reveal>
          <div className="mt-12">
            <CategoryPanel category={flooring} />
          </div>
        </div>
      </section>

      <section id="lab-furniture" aria-labelledby="furniture-page-title" className="scroll-mt-28 border-t border-line bg-surface py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading index="03" eyebrow="Laboratory furniture" title={<span id="furniture-page-title">{furniture.headline}</span>} intro={furniture.description} />
          </Reveal>
          <div className="mt-12">
            <FurnitureShowcase />
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
