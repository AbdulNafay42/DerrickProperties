import { FileText, PackageCheck, Ruler } from "lucide-react";
import { specSupport } from "@/data/sectors";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";

const icons = [Ruler, FileText, PackageCheck];

export function SpecSupport() {
  return (
    <section id="support" aria-labelledby="support-title" className="on-paper py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            tone="light"
            index="09"
            eyebrow="Why specify through us"
            title={<span id="support-title">Engineering support, not just supply.</span>}
            intro="From room list to site delivery, products are matched to the specification you are working to."
          />
        </Reveal>

        <ul className="mt-14 grid border-t border-line md:grid-cols-3">
          {specSupport.map((s, i) => {
            const Icon = icons[i]!;
            return (
              <li key={s.title} className={`border-b border-line py-8 md:border-b-0 md:py-10 ${i > 0 ? "md:border-l md:pl-8" : ""} ${i < 2 ? "md:pr-8" : ""}`}>
                <Reveal delay={i * 90}>
                  <Icon size={28} strokeWidth={1.25} aria-hidden className="text-accent-text" />
                  <p className="label text-fg-muted mt-8">0{i + 1}</p>
                  <h3 className="mt-2 font-display text-3xl">{s.title}</h3>
                  <p className="mt-4 text-fg-muted">{s.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-8">
          <ButtonLink href="/contact" arrow>Request test data or a sample</ButtonLink>
          <ButtonLink href="/about" variant="outline-dark">About Derrick Industries</ButtonLink>
        </div>
      </div>
    </section>
  );
}
