import type { SpecRow } from "@/types";
import type { CategoryId } from "./categories";
import { furnitureProducts, furnitureSpecs, getMaterial, type ProductImage } from "./furniture";

export interface FeaturedProduct {
  id: string;
  category: CategoryId;
  categoryLabel: string;
  name: string;
  image: ProductImage;
  summary: string;
  /** Essential specs (always visible on the card). */
  specs: SpecRow[];
  exploreHref: string;
}

const furniture = (id: string, summary: string): FeaturedProduct => {
  const p = furnitureProducts.find((x) => x.id === id)!;
  const m = getMaterial(p.family);
  return {
    id: p.id,
    category: "lab-furniture",
    categoryLabel: `Lab furniture · ${m.tab}`,
    name: p.name,
    image: p.image,
    summary,
    specs: furnitureSpecs(p).slice(0, 2),
    exploreHref: `/products#${p.family}`,
  };
};

/** A representative selection across the three product lines. Specifications are only those published on derrick.industries. */
export const featuredProducts: FeaturedProduct[] = [
  {
    id: "phenolic-sheets",
    category: "phenolic-sheets",
    categoryLabel: "Phenolic sheets",
    name: "Solid phenolic compact laminate",
    image: { src: "/images/phenolic/phenolic-application-04.webp", width: 1600, height: 900, alt: "Fume hoods with phenolic worktops", fit: "cover" },
    summary: "Chemical-resistant sheet for lab worktops, fume hood linings and wet areas.",
    specs: [
      { label: "Thickness", value: "6–25 mm" },
      { label: "Chemical resistance", value: "Grade 5" },
    ],
    exploreHref: "/products#phenolic-sheets",
  },
  {
    id: "homogeneous-flooring",
    category: "flooring",
    categoryLabel: "Vinyl flooring · Homogeneous",
    name: "Homogeneous vinyl sheet",
    image: { src: "/images/flooring/homogeneous-tile-sheet-scene-01.webp", width: 1600, height: 1233, alt: "Homogeneous tile-sheet vinyl flooring", fit: "cover" },
    summary: "Through-colour sheet that wears evenly in high-traffic labs and hospitals.",
    specs: [
      { label: "Thickness", value: "2.0 mm" },
      { label: "Roll", value: "2 m × 20 m" },
    ],
    exploreHref: "/products#flooring",
  },
  {
    id: "heterogeneous-flooring",
    category: "flooring",
    categoryLabel: "Vinyl flooring · Heterogeneous",
    name: "Heterogeneous speckle vinyl",
    image: { src: "/images/flooring/heterogeneous-speckle-scene-03.webp", width: 769, height: 887, alt: "Speckle vinyl flooring in a corridor", fit: "cover" },
    summary: "Multi-layer vinyl for corridors and wards; anti-bacterial.",
    specs: [
      { label: "Fire rating", value: "Bfl-s1" },
      { label: "Hygiene", value: "Anti-bacterial" },
    ],
    exploreHref: "/products#flooring",
  },
  furniture("ss-lab-cabinets", "Stainless steel cabinets for hygienic and clean areas."),
  furniture("pp-lab-cabinets", "Polypropylene cabinets: acid & alkali proof and rust-free."),
  furniture("ms-lockers", "Mild steel lockers for stores, gowning and back-of-house."),
  furniture("ss-fume-hood", "Stainless steel fume hood."),
  furniture("acc-emergency-shower", "Emergency shower and eye wash accessory."),
];
