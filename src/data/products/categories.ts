import type { SpecRow } from "@/types";

export type CategoryId = "phenolic-sheets" | "flooring" | "lab-furniture";

export interface GalleryImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

export interface CategoryChip {
  label: string;
  note?: string;
}

export interface Category {
  id: CategoryId;
  index: string;
  name: string;
  /** Verified headline from derrick.industries. */
  headline: string;
  description: string;
  specs: SpecRow[];
  /** Variants / material families, shown as chips. */
  chips: CategoryChip[];
  chipsLabel: string;
  gallery: GalleryImage[];
  exploreHref: string;
  quoteLabel: string;
}

const img = (src: string, width: number, height: number, alt: string, caption: string): GalleryImage => ({
  src,
  width,
  height,
  alt,
  caption,
});

export const categories: Category[] = [
  {
    id: "phenolic-sheets",
    index: "01",
    name: "Phenolic Sheets",
    headline: "Chemical-resistant phenolic sheets.",
    description:
      "Solid phenolic compact laminate for lab worktops, fume hood linings and wet areas in laboratories, hospitals, universities and research facilities.",
    specs: [
      { label: "Thickness range", value: "6–25 mm" },
      { label: "Chemical resistance", value: "Grade 5" },
      { label: "Finish", value: "Matte · Glossy · Textured" },
      { label: "Edge", value: "Round or flat" },
      { label: "Solid colours", value: "24" },
    ],
    chips: [{ label: "Matte" }, { label: "Glossy" }, { label: "Textured" }, { label: "Round edge" }, { label: "Flat edge" }],
    chipsLabel: "Finishes & edges",
    gallery: [
      img("/images/phenolic/phenolic-application-04.webp", 1600, 900, "Fume hoods with phenolic worktops", "Fume hoods with phenolic worktops"),
      img("/images/phenolic/phenolic-application-10.webp", 1175, 692, "Laboratory fitted with phenolic worktops", "Laboratory fitted with phenolic worktops"),
      img("/images/phenolic/phenolic-application-06.webp", 1160, 652, "Phenolic sheet application in a laboratory", "Phenolic application"),
      img("/images/phenolic/phenolic-application-01.webp", 553, 548, "Phenolic laboratory worktops", "Laboratory worktops"),
      img("/images/phenolic/phenolic-sheet-01-480.webp", 343, 480, "Solid phenolic compact laminate sheet", "Sheet detail"),
    ],
    exploreHref: "/products#phenolic-sheets",
    quoteLabel: "Request a quote",
  },
  {
    id: "flooring",
    index: "02",
    name: "Vinyl Flooring",
    headline: "Vinyl sheet flooring.",
    description:
      "Homogeneous through-colour sheet that wears evenly in high-traffic labs and hospitals, and heterogeneous multi-layer vinyl in stone, wood, speckle and linear looks.",
    specs: [
      { label: "Thickness", value: "2.0 mm" },
      { label: "Roll size", value: "2 m × 20 m" },
      { label: "Fire rating", value: "Bfl-s1" },
      { label: "Hygiene", value: "Anti-bacterial" },
      { label: "Constructions", value: "Homogeneous · Heterogeneous" },
    ],
    chips: [
      { label: "Classic", note: "Homogeneous" },
      { label: "Terrazzo", note: "Homogeneous" },
      { label: "Tile sheet", note: "Homogeneous" },
      { label: "Stone & wood", note: "Heterogeneous" },
      { label: "Speckle", note: "Heterogeneous" },
      { label: "Linear", note: "Heterogeneous" },
    ],
    chipsLabel: "Looks",
    gallery: [
      img("/images/flooring/homogeneous-tile-sheet-scene-01.webp", 1600, 1233, "Homogeneous tile-sheet vinyl flooring", "Homogeneous · Tile sheet"),
      img("/images/flooring/heterogeneous-stone-wood-scene-01.webp", 1212, 1207, "Wood-look heterogeneous vinyl flooring", "Heterogeneous · Stone & wood"),
      img("/images/flooring/heterogeneous-speckle-scene-03.webp", 769, 887, "Speckle vinyl flooring in a corridor", "Heterogeneous · Speckle"),
      img("/images/flooring/homogeneous-classic-scene-01.webp", 1424, 1301, "Homogeneous classic vinyl flooring", "Homogeneous · Classic"),
      img("/images/flooring/heterogeneous-linear-scene-03.webp", 769, 888, "Linear heterogeneous vinyl flooring", "Heterogeneous · Linear"),
    ],
    exploreHref: "/products#flooring",
    quoteLabel: "Request a quote",
  },
  {
    id: "lab-furniture",
    index: "03",
    name: "Laboratory Furniture",
    headline: "Laboratory furniture in three materials.",
    description:
      "Fume hoods, bio safety and laminar flow cabinets, benches, storage and cleanroom items, supplied in polypropylene, mild steel and stainless steel.",
    specs: [
      { label: "Materials", value: "P.P · M/S · S/S" },
      { label: "Polypropylene", value: "Acid & alkali proof, rust-free" },
      { label: "Mild steel", value: "File, gown cabinets, lockers" },
      { label: "Stainless steel", value: "Hygienic & clean areas" },
      { label: "Catalogue", value: "45 products" },
    ],
    chips: [
      { label: "P.P", note: "3 products" },
      { label: "M/S", note: "6 products" },
      { label: "S/S", note: "12 products" },
      { label: "Accessories", note: "24 products" },
    ],
    chipsLabel: "Material families",
    gallery: [
      img("/images/furniture/ss-lab-cabinets-02.webp", 1492, 970, "Stainless steel laboratory benches and cabinets", "Stainless steel benches & cabinets"),
      img("/images/furniture/pp-lab-cabinets-01.webp", 1600, 1089, "Polypropylene laboratory cabinets", "Polypropylene lab cabinets"),
      img("/images/furniture/ms-lab-cabinets-01.webp", 1600, 1009, "Mild steel laboratory cabinets", "Mild steel lab cabinets"),
      img("/images/furniture/ss-lab-cabinets-01.webp", 1447, 1600, "Stainless steel laboratory cabinets", "S/S lab cabinets"),
      img("/images/furniture/ms-lockers-01.webp", 554, 554, "Mild steel lockers", "M/S lockers"),
    ],
    exploreHref: "/products#lab-furniture",
    quoteLabel: "Request a quote",
  },
];

export const getCategory = (id: CategoryId): Category => categories.find((c) => c.id === id) ?? categories[0]!;
