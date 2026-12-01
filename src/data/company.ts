/** Verified from derrick.industries (homepage, about, footer). */
export const company = {
  name: "Derrick Industries",
  legalName: "Derrick Industries (Private) Limited",
  tagline: "Built surfaces & lab systems, engineered to spec.",
  description:
    "Supplying specialty flooring and laboratory furniture systems to industrial, healthcare, and research facilities across Pakistan.",
  address: "C-2 01 Block A, Gulshan-e-Millat, Korangi, Karachi, Pakistan",
  phone: "+92 345 2343919",
  phoneHref: "tel:+923452343919",
  whatsapp: "https://wa.me/923452343919?text=Hello%20Derrick%20Industries",
  email: "sales@derrick.industries",
} as const;

export interface NavCategory {
  id: string;
  label: string;
  href: string;
  blurb: string;
}

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Products", href: "/products" },
  { label: "Contact", href: "/contact" },
] as const;

export const productNav: NavCategory[] = [
  { id: "phenolic-sheets", label: "Phenolic Sheets", href: "/products#phenolic-sheets", blurb: "Chemical-resistant solid phenolic compact laminate, 6–25 mm." },
  { id: "flooring", label: "Vinyl Flooring", href: "/products#flooring", blurb: "Homogeneous and heterogeneous vinyl sheet, 2.0 mm." },
  { id: "lab-furniture", label: "Laboratory Furniture", href: "/products#lab-furniture", blurb: "Polypropylene, mild steel and stainless steel systems." },
];

export const furnitureNav: NavCategory[] = [
  { id: "pp", label: "P.P Furniture", href: "/products#pp", blurb: "Polypropylene — acid & alkali proof, rust-free" },
  { id: "ms", label: "M/S Furniture", href: "/products#ms", blurb: "Mild steel — file cabinets, gown cabinets, lockers" },
  { id: "ss", label: "S/S Furniture", href: "/products#ss", blurb: "Stainless steel — hygienic & clean areas" },
  { id: "acc", label: "Lab Accessories", href: "/products#acc", blurb: "Stools, faucets, sinks, peg boards, showers, fume exhaust" },
];
