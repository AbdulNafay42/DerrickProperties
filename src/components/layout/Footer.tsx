import Image from "next/image";
import Link from "next/link";
import { company, furnitureNav, mainNav, productNav } from "@/data/company";

export function Footer() {
  return (
    <footer className="theme-dark mt-0 border-t border-line">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Image src="/images/brand/logo-footer.webp" alt="Derrick Industries" width={300} height={209} unoptimized className="h-24 w-auto" />
          <p className="mt-6 max-w-sm text-sm text-fg-muted">{company.description}</p>
        </div>

        <nav aria-label="Footer navigate" className="md:col-span-2">
          <p className="label mb-4 text-accent-text">Navigate</p>
          <ul className="space-y-1">
            {mainNav.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="flex min-h-11 items-center text-sm hover:text-accent-text">{i.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Footer products" className="md:col-span-2">
          <p className="label mb-4 text-accent-text">Products</p>
          <ul className="space-y-1">
            {[...productNav, ...furnitureNav].map((i) => (
              <li key={i.id}>
                <Link href={i.href} className="flex min-h-11 items-center text-sm hover:text-accent-text">{i.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="label mb-4 text-accent-text">Contact</p>
          <address className="space-y-2 text-sm not-italic text-fg">
            <p>{company.address}</p>
            <p><a href={company.phoneHref} className="hover:text-accent-text">{company.phone}</a></p>
            <p><a href={`mailto:${company.email}`} className="hover:text-accent-text">{company.email}</a></p>
            <p><a href={company.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-accent-text">WhatsApp us ↗</a></p>
          </address>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-2 py-6 text-fg-muted sm:flex-row sm:justify-between">
          <p className="label">© 2026 {company.legalName}. All rights reserved.</p>
          <p className="label">Design MVP — demonstration only, not the production website.</p>
        </div>
      </div>
    </footer>
  );
}
