/**
 * Instanced stage props (#APEX-110).
 *
 * Generalises the seeded #APEX-29 foliage scatter into five prop classes — rocks,
 * fence posts, tyre stacks, roadside barriers and road debris — each drawn as ONE
 * `InstancedMesh`, so a dressed stage pays 5 draw calls for props regardless of how
 * many it scatters. Placement is deterministic (a seeded PRNG shared with foliage,
 * sampled per class in `PROPS_STYLE` order) and honours a **racing-line clearance**:
 * every instance sits `roadHalf + class.clearance` or further from the centreline,
 * so nothing ever lands on the road, and its y is raycast onto the *rendered*
 * terrain mesh so it never floats.
 *
 * Distance impostors (#APEX-110): beyond `PropsTier.impostorDistance` a prop swaps
 * from its full low-poly primitive to a camera-facing billboard quad (2 triangles).
 * `buildProps` materialises one full-geometry `InstancedMesh` per class and, when
 * impostors are enabled, one billboard mesh per class; `updateLOD` re-partitions the
 * deterministic instance list between them each time the camera moves.
 */
import * as THREE from "three";
import type { SampledSpline } from "./spline";
import { createGroundSampler, mulberry32, unitPrimitive } from "./scatter";
import type {
  PropClass,
  PropClassSpec,
  PropStats,
  PropsBuild,
  PropsStyle,
  PropsTier,
  StageCircuit,
  TerrainBuild,
} from "./types";

/** Unit primitive per prop class: x/z fit `[-1,1]`, y fits `[0,1]`. */
export const PROP_GEOMETRY: Record<PropClass, () => THREE.BufferGeometry> = {
  // A boulder: a flattened dodecahedron (36 triangles) reads as a rock at distance.
  rock: () => unitPrimitive(new THREE.DodecahedronGeometry(0.5, 0).scale(1, 0.5, 1)),
  // A square post: a box scaled thin+tall by the instance (12 triangles).
  fencePost: () => unitPrimitive(new THREE.BoxGeometry(1, 1, 1)),
  // A stack of tyres: an 8-sided cylinder (32 triangles).
  tyreStack: () => unitPrimitive(new THREE.CylinderGeometry(0.5, 0.5, 1, 8, 1)),
  // An Armco-style barrier segment: a long shallow box (12 triangles), yawed along
  // the road tangent by the scatter (`alongRoad`).
  barrier: () => unitPrimitive(new THREE.BoxGeometry(1, 1, 1)),
  // A loose chunk of debris: a tetrahedron (4 triangles).
  debris: () => unitPrimitive(new THREE.TetrahedronGeometry(0.5, 0)),
};

/** The impostor billboard: a flat, camera-facing quad (2 triangles), y in `[0,1]`. */
export function propImpostorGeometry(): THREE.BufferGeometry {
  return unitPrimitive(new THREE.PlaneGeometry(2, 1));
}

/** Triangles one instance of a class costs (the unit primitives in `PROP_GEOMETRY`). */
export const PROP_TRIANGLES: Record<PropClass, number> = {
  rock: 36,
  fencePost: 12,
  tyreStack: 32,
  barrier: 12,
  debris: 4,
};

/**
 * The prop classes a circuit scatters (lookup-table data, never a `biome` branch).
 * `clearance` is the shoulder beyond the road edge before the first instance —
 * the racing-line clearance guarantee. `alongRoad` yaws the instance to the local
 * tangent (barriers run along the edge instead of pointing any which way).
 */
export const PROPS_STYLE: PropsStyle = {
  classes: [
    { kind: "rock", color: 0x8d8f94, height: 1.6, radius: 1.4, per100m: 6, roughness: 0.85, clearance: 4 },
    { kind: "fencePost", color: 0x7a6a55, height: 1.2, radius: 0.16, per100m: 8, roughness: 0.7, clearance: 1.5 },
    { kind: "tyreStack", color: 0x1f2429, height: 0.9, radius: 0.6, per100m: 4, roughness: 0.9, clearance: 2.5 },
    { kind: "barrier", color: 0x8a8f98, height: 0.8, radius: 0.18, length: 3.5, per100m: 5, roughness: 0.6, clearance: 1, alongRoad: true },
    { kind: "debris", color: 0x6b6f74, height: 0.4, radius: 0.35, per100m: 12, roughness: 0.9, clearance: 2 },
  ],
};

/**
 * Per-layer prop ceilings. The instance caps bound memory; the triangle cap keeps
 * the props layer's scratch-pad geometry inside a small, AAA-translatable budget
 * (`PROPS_BUDGET.maxTriangles`), read from this module so the plan and the builder
 * cannot drift onto different budgets (#APEX-41 rule).
 */
export const PROPS_BUDGET = {
  /** Hard cap per class, so a corrupt/huge density cannot exhaust memory. */
  maxInstancesPerClass: 250,
  /** Total instances across all classes. */
  maxInstances: 800,
  /** One draw call per class. */
  maxDrawCalls: 5,
  /** Triangle ceiling for the layer's full geometry. */
  maxTriangles: 12_000,
} as const;

