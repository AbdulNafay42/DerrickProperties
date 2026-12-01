"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, Color, MathUtils, MeshPhysicalMaterial, RepeatWrapping, type Group, type Mesh } from "three";
import { buildSheetGeometry, MM, SKIN } from "@/lib/sheetGeometry";
import type { Finish } from "@/types";

/** Dark solid core colour (illustrative; shown at the edge between the surface layers). */
const CORE = new Color("#1a1612");

let bumpTex: CanvasTexture | null = null;
/** Small procedural noise used as a bump map for the Textured finish. No file download. */
function getBump(): CanvasTexture {
  if (bumpTex) return bumpTex;
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const d = ctx.createImageData(size, size);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 90 + Math.random() * 120;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  ctx.putImageData(d, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(6, 6);
  return (bumpTex = t);
}

export interface PhenolicSheetProps {
  /** Target thickness in mm (animated). */
  thickness: number;
  colour: string;
  finish: Finish;
  /** Edge radius as fraction of thickness; 0 = flat. */
  edgeRadiusRatio: number;
  position?: [number, number, number];
  /** Sit on y=0 (bottom face) instead of centring on the origin. */
  grounded?: boolean;
  /** Snap instead of animating (reduced motion / static scenes). */
  instant?: boolean;
  castShadow?: boolean;
}

const DAMP = 7;

export function PhenolicSheet({
  thickness,
  colour,
  finish,
  edgeRadiusRatio,
  position = [0, 0, 0],
  grounded = false,
  instant = false,
  castShadow = true,
}: PhenolicSheetProps) {
  const group = useRef<Group>(null);
  const mesh = useRef<Mesh>(null);
  const built = useRef({ t: -1, ratio: -1 });
  const cur = useRef({ t: thickness, color: new Color(colour), rough: finish.roughness, coat: finish.clearcoat, bump: finish.bump });
  const uniforms = useRef({ uHalf: { value: 0 }, uSkin: { value: SKIN }, uCore: { value: CORE } });
  const target = useRef(new Color(colour));

  const material = useMemo(() => {
    const m = new MeshPhysicalMaterial({
      color: colour,
      roughness: finish.roughness,
      metalness: 0,
      clearcoat: finish.clearcoat,
      clearcoatRoughness: 0.08,
      bumpMap: null,
      envMapIntensity: 0.9,
    });
    // Surface layer vs dark core, split by local height so it follows any edge profile.
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms.current);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vLY;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLY = position.y;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vLY;\nuniform float uHalf;\nuniform float uSkin;\nuniform vec3 uCore;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float coreMask = 1.0 - smoothstep(uHalf - uSkin - 0.0015, uHalf - uSkin + 0.0015, abs(vLY));
          diffuseColor.rgb = mix(diffuseColor.rgb, uCore, coreMask);`,
        );
    };
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // initial / external changes
  useEffect(() => {
    target.current.set(colour);
    if (instant && mesh.current) {
      cur.current.color.copy(target.current);
      cur.current.rough = finish.roughness;
      cur.current.coat = finish.clearcoat;
      cur.current.bump = finish.bump;
      cur.current.t = thickness;
    }
  }, [colour, finish, thickness, instant]);

  useEffect(() => {
    return () => {
      mesh.current?.geometry.dispose();
      material.dispose();
    };
  }, [material]);

  const needsMore = useRef(true);
  const hasBump = useRef(false);

  useFrame((state, dt) => {
    const c = cur.current;
    const k = instant ? 1 : 1 - Math.exp(-DAMP * Math.min(dt, 0.05));
    c.t = instant ? thickness : MathUtils.damp(c.t, thickness, DAMP, dt);
    if (Math.abs(c.t - thickness) < 0.02) c.t = thickness;
    c.color.lerp(target.current, k);
    c.rough = MathUtils.lerp(c.rough, finish.roughness, k);
    c.coat = MathUtils.lerp(c.coat, finish.clearcoat, k);
    c.bump = MathUtils.lerp(c.bump, finish.bump, k);

    material.color.copy(c.color);
    material.roughness = c.rough;
    material.clearcoat = c.coat;
    const wantBump = c.bump > 0.02;
    if (wantBump !== hasBump.current) {
      material.bumpMap = wantBump ? getBump() : null;
      material.needsUpdate = true; // program variant changes
      hasBump.current = wantBump;
    }
    material.bumpScale = c.bump * 1.4;

    // quantise so we rebuild geometry at most every 0.25 mm of animation
    const q = Math.round(c.t * 4) / 4;
    if (mesh.current && (q !== built.current.t || edgeRadiusRatio !== built.current.ratio)) {
      const tU = q * MM;
      mesh.current.geometry.dispose();
      mesh.current.geometry = buildSheetGeometry(tU, edgeRadiusRatio * tU);
      uniforms.current.uHalf.value = tU / 2;
      built.current = { t: q, ratio: edgeRadiusRatio };
      if (grounded && group.current) group.current.position.y = position[1] + tU / 2;
    }

    const settled =
      c.t === thickness &&
      Math.abs(c.color.r - target.current.r) + Math.abs(c.color.g - target.current.g) + Math.abs(c.color.b - target.current.b) < 0.004 &&
      Math.abs(c.rough - finish.roughness) < 0.004 &&
      Math.abs(c.coat - finish.clearcoat) < 0.004 &&
      Math.abs(c.bump - finish.bump) < 0.01;
    if (!settled || needsMore.current) {
      needsMore.current = false;
      state.invalidate();
    }
  });

  return (
    <group ref={group} position={position}>
      <mesh ref={mesh} material={material} castShadow={castShadow} receiveShadow />
    </group>
  );
}
