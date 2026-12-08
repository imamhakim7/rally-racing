/**
 * Instanced biome foliage (#APEX-29/#APEX-30).
 *
 * One `InstancedMesh` per species in the biome's `FOLIAGE_STYLE`, so a dressed
 * stage costs 1–3 draw calls regardless of how many trees it carries. The scatter
 * is deterministic (a seeded PRNG, sampled per species in style order), which
 * makes the layer reproducible from the stage document alone: the same seed always
 * yields the same instances, so screenshots and budget reports are stable.
 *
 * Placement is data-driven: the corridor band comes from `circuit.terrain`
 * (`corridorWidth`, shared with the terrain ribbon) and each species' `band`
 * fraction, so nothing is scattered on the road and nothing floats off the
 * terrain — every instance's y is raycast onto the built terrain mesh, so it sits
 * exactly on the rendered surface instead of being invented here.
 */
import * as THREE from "three";
import type { SampledSpline } from "./spline";
import { TERRAIN_BUDGET } from "./terrain";
import type {
  Biome,
  FoliageBuild,
  FoliageKind,
  FoliageSpecies,
  FoliageStats,
  FoliageStyle,
  StageCircuit,
  TerrainBuild,
} from "./types";

/**
 * Normalise a primitive to the instance contract: base at y=0, top at y=1. An
 * instance scale is then literally the plant's height, whatever primitive it is
 * (an icosahedron's vertices do not reach its circumradius on every axis).
 */
function unitPrimitive(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const height = box.max.y - box.min.y || 1;
  geometry.translate(0, -box.min.y, 0);
  geometry.scale(1, 1 / height, 1);
  geometry.computeBoundingBox();
  return geometry;
}

/** Unit primitive per kind: x/z fit `[-1,1]`, y fits `[0,1]` (base at the ground). */
export const FOLIAGE_GEOMETRY: Record<FoliageKind, () => THREE.BufferGeometry> = {
  // A low-poly cone reads as a conifer at any distance and costs 14 triangles
  // (7 sides + a 7-triangle base, pinned by `FOLIAGE_TRIANGLES`).
  conifer: () => unitPrimitive(new THREE.ConeGeometry(1, 1, 7, 1)),
  // A single icosahedron: 20 triangles, faceted, reads as a broad canopy.
  broadleaf: () => unitPrimitive(new THREE.IcosahedronGeometry(0.5, 0)),
  // A squat octahedron: 8 triangles, faceted like the rest and cheap enough
  // that the hundreds of shrubs a forest style scatters stay inside the stage
  // triangle budget (#APEX-41).
  shrub: () => unitPrimitive(new THREE.OctahedronGeometry(0.5, 0).scale(1, 0.8, 1)),
  // A flattened dodecahedron half-buried in the terrain.
  rock: () => unitPrimitive(new THREE.DodecahedronGeometry(0.5, 0).scale(1, 0.45, 1)),
  // A thin 4-segment cone: 8 triangles (4 sides + 4 base) that reads as a grass
  // tuft at racing distance; the instance radius keeps it a fine spike, not a bush.
  tuft: () => unitPrimitive(new THREE.ConeGeometry(1, 1, 4, 1)),
};

/**
 * The vegetation a biome scatters (lookup-table data, never a `biome` branch in
 * the builder). `band` is the fraction of the corridor band used, measured from
 * the road edge outwards, so 1 keeps every instance inside the terrain ribbon.
 */
export const FOLIAGE_STYLE: Record<Biome, FoliageStyle> = {
  forest: {
    band: 0.9,
    species: [
      { kind: "conifer", color: 0x2f5d3a, height: 8, radius: 2.2, per100m: 46, roughness: 0.9 },
      { kind: "broadleaf", color: 0x4a7c46, height: 6, radius: 2.6, per100m: 34, roughness: 0.85 },
      { kind: "shrub", color: 0x6f8f3f, height: 1.2, radius: 1.1, per100m: 70, roughness: 0.95 },
    ],
  },
  alpine: {
    band: 0.75,
    species: [
      { kind: "conifer", color: 0x2b4f3c, height: 10, radius: 2, per100m: 36, roughness: 0.9 },
      { kind: "rock", color: 0x8d8f94, height: 1.8, radius: 2.4, per100m: 26, roughness: 0.8 },
      { kind: "tuft", color: 0x6f8f3f, height: 0.5, radius: 0.35, per100m: 40, roughness: 0.95 },
    ],
  },
  coastal: {
    band: 0.85,
    species: [
      { kind: "broadleaf", color: 0x5b8a4e, height: 5, radius: 2.8, per100m: 30, roughness: 0.85 },
      { kind: "shrub", color: 0x7f9a52, height: 1, radius: 1.2, per100m: 58, roughness: 0.95 },
      { kind: "tuft", color: 0x8fb05a, height: 0.6, radius: 0.3, per100m: 50, roughness: 0.95 },
    ],
  },
  valley: {
    band: 0.92,
    species: [
      { kind: "broadleaf", color: 0x527f43, height: 7, radius: 3, per100m: 38, roughness: 0.85 },
      { kind: "shrub", color: 0x74924a, height: 1.3, radius: 1.2, per100m: 66, roughness: 0.95 },
      { kind: "tuft", color: 0x6f9a4a, height: 0.55, radius: 0.35, per100m: 55, roughness: 0.95 },
    ],
  },
  canyon: {
    band: 0.8,
    species: [
      { kind: "rock", color: 0x9c7b5c, height: 2.6, radius: 3, per100m: 30, roughness: 0.82 },
      { kind: "shrub", color: 0x7a7442, height: 0.9, radius: 1, per100m: 44, roughness: 0.95 },
      { kind: "tuft", color: 0xa08a4a, height: 0.45, radius: 0.3, per100m: 40, roughness: 0.95 },
    ],
  },
  desert: {
    band: 0.85,
    species: [
      { kind: "rock", color: 0xb08a5e, height: 2.2, radius: 2.6, per100m: 24, roughness: 0.8 },
      { kind: "shrub", color: 0x8b8b52, height: 0.8, radius: 0.9, per100m: 34, roughness: 0.95 },
      { kind: "tuft", color: 0xb09a5e, height: 0.4, radius: 0.3, per100m: 30, roughness: 0.95 },
    ],
  },
  tundra: {
    band: 0.8,
    species: [
      { kind: "conifer", color: 0x33544a, height: 6, radius: 1.8, per100m: 22, roughness: 0.9 },
      { kind: "rock", color: 0x9aa0a6, height: 1.4, radius: 2, per100m: 30, roughness: 0.8 },
    ],
  },
};

