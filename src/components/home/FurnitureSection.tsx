import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FurnitureShowcase } from "@/components/products/FurnitureShowcase";

/** Home-page wrapper for the laboratory furniture showcase. */
export function FurnitureSection({ id = "furniture", index = "06", asH1 = false }: { id?: string; index?: string; asH1?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line bg-surface py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            as={asH1 ? "h1" : "h2"}
            index={index}
            eyebrow="Laboratory furniture"
            title={<span id={`${id}-title`}>Laboratory furniture in three materials.</span>}
            intro="Polypropylene, mild steel and stainless steel systems: fume hoods, bio safety and laminar flow cabinets, benches, storage and cleanroom items."
          />
        </Reveal>
        <div className="mt-12">
          <FurnitureShowcase />
        </div>
      </div>
    </section>
  );
}
