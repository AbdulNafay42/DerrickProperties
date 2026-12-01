"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CssSheetStack } from "@/components/three/CssSheetStack";
import { heroLayers } from "@/components/three/heroLayers";
import { useSceneGate } from "@/hooks/useSceneGate";
import { useLowPower } from "@/components/three/useWebGL";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

const css = (() => {
  let lift = 0;
  return heroLayers.map((l) => {
    const t = l.mm * 1.1;
    const layer = { id: l.colourId, colour: l.colour.hex, thickness: t, lift };
    lift += t + 26;
    return layer;
  });
})();

/**
 * Hero visual. Paints a CSS isometric stack immediately (no layout shift, works without WebGL),
 * then lazily swaps to the React Three Fiber scene after idle. The canvas is released when the
 * hero is scrolled far away and re-created when the user returns.
 */
export function HeroStage() {
  const gate = useSceneGate<HTMLDivElement>(600, 1400);
  const reduced = useReducedMotion();
  const lowPower = useLowPower();
  // From 1280px the headline overlays the stage, so the stack is framed to the right half
  const [overlay, setOverlay] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const on = () => setOverlay(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const [idle, setIdle] = useState(false);
  const [ready, setReady] = useState(false);

  // The 3D hero is a progressive enhancement of the CSS stack, never part of the critical load:
  //  - phones / tablets (coarse pointer): never auto-loaded. three.js costs ~2 s of main-thread time on a throttled
  //    mobile CPU (measured with Lighthouse); the interactive 3D sections load on demand when scrolled to instead.
  //  - desktops: upgraded 1.5 s after `load`, then at an idle moment.
  useEffect(() => {
    if (gate.gl !== "ok" || lowPower) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (n: number) => void;
    };
    let idleId = 0;
    let timer = 0;
    const arm = () => {
      timer = window.setTimeout(() => {
        idleId = w.requestIdleCallback ? w.requestIdleCallback(() => setIdle(true), { timeout: 2000 }) : window.setTimeout(() => setIdle(true), 0);
      }, 1500);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      window.removeEventListener("load", arm);
      clearTimeout(timer);
      if (idleId) {
        if (w.requestIdleCallback) w.cancelIdleCallback?.(idleId);
        else clearTimeout(idleId);
      }
    };
  }, [gate.gl, lowPower]);

  const load = gate.load && idle;
  useEffect(() => {
    if (!load) setReady(false);
  }, [load]);

  return (
    <div ref={gate.ref} className="absolute inset-0">
      <div
        className={`absolute inset-0 grid place-items-center transition-opacity duration-500 xl:pl-[46%] ${ready ? "opacity-0" : "opacity-100"}`}
        style={{ perspective: 1400 }}
      >
        <div style={{ transform: "translate(var(--css-x, 0%), var(--css-y, 4%)) scale(var(--css-scale, 1))" }} className="[--css-scale:0.7] sm:[--css-scale:0.9] xl:[--css-scale:1.5] xl:[--css-x:0%] xl:[--css-y:15%]">
          <CssSheetStack layers={css} />
        </div>
      </div>
      {load && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <HeroScene active={gate.visible} reduced={reduced} overlay={overlay} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
