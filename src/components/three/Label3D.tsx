"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, LinearFilter, MathUtils, SpriteMaterial, type OrthographicCamera, type PerspectiveCamera, type Sprite, Vector3 } from "three";

export interface Label3DHandle {
  setText: (t: string) => void;
  setOpacity: (o: number) => void;
}

interface Props {
  text: string;
  position?: [number, number, number];
  colour?: string;
  /** On-screen height in CSS pixels (labels keep a readable size at any zoom / camera distance). */
  px?: number;
  /** Sprite anchor: [0,0.5] extends to the right of `position`. */
  center?: [number, number];
}

function fontFamily() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-inter").trim();
  return v || "system-ui, sans-serif";
}

/**
 * Billboarded technical label drawn into a canvas texture. Replaces DOM overlays (drei <Html>) so that
 * labels live entirely inside the WebGL scene: no DOM portals to tear down, no per-frame style writes.
 */
export const Label3D = forwardRef<Label3DHandle, Props>(function Label3D(
  { text, position = [0, 0, 0], colour = "#e0a526", px = 22, center = [0, 0.5] },
  ref,
) {
  const sprite = useRef<Sprite>(null);
  const state = useRef({ text: "", w: 1, h: 1 });
  const tmp = useMemo(() => new Vector3(), []);

  const { canvas, texture, material } = useMemo(() => {
    const canvas = document.createElement("canvas");
    const texture = new CanvasTexture(canvas);
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    const material = new SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false });
    return { canvas, texture, material };
  }, []);

  const draw = (t: string) => {
    if (state.current.text === t) return;
    state.current.text = t;
    const dpr = 3;
    const fs = 12 * dpr;
    const padX = 8 * dpr;
    const padY = 5 * dpr;
    const ctx = canvas.getContext("2d")!;
    ctx.font = `600 ${fs}px ${fontFamily()}`;
    const upper = t.toUpperCase();
    const tw = Math.ceil(ctx.measureText(upper).width + upper.length * 0.14 * dpr * 8);
    canvas.width = tw + padX * 2;
    canvas.height = fs + padY * 2;
    ctx.font = `500 ${fs}px ${fontFamily()}`;
    ctx.fillStyle = "rgba(20,22,26,0.9)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = colour + "66";
    ctx.lineWidth = dpr;
    ctx.strokeRect(dpr / 2, dpr / 2, canvas.width - dpr, canvas.height - dpr);
    ctx.fillStyle = colour;
    ctx.textBaseline = "middle";
    // manual letter-spacing for the mono-label look
    let x = padX;
    for (const ch of upper) {
      ctx.fillText(ch, x, canvas.height / 2 + dpr);
      x += ctx.measureText(ch).width + 0.14 * dpr * 8;
    }
    texture.needsUpdate = true;
    state.current.w = canvas.width;
    state.current.h = canvas.height;
    if (sprite.current) sprite.current.userData.aspect = canvas.width / canvas.height;
  };

  // keep a constant on-screen size: derive world height from camera distance (perspective) or zoom (orthographic)
  useFrame(({ camera, size }) => {
    const sp = sprite.current;
    if (!sp) return;
    let h: number;
    if ((camera as OrthographicCamera).isOrthographicCamera) {
      h = px / (camera as OrthographicCamera).zoom;
    } else {
      const d = camera.position.distanceTo(sp.getWorldPosition(tmp));
      h = (px * 2 * Math.tan(MathUtils.degToRad((camera as PerspectiveCamera).fov) / 2) * d) / size.height;
    }
    sp.scale.set(h * (sp.userData.aspect ?? 3), h, 1);
  });

  useImperativeHandle(ref, () => ({
    setText: draw,
    setOpacity: (o: number) => {
      material.opacity = o;
      if (sprite.current) sprite.current.visible = o > 0.01;
    },
  }));

  useEffect(() => {
    state.current.text = "";
    draw(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, colour]);

  useEffect(
    () => () => {
      texture.dispose();
      material.dispose();
    },
    [texture, material],
  );

  return <sprite ref={sprite} position={position} center={center as unknown as never} material={material} renderOrder={20} />;
});
