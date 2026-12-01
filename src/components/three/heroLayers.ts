import { getColour } from "@/data/colours";

/** Bottom → top. Thicknesses are within the published 6–25 mm range. */
export const heroLayers = [
  { mm: 25, colourId: "graphite" },
  { mm: 19, colourId: "navy" },
  { mm: 16, colourId: "light-grey" },
  { mm: 12, colourId: "mustard" },
  { mm: 6, colourId: "teal" },
].map((l) => ({ ...l, colour: getColour(l.colourId) }));