/** Triangles one instance of a kind costs (the unit primitives in `FOLIAGE_GEOMETRY`). */
export const FOLIAGE_TRIANGLES: Record<FoliageKind, number> = {
  conifer: 14,
  broadleaf: 20,
  shrub: 8,
  rock: 36,
  tuft: 8,
};

/**
 * Per-layer foliage ceilings. The instance caps bound memory; the triangle cap is
 * the documented per-stage frame budget (`TERRAIN_BUDGET`), read from the module
 * that owns it so foliage and terrain cannot drift onto different budgets. Before
 * #APEX-41 only instances/draw calls were checked and `alpine-forest` dressed
 * 18,330 foliage triangles — over the whole stage budget — with a green suite.
 */
export const FOLIAGE_BUDGET = {
  /** Hard cap per species, so a corrupt/huge density cannot exhaust memory. */
  maxInstancesPerSpecies: 1200,
  /** Total instances across all species. */
  maxInstances: 3000,
  /** One draw call per species; the styles never exceed three. */
  maxDrawCalls: 3,
  /** Triangle ceiling for the layer (the documented per-stage frame budget). */
  maxTriangles: TERRAIN_BUDGET.maxTriangles,
} as const;

/** The species table a biome scatters. */
export function foliageStyle(biome: Biome): FoliageStyle {
  return FOLIAGE_STYLE[biome] ?? FOLIAGE_STYLE.valley;
}

/** Deterministic 32-bit PRNG (mulberry32); returns floats in `[0,1)`. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Instance capacity for one species on a stage of `length` metres. */
function capacityFor(species: FoliageSpecies, length: number, density: number): number {
  const expected = (species.per100m / 100) * length * density;
  return Math.max(1, Math.min(FOLIAGE_BUDGET.maxInstancesPerSpecies, Math.round(expected)));
}

/** Clamp a stage's authored density to the supported range. */
export function foliageDensity(density: number): number {
  return Math.max(0, Math.min(2, density));
}

/** How many instances of each species a style scatters, and what each costs. */
export interface FoliagePlan {
  /** Instance capacity per species, in style order. */
  capacities: number[];
  /** Triangles per instance per species, in style order. */
  triangles: number[];
}

/**
 * The ONE place an instance capacity is decided (#APEX-41): `per100m × length ×
 * density`, capped per species and in total by `FOLIAGE_BUDGET`. `buildFoliage`
 * allocates exactly this plan and `foliageStats` measures it without allocating,
 * so the pre-flight budget check and the built layer cannot disagree.
 */
export function planFoliage(style: FoliageStyle, length: number, density: number): FoliagePlan {
  const capacities: number[] = [];
  let remaining = FOLIAGE_BUDGET.maxInstances;
  for (const species of style.species) {
    const capacity = Math.min(capacityFor(species, length, density), remaining);
    remaining -= capacity;
    capacities.push(capacity);
  }
  return {
    capacities,
    triangles: style.species.map((species) => FOLIAGE_TRIANGLES[species.kind] ?? 0),
  };
}

/** The stats a layer with this plan reports. */
function statsFor(style: FoliageStyle, plan: FoliagePlan): FoliageStats {
  let instances = 0;
  let triangles = 0;
  let drawCalls = 0;
  style.species.forEach((_, i) => {
    const count = plan.capacities[i]!;
    instances += count;
    triangles += count * (plan.triangles[i] ?? 0);
    if (count > 0) drawCalls += 1;
  });
  return { instances, triangles, drawCalls, species: style.species.length };
}

