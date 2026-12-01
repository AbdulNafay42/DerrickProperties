"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, useEffect } from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink, Button } from "@/components/ui/Button";
import { CssSheetStack } from "@/components/three/CssSheetStack";
import type { CameraCommand } from "@/components/three/ConfiguratorScene";
import { useSceneGate } from "@/hooks/useSceneGate";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useConfigurator } from "@/hooks/useConfigurator";
import { edges, finishes, getColour, getEdge, getFinish, phenolicColours, TOTAL_ADVERTISED_COLOURS } from "@/data/colours";
import { DEMO_NOTE, THICKNESS_RANGE } from "@/data/thicknesses";
import { ColourSwatches, Segmented, ThicknessSlider } from "./controls";
import type { EdgeId, FinishId } from "@/types";

const ConfiguratorScene = dynamic(() => import("@/components/three/ConfiguratorScene"), { ssr: false });

export function Configurator() {
  const { config, setColour, setThickness, setFinish, setEdge, reset, setEnquiry, sampleRequest, summary } = useConfigurator();
  const gate = useSceneGate();
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!gate.load) setReady(false);
  }, [gate.load]);
  const [cmd, setCmd] = useState<CameraCommand>(null);
  const send = useCallback((type: "reset" | "zoomIn" | "zoomOut") => setCmd({ type, nonce: Date.now() }), []);

  const colour = getColour(config.colourId);
  const finish = getFinish(config.finish);
  const edge = getEdge(config.edge);
  const webgl = gate.gl === "ok";

  // Block page-scroll hijack: wheel only zooms the model with Ctrl/⌘ (or the on-screen buttons).
  const onWheelCapture = (e: React.WheelEvent) => {
    if (!(e.ctrlKey || e.metaKey)) e.stopPropagation();
  };

  return (
    <section id="configurator" aria-labelledby="configurator-title" className="border-t border-line bg-surface py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow="3D configurator"
            title={<span id="configurator-title">Configure a phenolic sheet in 3D.</span>}
            intro="Change colour, thickness, finish and edge and watch the real geometry respond. Drag to rotate, then request a sample with your configuration."
          />
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* ───── viewport ───── */}
          <div className="min-w-0 lg:col-span-7">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)]">
              <div
                ref={gate.ref}
                onWheelCapture={onWheelCapture}
                className="stage theme-dark canvas-wrap h-[min(62svh,420px)] sm:h-[480px] lg:h-[620px]"
              >
                {/* instant CSS preview: also the full fallback without WebGL */}
                <div
                  className={`absolute inset-0 grid place-items-center transition-opacity duration-300 ${webgl && ready ? "opacity-0" : "opacity-100"}`}
                  style={{ perspective: 1400 }}
                >
                  <div className="[--s:0.7] sm:[--s:0.95] lg:[--s:1.15]" style={{ transform: "scale(var(--s)) translateY(6%)" }}>
                    <CssSheetStack
                      layers={[{ id: "sheet", colour: colour.hex, thickness: config.thickness * 2.6, lift: 0 }]}
                      gloss={finish.id === "glossy" ? 1 : finish.id === "matte" ? 0 : 0.2}
                    />
                  </div>
                </div>

                {gate.load && (
                  <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
                    <ConfiguratorScene
                      active={gate.visible}
                      reduced={reduced}
                      thickness={config.thickness}
                      colour={colour.hex}
                      finish={finish}
                      edge={edge}
                      command={cmd}
                      onReady={() => setReady(true)}
                    />
                  </div>
                )}

                {/* overlays */}
                <p className="label pointer-events-none absolute left-4 top-4 text-fg-muted">
                  {webgl ? "Interactive 3D · drag to rotate" : gate.gl === "unavailable" ? "Preview mode · 3D unavailable" : "Loading preview"}
                </p>
                <div className="pointer-events-none absolute bottom-4 left-4 max-w-[60%]">
                  <p className="font-display text-3xl leading-none sm:text-5xl">{colour.name}</p>
                  <p className="label mt-2 text-accent-text">
                    {config.thickness} mm · {finish.label} · {edge.label}
                  </p>
                </div>
                {webgl && (
                  <div className="absolute right-4 top-12 flex flex-col gap-1.5 sm:bottom-4 sm:top-auto" role="group" aria-label="Camera controls">
                    {(
                      [
                        ["zoomIn", ZoomIn, "Zoom in"],
                        ["zoomOut", ZoomOut, "Zoom out"],
                        ["reset", RotateCcw, "Reset view"],
                      ] as const
                    ).map(([t, Icon, label]) => (
                      <button
                        key={t}
                        type="button"
                        aria-label={label}
                        title={label}
                        onClick={() => send(t)}
                        className="grid size-11 place-items-center border border-line bg-surface/85 text-fg transition-colors hover:border-accent hover:text-accent-text"
                      >
                        <Icon size={18} aria-hidden />
                      </button>
                    ))}
                  </div>
                )}
                {webgl && <p className="label pointer-events-none absolute right-4 top-4 hidden text-fg-muted lg:block">Ctrl + scroll to zoom</p>}
              </div>
              <p className="label mt-3 text-fg-muted">Sample shown: 300 × 200 mm · illustrative surface and core</p>
            </div>
          </div>

          {/* ───── controls ───── */}
          <div className="min-w-0 space-y-8 lg:col-span-5">
            <ColourSwatches colours={phenolicColours} value={config.colourId} onChange={setColour} total={TOTAL_ADVERTISED_COLOURS} />
            <ThicknessSlider value={config.thickness} onChange={setThickness} />
            <Segmented<FinishId>
              legend="Finish"
              name="phenolic-finish"
              options={finishes.map((f) => ({ id: f.id, label: f.label }))}
              value={config.finish}
              onChange={setFinish}
            />
            <Segmented<EdgeId>
              legend="Edge"
              name="phenolic-edge"
              options={edges.map((e) => ({ id: e.id, label: e.label }))}
              value={config.edge}
              onChange={setEdge}
            />

            <div className="border-t border-line pt-6">
              <p className="label mb-3 text-fg-muted">Your configuration</p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <Row k="Colour" v={colour.name} />
                <Row k="Thickness" v={`${config.thickness} mm`} />
                <Row k="Finish" v={finish.label} />
                <Row k="Edge" v={edge.label} />
              </dl>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 text-sm">
                <Row k="Published range" v={`${THICKNESS_RANGE.min}–${THICKNESS_RANGE.max} mm`} />
                <Row k="Chemical resistance" v="Grade 5" />
              </dl>
              <p className="mt-4 text-sm text-fg-muted">{DEMO_NOTE}</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <ButtonLink href="/contact" arrow className="flex-1" onClick={() => setEnquiry(sampleRequest())}>
                Request a sample of {colour.name}
              </ButtonLink>
              <Button variant="outline" type="button" onClick={() => { reset(); send("reset"); }}>
                Reset
              </Button>
            </div>
            <p className="sr-only" aria-live="polite">{summary}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="label text-fg-muted">{k}</dt>
      <dd className="mt-0.5 text-fg">{v}</dd>
    </div>
  );
}
