/**
 * GI probe bake regression tests (#APEX-87, reviewer R2).
 *
 * The original bake discarded every ray offset (`ox * 0`, `void hx/hz`) and
 * compared an ABSOLUTE terrain height against an absolute probe Y, so `ao`
 * baked as a constant 1: all probes got identical irradiance and the runtime
 * LightProbe was decorative. These tests pin the REAL geometry: 8 road-aligned
 * rays per probe sampling terrain height at their OFFSET position, occlusion =
 * max(0, terrainHeight − probeEyeHeight), so a wall on one side of the corridor
 * produces a real AO gradient across the grid.
 */
import { describe, expect, it } from "vitest";
import { StageLibrary } from "../src/stage/library";
import { sampleSpline } from "../src/stage/spline";
import { bakeProbeGrid } from "../src/stage/probes";
import { skyState } from "../src/stage/sky";
import type { TerrainBuild } from "../src/stage/types";

const library = new StageLibrary();
const firstEntry = library.list()[0];
if (!firstEntry) throw new Error("stage library must ship at least one stage");
const circuit = library.load(firstEntry.id);
const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
// Same corridor half-width the bake uses (probes.ts).
const half = Math.max(4, circuit.terrain.corridorWidth / 2 - 2);
const sky = skyState("midday");

/**
 * Synthetic terrain: a tall wall on the +lateral side of the corridor starting
 * at `wallAt` metres, standing `aboveEye` metres above the probe eye height
 * (road Y + 1.2); everywhere else the ground sits far below the eye. Pure in
 * (t, lateral) — no randomness, no clock.
 */
function wallTerrain(wallAt: number, aboveEye = 4): TerrainBuild {
  return {
    sampleHeight: (t: number, lateral: number) => {
      const tc = Math.max(0, Math.min(1, t));
      const roadY = spline.sampleAtT(tc).position.y;
      return lateral > wallAt ? roadY + 1.2 + aboveEye : roadY - 50;
    },
  } as unknown as TerrainBuild;
}

/** Probes are emitted station-major, one per station × latFrac in
 *  [-1, -0.2, 0.2, 1]; index `station * 4 + col` addresses the column. */
function column(grid: ReturnType<typeof bakeProbeGrid>, col: number) {
  const out: number[] = [];
  for (let i = col; i < grid.probes.length; i += 4) {
    const p = grid.probes[i];
    if (p) out.push(p.ao);
  }
  return out;
}

describe("bakeProbeGrid occlusion (#APEX-87 R2)", () => {
  it("bakes a NON-constant ao with the correct gradient direction next to a wall", () => {
    // Wall from lateral = half − 1: the +half column sees terrain above its
    // eye, the −half column sees open sky.
    const grid = bakeProbeGrid(circuit, spline, wallTerrain(half - 1), sky, "high");
    expect(grid.size).toBe(grid.probes.length);
    expect(grid.probes.length).toBeGreaterThan(0);

    const aos = grid.probes.map((p) => p.ao);
    const min = Math.min(...aos);
    const max = Math.max(...aos);
    // R2 regression: ao was a flat constant (1 − 0/8 × 0.65) for every probe.
    expect(max - min).toBeGreaterThan(0.05);

    // Gradient DIRECTION, not just variation: the wall-side column is darker
    // than the open-side column at every single station, and the open side is
    // fully lit while the wall side is measurably occluded.
    const wallSide = column(grid, 3); // latFrac = +1 (lateral = +half)
    const openSide = column(grid, 0); // latFrac = -1
    expect(wallSide.length).toBe(openSide.length);
    for (let i = 0; i < wallSide.length; i += 1) {
      const w = wallSide[i];
      const o = openSide[i];
      if (w === undefined || o === undefined) throw new Error(`missing probe at ${i}`);
      expect(w).toBeLessThan(o);
    }
    expect(Math.max(...openSide)).toBeCloseTo(1, 6);
    expect(Math.max(...wallSide)).toBeLessThan(0.95);

    // Interior columns (±0.2 × half) are far from the wall: rays must not reach it.
    for (const col of [1, 2]) {
      for (const ao of column(grid, col)) expect(ao).toBeCloseTo(1, 6);
    }

    // Irradiance must track ao (sun visibility), not be decorative.
    const wallP = grid.probes[3];
    const openP = grid.probes[0];
    if (!wallP || !openP) throw new Error("probe grid too small");
    expect(wallP.irradiance[0]).toBeLessThan(openP.irradiance[0]);
  });

  it("is deterministic: two bakes of the same inputs are deep-equal", () => {
    const terrain = wallTerrain(half - 1);
    const a = bakeProbeGrid(circuit, spline, terrain, sky, "high");
    const b = bakeProbeGrid(circuit, spline, terrain, sky, "high");
    expect(b.probes).toEqual(a.probes);
    expect(b.bounds).toEqual(a.bounds);
  });

  it("bakes the documented geometry: stations × 4 laterals, 0 probes on low", () => {
    const terrain = wallTerrain(half - 1);
    const high = bakeProbeGrid(circuit, spline, terrain, sky, "high");
    const medium = bakeProbeGrid(circuit, spline, terrain, sky, "medium");
    const low = bakeProbeGrid(circuit, spline, terrain, sky, "low");
    // 16 stations × 4 lateral offsets at high; 8 × 4 at medium.
    expect(high.probes.length).toBe(64);
    expect(medium.probes.length).toBe(32);
    expect(low.probes.length).toBe(0);
    expect(low.at(0, 0)).toBeNull();
    expect(low.toScene()).toEqual([]);
  });
});
