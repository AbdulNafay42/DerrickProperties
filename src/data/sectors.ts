/** Verified from derrick.industries homepage. Copy is the client's own wording. */
export interface Sector {
  id: string;
  index: string;
  name: string;
  summary: string;
  image: string;
  imageAlt: string;
  href: string;
  linkLabel: string;
}

export const sectors: Sector[] = [
  {
    id: "research",
    index: "01",
    name: "Research & Testing Labs",
    summary: "Phenolic worktops, fume hoods and storage specified against the chemicals in daily use.",
    image: "/images/sectors/sector_lab.webp",
    imageAlt: "Modern laboratory interior",
    href: "/products#lab-furniture",
    linkLabel: "Laboratory furniture",
  },
  {
    id: "industrial",
    index: "02",
    name: "Industrial & Manufacturing",
    summary: "Hard-wearing surfaces and lab benches for QC rooms and production support areas.",
    image: "/images/sectors/sector_industry.webp",
    imageAlt: "Industrial facility interior",
    href: "/products#flooring",
    linkLabel: "Flooring",
  },
  {
    id: "healthcare",
    index: "03",
    name: "Healthcare Facilities",
    summary: "Anti-bacterial vinyl for wards and corridors, S/S furniture for clean areas.",
    image: "/images/sectors/sector_healthcare.webp",
    imageAlt: "Healthcare facility corridor",
    href: "/products#flooring",
    linkLabel: "Flooring",
  },
  {
    id: "warehousing",
    index: "04",
    name: "Warehousing & Storage",
    summary: "M/S lockers, file cabinets and gown cabinets for stores and back-of-house.",
    image: "/images/furniture/ms-lab-cabinets-01.webp",
    imageAlt: "Mild steel cabinets and lockers",
    href: "/products#lab-furniture",
    linkLabel: "M/S furniture",
  },
];

export const specSupport = [
  { title: "Spec-matched sourcing", body: "Send us your room list, drawings, or bill of quantities — we’ll match products and specifications line by line." },
  { title: "Test data on request", body: "Technical data sheets and test reports are available for our product lines on request." },
  { title: "Site-ready delivery", body: "Products supplied to industrial, healthcare and research facilities across Pakistan." },
] as const;

export const verifiedStats = [
  { value: "6–25", unit: "mm", label: "Phenolic sheet thickness range" },
  { value: "24", unit: "", label: "Solid phenolic colours" },
  { value: "2.0", unit: "mm", label: "Homogeneous & heterogeneous vinyl" },
  { value: "45", unit: "", label: "Laboratory furniture products" },
] as const;
