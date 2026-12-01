"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { exposeGL } from "@/lib/glDebug";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import { DoubleSide, MathUtils, MirroredRepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { flooringSwatches, PREVIEW_TILE_M, type EnvironmentId } from "@/data/flooring";

type Box = { p: [number, number, number]; s: [number, number, number]; c: string; r?: number; m?: number };

interface Env {
  w: number;
  h: number;
  zFront: number;
  zBack: number;
  cam: [number, number, number];
  wall: string;
  ceiling: string;
  lightColour: string;
  lightIntensity: number;
  lights: number[];
  panels: { p: [number, number, number]; s: [number, number] }[];
  props: Box[];
  glow?: Box;
}

function panelRow(zs: number[], y: number, s: [number, number], xs = [0]) {
  return zs.flatMap((z) => xs.map((x) => ({ p: [x, y, z] as [number, number, number], s })));
}

const lab: Env = {
  w: 8, h: 3.2, zFront: 4, zBack: -10, cam: [0, 1.6, 3.2],
  wall: "#dde1e4", ceiling: "#eef0f1", lightColour: "#ffffff", lightIntensity: 16,
  lights: [-1, -5, -9],
  panels: panelRow([0, -3, -6, -9], 3.17, [1.2, 0.6], [-1.6, 1.6]),
  props: [
    // islands
    { p: [-2.1, 0.43, -3.5], s: [1.3, 0.86, 3.2], c: "#eceff1" }, { p: [-2.1, 0.89, -3.5], s: [1.4, 0.06, 3.3], c: "#15171a" },
    { p: [-2.1, 0.43, -8], s: [1.3, 0.86, 3.2], c: "#eceff1" }, { p: [-2.1, 0.89, -8], s: [1.4, 0.06, 3.3], c: "#15171a" },
    { p: [2.1, 0.43, -3.5], s: [1.3, 0.86, 3.2], c: "#eceff1" }, { p: [2.1, 0.89, -3.5], s: [1.4, 0.06, 3.3], c: "#15171a" },
    { p: [2.1, 0.43, -8], s: [1.3, 0.86, 3.2], c: "#eceff1" }, { p: [2.1, 0.89, -8], s: [1.4, 0.06, 3.3], c: "#15171a" },
    // wall storage
    { p: [-3.7, 1.0, -5], s: [0.5, 2.0, 9], c: "#d6dbde" }, { p: [3.7, 1.0, -5], s: [0.5, 2.0, 9], c: "#d6dbde" },
    // shelf stands
    { p: [-2.1, 1.35, -3.5], s: [0.06, 0.9, 0.06], c: "#aeb9c5", m: 0.8 }, { p: [2.1, 1.35, -8], s: [0.06, 0.9, 0.06], c: "#aeb9c5", m: 0.8 },
  ],
  glow: { p: [0, 1.7, -9.97], s: [5, 1.4, 0.02], c: "#fdfdff" },
};

const hospital: Env = {
  w: 3.4, h: 2.9, zFront: 4, zBack: -16, cam: [0, 1.55, 3.4],
  wall: "#e2eaed", ceiling: "#f1f4f5", lightColour: "#f4fbff", lightIntensity: 5,
  lights: [0, -4, -8, -12],
  panels: panelRow([1, -2, -5, -8, -11, -14], 2.87, [0.9, 0.5]),
  props: [
    { p: [-1.66, 0.95, -6], s: [0.07, 0.09, 20], c: "#aeb9c5", m: 0.9, r: 0.3 },
    { p: [1.66, 0.95, -6], s: [0.07, 0.09, 20], c: "#aeb9c5", m: 0.9, r: 0.3 },
    ...[-1, -5, -9, -13].flatMap((z) => [
      { p: [-1.69, 1.05, z] as [number, number, number], s: [0.04, 2.1, 1.1] as [number, number, number], c: "#7c8c93" },
      { p: [1.69, 1.05, z - 2] as [number, number, number], s: [0.04, 2.1, 1.1] as [number, number, number], c: "#7c8c93" },
    ]),
    { p: [0, 1.0, -16], s: [1.4, 2.0, 0.05], c: "#aeb9c5", m: 0.6 },
  ],
  glow: { p: [0, 1.3, -15.96], s: [0.9, 0.8, 0.02], c: "#ffffff" },
};

