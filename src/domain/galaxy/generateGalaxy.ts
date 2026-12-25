import { createRandom } from "./random";
import type { GalaxyConfig, GalaxyParticle } from "./types";

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "");
  const value = Number.parseInt(normalized, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mixColor(a: string, b: string, amount: number): string {
  const start = hexToRgb(a);
  const end = hexToRgb(b);
  const channels = start.map((value, index) =>
    Math.round(value + (end[index] - value) * amount)
  );
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Generates an artistic particle distribution inspired by galaxy morphology.
 * This is not a physical N-body simulation.
 */
export function generateGalaxy(config: GalaxyConfig): GalaxyParticle[] {
  const random = createRandom(config.seed);
  const particles: GalaxyParticle[] = [];
  const armCount = Math.max(1, Math.floor(config.arms));

  for (let index = 0; index < config.particleCount; index += 1) {
    const radialRandom = Math.pow(random(), 0.72);
    const baseRadius =
      config.coreRadius + radialRandom * (config.radius - config.coreRadius);
    let angle = 0;
    let distance = baseRadius;
    let axisRatio = 1;
    let x: number;
    let z: number;

    if (config.type === "elliptical") {
      angle = random() * Math.PI * 2;
      distance = Math.sqrt(random()) * config.radius;
      axisRatio = 0.62 + random() * 0.12;
      x = Math.cos(angle) * distance;
      z = Math.sin(angle) * distance * axisRatio;
    } else if (config.type === "irregular") {
      angle = random() * Math.PI * 2;
      distance =
        Math.sqrt(random()) * config.radius * (0.58 + random() * 0.82);
      axisRatio = 0.62 + random() * 0.76;
      const clump = random() < 0.22 ? 0.72 + random() * 0.55 : 1;
      x = Math.cos(angle) * distance * clump;
      z = Math.sin(angle) * distance * axisRatio * clump;
    } else if (config.type === "barred" && random() < 0.3) {
      // A dense, elongated central bar distinguishes this morphology.
      x = (random() - 0.5) * config.coreRadius * 3.2;
      z = (random() - 0.5) * config.coreRadius * 0.52;
      distance = Math.sqrt(x * x + z * z);
      angle = Math.atan2(z, x);
    } else {
      const arm = Math.floor(random() * armCount);
      const armOffset = (arm / armCount) * Math.PI * 2;
      const angularNoise =
        (random() - 0.5) * config.spread * (1 + radialRandom);
      const radialNoise = (random() - 0.5) * config.spread * 1.8;

      angle = armOffset + baseRadius * config.rotation + angularNoise;
      distance = baseRadius + radialNoise;

      if (config.type === "barred") {
        angle += Math.sin(armOffset) * 0.12;
        distance *= 0.94 + Math.abs(Math.cos(angle)) * 0.06;
      }

      x = Math.cos(angle) * distance;
      z = Math.sin(angle) * distance;
    }

    const y =
      (random() - 0.5) *
      config.thickness *
      (0.4 + radialRandom * (config.type === "elliptical" ? 2.8 : 2.4));
    const colorAmount = Math.min(
      1,
      Math.max(0, radialRandom * 0.9 + random() * 0.18)
    );
    const brightness = 0.45 + random() * 0.55;

    particles.push({
      x,
      y,
      z,
      color: mixColor(config.colorInner, config.colorOuter, colorAmount),
      size: 0.012 + random() * 0.026,
      brightness
    });
  }

  return particles;
}
