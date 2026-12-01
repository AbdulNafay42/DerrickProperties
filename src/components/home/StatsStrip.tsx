import { CountUp } from "@/components/animations/CountUp";
import { verifiedStats } from "@/data/sectors";

/** Only figures published on derrick.industries. */
export function StatsStrip() {
  return (
    <section id="stats" aria-label="Key figures" className="border-y border-line bg-card">
      <dl className="container-x grid grid-cols-2 lg:grid-cols-4">
        {verifiedStats.map((s, i) => (
          <div
            key={s.label}
            className={`border-line py-8 pr-4 ${i % 2 === 1 ? "pl-5 sm:pl-6" : ""} ${i > 0 ? "lg:border-l lg:pl-8" : ""} ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""}`}
          >
            <dd className="numeral text-6xl md:text-7xl">
              <CountUp value={s.value} />
              {s.unit && <span className="ml-1.5 font-sans text-base font-medium tracking-wide text-accent-text">{s.unit}</span>}
            </dd>
            <dt className="mt-3 max-w-[20ch] text-sm leading-snug text-fg-muted">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
