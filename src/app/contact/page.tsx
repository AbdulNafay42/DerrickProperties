import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { company } from "@/data/company";

export const metadata: Metadata = { title: "Contact & quote" };

export default function ContactPage() {
  return (
    <section className="container-x pb-24 pt-[calc(var(--header-h)+48px)] md:pb-32">
      <SectionHeading
        as="h1"
        index="00"
        eyebrow="Contact & quote"
        title="Have a project that needs specifying?"
        intro="Send your room list, drawings or bill of quantities and we will match products and specifications line by line."
      />

      <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <aside className="lg:col-span-4" aria-label="Contact details">
          <ul className="divide-y divide-line border-y border-line">
            <li className="flex gap-4 py-5">
              <MapPin size={20} strokeWidth={1.5} className="mt-1 shrink-0 text-accent-text" aria-hidden />
              <address className="not-italic">
                <p className="label text-fg-muted">Address</p>
                <p className="mt-1">{company.legalName}</p>
                <p className="text-fg-muted">{company.address}</p>
              </address>
            </li>
            <li className="flex gap-4 py-5">
              <Phone size={20} strokeWidth={1.5} className="mt-1 shrink-0 text-accent-text" aria-hidden />
              <div>
                <p className="label text-fg-muted">Phone</p>
                <a href={company.phoneHref} className="inline-flex min-h-11 items-center hover:text-accent-text">{company.phone}</a>
              </div>
            </li>
            <li className="flex gap-4 py-5">
              <Mail size={20} strokeWidth={1.5} className="mt-1 shrink-0 text-accent-text" aria-hidden />
              <div>
                <p className="label text-fg-muted">Email</p>
                <a href={`mailto:${company.email}`} className="inline-flex min-h-11 items-center hover:text-accent-text">{company.email}</a>
              </div>
            </li>
            <li className="flex gap-4 py-5">
              <MessageCircle size={20} strokeWidth={1.5} className="mt-1 shrink-0 text-accent-text" aria-hidden />
              <div>
                <p className="label text-fg-muted">WhatsApp</p>
                <a href={company.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center hover:text-accent-text">Message us ↗</a>
              </div>
            </li>
          </ul>
          <p className="mt-6 text-sm text-fg-muted">
            Technical data sheets and test reports are available for our product lines on request.
          </p>
        </aside>

        <div className="lg:col-span-8">
          <QuoteForm />
        </div>
      </div>
    </section>
  );
}
