import assert from "node:assert/strict";
import test from "node:test";
import { generateGalaxy } from "./generateGalaxy";
import { createRandom } from "./random";
import { DEFAULT_GALAXY_CONFIG, type GalaxyType } from "./types";

test("the seeded random generator is deterministic", () => {
  const first = createRandom(12345);
  const second = createRandom(12345);

  assert.deepEqual(
    Array.from({ length: 32 }, () => first()),
    Array.from({ length: 32 }, () => second())
  );
});

test("the random generator returns values in the [0, 1) interval", () => {
  const random = createRandom(9876);

  for (let index = 0; index < 2_000; index += 1) {
    const value = random();
    assert.ok(value >= 0 && value < 1, `Unexpected random value: ${value}`);
  }
});

test("the same seed and configuration produce identical galaxy data", () => {
  const config = { ...DEFAULT_GALAXY_CONFIG, seed: 42, particleCount: 256 };
  assert.deepEqual(generateGalaxy(config), generateGalaxy(config));
});

test("different seeds produce different galaxy data", () => {
  const config = { ...DEFAULT_GALAXY_CONFIG, particleCount: 256 };
  assert.notDeepEqual(
    generateGalaxy({ ...config, seed: 101 }),
    generateGalaxy({ ...config, seed: 202 })
  );
});

test("each supported morphology produces finite particles", () => {
  const types: GalaxyType[] = ["spiral", "barred", "elliptical", "irregular"];

  for (const type of types) {
    const particles = generateGalaxy({
      ...DEFAULT_GALAXY_CONFIG,
      type,
      seed: 314159,
      particleCount: 512
    });

    assert.equal(particles.length, 512, `Wrong particle count for ${type}`);
    for (const particle of particles) {
      assert.ok(Number.isFinite(particle.x), `Non-finite x coordinate for ${type}`);
      assert.ok(Number.isFinite(particle.y), `Non-finite y coordinate for ${type}`);
      assert.ok(Number.isFinite(particle.z), `Non-finite z coordinate for ${type}`);
      assert.ok(Number.isFinite(particle.brightness), `Non-finite brightness for ${type}`);
      assert.match(particle.color, /^#[0-9a-f]{6}$/i);
    }
  }
});

test("elliptical morphology has a visibly flattened stellar distribution", () => {
  const particles = generateGalaxy({
    ...DEFAULT_GALAXY_CONFIG,
    type: "elliptical",
    particleCount: 4000,
    seed: 77
  });
  const meanX2 = particles.reduce((sum, particle) => sum + particle.x ** 2, 0) / particles.length;
  const meanZ2 = particles.reduce((sum, particle) => sum + particle.z ** 2, 0) / particles.length;

  assert.ok(meanZ2 < meanX2 * 0.65, "Elliptical distribution should be flattened on its minor axis");
});

test("barred morphology creates a denser elongated central bar", () => {
  const particles = generateGalaxy({
    ...DEFAULT_GALAXY_CONFIG,
    type: "barred",
    particleCount: 8000,
    seed: 91
  });
  const core = particles.filter(
    (particle) => Math.abs(particle.x) < 2 && Math.abs(particle.z) < 2
  );
  const meanX2 = core.reduce((sum, particle) => sum + particle.x ** 2, 0) / core.length;
  const meanZ2 = core.reduce((sum, particle) => sum + particle.z ** 2, 0) / core.length;

  assert.ok(core.length > 100, "Central bar should contain a meaningful number of stars");
  assert.ok(meanX2 > meanZ2 * 1.8, "Central bar should be elongated along its major axis");
});
