import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NATURE_BUDGET, checkNatureBudget } from "../src/stage/budget";
import {
  FOLIAGE_BUDGET,
  FOLIAGE_GEOMETRY,
  FOLIAGE_STYLE,
  FOLIAGE_TRIANGLES,
  buildFoliage,
  checkFoliageBudget,
  foliageStats,
} from "../src/stage/foliage";
import { StageLibrary } from "../src/stage/library";
import { sampleSpline } from "../src/stage/spline";
import { TERRAIN_BUDGET, buildTerrain } from "../src/stage/terrain";
import { FOLIAGE_KINDS, type StageCircuit } from "../src/stage/types";
import { buildStageWorld } from "../src/stage/world";

const library = new StageLibrary();
const stages = library.list().map((entry) => library.load(entry.id));
const worldSource = readFileSync(new URL("../src/stage/world.ts", import.meta.url), "utf8");

function splineOf(circuit: StageCircuit) {
  return sampleSpline(circuit.spline, circuit.road.sampleStep);
}

describe("#APEX-41 the nature budget counts triangles, not just instances", () => {
  it("pins the triangle table to the primitives actually built", () => {
    for (const kind of FOLIAGE_KINDS) {
      const geometry = FOLIAGE_GEOMETRY[kind]();
      const triangles = geometry.index
        ? geometry.index.count / 3
        : geometry.getAttribute("position").count / 3;
      expect(triangles, kind).toBe(FOLIAGE_TRIANGLES[kind]);
      geometry.dispose();
    }
  });

  it("measures exactly the cost the built layer allocates (one capacity plan)", () => {
    for (const circuit of stages) {
      const spline = splineOf(circuit);
      const terrain = buildTerrain(circuit, spline);
      const built = buildFoliage(circuit, spline, terrain);
      expect(foliageStats(circuit, spline), circuit.id).toEqual(built.stats);

      const species = FOLIAGE_STYLE[circuit.biome].species;
      const expected = built.capacities.reduce(
        (sum, count, i) => sum + count * FOLIAGE_TRIANGLES[species[i]!.kind],
        0,
      );
      expect(built.stats.triangles, circuit.id).toBe(expected);
    }
  });

  it("keeps every shipped stage inside the layer AND combined budget at midday and dusk", () => {
    expect(NATURE_BUDGET.maxTriangles).toBe(TERRAIN_BUDGET.maxTriangles);
    expect(FOLIAGE_BUDGET.maxTriangles).toBe(TERRAIN_BUDGET.maxTriangles);

    for (const circuit of stages) {
      const spline = splineOf(circuit);
      const midday = checkNatureBudget(circuit, spline, "midday");
      const dusk = checkNatureBudget(circuit, spline, "dusk");

      expect(midday.violations, `${circuit.id} midday`).toEqual([]);
      expect(dusk.violations, `${circuit.id} dusk`).toEqual([]);
      expect(midday.ok, circuit.id).toBe(true);
      expect(dusk.ok, circuit.id).toBe(true);
      expect(dusk.combined, circuit.id).toEqual(midday.combined);
      expect(midday.combined.triangles, circuit.id).toBe(
        midday.foliage.triangles + midday.terrain.triangles,
      );
      expect(midday.combined.triangles, circuit.id).toBeLessThanOrEqual(
        NATURE_BUDGET.maxTriangles,
      );
      expect(midday.combined.drawCalls, circuit.id).toBeLessThanOrEqual(
        NATURE_BUDGET.maxDrawCalls,
      );
      expect(checkFoliageBudget(midday.foliage), circuit.id).toBe(true);
    }
  });

  it("rejects an over-budget stage, and the builder refuses to build it", () => {
    const circuit = library.load("alpine-forest");
    const spline = splineOf(circuit);
    expect(checkNatureBudget(circuit, spline).ok).toBe(true);

    // A legal density (≤ 2) that keeps the foliage LAYER under its own ceiling but
    // pushes foliage + terrain over the stage budget — the only case a layer-only
    // check can never see, and the #APEX-29 shape. The literal is re-baselined for
    // the longer circuit (#APEX-52: alpine-forest is ~1744 m, so the layer crosses
    // its ceiling at a lower density than the old ~477 m sprint did).
    const dense: StageCircuit = {
      ...circuit,
      foliage: { ...circuit.foliage, density: 0.42 },
    };
    const report = checkNatureBudget(dense, spline);
    expect(report.ok).toBe(false);
    expect(checkFoliageBudget(report.foliage)).toBe(true);
    expect(report.combined.triangles).toBeGreaterThan(NATURE_BUDGET.maxTriangles);
    expect(report.violations.join(" ")).toMatch(/nature triangles/);

    // The stage builder — not only the tests — enforces it.
    expect(() => buildStageWorld(dense)).toThrow(/exceeds the nature budget/);
  });

  it("rejects a foliage layer over its own triangle ceiling", () => {
    const circuit = library.load("alpine-forest");
    const stats = foliageStats(circuit, splineOf(circuit));
    expect(checkFoliageBudget(stats)).toBe(true);
    expect(checkFoliageBudget({ ...stats, triangles: FOLIAGE_BUDGET.maxTriangles + 1 })).toBe(
      false,
    );
    expect(checkFoliageBudget({ ...stats, instances: FOLIAGE_BUDGET.maxInstances + 1 })).toBe(
      false,
    );
  });

  it("is enforced by the stage builder itself, not only by tests", () => {
    // Removing the `checkNatureBudget` call would let an over-budget stage build;
    // this scan makes that mutation visible even before the behavioural test.
    expect(worldSource).toMatch(/import \{ checkNatureBudget \} from "\.\/budget";/);
    expect(worldSource).toMatch(/const nature = checkNatureBudget\(circuit, spline/);
    expect(worldSource).toMatch(/if \(!nature\.ok\)/);
  });
});