/** Clamp a stage's authored prop density to the supported range. */
export function propsDensity(density: number): number {
  return Math.max(0, Math.min(2, density));
}

/** How many instances of each class a style scatters, and what each costs. */
export interface PropsPlan {
  /** Instance capacity per class, in `PROPS_STYLE.classes` order. */
  capacities: number[];
  /** Triangles per instance per class. */
  triangles: number[];
}

/**
 * The ONE place a prop capacity is decided: `per100m × length × density`, capped per
 * class and in total by `PROPS_BUDGET`. `buildProps` allocates exactly this plan and
 * `propsStats` measures it without allocating, so the pre-flight budget check and the
 * built layer cannot disagree.
 */
export function planProps(length: number, density: number): PropsPlan {
  const capacities: number[] = [];
  let remaining = PROPS_BUDGET.maxInstances;
  for (const cls of PROPS_STYLE.classes) {
    const expected = (cls.per100m / 100) * length * density;
    const capacity = Math.max(
      0,
      Math.min(PROPS_BUDGET.maxInstancesPerClass, Math.round(expected), remaining),
    );
    remaining -= capacity;
    capacities.push(capacity);
  }
  return {
    capacities,
    triangles: PROPS_STYLE.classes.map((cls) => PROP_TRIANGLES[cls.kind] ?? 0),
  };
}

/** The stats a layer with this plan reports (one `InstancedMesh` per class). */
function statsFor(plan: PropsPlan): PropStats {
  let instances = 0;
  let triangles = 0;
  let classes = 0;
  PROPS_STYLE.classes.forEach((_, i) => {
    const count = plan.capacities[i]!;
    instances += count;
    triangles += count * (plan.triangles[i] ?? 0);
    if (count > 0) classes += 1;
  });
  const reductionPct = instances === 0 ? 0 : ((instances - classes) / instances) * 100;
  return { instances, classes, drawCalls: classes, naiveDrawCalls: instances, triangles, reductionPct };
}

/** The zeroed stats of a disabled (off-state) props layer. */
function zeroStats(): PropStats {
  return { instances: 0, classes: 0, drawCalls: 0, naiveDrawCalls: 0, triangles: 0, reductionPct: 0 };
}

/**
 * The layer's cost without touching GPU objects (#APEX-41 rule): capacities derive
 * from the spline length and `density` exactly as `buildProps` computes them, so the
 * budget and the AC2 draw-call reduction can be measured BEFORE a failing stage
 * allocates geometry.
 */
export function propsStats(circuit: StageCircuit, spline: SampledSpline): PropStats {
  const length = Math.max(spline.length, 1);
  return statsFor(planProps(length, propsDensity(circuit.props.density)));
}

/** Mutable per-instance data, precomputed deterministically by `buildProps`. */
interface PropInstance {
  x: number;
  y: number;
  z: number;
  yaw: number;
  height: number;
  width: number;
  /** Depth along the tangent; the billboard reuses this as its width too. */
  depth: number;
}

/**
 * Build the props layer for a circuit.
 *
 * Every instance sits in the corridor band outside the road (the racing-line
 * clearance: `roadHalf + class.clearance`), raycast onto the terrain mesh height for
 * its `(t, lateral)`, with a jittered yaw/scale from the seeded PRNG. Instance count
 * per class follows `per100m × stage length × density`, capped by `PROPS_BUDGET`.
 */
