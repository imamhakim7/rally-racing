import { describe, expect, it } from "vitest";
import { SmokeSim } from "../src/scenes/smoke";
import { mulberry32 } from "../src/ai/rng";

// #APEX-87 review A5/R1: the smoke sim advertised "deterministic seeded sims
// reproduce in CI screenshots" while reading performance.now() for turbulence,
// and emitted a hardcoded lifetime that contradicted the quality table. Both
// are pinned here.

function drive(sim: SmokeSim, seed: number): void {
  const rng = mulberry32(seed);
  for (let step = 0; step < 60; step += 1) {
    sim.emit(rng() * 4, 0, rng() * 4, 0.4 + rng() * 0.6);
    sim.step(1 / 60, 0.5);
  }
}

describe("SmokeSim (#APEX-87 review)", () => {
  it("honours the configured puff lifetime (one authority, not a second in emit)", () => {
    const sim = new SmokeSim(64, mulberry32(7), 1.2);
    for (let i = 0; i < 20; i += 1) sim.emit(0, 0, 0, 1);
    const lives = sim.particles.filter((p) => p.alive).map((p) => p.maxLife);
    expect(lives.length).toBeGreaterThan(0);
    for (const life of lives) {
      expect(life).toBeLessThanOrEqual(1.2 + 1e-9);
      expect(life).toBeGreaterThan(0.5);
    }
    // Spread exists — the lifetime is a ceiling with variation, not a constant.
    expect(Math.max(...lives) - Math.min(...lives)).toBeGreaterThan(0.05);
  });

  it("seeded sims are reproducible frame-for-frame (no wall clock in step)", () => {
    const a = new SmokeSim(64, mulberry32(99), 1.8);
    const b = new SmokeSim(64, mulberry32(99), 1.8);
    drive(a, 5);
    drive(b, 5);
    expect(a.particles).toEqual(b.particles);
    // And they actually did something.
    expect(a.particles.some((p) => p.alive)).toBe(true);
  });

  it("particles retire after their lifetime under stepping", () => {
    const sim = new SmokeSim(16, mulberry32(3), 0.5);
    sim.emit(0, 0, 0, 1);
    for (let i = 0; i < 60; i += 1) sim.step(1 / 60, 0.2); // 1 s > lifetime
    expect(sim.particles.every((p) => !p.alive)).toBe(true);
  });
});
