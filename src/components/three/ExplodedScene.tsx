"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { exposeGL } from "@/lib/glDebug";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { Ticker, ThrottledShadows } from "./Ticker";
import { Label3D, type Label3DHandle } from "./Label3D";
import { MathUtils, Vector3, type Group } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Studio } from "./Studio";

const W = 3;
const L = 2;
/** Illustrative proportions only (exaggerated surface layer). */
const SURFACE = 0.1;
const CORE = 0.5;
const CENTER = (SURFACE * 2 + CORE) / 2;
const MAX_SEP = 1.05;

function Rig() {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    const asp = size.width / size.height;
    const d = Math.min(40, Math.max(9, 8.6 / (asp * 0.4986)));
    camera.position.copy(new Vector3(0.52, 0.36, 0.78).normalize().multiplyScalar(d));
    // callouts extend to the right of the sheet: on narrow canvases look slightly right so the sheet sits left
    camera.lookAt(asp < 0.9 ? 1.5 : asp < 1.3 ? 0.6 : 0, 0, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return null;
}

interface Props {
  active: boolean;
  reduced: boolean;
  colour: string;
  progress: MutableRefObject<number>;
  onProgress: (p: number) => void;
  onReady: () => void;
}

function Stack({ colour, progress, onProgress, reduced }: Omit<Props, "active" | "onReady">) {
  const root = useRef<Group>(null);
  const top = useRef<Group>(null);
  const bottom = useRef<Group>(null);
  const lblTop = useRef<Label3DHandle>(null);
  const lblCore = useRef<Label3DHandle>(null);
  const lblBottom = useRef<Label3DHandle>(null);
  const lblWhole = useRef<Label3DHandle>(null);
  const p = useRef(progress.current);
  const px = useThree((st) => (st.size.width < 500 ? 16 : 22));

  useFrame(({ clock }, dt) => {
    p.current = reduced ? progress.current : MathUtils.damp(p.current, progress.current, 5, dt);
    const e = p.current;
    const sep = e * MAX_SEP;
    if (top.current) top.current.position.y = sep;
    if (bottom.current) bottom.current.position.y = -sep;
    if (root.current) root.current.rotation.y = -0.55 + (reduced ? 0 : Math.sin(clock.elapsedTime * 0.3) * 0.08);
    const show = MathUtils.clamp((e - 0.3) * 4, 0, 1);
    for (const el of [lblTop.current, lblCore.current, lblBottom.current]) el?.setOpacity(show);
    lblWhole.current?.setOpacity(MathUtils.clamp(1 - e * 5, 0, 1));
    onProgress(e);
  });

  const x = W / 2 + 0.25;
  return (
    <group ref={root} position={[0, 0, 0]}>
      {/* bottom surface layer */}
      <group ref={bottom}>
        <RoundedBox args={[W, SURFACE, L]} radius={0.015} smoothness={3} position={[0, -(CORE / 2 + SURFACE / 2), 0]}>
          <meshPhysicalMaterial color={colour} roughness={0.5} />
        </RoundedBox>
        <Label3D ref={lblBottom} text="Surface layer" position={[x, -(CORE / 2 + SURFACE / 2), 0]} colour="#f2efe9" px={px} />
      </group>
      {/* core */}
      <RoundedBox args={[W, CORE, L]} radius={0.015} smoothness={3}>
        <meshStandardMaterial color="#1c1814" roughness={0.85} />
      </RoundedBox>
      <Label3D ref={lblCore} text="Solid core" position={[x, 0, 0]} colour="#f2efe9" px={px} />
      <Label3D ref={lblWhole} text="Compact laminate" position={[x, CORE / 2 + SURFACE, 0]} colour="#f2efe9" px={px} />
      {/* top surface layer */}
      <group ref={top}>
        <RoundedBox args={[W, SURFACE, L]} radius={0.015} smoothness={3} position={[0, CORE / 2 + SURFACE / 2, 0]}>
          <meshPhysicalMaterial color={colour} roughness={0.5} />
        </RoundedBox>
        <Label3D ref={lblTop} text="Surface layer" position={[x, CORE / 2 + SURFACE / 2, 0]} colour="#f2efe9" px={px} />
      </group>
    </group>
  );
}

export default function ExplodedScene({ active, reduced, colour, progress, onProgress, onReady }: Props) {
  const controls = useRef<OrbitControlsImpl>(null);
  useEffect(() => {
    const el = controls.current?.domElement as HTMLElement | undefined;
    if (el) el.style.touchAction = "pan-y";
  });
  void CENTER;
  return (
    <Canvas
      className="canvas-wrap"
      frameloop={active ? "demand" : "never"}
      dpr={[1, 1.6]}
      camera={{ fov: 30, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "default", alpha: true }}
      style={{ touchAction: "pan-y" }}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor(0x000000, 0);
        exposeGL("construction", gl);
        invalidate();
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      aria-hidden
    >
      <Rig />
      <Ticker enabled={active} fps={30} />
      <Studio key_={1.3} />
      <Stack colour={colour} progress={progress} onProgress={onProgress} reduced={reduced} />
      <ThrottledShadows enabled={active} position={[0, -(CORE / 2 + SURFACE + MAX_SEP + 0.05), 0]} opacity={0.5} scale={9} blur={2.6} far={5} resolution={512} />
      <OrbitControls ref={controls} makeDefault enablePan={false} enableZoom={false} enableDamping rotateSpeed={0.7} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2 - 0.1} />
    </Canvas>
  );
}