const industrial: Env = {
  w: 14, h: 6.5, zFront: 5, zBack: -17, cam: [0, 1.7, 4.6],
  wall: "#8f959a", ceiling: "#80868c", lightColour: "#e6eeff", lightIntensity: 20,
  lights: [-1, -6, -11],
  panels: panelRow([0, -4, -8, -12], 6.3, [4, 0.3], [-3, 3]),
  props: [
    ...[-1, 1].flatMap((side) => {
      const x = side * 4.8;
      const beams = [0.9, 1.9, 2.9, 3.9].map((y) => ({ p: [x, y, -6] as [number, number, number], s: [1.1, 0.12, 20] as [number, number, number], c: "#e07b1a" }));
      const ups = Array.from({ length: 9 }, (_, i) => -i * 2.4 + 3).flatMap((z) => [
        { p: [x - 0.5, 2.1, z] as [number, number, number], s: [0.1, 4.2, 0.1] as [number, number, number], c: "#1f4e9c" },
        { p: [x + 0.5, 2.1, z] as [number, number, number], s: [0.1, 4.2, 0.1] as [number, number, number], c: "#1f4e9c" },
      ]);
      const boxes = [2, -1.2, -4.5, -8, -11].map((z, i) => ({ p: [x, 1.0 + 0.1 + (i % 3) * 1.0 + 0.4, z] as [number, number, number], s: [0.9, 0.7, 1.4] as [number, number, number], c: i % 2 ? "#b79b6b" : "#c9b184" }));
      return [...beams, ...ups, ...boxes];
    }),
    { p: [-1.5, 0.08, -7], s: [1.2, 0.16, 1.0], c: "#a98d63" }, { p: [-1.5, 0.5, -7], s: [1.0, 0.68, 0.8], c: "#c9b184" },
    { p: [1.8, 0.08, -12], s: [1.2, 0.16, 1.0], c: "#a98d63" },
  ],
};

export const ENVS: Record<EnvironmentId, Env> = { laboratory: lab, hospital, industrial };

const urls = flooringSwatches.map((s) => s.texture);

function Floor({ env, swatchId }: { env: Env; swatchId: string }) {
  const textures = useTexture(urls) as Texture[];
  const { gl, invalidate } = useThree();
  const length = env.zFront - env.zBack;
  const idx = Math.max(0, flooringSwatches.findIndex((s) => s.id === swatchId));

  useEffect(() => {
    const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    textures.forEach((t) => {
      t.wrapS = t.wrapT = MirroredRepeatWrapping;
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = aniso;
      t.repeat.set(env.w / PREVIEW_TILE_M, length / PREVIEW_TILE_M);
      t.needsUpdate = true;
    });
    invalidate();
  }, [textures, env, length, gl, invalidate]);

  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);
  useEffect(() => invalidate(), [swatchId, invalidate]);

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, env.zBack + length / 2]}>
      <planeGeometry args={[env.w, length]} />
      <meshStandardMaterial map={textures[idx]} roughness={0.5} metalness={0} envMapIntensity={0.3} />
    </mesh>
  );
}

