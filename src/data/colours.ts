import type { Edge, Finish, PhenolicColour } from "@/types";

/**
 * Ten colours named on derrick.industries (alt text of the swatch images).
 * The site advertises 24 solid colours; the remaining 14 are unnamed on the
 * public pages and are intentionally NOT invented here. Add them to this array
 * once confirmed by Derrick Industries (or by a CMS later).
 *
 * `hex` values are approximations tuned for rendering, not measured product colours.
 */
export const TOTAL_ADVERTISED_COLOURS = 24;

const sw = (n: string) => `/images/phenolic/colours/phenolic-colour-${n}-240.webp`;

export const phenolicColours: PhenolicColour[] = [
  { id: "light-grey", name: "Light Grey", hex: "#b3b5b5", swatch: sw("01"), nameVerified: true },
  { id: "graphite", name: "Graphite", hex: "#4b4f51", swatch: sw("05"), nameVerified: true },
  { id: "cool-white", name: "Cool White", hex: "#e3e7e9", swatch: sw("06"), nameVerified: true },
  { id: "navy", name: "Navy", hex: "#1f2f4f", swatch: sw("12"), nameVerified: true },
  { id: "royal-blue", name: "Royal Blue", hex: "#2b4ba3", swatch: sw("13"), nameVerified: true },
  { id: "black", name: "Black", hex: "#17181a", swatch: sw("15"), nameVerified: true },
  { id: "sage", name: "Sage", hex: "#8b9b82", swatch: sw("16"), nameVerified: true },
  { id: "crimson", name: "Crimson", hex: "#8e2a35", swatch: sw("19"), nameVerified: true },
  { id: "mustard", name: "Mustard", hex: "#c79b2b", swatch: sw("22"), nameVerified: true },
  { id: "teal", name: "Teal", hex: "#1f7b7e", swatch: sw("23"), nameVerified: true },
];

export const getColour = (id: string): PhenolicColour =>
  phenolicColours.find((c) => c.id === id) ?? phenolicColours[0]!;

/** Matte, Glossy, Textured are stated on the site. PBR values are visual choices. */
export const finishes: Finish[] = [
  { id: "matte", label: "Matte", roughness: 0.62, clearcoat: 0, bump: 0 },
  { id: "glossy", label: "Glossy", roughness: 0.12, clearcoat: 0.9, bump: 0 },
  { id: "textured", label: "Textured", roughness: 0.78, clearcoat: 0, bump: 1 },
];

/** "Round or flat" edge is stated on the site. Radius is a visual choice. */
export const edges: Edge[] = [
  { id: "flat", label: "Flat edge", radiusRatio: 0 },
  { id: "round", label: "Round edge", radiusRatio: 0.3 },
];

export const getFinish = (id: string): Finish => finishes.find((f) => f.id === id) ?? finishes[0]!;
export const getEdge = (id: string): Edge => edges.find((e) => e.id === id) ?? edges[0]!;
