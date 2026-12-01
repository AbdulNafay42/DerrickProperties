"use client";

import { useEffect, useRef, useState } from "react";
import { useWebGL, type WebGLStatus } from "@/components/three/useWebGL";

/**
 * Gate for a below-the-fold WebGL scene.
 * - `load`: true while the element is within `mount` px of the viewport and WebGL exists.
 *   It turns false again beyond `unmount` px, so only the scenes near the viewport hold a
 *   WebGL context (the canvas, its GPU resources and render loop are released on unmount).
 * - `visible`: currently on screen, so the scene can pause rendering when scrolled away
 */
export function useSceneGate<T extends HTMLElement = HTMLDivElement>(mount = 600, unmount = 1600) {
  const ref = useRef<T>(null);
  const gl: WebGLStatus = useWebGL();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      setVisible(true);
      return;
    }
    const watch = (margin: number, cb: (on: boolean) => void) => {
      const io = new IntersectionObserver(([e]) => cb(!!e?.isIntersecting), { rootMargin: `${margin}px 0px` });
      io.observe(el);
      return io;
    };
    const a = watch(0, setVisible);
    const b = watch(mount, (on) => on && setNear(true));
    const c = watch(unmount, (on) => !on && setNear(false));
    return () => {
      a.disconnect();
      b.disconnect();
      c.disconnect();
    };
  }, [mount, unmount]);

  return { ref, gl, load: near && gl === "ok", visible };
}
