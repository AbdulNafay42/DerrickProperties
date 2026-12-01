import type { ThicknessSample } from "@/types";

/** Verified on derrick.industries: "6–25 mm" phenolic sheet thickness range. */
export const THICKNESS_RANGE = { min: 6, max: 25, step: 1, default: 12 } as const;

/**
 * Representative thicknesses for the comparison section.
 * Individual availability is NOT stated on the public site; each is flagged
 * "to-confirm" and the UI must say so.
 */
export const thicknessSamples: ThicknessSample[] = [
  { mm: 12, description: "Representative mid-range thickness for lab worktops.", availability: "to-confirm" },
  { mm: 16, description: "Representative thicker worktop and shelving thickness.", availability: "to-confirm" },
  { mm: 19, description: "Representative heavy-duty thickness.", availability: "to-confirm" },
  { mm: 25, description: "Upper end of the stated 6–25 mm range.", availability: "verified" },
];

export const DEMO_NOTE =
  "Illustrative preview. The 6–25 mm range is published by Derrick Industries; availability of each individual thickness, finish and edge is to be confirmed.";
