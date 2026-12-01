"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { sectors } from "@/data/sectors";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";

export function Sectors() {
  const [active, setActive] = useState(0);
  const current = sectors[active]!;

  return (
    <section id="sectors" aria-labelledby="sectors-title" className="border-t border-line bg-surface py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            index="08"
            eyebrow="Industry sectors"
            title={<span id="sectors-title">Specified for the environments that demand it.</span>}
            intro="Laboratories, hospitals, universities, factories and stores, each with its own chemical, hygiene and wear requirements."
          />
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:gap-14">
          {/* image stack */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface-2 lg:col-span-6 lg:aspect-[5/6]">
            {sectors.map((s, i) => (
              <Image
                key={s.id}
                src={s.image}
                alt={i === active ? s.imageAlt : ""}
                aria-hidden={i !== active}
                fill
                sizes="(min-width:1024px) 46vw, 100vw"
                className={`object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] ${
                  i === active ? "scale-100 opacity-100" : "scale-105 opacity-0"
                }`}
              />
            ))}
            <span aria-hidden className="absolute left-3 top-3 size-4 border-l border-t border-accent" />
            <span aria-hidden className="absolute bottom-3 right-3 size-4 border-b border-r border-accent" />
            <p className="label absolute bottom-4 left-4 bg-surface/80 px-2 py-1 text-fg">
              {current.index} / {current.name}
            </p>
          </div>

          {/* list */}
          <ul className="lg:col-span-6" role="list">
            {sectors.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.id} className="border-t border-line last:border-b">
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="flex w-full min-h-16 items-baseline gap-5 py-5 text-left"
                  >
                    <span className={`label w-6 transition-colors ${on ? "text-accent-text" : "text-fg-muted"}`}>{s.index}</span>
                    <span className={`font-display text-3xl transition-colors md:text-4xl ${on ? "text-fg" : "text-fg-muted"}`}>
                      {s.name}
                    </span>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-expo)] ${
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden" {...(!on ? { inert: true } : {})}>
                      <p className="max-w-md pb-3 pl-11 text-fg-muted">{s.summary}</p>
                      <Link href={s.href} className="label mb-6 ml-11 inline-flex min-h-11 items-center gap-1.5 text-accent-text hover:text-fg">
                        {s.linkLabel} <ArrowUpRight size={14} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
