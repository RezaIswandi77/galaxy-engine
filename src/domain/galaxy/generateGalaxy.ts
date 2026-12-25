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
 * Generates an artistic particle distribution inspired by spiral galaxies.
 * This is not a physical N-body simulation.
 */
export function generateGalaxy(config: GalaxyConfig): GalaxyParticle[] {
  const random = createRandom(config.seed);
  const particles: GalaxyParticle[] = [];

  for (let index = 0; index < config.particleCount; index += 1) {
    const radialRandom = Math.pow(random(), 0.72);
    const radius = config.coreRadius + radialRandom * (config.radius - config.coreRadius);
    const arm = Math.floor(random() * Math.max(1, config.arms));
    const armOffset = (arm / Math.max(1, config.arms)) * Math.PI * 2;
    const angularNoise = (random() - 0.5) * config.spread * (1 + radialRandom);
    const radialNoise = (random() - 0.5) * config.spread * 1.8;

    let angle = armOffset + radius * config.rotation + angularNoise;
    let distance = radius + radialNoise;

    if (config.type === "barred") {
      angle += Math.sin(armOffset) * 0.18;
      distance *= 0.92 + Math.abs(Math.cos(angle)) * 0.08;
    } else if (config.type === "elliptical") {
      angle = random() * Math.PI * 2;
      distance = Math.sqrt(random()) * config.radius;
    } else if (config.type === "irregular") {
      angle = random() * Math.PI * 2;
      distance = Math.sqrt(random()) * config.radius * (0.65 + random() * 0.7);
    }

    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    const y = (random() - 0.5) * config.thickness * (0.4 + radialRandom * 2.4);
    const colorAmount = Math.min(1, Math.max(0, radialRandom * 0.9 + random() * 0.18));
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
