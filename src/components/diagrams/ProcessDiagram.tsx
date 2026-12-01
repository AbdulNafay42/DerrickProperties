"use client";

import { useEffect, useRef, useState } from "react";
import { ClipboardList, PencilRuler, ShieldCheck, Truck } from "lucide-react";

/** Step titles are Derrick Industries' own (about page "How We Work"); the one-line explanations are paraphrased. */
const steps = [
  { n: "01", title: "Consultation & Planning", icon: ClipboardList, body: "Send your room list, drawings or bill of quantities. We start from what the project actually needs." },
  { n: "02", title: "Design & Engineering", icon: PencilRuler, body: "Products and specifications are matched line by line, with technical data available on request." },
  { n: "03", title: "Fabrication & Quality Control", icon: ShieldCheck, body: "Each product is manufactured using premium materials under strict quality standards." },
  { n: "04", title: "Delivery & Installation", icon: Truck, body: "Site-ready delivery for industrial, healthcare and research facilities." },
];

/** Four-step enquiry-to-site diagram. The connecting line draws itself when the diagram scrolls into view. */
export function ProcessDiagram() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref}>
      <ol className="relative grid gap-3 md:grid-cols-4" aria-label="From enquiry to site">
        {/* connecting line (desktop) */}
        <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[2.1rem] hidden h-px bg-line md:block" />
        <span
          aria-hidden
          className="absolute left-[12.5%] right-[12.5%] top-[2.1rem] hidden h-0.5 origin-left bg-accent transition-transform duration-[1800ms] ease-[var(--ease-out-expo)] md:block"
          style={{ transform: seen ? `scaleX(${(active + 1) / steps.length * 1.0})` : "scaleX(0)", transitionDelay: "150ms" }}
        />
        {steps.map((s, i) => {
          const on = i === active;
          const Icon = s.icon;
          return (
            <li key={s.n}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setActive(i)}
                className={`relative w-full rounded-2xl p-4 text-left transition-colors md:text-center ${on ? "bg-surface" : "hover:bg-surface-2"}`}
                style={{ transitionDelay: "0ms" }}
              >
                <span
                  className={`mx-auto grid size-14 place-items-center rounded-full border-2 bg-card transition-all duration-500 md:mx-auto ${
                    i <= active && seen ? "border-accent text-accent-text" : "border-line text-fg-muted"
                  } ${on ? "scale-110 shadow-[var(--shadow-soft)]" : ""}`}
                  style={{ transitionDelay: seen ? `${i * 120}ms` : "0ms" }}
                >
                  <Icon size={24} strokeWidth={1.5} aria-hidden />
                </span>
                <span className="label mt-4 block text-accent-text">{s.n}</span>
                <span className="mt-1 block font-display text-2xl leading-tight">{s.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mx-auto mt-6 max-w-2xl rounded-2xl bg-surface px-6 py-5 text-center text-fg-muted" aria-live="polite">
        <span className="font-medium text-fg">{steps[active]!.title}.</span> {steps[active]!.body}
      </p>
    </div>
  );
}
