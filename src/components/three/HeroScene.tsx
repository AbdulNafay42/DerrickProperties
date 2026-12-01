"use client";

import { useEffect, useRef } from "react";
import { exposeGL } from "@/lib/glDebug";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Ticker, ThrottledShadows } from "./Ticker";
import { MathUtils, Vector3, type Group } from "three";
import { PhenolicSheet } from "./PhenolicSheet";
import { Studio } from "./Studio";
import { heroLayers } from "./heroLayers";
import { finishes } from "@/data/colours";
import { MM } from "@/lib/sheetGeometry";

const BASE_GAP = 0.3;
const matte = finishes[0]!;
const glossy = finishes[1]!;

function FitCamera({ overlay }: { overlay: boolean }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const asp = size.width / size.height;
    // The canvas is a full-bleed hero stage. On wide layouts the headline sits on the left, so the stack is
    // framed larger and pushed to the right half; on narrow layouts it is centred in the lower half.
    const wide = overlay && asp > 1.2;
    const d = wide ? Math.max(9.0, 5.8 / (asp * 0.4986)) : Math.max(7.2, 4.6 / (asp * 0.4986));
    const visibleWidth = 2 * Math.tan((14 * Math.PI) / 180) * d * asp;
    const dir = new Vector3(0.62, 0.42, 0.78).normalize().multiplyScalar(d);
    const target = new Vector3(0, 1.0, 0);
    camera.position.copy(dir);
    camera.lookAt(target);
    if (wide) {
      // parallel shift along the camera's right vector (no perspective change)
      camera.updateMatrixWorld();
      const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      const shift = -0.2 * visibleWidth; // centre the stack ~70% across the stage
      camera.position.addScaledVector(right, shift);
      camera.lookAt(target.clone().addScaledVector(right, shift));
    }
    camera.updateProjectionMatrix();
  }, [camera, size, overlay]);
  return null;
}

function Stack({ reduced }: { reduced: boolean }) {
  const root = useRef<Group>(null);
  const layerRefs = useRef<(Group | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const sep = useRef(BASE_GAP);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  // cumulative bottom offsets
  const bases: number[] = [];
  let acc = 0;
  heroLayers.forEach((l) => {
    bases.push(acc + (l.mm * MM) / 2);
    acc += l.mm * MM;
  });

  useFrame(({ clock }, dt) => {
    const g = root.current;
    if (!g) return;
    const t = reduced ? 0 : clock.elapsedTime;
    // scroll drives layer separation (frame-rate independent damping)
    const prog = reduced ? 0 : MathUtils.clamp(window.scrollY / Math.max(window.innerHeight * 0.9, 1), 0, 1);
    sep.current = MathUtils.damp(sep.current, BASE_GAP + prog * 0.55, 4, dt);
    const targetY = -0.62 + Math.sin(t * 0.25) * 0.1 + pointer.current.x * 0.28 - prog * 0.35;
    g.rotation.y = MathUtils.damp(g.rotation.y, targetY, 3, dt);
    g.rotation.x = MathUtils.damp(g.rotation.x, pointer.current.y * 0.06, 3, dt);
    layerRefs.current.forEach((lg, i) => {
      if (lg) lg.position.y = (bases[i] ?? 0) + sep.current * i;
    });
  });

  return (
    <group ref={root}>
      {heroLayers.map((l, i) => (
        <group
          key={l.colourId}
          ref={(el) => {
            layerRefs.current[i] = el;
          }}
          position={[0, (bases[i] ?? 0) + BASE_GAP * i, 0]}
        >
          <PhenolicSheet
            thickness={l.mm}
            colour={l.colour.hex}
            finish={i === 0 || i === 3 ? glossy : matte}
            edgeRadiusRatio={i % 2 ? 0.3 : 0}
            instant
            castShadow={false}
          />
        </group>
      ))}
    </group>
  );
}

interface Props {
  active: boolean;
  reduced: boolean;
  overlay: boolean;
  onReady: () => void;
}

export default function HeroScene({ active, reduced, overlay, onReady }: Props) {
  return (
    <Canvas
      className="canvas-wrap"
      frameloop={active ? "demand" : "never"}
      dpr={[1, 1.5]}
      camera={{ fov: 28, near: 0.5, far: 60 }}
      gl={{ antialias: true, powerPreference: "default", alpha: true }}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor(0x000000, 0);
        exposeGL("hero", gl);
        invalidate();
        // wait two frames so the first painted frame is the real scene
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    >
      <FitCamera overlay={overlay} />
      <Studio />
      <Ticker enabled={active && !reduced} fps={30} />
      <Stack reduced={reduced} />
      <ThrottledShadows enabled={active && !reduced} position={[0, -0.01, 0]} opacity={0.55} scale={9} blur={2.6} far={4} resolution={512} />
    </Canvas>
  );
}
