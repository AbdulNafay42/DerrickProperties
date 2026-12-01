"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SheetSectionDiagram } from "./SheetSectionDiagram";
import { ColourRangeDiagram } from "./ColourRangeDiagram";
import { UseCaseDiagram } from "./UseCaseDiagram";
import { FlooringBuildDiagram } from "./FlooringBuildDiagram";
import { RollPlannerDiagram } from "./RollPlannerDiagram";
import { FurnitureRangeDiagram } from "./FurnitureRangeDiagram";
import { ProcessDiagram } from "./ProcessDiagram";

const groups = [
  { id: "section", label: "Sheet cross-section", short: "Sheet" },
  { id: "colours", label: "Colour range", short: "Colours" },
  { id: "uses", label: "Where it's used", short: "Uses" },
  { id: "flooring", label: "Flooring build", short: "Flooring" },
  { id: "rolls", label: "Roll planner", short: "Rolls" },
  { id: "range", label: "Furniture range", short: "Range" },
  { id: "process", label: "Enquiry to site", short: "Process" },
] as const;
type TabId = (typeof groups)[number]["id"];

const panels: Record<TabId, () => React.ReactNode> = {
  section: () => <SheetSectionDiagram />,
  colours: () => <ColourRangeDiagram />,
  uses: () => <UseCaseDiagram />,
  flooring: () => <FlooringBuildDiagram />,
  rolls: () => <RollPlannerDiagram />,
  range: () => <FurnitureRangeDiagram />,
  process: () => <ProcessDiagram />,
};

/** Interactive technical diagrams: the 2D companion to the 3D scenes. */
export function TechnicalDiagrams() {
  const uid = useId();
  const [active, setActive] = useState<TabId>("section");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = groups.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(groups[next]!.id);
    refs.current[next]?.focus();
  };

  return (
    <section id="diagrams" aria-labelledby="diagrams-title" className="bg-surface py-20 md:py-32">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Technical diagrams"
            title={<span id="diagrams-title">See how it&apos;s <em>built.</em></span>}
            intro="Seven interactive diagrams: cross-sections, colours, uses, flooring rolls, the furniture range and the project process. Change a value and every view that shares it updates."
          />
        </Reveal>

        <div className="mt-12 rounded-[28px] border border-line bg-card p-4 shadow-[var(--shadow-soft)] md:p-10">
          <div className="-mx-1 mb-8 overflow-x-auto px-1 pb-2 sm:mb-10">
            <div role="tablist" aria-label="Technical diagrams" className="flex w-max gap-1 rounded-full bg-surface-2 p-1.5 sm:gap-1.5">
              {groups.map((t, i) => {
                const on = t.id === active;
                return (
                  <button
                    key={t.id}
                    ref={(el) => {
                      refs.current[i] = el;
                    }}
                    role="tab"
                    id={`${uid}-tab-${t.id}`}
                    aria-selected={on}
                    aria-controls={`${uid}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(t.id)}
                    onKeyDown={(e) => onKey(e, i)}
                    className={`min-h-11 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors sm:px-5 ${on ? "bg-fg text-surface shadow-sm" : "text-fg-muted hover:text-fg"}`}
                  >
                    <span className="sm:hidden">{t.short}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`} key={active} className="panel-in">
            {panels[active]()}
          </div>
        </div>
      </div>
    </section>
  );
}
