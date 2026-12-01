"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { company, furnitureNav, mainNav, productNav } from "@/data/company";
import { ButtonLink } from "@/components/ui/Button";

interface Props {
  open: boolean;
  onClose: () => void;
  isActive: (href: string) => boolean;
}

/** Accessible modal drawer: focus trap, Escape, scroll lock, focus restore. */
export function MobileDrawer({ open, onClose, isActive }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
      const first = f[0];
      const last = f[f.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-[60] lg:hidden ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
      // inert prevents focus into the closed drawer
      {...(!open ? { inert: true } : {})}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={`absolute inset-y-0 right-0 flex w-[min(420px,100vw)] flex-col overflow-y-auto border-l border-line bg-surface transition-transform duration-500 ease-[var(--ease-out-expo)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line px-5">
          <span className="label text-fg-muted">Menu</span>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="grid size-12 place-items-center rounded-full border border-line hover:border-accent hover:text-accent-text"
          >
            <X size={20} aria-hidden />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 px-5 py-6">
          <ul className="divide-y divide-line border-y border-line">
            {mainNav.map((item, i) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex min-h-14 items-baseline gap-4 py-3 font-display text-4xl ${
                    isActive(item.href) ? "text-accent-text" : "text-fg"
                  }`}
                >
                  <span className="label w-6 text-fg-muted">0{i + 1}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="label mb-3 mt-8 text-fg-muted">Product categories</p>
          <ul className="space-y-1">
            {[...productNav, ...furnitureNav.slice(0, 0)].map((c) => (
              <li key={c.id}>
                <Link href={c.href} onClick={onClose} className="flex min-h-11 items-center text-fg hover:text-accent-text">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="label mb-2 mt-5 text-fg-muted">Furniture materials</p>
          <ul className="grid grid-cols-2 gap-x-4">
            {furnitureNav.map((c) => (
              <li key={c.id}>
                <Link href={c.href} onClick={onClose} className="flex min-h-11 items-center text-sm text-fg-muted hover:text-accent-text">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="shrink-0 space-y-4 border-t border-line p-5">
          <ButtonLink href="/contact" onClick={onClose} className="w-full" arrow>
            Request a Quote
          </ButtonLink>
          <p className="label text-fg-muted">
            <a href={company.phoneHref} className="hover:text-accent-text">{company.phone}</a>
          </p>
        </div>
      </div>
    </div>
  );
}
