"use client";

import { useState } from "react";
import { useConfigurator } from "@/hooks/useConfigurator";
import { getColour } from "@/data/colours";

type Zone = "worktop" | "hood" | "wet";

/** Verified on derrick.industries: "lab worktops, fume hood linings and wet areas in laboratories, hospitals, universities and research facilities". */
const zones: { id: Zone; label: string; body: string }[] = [
  { id: "worktop", label: "Lab worktops", body: "Solid phenolic compact laminate as the working surface of laboratory benches." },
  { id: "hood", label: "Fume hood linings", body: "Chemical-resistant sheet (Grade 5) lining the working chamber of a fume hood." },
  { id: "wet", label: "Wet areas", body: "Surfaces in wet areas, for example around sinks and taps." },
];
const places = ["Laboratories", "Hospitals", "Universities", "Research facilities"];

/** Schematic lab elevation with the three published uses of phenolic sheet highlighted. Illustrative drawing, not to scale. */
export function UseCaseDiagram() {
  const { config } = useConfigurator();
  const colour = getColour(config.colourId).hex;
  const [zone, setZone] = useState<Zone>("worktop");
  const on = (z: Zone) => zone === z;
  const hi = "var(--color-accent)";
  const ease = { transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)" };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <svg viewBox="0 0 640 360" className="h-auto w-full" role="img" aria-label={`Schematic laboratory bench with a sink and a fume hood. Highlighted: ${zones.find((z) => z.id === zone)!.label}. Illustrative.`}>
          {/* floor */}
          <line x1="12" y1="322" x2="628" y2="322" stroke="var(--color-fg)" strokeWidth="1.5" />
          {/* wall panel behind the sink = wet area */}
          <rect x="40" y="118" width="170" height="96" rx="4" fill={on("wet") ? colour : "var(--color-surface-2)"} fillOpacity={on("wet") ? 0.9 : 1} stroke={on("wet") ? hi : "var(--color-line)"} strokeWidth={on("wet") ? 3 : 1.5} style={ease} />
          {/* tap */}
          <path d="M 125 214 L 125 168 Q 125 150 143 150 L 160 150" fill="none" stroke="var(--color-fg)" strokeWidth="4" strokeLinecap="round" />
          {on("wet") && [150, 164, 178].map((x, i) => <circle key={x} cx={x + 8} cy={176 + i * 6} r="3" fill={hi} opacity="0.9" />)}
          {/* bench base */}
          <rect x="40" y="232" width="370" height="90" fill="var(--color-surface-3)" stroke="var(--color-fg)" strokeWidth="1.5" />
          <line x1="165" y1="232" x2="165" y2="322" stroke="var(--color-fg)" strokeWidth="1" opacity="0.5" />
          <line x1="290" y1="232" x2="290" y2="322" stroke="var(--color-fg)" strokeWidth="1" opacity="0.5" />
          <circle cx="150" cy="280" r="3" fill="var(--color-fg)" /><circle cx="180" cy="280" r="3" fill="var(--color-fg)" /><circle cx="275" cy="280" r="3" fill="var(--color-fg)" /><circle cx="305" cy="280" r="3" fill="var(--color-fg)" />
          {/* worktop */}
          <rect x="28" y="214" width="394" height="20" rx="3" fill={on("worktop") ? colour : "var(--color-fg)"} stroke={on("worktop") ? hi : "var(--color-fg)"} strokeWidth={on("worktop") ? 3.5 : 1.5} style={ease} />
          {/* fume hood */}
          <rect x="448" y="256" width="170" height="66" fill="var(--color-surface-3)" stroke="var(--color-fg)" strokeWidth="1.5" />
          <rect x="448" y="60" width="170" height="196" rx="4" fill="var(--color-surface-2)" stroke="var(--color-fg)" strokeWidth="1.5" />
          {/* lining panels (inner walls) */}
          <rect x="460" y="72" width="146" height="170" fill={on("hood") ? colour : "var(--color-card)"} fillOpacity={on("hood") ? 0.85 : 1} stroke={on("hood") ? hi : "var(--color-line)"} strokeWidth={on("hood") ? 3.5 : 1.5} style={ease} />
          <rect x="478" y="90" width="110" height="120" fill="var(--color-surface-3)" opacity={on("hood") ? 0.55 : 0.35} style={ease} />
          {/* sash */}
          <rect x="456" y="150" width="154" height="96" fill="#7fb3d6" fillOpacity="0.28" stroke="var(--color-fg)" strokeWidth="1.2" />
          <line x1="456" y1="150" x2="610" y2="150" stroke="var(--color-fg)" strokeWidth="3" />

          {/* labels */}
          <g fontSize="23" fontWeight="600" fill="var(--color-fg)">
            <text x="210" y="196" textAnchor="middle" opacity={on("worktop") ? 1 : 0.55}>Worktop</text>
            <text x="125" y="104" textAnchor="middle" opacity={on("wet") ? 1 : 0.55}>Wet area</text>
            <text x="533" y="46" textAnchor="middle" opacity={on("hood") ? 1 : 0.55}>Fume hood lining</text>
          </g>
        </svg>
        <p className="mt-2 text-sm text-fg-muted">Schematic, not to scale. The highlighted surface takes the colour chosen in the configurator.</p>
      </div>

      <div className="min-w-0 space-y-6 lg:col-span-5">
        <fieldset className="min-w-0">
          <legend className="label mb-3 text-fg-muted">Where phenolic sheet is used</legend>
          <div className="space-y-2">
            {zones.map((z) => (
              <label key={z.id} className="block cursor-pointer">
                <input type="radio" name="usecase-zone" value={z.id} checked={zone === z.id} onChange={() => setZone(z.id)} className="peer sr-only" />
                <span className="block rounded-2xl border border-line p-4 transition-colors hover:border-fg/30 peer-checked:border-accent peer-checked:bg-surface peer-checked:shadow-[var(--shadow-soft)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg">
                  <span className="block font-display text-2xl">{z.label}</span>
                  <span className="mt-1 block text-sm text-fg-muted">{z.body}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <p className="label mb-3 text-fg-muted">In</p>
          <ul className="flex flex-wrap gap-2">
            {places.map((p) => (
              <li key={p} className="rounded-full border border-line px-4 py-1.5 text-sm">{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
