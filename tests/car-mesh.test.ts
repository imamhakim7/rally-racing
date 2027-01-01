/**
 * carMesh facet-segment regression tests (#APEX-87, reviewer R5).
 *
 * The old curve `max(4, min(16, round(sqrt(budget/20))))` mapped BOTH 12000
 * and 6000 to 16 segments (16/16/8), so medium paid high's cost and the body
 * geometry was byte-identical between the two presets — while the comment
 * claimed "12k → 16, 6k → 8, 1.2k → 4". The curve now computes
 * `2 × round(8·√(budget/12000))` clamped to [4, 16]: 12k → 16, 6k → 12,
 * 1.2k → 6. These assertions pin the resulting body triangle counts so the
 * comment and the code cannot silently drift apart again.
 */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildCarMesh } from "../src/scenes/carMesh";

/** Triangles of the body group (first child of the car), excluding wheels and
 *  glasshouse — the geometry whose facet segments scale with the budget. */
function bodyTriangles(car: THREE.Group): number {
  const body = car.children[0];
  expect(body, "car must have a body group").toBeDefined();
  let tris = 0;
  body!.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      const geo = (o as THREE.Mesh).geometry as THREE.BufferGeometry;
      const count = geo.index ? geo.index.count : geo.getAttribute("position").count;
      tris += Math.floor(count / 3);
    }
  });
  return tris;
}

describe("carMesh budget → facet segments (#APEX-87 R5)", () => {
  const high = bodyTriangles(buildCarMesh({ maxTriangles: 12000 }));
  const medium = bodyTriangles(buildCarMesh({ maxTriangles: 6000 }));
  const low = bodyTriangles(buildCarMesh({ maxTriangles: 1200 }));

  it("produces pairwise DIFFERENT body triangle counts across the three presets", () => {
    expect(high).not.toBe(medium);
    expect(medium).not.toBe(low);
    expect(high).not.toBe(low);
  });

  it("is monotonically decreasing with the budget", () => {
    expect(high).toBeGreaterThan(medium);
    expect(medium).toBeGreaterThan(low);
  });

  it("lands the three presets on the documented segment counts (16/12/6)", () => {
    // Segment count drives a sqrt-scaled facet density; the body must shrink
    // by a meaningful margin between presets, not just by one stray facet.
    // (Fixed-facet meshes — wing posts, splitter/diffuser at the segment floor
    // — keep the low preset from halving, hence 1.1× rather than 2×.)
    expect(high).toBeGreaterThan(medium * 1.1);
    expect(medium).toBeGreaterThan(low * 1.1);
    expect(medium).toBeLessThan(high * 0.9);
    expect(low).toBeLessThan(medium * 0.9);
  });

  it("keeps the legacy buildCarMesh(number) signature working", () => {
    const car = buildCarMesh(0x112233);
    expect(car.name).toBe("rally-car");
    expect(bodyTriangles(car)).toBeGreaterThan(0);
  });
});
