"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu } from "lucide-react";
import { furnitureNav, mainNav, productNav } from "@/data/company";
import { ButtonLink } from "@/components/ui/Button";
import { MobileDrawer } from "./MobileDrawer";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close menus on navigation
  useEffect(() => {
    setMega(false);
    setDrawer(false);
  }, [pathname]);

  // mega menu: Escape + outside click
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    const onDown = (e: PointerEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMega(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [mega]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled || mega
            ? "border-line bg-surface/90 shadow-[0_8px_30px_-18px_rgba(26,28,31,0.35)] backdrop-blur-xl"
            : "border-transparent bg-gradient-to-b from-surface/80 to-transparent"
        }`}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" aria-label="Derrick Industries — home" className="shrink-0">
            <Image
              // pre-sized static WebP (13 KB): this is the LCP element, so it skips the image optimizer's cold-cache round trip
              src="/images/brand/logo-header-dark.webp"
              alt="Derrick Industries"
              width={260}
              height={181}
              unoptimized
              fetchPriority="high"
              loading="eager"
              className="h-14 w-auto"
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {mainNav.map((item) =>
              item.label === "Products" ? (
                <div key={item.href} ref={megaRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={mega}
                    aria-controls="mega-menu"
                    onClick={() => setMega((v) => !v)}
                    className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[0.95rem] font-medium transition-colors hover:text-accent-text ${
                      isActive(item.href) || mega ? "text-accent-text" : "text-fg"
                    }`}
                  >
                    Products
                    <ChevronDown size={14} aria-hidden className={`transition-transform ${mega ? "rotate-180" : ""}`} />
                  </button>
                  {mega && (
                    <div
                      id="mega-menu"
                      className="absolute left-1/2 top-full mt-[calc((var(--header-h)-44px)/2)] w-[min(780px,92vw)] -translate-x-1/2 overflow-hidden rounded-2xl border border-line bg-card shadow-[var(--shadow-soft)]"
                    >
                      <div className="grid grid-cols-5">
                        <ul className="col-span-3 divide-y divide-line border-r border-line">
                          {productNav.map((c, i) => (
                            <li key={c.id}>
                              <Link href={c.href} onClick={() => setMega(false)} className="group flex gap-4 p-5 transition-colors hover:bg-surface-2">
                                <span className="label pt-1 text-accent-text">0{i + 1}</span>
                                <span>
                                  <span className="font-display text-2xl group-hover:text-accent-text">{c.label}</span>
                                  <span className="mt-1 block text-sm text-fg-muted">{c.blurb}</span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <div className="col-span-2 p-5">
                          <p className="label mb-3 text-fg-muted">Laboratory furniture</p>
                          <ul className="space-y-1">
                            {furnitureNav.map((c) => (
                              <li key={c.id}>
                                <Link href={c.href} onClick={() => setMega(false)} className="block py-1.5 text-sm text-fg hover:text-accent-text">
                                  {c.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <Link href="/products" onClick={() => setMega(false)} className="label mt-4 inline-block text-accent-text hover:text-fg">
                            View all products →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`relative flex min-h-11 items-center rounded-full px-4 text-[0.95rem] font-medium transition-colors hover:text-accent-text ${
                    isActive(item.href) ? "text-accent-text" : "text-fg"
                  }`}
                >
                  {item.label}
                  {isActive(item.href) && <span aria-hidden className="absolute inset-x-4 bottom-1.5 h-0.5 rounded-full bg-accent" />}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-3">
            <ButtonLink href="/contact" className="max-sm:hidden min-h-11" arrow>
              Request a Quote
            </ButtonLink>
            <button
              type="button"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={drawer}
              onClick={() => setDrawer(true)}
              className="grid size-12 place-items-center rounded-full border border-line text-fg transition-colors hover:border-accent hover:text-accent-text lg:hidden"
            >
              <Menu size={20} aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} isActive={isActive} />
    </>
  );
}
