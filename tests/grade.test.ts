import { describe, expect, it } from "vitest";
import {
  applyGrade,
  buildGradeLutData,
  GRADE_LOOKS,
  GradeShader,
  IDENTITY_GRADE,
  makeGradeLutTexture,
  type RGB,
} from "../src/engine/grade";
import { GRADE_LOOK_PRESETS } from "../src/engine/aaa-config";
import { gradeLookFor } from "../src/stage/grade";

/** Index a lattice the way the GPU does: `texture(gradeLut, vec3(r,g,b))` reads the
 *  texel three.js uploaded at `x=r, y=g, z=b`, and WebGL orders that memory x-fastest
 *  — `r + g*n + b*n*n`. A lattice stored blue-fastest (r*n*n + g*n + b) reads back
 *  R↔B swapped, which diverges everywhere off the neutral diagonal. */
function sampleLutAsGpu(n: number, data: Float32Array, c: RGB): RGB {
  const x = Math.round(c[0] * (n - 1));
  const y = Math.round(c[1] * (n - 1));
  const z = Math.round(c[2] * (n - 1));
  const o = (x + y * n + z * n * n) * 4;
  return [data[o]!, data[o + 1]!, data[o + 2]!];
}

describe("GRADE_LOOKS vocabulary (#APEX-106)", () => {
  it("is exactly the four epic looks", () => {
    expect([...GRADE_LOOKS].sort()).toEqual(["dawn", "desert", "forest", "night"]);
  });
});

describe("gradeLookFor — biome + time-of-day → look", () => {
  it("midday sunlit biomes resolve by biome, golden hour and night by time", () => {
    expect(gradeLookFor("desert", "midday")).toBe("desert");
    expect(gradeLookFor("canyon", "midday")).toBe("desert");
    expect(gradeLookFor("forest", "midday")).toBe("forest");
    expect(gradeLookFor("valley", "midday")).toBe("forest");
    expect(gradeLookFor("dusk", "dusk")).toBe("dawn"); // golden hour
    expect(gradeLookFor("forest", 0)).toBe("night"); // night band
  });

  it("unknown biomes fall back to forest deterministically", () => {
    expect(gradeLookFor("atlantis", "midday")).toBe("forest");
  });
});

describe("applyGrade — the curve", () => {
  it("neutral params + no rolloff is the exact identity", () => {
    expect(applyGrade([0.2, 0.5, 0.9], IDENTITY_GRADE, 0)).toEqual([0.2, 0.5, 0.9]);
    expect(applyGrade([0, 1, 0], IDENTITY_GRADE, 0)).toEqual([0, 1, 0]);
  });

  it("saturation pulls channels away from luma", () => {
    const neutral = applyGrade([0.6, 0.2, 0.2], IDENTITY_GRADE, 0);
    const sat = applyGrade([0.6, 0.2, 0.2], { ...IDENTITY_GRADE, saturation: 1.6 }, 0);
    expect(sat[0]).toBeGreaterThan(neutral[0]);
    expect(sat[1]).toBeLessThan(neutral[1]);
  });

  it("gain scales, lift adds, gamma powers (ASC-CDL shape)", () => {
    const out = applyGrade([0.5, 0.5, 0.5], { lift: [0.1, 0, 0], gamma: [1, 1, 1], gain: [2, 1, 1], saturation: 1 }, 0);
    // gain[0] * (color + lift) = 2 * 0.6 = 1.2
    expect(out[0]).toBeCloseTo(1.2, 10);
    expect(out[1]).toBeCloseTo(0.5, 10);
  });

  it("roll-off maps 1 → 1 (whitepoint invariant) and compresses the shoulder", () => {
    const shoulder = applyGrade([1, 1, 1], IDENTITY_GRADE, 1);
    expect(shoulder[0]).toBeCloseTo(1, 10);
    // 2 with a soft shoulder stays bounded below the linear 2.
    const hot = applyGrade([2, 2, 2], IDENTITY_GRADE, 1);
    expect(hot[0]).toBeLessThan(2);
    expect(hot[0]).toBeGreaterThan(1);
  });
});

describe("buildGradeLutData + makeGradeLutTexture — the 3D LUT", () => {
  it("returns an empty lattice for a degenerate size (`low` uses no LUT)", () => {
    expect(buildGradeLutData(0).length).toBe(0);
    expect(buildGradeLutData(1).length).toBe(0);
    expect(buildGradeLutData(-3).length).toBe(0);
  });

  it("stores grade(c) at the x-fastest texel so texture(gradeLut, c) == applyGrade(c)", () => {
    // A warm/cool asymmetric look: a transposed (blue-fastest) lattice would read
    // R↔B swapped and diverge from the curve on every off-diagonal grid point.
    const n = 8;
    const data = buildGradeLutData(n, GRADE_LOOK_PRESETS.desert, 1);
    expect(data.length).toBe(n * n * n * 4);
    let mismatch = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) {
          const c: RGB = [i / (n - 1), j / (n - 1), k / (n - 1)];
          const expected = applyGrade(c, GRADE_LOOK_PRESETS.desert, 1);
          const got = sampleLutAsGpu(n, data, c);
          const err = Math.max(
            Math.abs(got[0] - expected[0]),
            Math.abs(got[1] - expected[1]),
            Math.abs(got[2] - expected[2]),
          );
          if (err > 1e-6) mismatch++;
        }
      }
    }
    expect(mismatch).toBe(0);
  });

  it("samples the 3D LUT at boxel centres (half-texel inset, like three's LUTPass)", () => {
    // texture() at coordinate s maps to texel (s*n - 0.5) with clamp-to-edge, so s =
    // color would blend adjacent texels; the inset 0.5/lutSize (and 1/lutSize width)
    // maps colour c to the exact boxel centre that holds grade(c).
    expect(GradeShader.fragmentShader).toMatch(/1\.0\s*\/\s*lutSize/);
    expect(GradeShader.fragmentShader).toMatch(/0\.5\s*\*\s*pixelWidth/);
  });

  it("allocates a 3D texture only above the curve threshold", () => {
    expect(makeGradeLutTexture(0, IDENTITY_GRADE, 1)).toBeNull();
    const lut = makeGradeLutTexture(5, IDENTITY_GRADE, 1);
    expect(lut).not.toBeNull();
    expect(lut!.image.data).toHaveLength(5 * 5 * 5 * 4);
  });
});
