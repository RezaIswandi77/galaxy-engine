import assert from "node:assert/strict";
import test from "node:test";
import { generateGalaxy } from "./generateGalaxy";
import { GALAXY_PRESETS } from "./presets";
import { DEFAULT_GALAXY_CONFIG } from "./types";

test("galaxy presets have unique names and valid partial configurations", () => {
  const names = GALAXY_PRESETS.map((preset) => preset.name);
  assert.equal(new Set(names).size, names.length);

  for (const preset of GALAXY_PRESETS) {
    const config = { ...DEFAULT_GALAXY_CONFIG, ...preset.config };
    assert.ok(config.particleCount >= 2500 && config.particleCount <= 10000);
    assert.ok(config.radius >= 5 && config.radius <= 12);
    assert.ok(config.thickness >= 0.04 && config.thickness <= 0.5);
    assert.match(config.colorInner, /^#[0-9a-f]{6}$/i);
    assert.match(config.colorOuter, /^#[0-9a-f]{6}$/i);
    assert.equal("seed" in preset.config, false, "Preset definitions must not pin the random seed");
  }
});

test("every preset morphology can generate a finite particle sample", () => {
  for (const preset of GALAXY_PRESETS) {
    const particles = generateGalaxy({
      ...DEFAULT_GALAXY_CONFIG,
      ...preset.config,
      particleCount: 64
    });
    assert.equal(particles.length, 64, preset.name);
    assert.ok(particles.every((particle) =>
      Number.isFinite(particle.x) &&
      Number.isFinite(particle.y) &&
      Number.isFinite(particle.z)
    ), `Preset ${preset.name} generated invalid coordinates`);
  }
});
