import { ExtrudeGeometry, Shape, type BufferGeometry } from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Scene units: 1 unit = 100 mm. A demo sample piece is 300 × 200 mm. */
export const MM = 0.01;
export const SAMPLE_WIDTH = 3;
export const SAMPLE_LENGTH = 2;
/** Illustrative surface-layer depth (exaggerated so it is visible). 2 mm. */
export const SKIN = 0.02;

function roundedRect(w: number, l: number, r: number): Shape {
  const x = -w / 2;
  const y = -l / 2;
  const s = new Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + l - r);
  s.quadraticCurveTo(x + w, y + l, x + w - r, y + l);
  s.lineTo(x + r, y + l);
  s.quadraticCurveTo(x, y + l, x, y + l - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/**
 * Procedural phenolic sheet. Outer size is exactly width × thickness × length,
 * centred on the origin, with thickness along Y.
 * `edgeRadius` (scene units) is the roundover radius of the edge profile.
 */
export function buildSheetGeometry(
  thickness: number,
  edgeRadius: number,
  width = SAMPLE_WIDTH,
  length = SAMPLE_LENGTH,
): BufferGeometry {
  const r = Math.min(Math.max(edgeRadius, 0.004), thickness / 2 - 0.0005);
  const segments = r > 0.01 ? 8 : 2;
  const shape = roundedRect(width - 2 * r, length - 2 * r, Math.max(0.03 - r, 0.005));
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(thickness - 2 * r, 0.0005),
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: segments,
    curveSegments: 6,
    steps: 1,
  });
  // extrude runs along +Z from -r to depth+r; make Z the thickness axis -> Y, centred.
  g.translate(0, 0, -thickness / 2 + r - r);
  g.rotateX(-Math.PI / 2);
  g.computeBoundingBox();
  const mid = (g.boundingBox!.max.y + g.boundingBox!.min.y) / 2;
  g.translate(0, -mid, 0);
  // smooth the bevel, keep the large faces crisp
  const creased = toCreasedNormals(g, Math.PI / 5);
  g.dispose();
  return creased;
}
