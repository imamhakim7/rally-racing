import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  FOLIAGE_BUDGET,
  FOLIAGE_GEOMETRY,
  FOLIAGE_STYLE,
  buildFoliage,
  checkFoliageBudget,
  foliageStyle,
} from "../src/stage/foliage";
import { sampleSpline } from "../src/stage/spline";
import { buildTerrain } from "../src/stage/terrain";
import { validateStage } from "../src/stage/validate";
import { BIOMES, FOLIAGE_KINDS } from "../src/stage/types";
import type { StageCircuit } from "../src/stage/types";
import { clone, makeStageDocument } from "./stage-fixtures";

/** A long-enough test circuit so capacities are meaningful. */
function circuit(overrides: Record<string, unknown> = {}): StageCircuit {
  const doc = clone(makeStageDocument());
  doc.spline = {
    closed: false,
    tension: 0.5,
    points: [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 200 },
      { x: 120, y: 0, z: 420 },
      { x: 40, y: 0, z: 640 },
    ],
  };
  Object.assign(doc, overrides);
  return validateStage(doc, "foliage.json");
}

function layer(c: StageCircuit) {
  const spline = sampleSpline(c.spline, c.road.sampleStep);
  const terrain = buildTerrain(c, spline);
  return { spline, terrain, foliage: buildFoliage(c, spline, terrain) };
}

function instanceMatrix(mesh: THREE.InstancedMesh, index: number): THREE.Matrix4 {
  const m = new THREE.Matrix4();
  mesh.getMatrixAt(index, m);
  return m;
}

