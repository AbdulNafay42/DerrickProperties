"use client";

import { useEffect, useMemo, useRef } from "react";
import { exposeGL } from "@/lib/glDebug";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Line, OrbitControls } from "@react-three/drei";
import { Label3D } from "./Label3D";
import { MathUtils, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { PhenolicSheet } from "./PhenolicSheet";
import { Studio } from "./Studio";
import { ThicknessDim } from "./ThicknessDim";
import { SAMPLE_LENGTH, SAMPLE_WIDTH } from "@/lib/sheetGeometry";
import type { Edge, Finish } from "@/types";

export type CameraCommand = { type: "reset" | "zoomIn" | "zoomOut"; nonce: number } | null;

const TARGET = new Vector3(0, 0.12, 0);
const DIR = new Vector3(0.58, 0.44, 0.7).normalize();
const MIN_D = 4.2;
const MAX_D = 13;

function homeDistance(aspect: number) {
  return Math.min(MAX_D, Math.max(7.2, 4.8 / (aspect * 0.4986)));
}

/** Camera framing, command handling (reset / zoom) and smooth interpolation. */
function CameraRig({ command, active }: { command: CameraCommand; active: boolean }) {
  const { camera, size, controls, invalidate } = useThree();
  const goal = useRef<Vector3 | null>(null);
  const placed = useRef(false);
  const aspect = size.width / size.height;

  // initial placement and re-frame when the viewport aspect changes (rotate phone, resize)
  useEffect(() => {
    const home = DIR.clone().multiplyScalar(homeDistance(aspect)).add(TARGET);
    if (!placed.current) {
      camera.position.copy(home);
      placed.current = true;
    } else {
      goal.current = home;
    }
    camera.lookAt(TARGET);
    invalidate();
  }, [aspect, camera, invalidate]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  useEffect(() => {
    if (!command) return;
    const offset = camera.position.clone().sub(TARGET);
    if (command.type === "reset") {
      goal.current = DIR.clone().multiplyScalar(homeDistance(aspect)).add(TARGET);
    } else {
      const f = command.type === "zoomIn" ? 0.78 : 1.28;
      const d = MathUtils.clamp(offset.length() * f, MIN_D, MAX_D);
      goal.current = offset.setLength(d).add(TARGET);
    }
    invalidate();
  }, [command, camera, aspect, invalidate]);

  useFrame((state, dt) => {
    const g = goal.current;
    if (!g) return;
    const k = 1 - Math.exp(-6 * Math.min(dt, 0.05));
    camera.position.lerp(g, k);
    (controls as OrbitControlsImpl | null)?.update();
    if (camera.position.distanceTo(g) < 0.005) goal.current = null;
    state.invalidate();
  });
  return null;
}

function Guides() {
  const w = SAMPLE_WIDTH;
  const l = SAMPLE_LENGTH;
  const off = 0.22;
  const y = 0.002;
  return (
    <group>
      {/* length along front edge (+z) */}
      <Line points={[[-w / 2, y, l / 2 + off], [w / 2, y, l / 2 + off]]} color="#8d97a3" lineWidth={1} dashed dashSize={0.1} gapSize={0.07} />
      <Label3D text="300 mm" position={[0, y, l / 2 + off + 0.12]} colour="#8d97a3" center={[0.5, 0.5]} px={20} />
      {/* width along right edge (+x) */}
      <Line points={[[w / 2 + off, y, -l / 2], [w / 2 + off, y, l / 2]]} color="#8d97a3" lineWidth={1} dashed dashSize={0.1} gapSize={0.07} />
      <Label3D text="200 mm" position={[w / 2 + off + 0.1, y, -0.1]} colour="#8d97a3" px={20} />
    </group>
  );
}

interface Props {
  active: boolean;
  reduced: boolean;
  thickness: number;
  colour: string;
  finish: Finish;
  edge: Edge;
  command: CameraCommand;
  onReady: () => void;
}

export default function ConfiguratorScene({ active, reduced, thickness, colour, finish, edge, command, onReady }: Props) {
  const controls = useRef<OrbitControlsImpl>(null);
  const style = useMemo(() => ({ touchAction: "pan-y" as const }), []);

  useEffect(() => {
    // OrbitControls forces touch-action:none. Allow vertical page scroll over the canvas;
    // horizontal drags rotate, two-finger pinch zooms.
    const el = controls.current?.domElement as HTMLElement | undefined;
    if (el) el.style.touchAction = "pan-y";
  });

  return (
    <Canvas
      className="canvas-wrap"
      frameloop={active ? "demand" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 30, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      style={style}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor(0x000000, 0);
        exposeGL("configurator", gl);
        invalidate();
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      aria-hidden
    >
      <CameraRig command={command} active={active} />
      <Studio key_={1.3} />
      <PhenolicSheet grounded thickness={thickness} colour={colour} finish={finish} edgeRadiusRatio={edge.radiusRatio} instant={reduced} castShadow={false} />
      <ThicknessDim mm={thickness} position={[SAMPLE_WIDTH / 2 + 0.22, 0, SAMPLE_LENGTH / 2 + 0.22]} reveal={!reduced} />
      <Guides />
      <ContactShadows position={[0, -0.001, 0]} opacity={0.6} scale={10} blur={2.4} far={3} resolution={512} frames={Infinity} />
      <OrbitControls
        ref={controls}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.09}
        rotateSpeed={0.75}
        zoomSpeed={0.7}
        minDistance={MIN_D}
        maxDistance={MAX_D}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={TARGET.toArray()}
      />
    </Canvas>
  );
}
