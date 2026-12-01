import type { Metadata } from "next";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { ClosingCta } from "@/components/home/ClosingCta";
import { company } from "@/data/company";

export const metadata: Metadata = { title: "About" };

/** Everything here is wording published on derrick.industries/about.html. Unverified claims (satisfaction %, years, testimonials) are intentionally omitted. */
const values = ["Innovative Craftsmanship", "Design Excellence", "Client-First", "Goal-Oriented", "Reasonable Prices", "Exclusive Design", "Professional Team"];

const process = [
  { n: "01", title: "Consultation & Planning", body: "We start with your room list, drawings or bill of quantities." },
  { n: "02", title: "Design & Engineering", body: "Products and specifications are matched line by line." },
  { n: "03", title: "Fabrication & Quality Control", body: "Each product is manufactured using premium materials under strict quality standards." },
  { n: "04", title: "Delivery & Installation", body: "Site-ready delivery for industrial, healthcare and research facilities." },
];

const materials = ["Stainless steel", "Epoxy resin", "Phenolic resin", "Polypropylene", "Powder-coated mild steel"];

export default function AboutPage() {
  return (
    <>
      <section className="container-x pb-16 pt-[calc(var(--header-h)+48px)] md:pb-24">
        <p className="label mb-6 text-accent-text">About {company.name}</p>
        <h1 className="display-xl !text-[clamp(2.5rem,7vw,6.25rem)]">
          Engineering strength. <span className="text-accent-text">Designing precision.</span> Delivering quality.
        </h1>
        <p className="mt-8 max-w-2xl text-lg text-fg-muted">
          At Derrick Industries, we specialize in crafting durable and innovative solutions — from laboratory furniture to industrial storage systems — built to last, for every workspace.
        </p>
        <ul className="mt-10 flex flex-wrap gap-2" aria-label="Values">
          {values.map((v) => (
            <li key={v} className="label border border-line px-3 py-2 text-fg">{v}</li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line">
        <div className="container-x grid gap-px py-0 md:grid-cols-12">
          <div className="relative aspect-[4/3] md:col-span-7 md:aspect-auto md:min-h-[520px]">
            <Image src="/images/furniture/ss-lab-cabinets-02.webp" alt="Stainless steel laboratory benches and cabinets" fill preload sizes="(min-width:768px) 58vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center py-12 md:col-span-5 md:py-16 md:pl-12">
            <p className="label mb-4 text-accent-text">01 / What we do</p>
            <h2 className="display-md">Expertly engineered products, built to last.</h2>
            <p className="mt-6 text-fg-muted">
              Our products are designed for strength, safety, and superior performance — whether it&apos;s a single fume hood or a complete laboratory fit-out.
            </p>
            <p className="mt-4 text-fg-muted">
              We supply solid phenolic compact laminate, vinyl sheet flooring and laboratory furniture in polypropylene, mild steel and stainless steel to industrial, healthcare and research facilities across Pakistan.
            </p>
          </div>
        </div>
      </section>

      <section className="on-paper py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading tone="light" index="02" eyebrow="Vision & mission" title="Premium quality, built around your project." />
          </Reveal>
          <div className="mt-14 grid border-t border-line md:grid-cols-2">
            <Reveal className="border-b border-line py-10 md:border-b-0 md:pr-10">
              <p className="label text-fg-muted">Vision</p>
              <h3 className="mt-3 font-display text-3xl">A global leader in laboratory & industrial furniture.</h3>
              <p className="mt-4 text-fg-muted">
                To be a global leader in laboratory and industrial furniture manufacturing — delivering innovative, durable, and sustainable solutions.
              </p>
            </Reveal>
            <Reveal delay={100} className="py-10 md:border-l md:border-line md:pl-10">
              <p className="label text-fg-muted">Mission</p>
              <h3 className="mt-3 font-display text-3xl">Premium quality, built around your project.</h3>
              <p className="mt-4 text-fg-muted">
                Our mission is to design and manufacture premium-quality laboratory and industrial furniture that blends innovation, functionality, and sustainability.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-surface py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <SectionHeading index="03" eyebrow="How we work" title="From consultation to installation." />
          </Reveal>
          <ol className="mt-14 grid border-t border-line md:grid-cols-4">
            {process.map((p, i) => (
              <li key={p.n} className={`border-b border-line py-8 md:border-b-0 ${i > 0 ? "md:border-l md:pl-6" : ""} ${i < 3 ? "md:pr-6" : ""}`}>
                <Reveal delay={i * 80}>
                  <p className="label text-accent-text">{p.n}</p>
                  <h3 className="mt-3 font-display text-2xl">{p.title}</h3>
                  <p className="mt-3 text-sm text-fg-muted">{p.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>

          <div className="mt-16 grid gap-8 border-t border-line pt-12 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="label text-accent-text">Materials we work with</p>
            </div>
            <ul className="flex flex-wrap gap-2 md:col-span-8">
              {materials.map((m) => (
                <li key={m} className="border border-line px-4 py-2 text-sm">{m}</li>
              ))}
            </ul>
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink href="/products" arrow>Explore products</ButtonLink>
            <ButtonLink href="/contact" variant="outline">Request a Quote</ButtonLink>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