describe("#APEX-29 foliage layer", () => {
  it("scatters deterministically: the same seed yields the same instances", () => {
    const a = layer(circuit());
    const b = layer(circuit());

    expect(a.foliage.capacities).toEqual(b.foliage.capacities);
    expect(a.foliage.stats).toEqual(b.foliage.stats);

    const meshesA = a.foliage.group.children as THREE.InstancedMesh[];
    const meshesB = b.foliage.group.children as THREE.InstancedMesh[];
    expect(meshesA).toHaveLength(meshesB.length);
    for (let i = 0; i < meshesA.length; i += 1) {
      const count = meshesA[i]!.count;
      expect(count).toBe(meshesB[i]!.count);
      for (let k = 0; k < count; k += 1) {
        expect(instanceMatrix(meshesA[i]!, k)).toEqual(instanceMatrix(meshesB[i]!, k));
      }
    }
  });

  it("changes with the seed (the scatter is seeded, not global)", () => {
    const a = layer(circuit());
    const b = layer(circuit({ foliage: { seed: 1234 } }));
    const first = (a.foliage.group.children[0] as THREE.InstancedMesh).count;
    expect(first).toBeGreaterThan(0);
    expect(instanceMatrix(a.foliage.group.children[0] as THREE.InstancedMesh, 0)).not.toEqual(
      instanceMatrix(b.foliage.group.children[0] as THREE.InstancedMesh, 0),
    );
  });

  it("scales the instance count with density and respects the cap", () => {
    const sparse = layer(circuit({ foliage: { density: 0.25 } })).foliage;
    const dense = layer(circuit({ foliage: { density: 1 } })).foliage;
    expect(sparse.stats.instances).toBeLessThan(dense.stats.instances);
    expect(dense.stats.instances).toBeLessThanOrEqual(FOLIAGE_BUDGET.maxInstances);
    expect(dense.capacities.every((n) => n <= FOLIAGE_BUDGET.maxInstancesPerSpecies)).toBe(true);
    expect(checkFoliageBudget(dense.stats)).toBe(true);
  });

  it("never places a species on the road and keeps it inside the terrain corridor", () => {
    const c = circuit();
    const { spline, foliage } = layer(c);
    const roadHalf = c.road.width / 2;
    const corridorHalf = c.terrain.corridorWidth;
    // The layers are built in style order, one mesh each.
    const style = foliageStyle(c.biome);

    (foliage.group.children as THREE.InstancedMesh[]).forEach((mesh) => {
      expect(style.band).toBeGreaterThan(0);
      for (let i = 0; i < mesh.count; i += 1) {
        const m = instanceMatrix(mesh, i);
        const position = new THREE.Vector3().setFromMatrixPosition(m);
        const nearest = nearestSample(spline, position);
        const span = Math.hypot(position.x - nearest.x, position.z - nearest.z);
        // Off the road (the road ribbon is `road.width` wide)…
        expect(span).toBeGreaterThan(roadHalf);
        // …and on the terrain ribbon, which ends at `corridorWidth` from the centre.
        expect(span).toBeLessThanOrEqual(corridorHalf + 1e-6);
      }
    });
  });

  it("reports stats that match the instances actually created", () => {
    const { foliage } = layer(circuit());
    const meshes = foliage.group.children as THREE.InstancedMesh[];
    const instances = meshes.reduce((n, m) => n + m.count, 0);
    expect(foliage.stats.instances).toBe(instances);
    expect(foliage.stats.drawCalls).toBe(meshes.length);
    expect(foliage.stats.species).toBe(meshes.length);
    expect(foliage.stats.triangles).toBeGreaterThan(0);
  });

  it("defines a complete, budget-respecting style for every biome", () => {
    for (const biome of BIOMES) {
      const style = FOLIAGE_STYLE[biome];
      expect(style, biome).toBeDefined();
      expect(style.species.length).toBeGreaterThanOrEqual(1);
      expect(style.species.length).toBeLessThanOrEqual(FOLIAGE_BUDGET.maxDrawCalls);
      expect(style.band).toBeGreaterThan(0);
      expect(style.band).toBeLessThanOrEqual(1);
      for (const species of style.species) {
        expect(FOLIAGE_KINDS).toContain(species.kind);
        expect(FOLIAGE_GEOMETRY[species.kind], species.kind).toBeTypeOf("function");
        expect(species.per100m).toBeGreaterThan(0);
        expect(species.height).toBeGreaterThan(0);
        expect(species.radius).toBeGreaterThan(0);
      }
    }
  });

  it("exposes unit geometry with its base at the ground", () => {
    for (const kind of FOLIAGE_KINDS) {
      const geometry = FOLIAGE_GEOMETRY[kind]();
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      expect(box.min.y, kind).toBeGreaterThanOrEqual(-1e-6);
      expect(box.max.y, kind).toBeCloseTo(1, 5);
      geometry.dispose();
    }
  });

  it("sits every instance on the rendered terrain surface (no floating bushes)", () => {
    const c = circuit();
    const { terrain, foliage } = layer(c);
    terrain.mesh.updateMatrixWorld(true);
    const raycaster = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    const meshes = foliage.group.children as THREE.InstancedMesh[];
    for (const mesh of meshes) {
      for (let i = 0; i < mesh.count; i += 1) {
        const matrix = instanceMatrix(mesh, i);
        const position = new THREE.Vector3().setFromMatrixPosition(matrix);
        raycaster.set(new THREE.Vector3(position.x, 2000, position.z), down);
        const [hit] = raycaster.intersectObject(terrain.mesh, false);
        expect(hit, mesh.name).toBeDefined();
        // The instance base (y=0 of the unit primitive) must rest on the terrain
        // mesh it was scattered over — any gap is a "floating" shrub/rock.
        expect(Math.abs(position.y - (hit?.point.y ?? position.y))).toBeLessThan(0.05);
      }
    }
  });
});

/** The nearest spline sample's position (samples are ~0.5 m apart, so lateral
 * distance to it is accurate enough to prove road/corridor clearance). */
function nearestSample(spline: ReturnType<typeof sampleSpline>, position: THREE.Vector3) {
  let best = spline.positionAt(0);
  let bestDistance = Infinity;
  for (let i = 0; i < spline.count; i += 1) {
    const p = spline.positionAt(i);
    const d = (p.x - position.x) ** 2 + (p.z - position.z) ** 2;
    if (d < bestDistance) {
      bestDistance = d;
      best = p;
    }
  }
  return best;
}
