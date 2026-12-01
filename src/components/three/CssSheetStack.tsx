import type { CSSProperties } from "react";

export interface CssLayer {
  id: string;
  colour: string;
  /** Thickness in px (already scaled). */
  thickness: number;
  /** Vertical lift in px. */
  lift: number;
}

const CORE = "#1a1612";

/**
 * Pure-CSS isometric sheet stack. Used as (a) the instant first paint of the hero,
 * and (b) the functional fallback where WebGL is unavailable.
 * Each sheet has a top face and two visible edge faces with a dark core band.
 */
export function CssSheetStack({
  layers,
  width = 300,
  length = 200,
  className = "",
  style,
  gloss = 0,
}: {
  layers: CssLayer[];
  width?: number;
  length?: number;
  className?: string;
  style?: CSSProperties;
  /** 0..1 extra highlight on the top face (glossy finish in the no-WebGL preview). */
  gloss?: number;
}) {
  const edge = (dir: "to bottom" | "to right", shade: number) =>
    `linear-gradient(${dir}, var(--skin) 0 16%, ${CORE} 16% 84%, var(--skin) 84% 100%)`.concat(
      shade < 1 ? "" : "",
    );
  return (
    <div
      aria-hidden
      className={className}
      style={{ width, height: length, transformStyle: "preserve-3d", transform: "rotateX(58deg) rotateZ(-38deg)", ...style }}
    >
      {layers.map((l) => (
        <div
          key={l.id}
          style={
            {
              position: "absolute",
              inset: 0,
              transformStyle: "preserve-3d",
              transform: `translateZ(${l.lift}px)`,
              transition: "transform 0.6s cubic-bezier(0.16,1,0.3,1)",
              "--skin": l.colour,
            } as CSSProperties
          }
        >
          <div style={{ position: "absolute", inset: 0, background: l.colour, transform: `translateZ(${l.thickness}px)`, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)", backgroundImage: `linear-gradient(135deg, rgba(255,255,255,${0.14 + gloss * 0.42}), rgba(0,0,0,0.12))` }} />
          <div style={{ position: "absolute", left: 0, top: length, width, height: l.thickness, transformOrigin: "0 0", transform: `translateZ(${l.thickness}px) rotateX(-90deg)`, background: edge("to bottom", 0.8), filter: "brightness(0.85)" }} />
          <div style={{ position: "absolute", left: width, top: 0, width: l.thickness, height: length, transformOrigin: "0 0", transform: `translateZ(${l.thickness}px) rotateY(90deg)`, background: edge("to right", 0.6), filter: "brightness(0.62)" }} />
        </div>
      ))}
    </div>
  );
}
