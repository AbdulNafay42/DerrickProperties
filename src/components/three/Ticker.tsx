"use client";

import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";

/**
 * Frame limiter for scenes that animate continuously (hero, construction).
 * The canvas runs `frameloop="demand"`; this requests a frame `fps` times per second while enabled,
 * halving GPU/battery cost versus rendering at display refresh. Animation uses damping with dt,
 * so motion stays frame-rate independent.
 */
export function Ticker({ enabled, fps = 30 }: { enabled: boolean; fps?: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => invalidate(), 1000 / fps);
    return () => window.clearInterval(id);
  }, [enabled, fps, invalidate]);
  return null;
}

/**
 * Contact shadow that re-renders its depth + blur passes only a few times per second
 * (default prop re-renders them every frame: 3 extra passes per frame).
 */
export function ThrottledShadows({ enabled = true, intervalMs = 250, ...props }: { enabled?: boolean; intervalMs?: number } & React.ComponentProps<typeof ContactShadows>) {
  const [frames, setFrames] = useState(3);
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => setFrames((f) => f + 1), intervalMs);
    return () => window.clearInterval(id);
  }, [enabled, intervalMs]);
  return <ContactShadows {...props} frames={frames} />;
}
