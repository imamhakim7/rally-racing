import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  PROP_GEOMETRY,
  PROPS_BUDGET,
  PROPS_STYLE,
  PROP_TRIANGLES,
  buildProps,
  checkPropsBudget,
  planProps,
  propsStats,
} from "../src/stage/props";
import { sampleSpline } from "../src/stage/spline";
import { buildTerrain } from "../src/stage/terrain";
import { AAA_CONFIG, aaaConfigFor } from "../src/engine/aaa-config";
import { validateStage } from "../src/stage/validate";
import { PROP_CLASSES } from "../src/stage/types";
import type { PropsTier, StageCircuit } from "../src/stage/types";
import { clone, makeStageDocument } from "./stage-fixtures";

/** A long-enough straight-ish circuit (≈640 m) so capacities are meaningful. */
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
  return validateStage(doc, "props.json");
}

function layer(c: StageCircuit, tier: PropsTier = { enabled: true, impostorDistance: 0 }) {
  const spline = sampleSpline(c.spline, c.road.sampleStep);
  const terrain = buildTerrain(c, spline);
  return { spline, terrain, props: buildProps(c, spline, terrain, tier) };
}

function instanceMatrix(mesh: THREE.InstancedMesh, index: number): THREE.Matrix4 {
  const m = new THREE.Matrix4();
  mesh.getMatrixAt(index, m);
  return m;
}

/** The nearest spline sample's position. */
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

