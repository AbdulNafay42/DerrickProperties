import type { WebGLRenderer } from "three";

/**
 * Opt-in diagnostics: with `?perf` in the URL, each scene registers its renderer on
 * `window.__gl[name]` so scripts/perf.mjs can read frames rendered, draw calls, triangles,
 * shader programs, GPU object counts and CPU time spent inside `render()`. Does nothing otherwise.
 */
export function exposeGL(name: string, gl: WebGLRenderer) {
  if (typeof window === "undefined" || !/[?&]perf\b/.test(window.location.search)) return;
  const w = window as unknown as { __gl?: Record<string, WebGLRenderer & { __stat?: { n: number; ms: number } }> };
  const g = ((w.__gl ??= {})[name] = gl as WebGLRenderer & { __stat?: { n: number; ms: number } });
  const stat = (g.__stat = { n: 0, ms: 0 });
  const orig = gl.render.bind(gl);
  gl.render = (scene, camera) => {
    const t = performance.now();
    orig(scene, camera);
    stat.ms += performance.now() - t;
    stat.n++;
  };
}
