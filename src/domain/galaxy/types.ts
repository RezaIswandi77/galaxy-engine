export type GalaxyType = "spiral" | "barred" | "elliptical" | "irregular";

export interface GalaxyConfig {
  seed: number;
  type: GalaxyType;
  particleCount: number;
  arms: number;
  radius: number;
  rotation: number;
  coreRadius: number;
  spread: number;
  thickness: number;
  colorInner: string;
  colorOuter: string;
}

export interface GalaxyParticle {
  x: number;
  y: number;
  z: number;
  color: string;
  size: number;
  brightness: number;
}

export interface GeneratedGalaxy {
  seed: number;
  config: GalaxyConfig;
  particles: GalaxyParticle[];
}

export const DEFAULT_GALAXY_CONFIG: GalaxyConfig = {
  seed: 20261225,
  type: "spiral",
  particleCount: 4800,
  arms: 4,
  radius: 8,
  rotation: 1.35,
  coreRadius: 1.1,
  spread: 0.22,
  thickness: 0.12,
  colorInner: "#FFD6A0",
  colorOuter: "#769BFF"
};