describe("#APEX-110 instanced stage props", () => {
  it("scatters deterministically: the same seed yields the same instance matrices", () => {
    const a = layer(circuit());
    const b = layer(circuit());

    expect(a.props.stats).toEqual(b.props.stats);
    const meshesA = a.props.group.children as THREE.InstancedMesh[];
    const meshesB = b.props.group.children as THREE.InstancedMesh[];
    expect(meshesA).toHaveLength(meshesB.length);
    for (let i = 0; i < meshesA.length; i += 1) {
      expect(meshesA[i]!.count).toBe(meshesB[i]!.count);
      for (let k = 0; k < meshesA[i]!.count; k += 1) {
        expect(instanceMatrix(meshesA[i]!, k)).toEqual(instanceMatrix(meshesB[i]!, k));
      }
    }
  });

  it("changes with the seed (placement is seeded, not global)", () => {
    const a = layer(circuit());
    const b = layer(circuit({ props: { seed: 987_654 } }));
    const firstA = a.props.group.children[0] as THREE.InstancedMesh;
    const firstB = b.props.group.children[0] as THREE.InstancedMesh;
    expect(firstA.count).toBeGreaterThan(0);
    expect(instanceMatrix(firstA, 0)).not.toEqual(instanceMatrix(firstB, 0));
  });

  it("keeps the racing line clear: no prop sits on the road, all stay in the corridor", () => {
    const c = circuit();
    const { spline, props } = layer(c);
    const roadHalf = c.road.width / 2;
    const corridorHalf = c.terrain.corridorWidth;

    for (const mesh of props.group.children as THREE.InstancedMesh[]) {
      for (let i = 0; i < mesh.count; i += 1) {
        const m = instanceMatrix(mesh, i);
        const position = new THREE.Vector3().setFromMatrixPosition(m);
        const nearest = nearestSample(spline, position);
        const span = Math.hypot(position.x - nearest.x, position.z - nearest.z);
        expect(span).toBeGreaterThan(roadHalf);
        expect(span).toBeLessThanOrEqual(corridorHalf + 1e-6);
      }
    }
  });

  it("sits every instance on the rendered terrain surface (no floating props)", () => {
    const c = circuit();
    const { terrain, props } = layer(c);
    terrain.mesh.updateMatrixWorld(true);
    const raycaster = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    for (const mesh of props.group.children as THREE.InstancedMesh[]) {
      for (let i = 0; i < mesh.count; i += 1) {
        const matrix = instanceMatrix(mesh, i);
        const position = new THREE.Vector3().setFromMatrixPosition(matrix);
        raycaster.set(new THREE.Vector3(position.x, 2000, position.z), down);
        const [hit] = raycaster.intersectObject(terrain.mesh, false);
        expect(hit, mesh.name).toBeDefined();
        expect(Math.abs(position.y - (hit?.point.y ?? position.y))).toBeLessThan(0.05);
      }
    }
  });

  it("reports stats that match the instances actually created", () => {
    const { props } = layer(circuit());
    const meshes = props.group.children as THREE.InstancedMesh[];
    const instances = meshes.reduce((n, m) => n + m.count, 0);
    expect(props.stats.instances).toBe(instances);
    // One InstancedMesh per class.
    expect(props.stats.drawCalls).toBe(PROP_CLASSES.length);
    expect(props.stats.classes).toBe(PROP_CLASSES.length);
    expect(props.stats.triangles).toBeGreaterThan(0);
  });

  it("drops the prop draw-call count by ≥70% versus one mesh per prop (AC2)", () => {
    const { props } = layer(circuit());
    expect(props.stats.instances).toBeGreaterThan(PROP_CLASSES.length * 5);
    expect(props.stats.reductionPct).toBeGreaterThanOrEqual(70);
    expect(checkPropsBudget(props.stats)).toBe(true);
  });

  it("off-state (low tier) scatters nothing — zero instances, zero meshes", () => {
    const { props } = layer(circuit(), { enabled: false, impostorDistance: 0 });
    expect(props.stats.instances).toBe(0);
    expect(props.stats.drawCalls).toBe(0);
    expect(props.group.children).toHaveLength(0);
    expect(props.impostorMeshes).toBe(0);
  });

  it("impostor distance is a tier knob: high tier adds one billboard mesh per class", () => {
    const medium = layer(circuit(), { enabled: true, impostorDistance: 0 });
    const high = layer(circuit(), { enabled: true, impostorDistance: 60 });
    expect(medium.props.impostorMeshes).toBe(0);
    expect(high.props.impostorMeshes).toBe(PROP_CLASSES.length);
    expect((high.props.group.children as THREE.InstancedMesh[]).length).toBe(PROP_CLASSES.length * 2);
  });

  it("swaps far props to billboards and keeps a deterministic near/far partition (AC3)", () => {
    const { props } = layer(circuit(), { enabled: true, impostorDistance: 60 });

    const meshes = props.group.children as THREE.InstancedMesh[];
    const near = meshes.filter((m) => !m.name.endsWith(":impostor"));
    const far = meshes.filter((m) => m.name.endsWith(":impostor"));
    expect(near).toHaveLength(PROP_CLASSES.length);
    expect(far).toHaveLength(PROP_CLASSES.length);

    // A camera beyond every prop pushes the whole class onto the billboard.
    props.updateLOD({ x: 100_000, y: 0, z: 100_000 });
    for (const mesh of near) expect(mesh.count).toBe(0);
    for (const mesh of far) expect(mesh.count).toBeGreaterThan(0);

    // A camera at the stage start pulls nearby props back onto full geometry;
    // near + billboard always partition the same deterministic instance list.
    props.updateLOD({ x: 0, y: 0, z: 0 });
    for (let i = 0; i < PROP_CLASSES.length; i += 1) {
      const total = near[i]!.count + far[i]!.count;
      expect(total).toBe(props.capacities[i]);
    }
  });

  it("re-materialises in place across a runtime tier change (drive-carry contract)", () => {
    const props = layer(circuit(), { enabled: false, impostorDistance: 0 }).props;
    expect(props.stats.instances).toBe(0);

    props.setTier({ enabled: true, impostorDistance: 0 });
    expect(props.stats.instances).toBeGreaterThan(0);
    expect(props.impostorMeshes).toBe(0);

    props.setTier({ enabled: true, impostorDistance: 60 });
    expect(props.impostorMeshes).toBe(PROP_CLASSES.length);

    props.setTier({ enabled: false, impostorDistance: 0 });
    expect(props.stats.instances).toBe(0);
    expect(props.group.children).toHaveLength(0);
  });

  it("defines a complete, budget-respecting style table with unit geometry", () => {
    expect(PROPS_STYLE.classes).toHaveLength(PROP_CLASSES.length);
    for (const cls of PROPS_STYLE.classes) {
      expect(PROP_CLASSES).toContain(cls.kind);
      expect(PROP_GEOMETRY[cls.kind]).toBeTypeOf("function");
      expect(PROP_TRIANGLES[cls.kind]).toBeGreaterThan(0);
      expect(cls.per100m).toBeGreaterThan(0);
      expect(cls.height).toBeGreaterThan(0);
      expect(cls.clearance).toBeGreaterThan(0);
    }
    for (const kind of PROP_CLASSES) {
      const geometry = PROP_GEOMETRY[kind]();
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      expect(box.min.y).toBeGreaterThanOrEqual(-1e-6);
      expect(box.max.y).toBeCloseTo(1, 5);
      geometry.dispose();
    }
  });

  it("keeps the plan and the stats in one place (no second authority)", () => {
    const c = circuit();
    const spline = sampleSpline(c.spline, c.road.sampleStep);
    const plan = planProps(spline.length, 1);
    const stats = propsStats(c, spline);
    expect(stats.instances).toBe(plan.capacities.reduce((a, b) => a + b, 0));
    expect(stats.classes).toBeLessThanOrEqual(PROPS_BUDGET.maxDrawCalls);
    expect(stats.triangles).toBeLessThanOrEqual(PROPS_BUDGET.maxTriangles);
  });

  it("reduces prop draw calls ≥70% on every shipped stage (AC2)", async () => {
    const { StageLibrary } = await import("../src/stage/library");
    const library = new StageLibrary();
    for (const entry of library.list()) {
      const c = library.load(entry.id);
      const spline = sampleSpline(c.spline, c.road.sampleStep);
      const stats = propsStats(c, spline);
      expect(stats.reductionPct, c.id).toBeGreaterThanOrEqual(70);
      expect(checkPropsBudget(stats), c.id).toBe(true);
    }
  });
});

describe("#APEX-110 aaa-config prop knobs", () => {
  it("buys nothing at low, instancing at medium, impostors only at high", () => {
    expect(aaaConfigFor("low")).toBe(AAA_CONFIG.low);
    expect(AAA_CONFIG.low.propInstancing).toBe(false);
    expect(AAA_CONFIG.low.propImpostorDistance).toBe(0);

    expect(AAA_CONFIG.medium.propInstancing).toBe(true);
    expect(AAA_CONFIG.medium.propImpostorDistance).toBe(0);

    expect(AAA_CONFIG.high.propInstancing).toBe(true);
    expect(AAA_CONFIG.high.propImpostorDistance).toBeGreaterThan(0);
  });
});
