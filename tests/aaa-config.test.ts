import { describe, expect, it } from "vitest";
import { AAA_CONFIG, aaaConfigFor, isQualityPresetId } from "../src/engine/aaa-config";
import { computePostFxConfig } from "../src/engine/postfx";
import { QUALITY_PRESETS } from "../src/engine/capabilities";

// #APEX-87 review R1/A6: the table advertises itself as the single authority
// for the browser-AAA translation, and the review found its tiering promise
// untested at ANY level (and several call sites carrying second authorities).
// These tests pin the promise: monotone budgets, `low` buys nothing, and the
// post-FX config actually honours the table per preset.

describe("aaaConfigFor (#APEX-87 review)", () => {
  it("returns the exact table row for every preset", () => {
    for (const id of ["high", "medium", "low"] as const) {
      expect(aaaConfigFor(id)).toBe(AAA_CONFIG[id]);
    }
  });

  it("falls back to `low` for junk and prototype keys, never a table hit", () => {
    // #PLT-671 class: a truthy string like "toString" used to index the
    // prototype chain; the lookup is own-property now.
    for (const junk of ["toString", "constructor", "__proto__", "", "HIGH", "ultra"]) {
      expect(aaaConfigFor(junk as never)).toBe(AAA_CONFIG.low);
    }
    for (const junk of [42, null, undefined, {}, NaN]) {
      expect(aaaConfigFor(junk as never)).toBe(AAA_CONFIG.low);
    }
  });

  it("isQualityPresetId accepts exactly the three preset ids", () => {
    expect(isQualityPresetId("high")).toBe(true);
    expect(isQualityPresetId("medium")).toBe(true);
    expect(isQualityPresetId("low")).toBe(true);
    for (const junk of ["toString", "high ", "HIGH", 42, null, undefined, {}]) {
      expect(isQualityPresetId(junk)).toBe(false);
    }
  });
});

describe("AAA budget tiering (#APEX-87 review A6)", () => {
  const high = AAA_CONFIG.high;
  const medium = AAA_CONFIG.medium;
  const low = AAA_CONFIG.low;

  it("every paid feature is monotone high >= medium >= low", () => {
    for (const key of [
      "csmCascades",
      "cascadeMapSize",
      "ssaoSamples",
      "probeGrid",
      "reflectionProbes",
      "reflectionResolution",
      "smokeParticles",
      "smokeLifetime",
      "motionBlurStrength",
      "filmGrainStrength",
      "dofAperture",
      "carBodyTriangles",
      "carClearcoat",
    ] as const) {
      expect(high[key], key).toBeGreaterThanOrEqual(medium[key]);
      expect(medium[key], key).toBeGreaterThanOrEqual(low[key]);
    }
  });

  it("`low` buys NO AAA pass", () => {
    expect(low.csmCascades).toBe(0);
    expect(low.ssaoSamples).toBe(0);
    expect(low.probeGrid).toBe(0);
    expect(low.reflectionProbes).toBe(0);
    expect(low.smokeParticles).toBe(0);
    expect(low.cameraFx).toBe(false);
    expect(low.carClearcoat).toBe(0);
    expect(low.carVertexAO).toBe(false);
  });

  it("medium pays strictly less than high on every discretionary pass", () => {
    // The tiering must be REAL, not a label (review R5: high and medium used
    // to build byte-identical body geometry).
    expect(medium.csmCascades).toBeLessThan(high.csmCascades);
    expect(medium.ssaoSamples).toBeLessThan(high.ssaoSamples);
    expect(medium.probeGrid).toBeLessThan(high.probeGrid);
    expect(medium.carBodyTriangles).toBeLessThan(high.carBodyTriangles);
    expect(medium.reflectionEvery).toBeGreaterThan(high.reflectionEvery); // captures less often
    expect(medium.reflectionResolution).toBeLessThan(high.reflectionResolution);
  });
});

describe("computePostFxConfig follows the table per preset (#APEX-87 review A6)", () => {
  it("disables the whole composer at `low`", () => {
    const cfg = computePostFxConfig(QUALITY_PRESETS.low);
    expect(cfg.enabled).toBe(false);
    expect(cfg.aa).toBe("none");
    expect(cfg.ssaoSamples).toBe(0);
    expect(cfg.dofAperture).toBe(0);
    expect(cfg.filmGrain).toBe(0);
    expect(cfg.motionBlurDamp).toBe(0);
    expect(cfg.bloom).toBe(false);
  });

  for (const id of ["high", "medium"] as const) {
    it(`${id} carries the table's ssao/dof/grain/motion-blur numbers`, () => {
      const aaa = AAA_CONFIG[id];
      const cfg = computePostFxConfig(QUALITY_PRESETS[id]);
      expect(cfg.enabled).toBe(true);
      expect(cfg.aa).toBe("smaa");
      expect(cfg.ssaoSamples).toBe(aaa.ssaoSamples);
      expect(cfg.dofAperture).toBe(aaa.dofAperture);
      expect(cfg.filmGrain).toBe(aaa.filmGrainStrength);
      // The damp is the PRESET's damp (review R1: setMotionBlurScale used a
      // constant base and erased the table's motionBlurStrength from frame 1).
      expect(cfg.motionBlurDamp).toBeCloseTo(0.55 * aaa.motionBlurStrength, 12);
    });
  }

  it("the medium damp is strictly smaller than high — the table survives to the uniform", () => {
    expect(computePostFxConfig(QUALITY_PRESETS.medium).motionBlurDamp).toBeLessThan(
      computePostFxConfig(QUALITY_PRESETS.high).motionBlurDamp,
    );
  });
});

describe("AAA grade block (#APEX-106)", () => {
  const HIGH = AAA_CONFIG.high.grade;
  const MEDIUM = AAA_CONFIG.medium.grade;
  const LOW = AAA_CONFIG.low.grade;

  it("every tier carries all four looks with lift/gamma/gain/saturation", () => {
    for (const tier of [HIGH, MEDIUM, LOW]) {
      for (const look of ["dawn", "desert", "forest", "night"] as const) {
        expect(tier.looks[look], look).toBeDefined();
        expect(tier.looks[look].lift).toHaveLength(3);
        expect(tier.looks[look].gamma).toHaveLength(3);
        expect(tier.looks[look].gain).toHaveLength(3);
        expect(typeof tier.looks[look].saturation).toBe("number");
      }
    }
  });

  it("low tier is the curve only — no 3D LUT texture; high/medium bake one", () => {
    expect(HIGH.lutSize).toBeGreaterThan(0);
    expect(MEDIUM.lutSize).toBeGreaterThan(0);
    expect(LOW.lutSize).toBe(0);
    expect(HIGH.lutSize).toBeGreaterThan(MEDIUM.lutSize);
    expect(AAA_CONFIG.low.gradeEnabled).toBe(false);
    expect(AAA_CONFIG.high.gradeEnabled).toBe(true);
    expect(AAA_CONFIG.medium.gradeEnabled).toBe(true);
  });

  it("computePostFxConfig resolves the grade flag + LUT size per tier", () => {
    expect(computePostFxConfig(QUALITY_PRESETS.high).gradeEnabled).toBe(true);
    expect(computePostFxConfig(QUALITY_PRESETS.high).gradeLutSize).toBe(33);
    expect(computePostFxConfig(QUALITY_PRESETS.medium).gradeLutSize).toBe(17);
    expect(computePostFxConfig(QUALITY_PRESETS.low).gradeEnabled).toBe(false);
    expect(computePostFxConfig(QUALITY_PRESETS.low).gradeLutSize).toBe(0);
  });
});
