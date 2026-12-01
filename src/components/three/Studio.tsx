"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Shared studio lighting. The environment is built from Lightformers (procedural,
 * baked once), so no HDR file is downloaded and reflections look like a soft-box studio.
 */
export function Studio({ key_ = 1.2 }: { key_?: number }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 7, 3]} intensity={key_} />
      <Environment resolution={128} frames={1} background={false}>
        <Lightformer form="rect" intensity={3.2} position={[0, 6, 1]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[6, 1, -2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={0.8} position={[0, 2, -6]} scale={5} />
      </Environment>
    </>
  );
}
