"use client";

import { useId } from "react";
import { useConfigurator } from "@/hooks/useConfigurator";
import { edges, getColour, getEdge } from "@/data/colours";
import { THICKNESS_RANGE, thicknessSamples } from "@/data/thicknesses";
import { Segmented, ThicknessSlider } from "@/components/configurator/controls";
import type { EdgeId } from "@/types";

/** Pixels per millimetre in the magnified edge detail. */
const D = 8;
const CORE = "#1a1612";
const SKIN_MM = 2; // illustrative surface-layer depth, same as the 3D model
const LEFT = 84;
const RIGHT = 392;
const CY = 196;

/**
 * Magnified cross-section of the sheet edge. Thickness, edge profile and colour come from the same shared
 * configuration as the 3D configurator, so the two always agree. Layer proportions are illustrative.
 */
export function SheetSectionDiagram() {
  const uid = useId().replace(/:/g, "");
  const { config, setThickness, setEdge } = useConfigurator();
  const colour = getColour(config.colourId);
  const edge = getEdge(config.edge);
  const t = config.thickness;

  const h = t * D;
  const top = CY - h / 2;
  const bottom = CY + h / 2;
  const skin = SKIN_MM * D;
  const r = Math.min(edge.radiusRatio * h, h / 2 - 1);
  const label = (y: number) => ({ x: 430, y });
  const ease = "all 0.45s cubic-bezier(0.16,1,0.3,1)";

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <svg
          viewBox="0 40 640 316"
          className="h-auto w-full"
          role="img"
          aria-label={`Cross-section of a ${t} millimetre phenolic sheet in ${colour.name} with a ${edge.label.toLowerCase()}: surface layer, solid core, surface layer. Illustrative.`}
        >
          <defs>
            <clipPath id={`${uid}-clip`}>
              <rect x={LEFT} y={top} width={RIGHT - LEFT} height={h} rx={r} style={{ transition: ease }} />
            </clipPath>
          </defs>

          {/* slab: surface / core / surface, clipped to the edge profile */}
          <g clipPath={`url(#${uid}-clip)`}>
            <rect x={LEFT} y={top} width={RIGHT - LEFT} height={skin} fill={colour.hex} style={{ transition: ease }} />
            <rect x={LEFT} y={top + skin} width={RIGHT - LEFT} height={Math.max(h - 2 * skin, 0)} fill={CORE} style={{ transition: ease }} />
            <rect x={LEFT} y={bottom - skin} width={RIGHT - LEFT} height={skin} fill={colour.hex} style={{ transition: ease }} />
          </g>
          <rect x={LEFT} y={top} width={RIGHT - LEFT} height={h} rx={r} fill="none" stroke="var(--color-fg)" strokeWidth="1.6" style={{ transition: ease }} />

          {/* cut-away break on the left */}
          <path
            d={`M ${LEFT + 14} ${top - 14} L ${LEFT + 6} ${top + h * 0.25} L ${LEFT + 24} ${top + h * 0.5} L ${LEFT + 6} ${top + h * 0.75} L ${LEFT + 14} ${bottom + 14} L ${LEFT - 40} ${bottom + 14} L ${LEFT - 40} ${top - 14} Z`}
            fill="var(--color-card)"
            stroke="var(--color-fg)"
            strokeWidth="1.2"
            strokeLinejoin="round"
            style={{ transition: ease }}
          />

          {/* thickness dimension */}
          <g stroke="var(--color-fg)" strokeWidth="1.2" style={{ transition: ease }}>
            <line x1={38} y1={top} x2={LEFT - 46} y2={top} opacity="0.4" />
            <line x1={38} y1={bottom} x2={LEFT - 46} y2={bottom} opacity="0.4" />
            <line x1={46} y1={top} x2={46} y2={bottom} />
            <line x1={38} y1={top} x2={54} y2={top} />
            <line x1={38} y1={bottom} x2={54} y2={bottom} />
          </g>
          <text x={26} y={CY} textAnchor="middle" transform={`rotate(-90 26 ${CY})`} fontSize="27" fontWeight="600" fill="var(--color-accent-text)">
            {t} mm
          </text>

          {/* layer call-outs */}
          {[
            { y: top + skin / 2, ly: CY - 92, text: "Surface layer" },
            { y: CY, ly: CY, text: "Solid core" },
            { y: bottom - skin / 2, ly: CY + 92, text: "Surface layer" },
          ].map((c, i) => (
            <g key={i}>
              <polyline
                points={`${RIGHT - 30},${c.y} ${RIGHT + 12},${c.y} ${label(c.ly).x - 12},${c.ly}`}
                fill="none"
                stroke="var(--color-fg)"
                strokeWidth="1"
                opacity="0.55"
                style={{ transition: ease }}
              />
              <circle cx={RIGHT - 30} cy={c.y} r="3.2" fill="var(--color-fg)" style={{ transition: ease }} />
              <text x={label(c.ly).x} y={c.ly + 9} fontSize="26" fontWeight="500" fill="var(--color-fg)">
                {c.text}
              </text>
            </g>
          ))}

          <text x={RIGHT} y={bottom + 46} textAnchor="end" fontSize="23" fill="var(--color-fg-muted)">
            {edge.label}
          </text>
        </svg>
        <p className="mt-2 text-sm text-fg-muted">
          Edge detail, magnified. Layer proportions and the edge radius are illustrative; Derrick Industries publishes a 6–25 mm range and matte, glossy and textured finishes with round or flat edges.
        </p>
      </div>

      <div className="min-w-0 space-y-8 lg:col-span-5">
        <ThicknessSlider id="diagram-thickness" value={t} onChange={setThickness} />
        <div>
          <p className="label mb-3 text-fg-muted">Thicknesses at the same scale</p>
          <ul className="flex items-end gap-1" aria-label="Thickness scale">
            {[THICKNESS_RANGE.min, ...thicknessSamples.map((s) => s.mm).filter((m) => m !== THICKNESS_RANGE.max), THICKNESS_RANGE.max].map((mm) => (
              <li key={mm} className="flex-1">
                <button
                  type="button"
                  aria-pressed={t === mm}
                  aria-label={`Set thickness to ${mm} millimetres`}
                  onClick={() => setThickness(mm)}
                  className="group flex min-h-24 w-full flex-col items-center justify-end gap-2 rounded-xl p-1.5 transition-colors hover:bg-surface-2"
                >
                  <span
                    aria-hidden
                    className={`w-full rounded-[3px] transition-[height,background-color] duration-500 ${t === mm ? "bg-accent" : "bg-fg/80 group-hover:bg-fg"}`}
                    style={{ height: `${mm * 2.4}px` }}
                  />
                  <span className={`text-sm font-medium tabular-nums ${t === mm ? "text-accent-text" : "text-fg-muted"}`}>{mm}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Segmented<EdgeId>
          legend="Edge profile"
          name="diagram-edge"
          options={edges.map((e) => ({ id: e.id, label: e.label }))}
          value={config.edge}
          onChange={setEdge}
        />
      </div>
    </div>
  );
}
