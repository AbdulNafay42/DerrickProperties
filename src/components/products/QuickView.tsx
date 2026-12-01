"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { useConfigurator } from "@/hooks/useConfigurator";
import type { EnquiryPrefill, SpecRow } from "@/types";
import type { ProductImage } from "@/data/products/furniture";

export interface QuickViewData {
  name: string;
  categoryLabel: string;
  image: ProductImage;
  summary: string;
  specs: SpecRow[];
  exploreHref: string;
  enquiry: EnquiryPrefill;
}

/** Product quick view on a native <dialog>: built-in focus trap, Escape, and focus restore. */
export function QuickView({ data, onClose }: { data: QuickViewData | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { setEnquiry } = useConfigurator();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (data && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
    } else if (!data && d.open) {
      d.close();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [data]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="quickview-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(920px,calc(100vw-24px))] max-w-none overflow-hidden rounded-3xl border border-line bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/75"
    >
      {data && (
        <div className="grid max-h-[calc(100svh-24px)] overflow-y-auto md:grid-cols-2">
          <div className={`relative min-h-[240px] md:min-h-[420px] ${data.image.fit === "contain" ? "bg-surface-2" : "bg-surface-2"}`}>
            <Image
              src={data.image.src}
              alt={data.image.alt}
              fill
              sizes="(min-width:768px) 460px, 100vw"
              className={data.image.fit === "contain" ? "object-contain p-6" : "object-cover"}
            />
          </div>
          <div className="relative flex flex-col p-6 md:p-8">
            <button
              type="button"
              aria-label="Close quick view"
              onClick={() => ref.current?.close()}
              className="absolute right-3 top-3 grid size-11 place-items-center border border-line hover:border-accent hover:text-accent-text"
            >
              <X size={18} aria-hidden />
            </button>
            <p className="label pr-12 text-accent-text">{data.categoryLabel}</p>
            <h2 id="quickview-title" className="mt-3 pr-10 font-display text-4xl leading-none">
              {data.name}
            </h2>
            <p className="mt-4 text-fg-muted">{data.summary}</p>
            <dl className="mt-6 border-t border-line">
              {data.specs.map((s) => (
                <div key={s.label} className="flex justify-between gap-4 border-b border-line py-3">
                  <dt className="label text-fg-muted">{s.label}</dt>
                  <dd className="text-right text-sm">{s.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex flex-wrap gap-3 pt-8">
              <ButtonLink
                href="/contact"
                arrow
                onClick={() => {
                  setEnquiry(data.enquiry);
                  ref.current?.close();
                }}
              >
                Request a quote
              </ButtonLink>
              <Link href={data.exploreHref} onClick={() => ref.current?.close()} className="label inline-flex min-h-12 items-center px-2 text-accent-text hover:text-fg">
                Explore →
              </Link>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