export function buildProps(
  circuit: StageCircuit,
  spline: SampledSpline,
  terrain: TerrainBuild,
  tier: PropsTier,
): PropsBuild {
  const density = propsDensity(circuit.props.density);
  const length = Math.max(spline.length, 1);
  const roadHalf = circuit.road.width / 2;
  const corridorHalf = circuit.terrain.corridorWidth;
  const rand = mulberry32((circuit.props.seed ^ 0x7f4a7c15) >>> 0);
  const plan = planProps(length, density);
  const capacities = plan.capacities;

  const instances: PropInstance[][] = [];
  let instancesComputed = false;
  const groundY = createGroundSampler(terrain);

  function computeInstances(): void {
    if (instancesComputed) return;
    instancesComputed = true;
    PROPS_STYLE.classes.forEach((cls, classIndex) => {
      const capacity = capacities[classIndex]!;
      const list: PropInstance[] = [];
      const innerFactor = roadHalf + cls.clearance;
      const outer = corridorHalf;
      for (let i = 0; i < capacity; i += 1) {
        // Stratified along the stage: one instance per equal slice, offset by the
        // PRNG, so a class never clumps into one corner of the circuit.
        const t = Math.min(0.999999, capacity === 1 ? rand() : (i + rand()) / capacity);
        const frame = spline.sampleAtT(t);
        const side = rand() < 0.5 ? -1 : 1;
        const lateral = side * (innerFactor + rand() * Math.max(0, outer - innerFactor));
        const x = frame.position.x + frame.normal.x * lateral;
        const z = frame.position.z + frame.normal.z * lateral;
        const y = groundY(x, z, terrain.sampleHeight(t, lateral));
        const height = cls.height * (0.75 + rand() * 0.5);
        const width = (cls.length ?? cls.radius * 2) * (0.8 + rand() * 0.4);
        const depth = cls.radius * 2 * (0.8 + rand() * 0.4);
        const tangentYaw = Math.atan2(frame.tangent.x, frame.tangent.z);
        const yaw = cls.alongRoad ? tangentYaw + (rand() - 0.5) * 0.15 : rand() * Math.PI * 2;
        list.push({ x, y, z, yaw, height, width, depth });
      }
      instances.push(list);
    });
  }

  const group = new THREE.Group();
  group.name = "props";

  let enabled = tier.enabled;
  let impostorDistance = Math.max(0, tier.impostorDistance);
  let impostorMeshes = 0;
  /** Last camera handed to `updateLOD`; `setTier` re-partitions against it. */
  let lastCamera = { x: 0, y: 0, z: 0 };

  const nearMeshes: THREE.InstancedMesh[] = [];
  const farMeshes: THREE.InstancedMesh[] = [];

  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  function disposeMeshes(): void {
    const current = [...group.children] as THREE.InstancedMesh[];
    for (const mesh of current) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      group.remove(mesh);
    }
    nearMeshes.length = 0;
    farMeshes.length = 0;
    impostorMeshes = 0;
  }

  function materialize(): void {
    disposeMeshes();
    if (!enabled) return;
    computeInstances();

    PROPS_STYLE.classes.forEach((cls, classIndex) => {
      const capacity = capacities[classIndex]!;
      const material = new THREE.MeshStandardMaterial({
        color: cls.color,
        roughness: cls.roughness,
        metalness: 0,
        flatShading: true,
      });
      const near = new THREE.InstancedMesh(PROP_GEOMETRY[cls.kind](), material, capacity);
      near.name = `prop:${cls.kind}`;
      near.count = capacity;
      near.castShadow = cls.kind !== "debris";
      near.receiveShadow = false;
      near.frustumCulled = false;
      group.add(near);
      nearMeshes.push(near);
      farMeshes[classIndex] = near;

      if (impostorDistance > 0 && capacity > 0) {
        const banner = new THREE.InstancedMesh(
          propImpostorGeometry(),
          new THREE.MeshStandardMaterial({
            color: cls.color,
            roughness: cls.roughness,
            metalness: 0,
            flatShading: false,
            side: THREE.DoubleSide,
          }),
          capacity,
        );
        banner.name = `prop:${cls.kind}:impostor`;
        banner.count = 0;
        banner.castShadow = false;
        banner.receiveShadow = false;
        banner.frustumCulled = false;
        group.add(banner);
        farMeshes[classIndex] = banner;
        impostorMeshes += 1;
      }
    });

    repartition(lastCamera);
  }

  function repartition(camera: { x: number; y: number; z: number }): void {
    if (!enabled) return;
    const useImpostor = impostorDistance > 0;

    PROPS_STYLE.classes.forEach((_cls, classIndex) => {
      const list = instances[classIndex]!;
      const near = nearMeshes[classIndex]!;
      const far = farMeshes[classIndex]!;
      let nearSlot = 0;
      let farSlot = 0;

      for (const inst of list) {
        const dx = inst.x - camera.x;
        const dz = inst.z - camera.z;
        const distance = Math.hypot(dx, dz);
        if (useImpostor && distance > impostorDistance && far !== near) {
          // Billboard: upright, facing the camera, base at the instance origin.
          const billboardYaw = Math.atan2(camera.x - inst.x, camera.z - inst.z);
          position.set(inst.x, inst.y, inst.z);
          quaternion.setFromAxisAngle(up, billboardYaw);
          scale.set(inst.width, inst.height, 1);
          matrix.compose(position, quaternion, scale);
          far.setMatrixAt(farSlot, matrix);
          farSlot += 1;
        } else {
          position.set(inst.x, inst.y, inst.z);
          quaternion.setFromAxisAngle(up, inst.yaw);
          scale.set(inst.width, inst.height, inst.depth);
          matrix.compose(position, quaternion, scale);
          near.setMatrixAt(nearSlot, matrix);
          nearSlot += 1;
        }
      }

      near.count = nearSlot;
      near.instanceMatrix.needsUpdate = true;
      if (far !== near) {
        far.count = farSlot;
        far.instanceMatrix.needsUpdate = true;
      }
    });
  }

  materialize();

  return {
    group,
    get stats() {
      return enabled ? statsFor(plan) : zeroStats();
    },
    capacities,
    get impostorMeshes() {
      return impostorMeshes;
    },
    updateLOD(camera) {
      lastCamera = camera;
      repartition(camera);
    },
    setTier(next) {
      enabled = next.enabled;
      impostorDistance = Math.max(0, next.impostorDistance);
      materialize();
    },
  };
}

/** True when the layer is inside the per-stage instance/draw/triangle budget. */
export function checkPropsBudget(stats: PropStats): boolean {
  return (
    stats.instances <= PROPS_BUDGET.maxInstances &&
    stats.classes <= PROPS_BUDGET.maxDrawCalls &&
    stats.triangles <= PROPS_BUDGET.maxTriangles
  );
}

// Re-exported PropClassSpec for tests that assert the style table is complete.
export type { PropClassSpec };