/**
 * The layer's cost without touching GPU objects (#APEX-41): capacities derive
 * from the style, the spline length and `density` exactly as `buildFoliage`
 * computes them, so the budget can be checked BEFORE a failing stage allocates
 * geometry, and a test or QA probe can measure a stage cheaply.
 */
export function foliageStats(circuit: StageCircuit, spline: SampledSpline): FoliageStats {
  const style = foliageStyle(circuit.biome);
  const length = Math.max(spline.length, 1);
  return statsFor(style, planFoliage(style, length, foliageDensity(circuit.foliage.density)));
}

/**
 * Build the foliage layer for a circuit.
 *
 * Every instance sits in the corridor band outside the road, raycast onto the
 * terrain mesh height for its `(t, lateral)` (so it is never floating or buried),
 * with a jittered yaw/scale from the seeded PRNG. Instance count per species
 * follows `per100m × stage length × density`, capped by `FOLIAGE_BUDGET`.
 */
export function buildFoliage(
  circuit: StageCircuit,
  spline: SampledSpline,
  terrain: TerrainBuild,
): FoliageBuild {
  const style = foliageStyle(circuit.biome);
  const density = foliageDensity(circuit.foliage.density);
  const length = Math.max(spline.length, 1);
  const roadHalf = circuit.road.width / 2;
  const corridorHalf = Math.max(circuit.terrain.corridorWidth, circuit.road.width + 4);
  // Keep a shoulder between the road edge and the first instance.
  const inner = roadHalf + Math.max(1.5, circuit.road.width * 0.35);
  const outer = Math.max(inner, inner + (corridorHalf - inner) * style.band);

  const group = new THREE.Group();
  group.name = "foliage";

  const rand = mulberry32((circuit.foliage.seed ^ 0x9e3779b9) >>> 0);
  const plan = planFoliage(style, length, density);
  const capacities = plan.capacities;

  style.species.forEach((species, speciesIndex) => {
    const geometry = FOLIAGE_GEOMETRY[species.kind]();
    const capacity = capacities[speciesIndex]!;

    const material = new THREE.MeshStandardMaterial({
      color: species.color,
      roughness: species.roughness,
      metalness: 0,
      flatShading: true,
    });
    const mesh = new THREE.InstancedMesh(geometry, material, capacity);
    mesh.name = `foliage:${species.kind}:${speciesIndex}`;
    mesh.count = capacity;
    mesh.castShadow = species.kind !== "shrub" && species.kind !== "rock";
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;

    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    // Ground-truth height comes from the *rendered* terrain mesh, not the analytic
    // `heightAt` field: the mesh is a coarse grid whose triangles interpolate the
    // heights linearly, so recomputing the continuous surface leaves scatter hung a
    // few decimetres in the air on a curved ridge (the REWORK "floating foliage"
    // blocker). A single reused raycaster drops each instance onto the actual
    // triangle beneath it; the analytic height is only the fallback when a scatter
    // lands past the ribbon edge (it never does for authored stages, whose corridor
    // swallows the foliage band).
    const raycaster = new THREE.Raycaster();
    const rayOrigin = new THREE.Vector3();
    const downward = new THREE.Vector3(0, -1, 0);
    terrain.mesh.updateMatrixWorld(true);
    const groundY = (x: number, z: number, fallback: number): number => {
      rayOrigin.set(x, fallback + 256, z);
      raycaster.set(rayOrigin, downward);
      const [hit] = raycaster.intersectObject(terrain.mesh, false);
      return hit ? hit.point.y : fallback;
    };

    for (let i = 0; i < capacity; i += 1) {
      // Stratified along the stage: one instance per equal slice, offset by the
      // PRNG, so a species never clumps into one corner of the circuit.
      const t = Math.min(0.999999, capacity === 1 ? rand() : (i + rand()) / capacity);
      const frame = spline.sampleAtT(t);
      const side = rand() < 0.5 ? -1 : 1;
      const lateral = side * (inner + rand() * (outer - inner));
      const groundX = frame.position.x + frame.normal.x * lateral;
      const groundZ = frame.position.z + frame.normal.z * lateral;
      const y = groundY(groundX, groundZ, terrain.sampleHeight(t, lateral));
      const height = species.height * (0.75 + rand() * 0.5);
      const radius = species.radius * (0.8 + rand() * 0.4);

      position.set(groundX, y, groundZ);
      quaternion.setFromAxisAngle(up, rand() * Math.PI * 2);
      scale.set(radius, height, radius);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  });

  return {
    group,
    stats: statsFor(style, plan),
    capacities,
  };
}

/** True when the layer is inside the per-stage instance/draw/triangle budget. */
export function checkFoliageBudget(stats: FoliageStats): boolean {
  return (
    stats.instances <= FOLIAGE_BUDGET.maxInstances &&
    stats.drawCalls <= FOLIAGE_BUDGET.maxDrawCalls &&
    stats.species <= FOLIAGE_BUDGET.maxDrawCalls &&
    stats.triangles <= FOLIAGE_BUDGET.maxTriangles
  );
}
