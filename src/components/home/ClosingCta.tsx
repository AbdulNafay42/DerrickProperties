import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { company } from "@/data/company";

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="theme-dark bg-surface py-24 md:py-36">
      <div className="container-x">
        <Reveal>
          <p className="label mb-6 flex items-center gap-3 text-accent-text"><span aria-hidden className="h-px w-8 bg-accent" />Start a project</p>
          <h2 id="cta-title" className="display-lg max-w-4xl">
            Have a project that needs <em>specifying?</em>
          </h2>
          <p className="mt-6 max-w-xl text-lg text-fg-muted">
            Send your room list, drawings or bill of quantities and we will match products and specifications line by line.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/contact" arrow>Start a Conversation</ButtonLink>
            <ButtonLink href={company.whatsapp} variant="outline" target="_blank" rel="noopener noreferrer">WhatsApp us</ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
