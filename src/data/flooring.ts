import type { SpecRow } from "@/types";

export type FlooringConstruction = "homogeneous" | "heterogeneous";

export interface FlooringSwatch {
  id: string;
  /** Derived from the client's image file names (the site prints no pattern names). */
  name: string;
  range: string;
  construction: FlooringConstruction;
  swatch: string;
  texture: string;
  /** Matching scene photograph from the client's site, where one exists. */
  photo?: { src: string; width: number; height: number; alt: string };
}

const sw = (id: string) => `/images/flooring/swatches/${id}-240.webp`;
const tx = (id: string) => `/textures/flooring/${id}.webp`;

export const flooringSwatches: FlooringSwatch[] = [
  {
    id: "homogeneous-classic-03",
    name: "Classic 03",
    range: "Classic",
    construction: "homogeneous",
    swatch: sw("homogeneous-classic-03"),
    texture: tx("homogeneous-classic-03"),
    photo: { src: "/images/flooring/homogeneous-classic-scene-01.webp", width: 1424, height: 1301, alt: "Homogeneous classic vinyl flooring" },
  },
  {
    id: "homogeneous-terrazzo-02",
    name: "Terrazzo 02",
    range: "Terrazzo",
    construction: "homogeneous",
    swatch: sw("homogeneous-terrazzo-02"),
    texture: tx("homogeneous-terrazzo-02"),
  },
  {
    id: "homogeneous-tile-sheet-04",
    name: "Tile sheet 04",
    range: "Tile sheet",
    construction: "homogeneous",
    swatch: sw("homogeneous-tile-sheet-04"),
    texture: tx("homogeneous-tile-sheet-04"),
    photo: { src: "/images/flooring/homogeneous-tile-sheet-scene-01.webp", width: 1600, height: 1233, alt: "Homogeneous tile-sheet vinyl flooring" },
  },
  {
    id: "heterogeneous-stone-wood-02",
    name: "Stone & wood 02",
    range: "Stone & wood",
    construction: "heterogeneous",
    swatch: sw("heterogeneous-stone-wood-02"),
    texture: tx("heterogeneous-stone-wood-02"),
    photo: { src: "/images/flooring/heterogeneous-stone-wood-scene-01.webp", width: 1212, height: 1207, alt: "Wood-look heterogeneous vinyl flooring" },
  },
  {
    id: "heterogeneous-stone-wood-07",
    name: "Stone & wood 07",
    range: "Stone & wood",
    construction: "heterogeneous",
    swatch: sw("heterogeneous-stone-wood-07"),
    texture: tx("heterogeneous-stone-wood-07"),
  },
  {
    id: "heterogeneous-speckle-03",
    name: "Speckle 03",
    range: "Speckle",
    construction: "heterogeneous",
    swatch: sw("heterogeneous-speckle-03"),
    texture: tx("heterogeneous-speckle-03"),
    photo: { src: "/images/flooring/heterogeneous-speckle-scene-03.webp", width: 769, height: 887, alt: "Speckle vinyl flooring in a corridor" },
  },
  {
    id: "heterogeneous-speckle-08",
    name: "Speckle 08",
    range: "Speckle",
    construction: "heterogeneous",
    swatch: sw("heterogeneous-speckle-08"),
    texture: tx("heterogeneous-speckle-08"),
  },
  {
    id: "heterogeneous-linear-05",
    name: "Linear 05",
    range: "Linear",
    construction: "heterogeneous",
    swatch: sw("heterogeneous-linear-05"),
    texture: tx("heterogeneous-linear-05"),
    photo: { src: "/images/flooring/heterogeneous-linear-scene-03.webp", width: 769, height: 888, alt: "Linear heterogeneous vinyl flooring" },
  },
];

export const TOTAL_FLOORING_SWATCHES = 67;

export type EnvironmentId = "laboratory" | "hospital" | "industrial";

export const environments: { id: EnvironmentId; label: string }[] = [
  { id: "laboratory", label: "Laboratory" },
  { id: "hospital", label: "Hospital corridor" },
  { id: "industrial", label: "Industrial workspace" },
];

/** Verified on derrick.industries. */
export const flooringSpecs: SpecRow[] = [
  { label: "Thickness", value: "2.0 mm" },
  { label: "Roll size", value: "2 m × 20 m" },
  { label: "Fire rating", value: "Bfl-s1" },
  { label: "Hygiene", value: "Anti-bacterial" },
];

export const constructionCopy: Record<FlooringConstruction, string> = {
  homogeneous: "Homogeneous through-colour sheet that wears evenly in high-traffic labs and hospitals.",
  heterogeneous: "Heterogeneous multi-layer vinyl in stone, wood, speckle and linear looks.",
};

/** Tile size used for the repeat in the preview. Illustrative: the real pattern scale is not published. */
export const PREVIEW_TILE_M = 1.2;
