"use client";

import { useEffect, useRef } from "react";
import { exposeGL } from "@/lib/glDebug";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { MathUtils, Vector3, type Group } from "three";
import { PhenolicSheet } from "./PhenolicSheet";
import { Studio } from "./Studio";
import { ThicknessDim } from "./ThicknessDim";
import { finishes } from "@/data/colours";
import { thicknessSamples } from "@/data/thicknesses";
import { SAMPLE_LENGTH, SAMPLE_WIDTH } from "@/lib/sheetGeometry";

const matte = finishes[0]!;
const DARK = "#43484b";
const TARGET = new Vector3(0, 0.25, 0);

/** Isometric lineup. Wide: one row across the screen. Narrow: 2×2 grid. */
function layout(narrow: boolean): [number, number, number][] {
  const s = Math.SQRT1_2;
  if (!narrow) return thicknessSamples.map((_, i) => [(i - 1.5) * 3.9 * s, 0, -(i - 1.5) * 3.9 * s]);
  const col = 2.0 * s;
  const row = 2.5 * s;
  return [
    [-col - row, 0, col - row], // top-left
    [col - row, 0, -col - row], // top-right
    [-col + row, 0, col + row], // bottom-left
    [col + row, 0, -col + row], // bottom-right
  ];
}

function Rig({ narrow, active }: { narrow: boolean; active: boolean }) {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    camera.position.set(8, 8.2, 8);
    camera.lookAt(TARGET);
    const zoom = narrow ? Math.min(size.width / 8.6, size.height / 7.6) : Math.min(size.width / 16.2, size.height / 5.2);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, narrow, invalidate]);
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  return null;
}

interface SampleProps {
  mm: number;
  position: [number, number, number];
  hovered: boolean;
  selected: boolean;
  reduced: boolean;
  onHover: (h: boolean) => void;
  onSelect: () => void;
}

function Sample({ mm, position, hovered, selected, reduced, onHover, onSelect }: SampleProps) {
  const g = useRef<Group>(null);
  useFrame((state, dt) => {
    const el = g.current;
    if (!el) return;
    const ty = hovered ? 0.34 : selected ? 0.14 : 0;
    const tr = hovered && !reduced ? 0.16 : 0;
    el.position.y = reduced ? ty : MathUtils.damp(el.position.y, ty, 7, dt);
    el.rotation.y = reduced ? 0 : MathUtils.damp(el.rotation.y, tr, 7, dt);
    if (Math.abs(el.position.y - ty) > 0.001 || Math.abs(el.rotation.y - tr) > 0.001) state.invalidate();
  });
  return (
    <group position={position}>
      <group
        ref={g}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          onHover(true);
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
          onHover(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <PhenolicSheet grounded thickness={mm} colour={DARK} finish={matte} edgeRadiusRatio={0} instant castShadow={false} />
        <ThicknessDim mm={mm} position={[SAMPLE_WIDTH / 2 + 0.2, 0, SAMPLE_LENGTH / 2 + 0.2]} active={hovered || selected} reveal={!reduced} />
      </group>
    </group>
  );
}

interface Props {
  active: boolean;
  reduced: boolean;
  narrow: boolean;
  hovered: number | null;
  selected: number;
  onHover: (i: number | null) => void;
  onSelect: (i: number) => void;
  onReady: () => void;
}

export default function ComparisonScene({ active, reduced, narrow, hovered, selected, onHover, onSelect, onReady }: Props) {
  const pos = layout(narrow);
  useEffect(() => () => void (document.body.style.cursor = ""), []);
  return (
    <Canvas
      className="canvas-wrap"
      orthographic
      frameloop={active ? "demand" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [8, 8.2, 8], zoom: 60, near: 0.1, far: 100 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor(0x000000, 0);
        exposeGL("comparison", gl);
        invalidate();
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      aria-hidden
    >
      <Rig narrow={narrow} active={active} />
      <Studio key_={1.5} />
      {thicknessSamples.map((s, i) => (
        <Sample
          key={s.mm}
          mm={s.mm}
          position={pos[i]!}
          hovered={hovered === i}
          selected={selected === i}
          reduced={reduced}
          onHover={(h) => onHover(h ? i : null)}
          onSelect={() => onSelect(i)}
        />
      ))}
      <ContactShadows position={[0, -0.001, 0]} opacity={0.55} scale={22} blur={2.2} far={3} resolution={1024} frames={Infinity} />
    </Canvas>
  );
}
