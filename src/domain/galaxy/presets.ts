import type { GalaxyConfig } from "./types";

export interface GalaxyPreset {
  name: string;
  detail: string;
  config: Partial<GalaxyConfig>;
}

/** Curated starting points; applying a preset should always assign a fresh seed. */
export const GALAXY_PRESETS: GalaxyPreset[] = [
  {
    name: "MILKY WAY",
    detail: "Balanced spiral · four arms",
    config: {
      type: "spiral", arms: 4, particleCount: 7500, radius: 9,
      thickness: 0.12, colorInner: "#FFD6A0", colorOuter: "#769BFF"
    }
  },
  {
    name: "DEEP NEBULA",
    detail: "Violet stellar cloud",
    config: {
      type: "spiral", arms: 5, particleCount: 10000, radius: 10,
      thickness: 0.2, colorInner: "#FFC1E8", colorOuter: "#8B78FF"
    }
  },
  {
    name: "ANCIENT",
    detail: "Dense elliptical formation",
    config: {
      type: "elliptical", arms: 3, particleCount: 7500, radius: 8.5,
      thickness: 0.32, colorInner: "#FFE0A3", colorOuter: "#F06A55"
    }
  },
  {
    name: "CHAOS",
    detail: "Irregular stellar structure",
    config: {
      type: "irregular", arms: 3, particleCount: 4800, radius: 10,
      thickness: 0.28, colorInner: "#D5F5FF", colorOuter: "#4A9CDA"
    }
  }
];
