"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Label3D, type Label3DHandle } from "./Label3D";
import { MathUtils, type Group } from "three";
import { MM } from "@/lib/sheetGeometry";

interface Props {
  /** Target thickness in mm. The guide animates toward it with the same damping as the sheet. */
  mm: number;
  position?: [number, number, number];
  active?: boolean;
  /** Grow from zero on mount (measurement "drawing in"). */
  reveal?: boolean;
  showLabel?: boolean;
  /** On-screen label height in px. */
  labelPx?: number;
}

const AMBER = "#e0a526";
const STEEL = "#8d97a3";

/** Animated vertical dimension line with end ticks and a live-updating label (no React re-render per frame). */
export function ThicknessDim({ mm, position = [0, 0, 0], active = true, reveal = true, showLabel = true, labelPx = 22 }: Props) {
  const cur = useRef(reveal ? 0 : mm * MM);
  const bar = useRef<Group>(null);
  const top = useRef<Group>(null);
  const mid = useRef<Group>(null);
  const label = useRef<Label3DHandle>(null);
  const colour = active ? AMBER : STEEL;

  useFrame((state, dt) => {
    const target = mm * MM;
    cur.current = MathUtils.damp(cur.current, target, 7, dt);
    if (Math.abs(cur.current - target) < 0.0003) cur.current = target;
    const t = cur.current;
    if (bar.current) bar.current.scale.y = Math.max(t, 0.0001);
    if (top.current) top.current.position.y = t;
    if (mid.current) mid.current.position.y = t / 2;
    label.current?.setText(`${(t / MM).toFixed(1)} mm`);
    if (t !== target) state.invalidate();
  });

  return (
    <group position={position}>
      <group ref={bar}>
        <Line points={[[0, 0, 0], [0, 1, 0]]} color={colour} lineWidth={1.5} />
      </group>
      <Line points={[[-0.09, 0, 0], [0.09, 0, 0]]} color={colour} lineWidth={1.5} />
      <group ref={top}>
        <Line points={[[-0.09, 0, 0], [0.09, 0, 0]]} color={colour} lineWidth={1.5} />
      </group>
      {showLabel && (
        <group ref={mid}>
          <Label3D ref={label} text={`${mm.toFixed(1)} mm`} position={[0.14, 0, 0]} colour={colour} px={labelPx} />
        </group>
      )}
    </group>
  );
}