function Room({ env }: { env: Env }) {
  const length = env.zFront - env.zBack;
  const zc = env.zBack + length / 2;
  const wallMat = useMemo(() => ({ color: env.wall, roughness: 0.92 }), [env.wall]);
  return (
    <group>
      {/* walls, ceiling */}
      <mesh position={[0, env.h / 2, env.zBack]}><planeGeometry args={[env.w, env.h]} /><meshStandardMaterial {...wallMat} side={DoubleSide} /></mesh>
      <mesh position={[0, env.h / 2, env.zFront]}><planeGeometry args={[env.w, env.h]} /><meshStandardMaterial {...wallMat} side={DoubleSide} /></mesh>
      <mesh rotation-y={Math.PI / 2} position={[-env.w / 2, env.h / 2, zc]}><planeGeometry args={[length, env.h]} /><meshStandardMaterial {...wallMat} side={DoubleSide} /></mesh>
      <mesh rotation-y={Math.PI / 2} position={[env.w / 2, env.h / 2, zc]}><planeGeometry args={[length, env.h]} /><meshStandardMaterial {...wallMat} side={DoubleSide} /></mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, env.h, zc]}><planeGeometry args={[env.w, length]} /><meshStandardMaterial color={env.ceiling} roughness={1} side={DoubleSide} /></mesh>
      {/* skirting */}
      <mesh position={[-env.w / 2 + 0.01, 0.06, zc]}><boxGeometry args={[0.02, 0.12, length]} /><meshStandardMaterial color="#aab0b5" roughness={0.6} /></mesh>
      <mesh position={[env.w / 2 - 0.01, 0.06, zc]}><boxGeometry args={[0.02, 0.12, length]} /><meshStandardMaterial color="#aab0b5" roughness={0.6} /></mesh>
      {/* props */}
      {env.props.map((b, i) => (
        <mesh key={i} position={b.p}>
          <boxGeometry args={b.s} />
          <meshStandardMaterial color={b.c} roughness={b.r ?? 0.6} metalness={b.m ?? 0} />
        </mesh>
      ))}
      {env.glow && (
        <mesh position={env.glow.p}>
          <boxGeometry args={env.glow.s} />
          <meshBasicMaterial color={env.glow.c} />
        </mesh>
      )}
      {/* ceiling light panels */}
      {env.panels.map((pn, i) => (
        <mesh key={i} rotation-x={Math.PI / 2} position={[pn.p[0], pn.p[1], pn.p[2]]}>
          <planeGeometry args={pn.s} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {env.lights.map((z, i) => (
        <pointLight key={i} position={[0, env.h - 0.4, z]} intensity={env.lightIntensity} distance={14} decay={1.6} color={env.lightColour} />
      ))}
      <hemisphereLight args={["#ffffff", "#8a8f94", 0.3]} />
    </group>
  );
}

const PITCH0 = -0.3; // look down toward the floor: it is the thing being previewed

/** First-person "look around": drag to yaw/pitch within limits. Vertical touch drags scroll the page. */
function LookControls({ env }: { env: Env }) {
  const { camera, gl, invalidate } = useThree();
  const yaw = useRef({ t: 0, c: 0 });
  const pitch = useRef({ t: PITCH0, c: PITCH0 });
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);

  useEffect(() => {
    camera.position.set(...env.cam);
    yaw.current = { t: 0, c: 0 };
    pitch.current = { t: PITCH0, c: PITCH0 };
    invalidate();
  }, [camera, env, invalidate]);

  useEffect(() => {
    const el = gl.domElement;
    el.style.touchAction = "pan-y";
    el.style.cursor = "grab";
    const down = (e: PointerEvent) => {
      drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      yaw.current.t = MathUtils.clamp(yaw.current.t + (e.clientX - d.x) * 0.004, -0.75, 0.75);
      pitch.current.t = MathUtils.clamp(pitch.current.t + (e.clientY - d.y) * 0.002, -0.6, 0.02);
      d.x = e.clientX;
      d.y = e.clientY;
      invalidate();
    };
    const up = () => {
      drag.current = null;
      el.style.cursor = "grab";
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, invalidate]);

  useFrame((state, dt) => {
    const k = 8;
    yaw.current.c = MathUtils.damp(yaw.current.c, yaw.current.t, k, dt);
    pitch.current.c = MathUtils.damp(pitch.current.c, pitch.current.t, k, dt);
    camera.rotation.set(pitch.current.c, yaw.current.c, 0, "YXZ");
    if (Math.abs(yaw.current.c - yaw.current.t) > 0.0005 || Math.abs(pitch.current.c - pitch.current.t) > 0.0005) state.invalidate();
  });
  return null;
}

interface Props {
  active: boolean;
  env: EnvironmentId;
  swatchId: string;
  onReady: () => void;
}

export default function FlooringScene({ active, env, swatchId, onReady }: Props) {
  const e = ENVS[env];
  return (
    <Canvas
      className="canvas-wrap"
      frameloop={active ? "demand" : "never"}
      dpr={[1, 1.6]}
      camera={{ fov: 58, near: 0.1, far: 60, position: e.cam }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor("#0f1113");
        exposeGL("flooring", gl);
        invalidate();
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      aria-hidden
    >
      <color attach="background" args={["#0f1113"]} />
      <Environment resolution={128} frames={1} environmentIntensity={0.45}>
        <Lightformer form="rect" intensity={2.4} position={[0, 4, -2]} rotation-x={Math.PI / 2} scale={[10, 8, 1]} />
        <Lightformer form="rect" intensity={1} position={[0, 1.5, -8]} scale={[10, 3, 1]} />
      </Environment>
      <Room env={e} />
      <Suspense fallback={null}>
        <Floor env={e} swatchId={swatchId} />
      </Suspense>
      <LookControls env={e} />
    </Canvas>
  );
}
