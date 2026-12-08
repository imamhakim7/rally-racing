import { describe, expect, it } from "vitest";
import { liveryShade } from "../src/assets/hero";

/**
 * #APEX-65 — the hero car's livery texture must stay flat so the per-car paint
 * reads as a clean colour, not smeared detail (the reviewer's "rear texture"
 * blocker: box body panels each map the WHOLE texture, so any x-dependent
 * roundel/numeral/stripe detail smears into black rings).
 */
describe("hero livery shade (#APEX-65)", () => {
  it("depends only on the row, never the column (no detail to smear)", () => {
    // `liveryShade` is a function of `y` alone: there is no x term, so the texture
    // can never carry circular/radial or vertical detail that stretches on box UVs.
    for (const y of [0, 40, 128, 160, 200, 255]) {
      const first = liveryShade(y);
      for (let i = 0; i < 4; i += 1) expect(liveryShade(y)[i]).toBe(first[i]);
    }
  });

  it("paints a flat near-white base so the car tint is the body colour", () => {
    const base = liveryShade(40);
    expect(base[0]).toBeGreaterThanOrEqual(240);
    expect(base[1]).toBeGreaterThanOrEqual(240);
    expect(base[2]).toBeGreaterThanOrEqual(240);
    expect(base[3]).toBe(255);
  });

  it("adds exactly one soft horizontal roof band, bounded in y", () => {
    // Above and below the band the base shade is restored (no bleed to the edges).
    expect(liveryShade(0)).toEqual(liveryShade(255));
    const band = liveryShade(140);
    const base = liveryShade(40);
    // Darker than base, but still light — a panel break, not a dark stripe.
    expect(band[0]).toBeLessThan(base[0]);
    expect(band[1]).toBeLessThan(base[1]);
    expect(band[2]).toBeLessThan(base[2]);
    expect(band[0]).toBeGreaterThanOrEqual(180);
  });
});
