"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Configuration, EdgeId, EnquiryPrefill, FinishId } from "@/types";
import { getColour, getEdge, getFinish } from "@/data/colours";
import { THICKNESS_RANGE } from "@/data/thicknesses";

interface ConfiguratorState {
  config: Configuration;
  setColour: (id: string) => void;
  setThickness: (mm: number) => void;
  setFinish: (id: FinishId) => void;
  setEdge: (id: EdgeId) => void;
  reset: () => void;
  /** Human readable one-liner of the current configuration. */
  summary: string;
  enquiry: EnquiryPrefill;
  setEnquiry: (p: EnquiryPrefill) => void;
  /** Build a prefill from the current phenolic configuration. */
  sampleRequest: () => EnquiryPrefill;
}

const defaults: Configuration = {
  colourId: "light-grey",
  thickness: THICKNESS_RANGE.default,
  finish: "matte",
  edge: "flat",
};

const Ctx = createContext<ConfiguratorState | null>(null);

export function describe(c: Configuration): string {
  return `${getColour(c.colourId).name} · ${c.thickness} mm · ${getFinish(c.finish).label} · ${getEdge(c.edge).label}`;
}

export function ConfiguratorProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<Configuration>(defaults);
  const [enquiry, setEnquiry] = useState<EnquiryPrefill>({});

  const patch = useCallback((p: Partial<Configuration>) => setConfig((c) => ({ ...c, ...p })), []);

  const value = useMemo<ConfiguratorState>(() => {
    const summary = describe(config);
    return {
      config,
      setColour: (colourId) => patch({ colourId }),
      setThickness: (mm) =>
        patch({ thickness: Math.min(THICKNESS_RANGE.max, Math.max(THICKNESS_RANGE.min, Math.round(mm))) }),
      setFinish: (finish) => patch({ finish }),
      setEdge: (edge) => patch({ edge }),
      reset: () => setConfig(defaults),
      summary,
      enquiry,
      setEnquiry,
      sampleRequest: () => ({
        category: "phenolic-sheets",
        product: `Phenolic sheet — ${getColour(config.colourId).name}`,
        configuration: summary,
        source: "configurator",
      }),
    };
  }, [config, enquiry, patch]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useConfigurator() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useConfigurator must be used inside <ConfiguratorProvider>");
  return v;
}
