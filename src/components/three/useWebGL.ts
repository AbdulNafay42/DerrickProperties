"use client";

import { useEffect, useState } from "react";

export type WebGLStatus = "checking" | "ok" | "unavailable";

/**
 * One-off capability probe, cached across components.
 *
 * - `failIfMajorPerformanceCaveat` makes browsers that can only render WebGL in software (VMs, blocklisted
 *   GPUs, headless) report "unavailable", so they get the lightweight CSS preview instead of a multi-second stall.
 * - `?nowebgl` forces the fallback (testing); `?force3d` or localStorage `derrick:force3d=1` forces 3D even in
 *   software rendering (QA / automated tests).
 */
let cached: boolean | null = null;

function probe(): boolean {
  if (cached !== null) return cached;
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has("nowebgl")) return (cached = false);
    let force = q.has("force3d");
    try {
      force = force || window.localStorage.getItem("derrick:force3d") === "1";
    } catch {}
    const attrs = { failIfMajorPerformanceCaveat: !force };
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2", attrs) || c.getContext("webgl", attrs)) as WebGLRenderingContext | null;
    let software = false;
    if (gl) {
      // Some browsers do not set the performance-caveat flag for software rasterisers, so read the renderer name too.
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      software = /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(name);
    }
    cached = !!gl && (force || !software);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

export function useWebGL(): WebGLStatus {
  const [status, setStatus] = useState<WebGLStatus>("checking");
  useEffect(() => {
    setStatus(probe() ? "ok" : "unavailable");
  }, []);
  return status;
}

/** Low-end device heuristics: data-saver, ≤2 CPU cores or ≤2 GB memory. Used to skip *continuous* 3D (hero, construction). */
export function isLowPower(): boolean {
  if (typeof navigator === "undefined") return false;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return !!n.connection?.saveData || (n.deviceMemory !== undefined && n.deviceMemory <= 2) || (n.hardwareConcurrency !== undefined && n.hardwareConcurrency <= 2);
}

export function useLowPower(): boolean {
  const [low, setLow] = useState(false);
  useEffect(() => setLow(isLowPower()), []);
  return low;
}
