import type { SpecRow } from "@/types";

export type FurnitureFamily = "pp" | "ms" | "ss" | "acc";

export interface ProductImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** `contain` for small thumbnails and tall/narrow photos, so they are never cropped or upscaled badly. */
  fit: "cover" | "contain";
}

export interface FurnitureProduct {
  id: string;
  family: FurnitureFamily;
  /** Name as shown on derrick.industries (image captions / alt text). */
  name: string;
  image: ProductImage;
}

export interface FurnitureMaterial {
  id: FurnitureFamily;
  tab: string;
  name: string;
  /** Verified wording from derrick.industries. */
  blurb: string;
  count: number;
}

/** Counts and blurbs are the figures published on derrick.industries (3 + 6 + 12 + 24 = 45). */
export const furnitureMaterials: FurnitureMaterial[] = [
  { id: "pp", tab: "P.P", name: "Polypropylene", blurb: "Acid & alkali proof, rust-free", count: 3 },
  { id: "ms", tab: "M/S", name: "Mild steel", blurb: "File cabinets, gown cabinets, lockers", count: 6 },
  { id: "ss", tab: "S/S", name: "Stainless steel", blurb: "Hygienic & clean areas", count: 12 },
  { id: "acc", tab: "Accessories", name: "Laboratory accessories", blurb: "Stools, faucets, sinks, peg boards, showers, fume exhaust", count: 24 },
];

const f = (file: string) => `/images/furniture/${file}`;
const img = (file: string, width: number, height: number, alt: string, fit: "cover" | "contain"): ProductImage => ({
  src: f(file),
  width,
  height,
  alt,
  fit,
});

/**
 * Representative products drawn from the photographs published on derrick.industries.
 * The public site lists 45 products but no per-product specifications, so none are invented here.
 */
export const furnitureProducts: FurnitureProduct[] = [
  { id: "pp-lab-cabinets", family: "pp", name: "P.P lab cabinets", image: img("pp-lab-cabinets-01.webp", 1600, 1089, "Polypropylene laboratory cabinets", "cover") },
  { id: "pp-lab-benches", family: "pp", name: "P.P lab benches", image: img("pp-lab-cabinets-02.webp", 1600, 1134, "Polypropylene laboratory benches", "cover") },
  { id: "pp-fume-hood", family: "pp", name: "P.P fume hood", image: img("pp-fume-hood-01-480.webp", 297, 480, "Polypropylene fume hood", "contain") },

  { id: "ms-lab-cabinets", family: "ms", name: "M/S lab cabinets", image: img("ms-lab-cabinets-01.webp", 1600, 1009, "Mild steel laboratory cabinets", "cover") },
  { id: "ms-lockers", family: "ms", name: "M/S lockers", image: img("ms-lockers-01.webp", 554, 554, "Mild steel lockers", "contain") },
  { id: "ms-gown-cabinet", family: "ms", name: "M/S gown cabinet", image: img("ms-gown-cabinet-01-480.webp", 258, 480, "Mild steel gown cabinet", "contain") },
  { id: "ms-fume-hood", family: "ms", name: "M/S fume hood", image: img("ms-fume-hood-01-480.webp", 300, 480, "Mild steel fume hood", "contain") },
  { id: "ms-bio-safety-cabinet", family: "ms", name: "Bio safety cabinet", image: img("ms-bio-safety-cabinet-01-480.webp", 480, 480, "Bio safety cabinet", "contain") },

  { id: "ss-lab-cabinets", family: "ss", name: "S/S lab cabinets", image: img("ss-lab-cabinets-01.webp", 1447, 1600, "Stainless steel laboratory cabinets", "cover") },
  { id: "ss-benches", family: "ss", name: "S/S benches & cabinets", image: img("ss-lab-cabinets-02.webp", 1492, 970, "Stainless steel laboratory benches and cabinets", "cover") },
  { id: "ss-fume-hood", family: "ss", name: "S/S fume hood", image: img("ss-fume-hood-01-480.webp", 321, 480, "Stainless steel fume hood", "contain") },
  { id: "ss-cross-over-bench", family: "ss", name: "S/S cross-over bench", image: img("ss-cross-over-bench-01-480.webp", 480, 344, "Stainless steel cross-over bench", "contain") },
  { id: "ss-pass-through-window", family: "ss", name: "S/S pass-through window", image: img("ss-pass-through-window-01-480.webp", 480, 404, "Stainless steel pass-through window", "contain") },

  { id: "acc-emergency-shower", family: "acc", name: "Emergency shower & eye wash", image: img("emergency-shower-eye-wash-01-480.webp", 196, 480, "Emergency shower and eye wash", "contain") },
  { id: "acc-eye-wash-double", family: "acc", name: "Double eye wash", image: img("eye-wash-double-01-480.webp", 480, 367, "Double eye wash", "contain") },
];

export const getMaterial = (id: FurnitureFamily): FurnitureMaterial => furnitureMaterials.find((m) => m.id === id) ?? furnitureMaterials[0]!;

export function furnitureSpecs(p: FurnitureProduct): SpecRow[] {
  const m = getMaterial(p.family);
  return [
    { label: "Material", value: m.name },
    { label: "Material note", value: m.blurb },
    { label: "Data sheet", value: "Specifications on request" },
  ];
}

export const hashToFamily: Record<string, FurnitureFamily> = { pp: "pp", ms: "ms", ss: "ss", acc: "acc", accessories: "acc" };
