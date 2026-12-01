export type Verification = "verified" | "illustrative" | "to-confirm";

export interface PhenolicColour {
  id: string;
  name: string;
  /** Render colour for 3D/CSS previews. Approximated from the swatch photo; not a production colour reference. */
  hex: string;
  /** Local copy of the client's swatch photo. */
  swatch: string;
  /** Name verified on derrick.industries (alt text). */
  nameVerified: boolean;
}

export type FinishId = "matte" | "glossy" | "textured";
export type EdgeId = "flat" | "round";

export interface Finish {
  id: FinishId;
  label: string;
  /** PBR parameters used by the 3D material and the CSS fallback. */
  roughness: number;
  clearcoat: number;
  bump: number;
}

export interface Edge {
  id: EdgeId;
  label: string;
  /** Edge radius as a fraction of thickness (0 = flat). */
  radiusRatio: number;
}

export interface ThicknessSample {
  mm: number;
  description: string;
  availability: Verification;
}

export interface Configuration {
  colourId: string;
  thickness: number;
  finish: FinishId;
  edge: EdgeId;
}

export interface EnquiryPrefill {
  category?: "phenolic-sheets" | "flooring" | "lab-furniture" | "general";
  product?: string;
  configuration?: string;
  source?: "configurator" | "category" | "featured" | "header" | "other";
}

export interface SpecRow {
  label: string;
  value: string;
}
