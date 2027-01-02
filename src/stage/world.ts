/**
 * Stage world assembly.
 *
 * Turns a validated `StageCircuit` into a `THREE.Group` containing the road
 * ribbon, a checkpoint gantry per checkpoint (plus the finish), the start line
 * and the resolved surface spans. Gate transforms and the world bounds are
 * returned alongside the scene graph so the race loop (#APEX-3), physics
 * (#APEX-2) and culling (#APEX-13) do not have to re-derive them.
 */
import * as THREE from "three";
import type {
  PropsTier,
  ResolvedGate,
  RoadDef,
  StageCircuit,
  StageWorld,
  Vec3,
} from "./types";
import { sampleSpline, type SampledSpline } from "./spline";
import { buildRoadGeometry, resolveSurfaceSpans, surfaceAt } from "./road";
import { resolveMinimapPath } from "./minimap";
import { buildTerrain } from "./terrain";
import { buildFoliage } from "./foliage";
import { buildProps } from "./props";
import { checkNatureBudget } from "./budget";
import { createContainment } from "./containment";

const CHECKPOINT_COLOR = 0x38bdf8;
const FINISH_COLOR = 0xf2c94c;
const START_COLOR = 0xf8fafc;

function boxMesh(width: number, height: number, depth: number, color: number): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05 }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * A two-post gantry across the road. Local +x spans the gate width, +z points
 * along the centreline tangent, so the caller only supplies a yaw.
 */
function createGate(width: number, height: number, color: number): THREE.Group {
  const gate = new THREE.Group();
  const postThickness = Math.max(0.18, width * 0.03);
  const left = boxMesh(postThickness, height, postThickness, color);
  left.position.set(-width / 2, height / 2, 0);
  const right = boxMesh(postThickness, height, postThickness, color);
  right.position.set(width / 2, height / 2, 0);
  const beam = boxMesh(width + postThickness, postThickness, postThickness, color);
  beam.position.set(0, height, 0);
  gate.add(left, right, beam);
  return gate;
}

function headingFromTangent(tangent: Vec3): number {
  return Math.atan2(tangent.x, tangent.z);
}

/**
 * The start line as a thin **ribbon** across the road at t=0, not a straight box.
 *
 * A straight box of `road.width` is only correct when the start straight is dead
 * flat; on a curved start the box's straight lateral edge overhangs the shoulder.
 * This sweeps two cross-sections a few tenths of a metre apart with the same ±half
 * the road ribbon uses, so the stripe spans exactly the road at both edges and can
 * never paint on the verge (REWORK blocker "start line paints on the shoulder").
 */
function buildStartLine(spline: SampledSpline, road: RoadDef, color: number): THREE.Mesh {
  const half = road.width / 2;
  const bank = (road.bankingDeg * Math.PI) / 180;
  const stripeLength = 0.5;
  const dt = Math.min(stripeLength / Math.max(spline.length, 1e-3), 0.04);
  const a = spline.sampleAtT(0);
  const b = spline.sampleAtT(dt);
  const positions = new Float32Array(4 * 3);
  const baseY = a.position.y + 0.04;
  for (const [k, frame] of [a, b].entries()) {
    const tangent = new THREE.Vector3(frame.tangent.x, frame.tangent.y, frame.tangent.z).normalize();
    const right = new THREE.Vector3(frame.normal.x, frame.normal.y, frame.normal.z).normalize();
    if (bank !== 0) right.applyAxisAngle(tangent, bank);
    // Left then right edge (the same banked sweep order as `buildRoadGeometry`),
    // lifted a hair so the stripe z-decals above the asphalt without climbing the
    // shoulder — the ribbon can only ever cover the road, never the verge.
    positions[k * 6 + 0] = frame.position.x - right.x * half;
    positions[k * 6 + 1] = baseY - right.y * half;
    positions[k * 6 + 2] = frame.position.z - right.z * half;
    positions[k * 6 + 3] = frame.position.x + right.x * half;
    positions[k * 6 + 4] = baseY + right.y * half;
    positions[k * 6 + 5] = frame.position.z + right.z * half;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex([0, 2, 1, 1, 2, 3]);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05 }));
  mesh.name = "start-line";
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function resolveGate(
  circuit: StageCircuit,
  spline: SampledSpline,
  spec: { id: string; name: string; t: number; width: number; height: number },
  index: number,
  kind: ResolvedGate["kind"],
): ResolvedGate {
  const frame = spline.sampleAtT(spec.t);
  return {
    id: spec.id,
    name: spec.name,
    index,
    kind,
    t: spec.t,
    position: frame.position,
    heading: headingFromTangent(frame.tangent),
    width: spec.width,
    height: spec.height,
    surface: surfaceAt(circuit, spec.t),
  };
}

/**
 * Build the three.js world for a circuit.
 *
 * The road mesh geometry is generated entirely from the spline; the vertex count
 * is always `2 × samples`.
 */
export interface StageWorldOptions {
  /** #APEX-110: the props tier (enabled + impostor distance). Defaults to
   *  disabled so the off-state matches today's main. */
  props?: PropsTier;
}

export function buildStageWorld(circuit: StageCircuit, options: StageWorldOptions = {}): StageWorld {
  const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);

  // #APEX-41: the builder itself enforces the nature budget (foliage + terrain),
  // fail-closed before any geometry is allocated. A content edit that blows the
  // documented frame budget cannot ship just because the unit tests only looked
  // at instance counts.
  const nature = checkNatureBudget(circuit, spline, "midday");
  if (!nature.ok) {
    throw new Error(`stage ${circuit.id} exceeds the nature budget: ${nature.violations.join("; ")}`);
  }

  const spans = resolveSurfaceSpans(circuit, spline);
  const roadBuild = buildRoadGeometry(spline, circuit.road, spans);

  const group = new THREE.Group();
  group.name = `stage:${circuit.id}`;

  // Terrain first so the road ribbon renders on top of the ground (#APEX-28).
  const terrain = buildTerrain(circuit, spline);
  group.add(terrain.mesh);

  const road = new THREE.Mesh(
    roadBuild.geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }),
  );
  road.name = "road";
  road.receiveShadow = true;
  group.add(road);

  // Start line: a thin ribbon across the road at t=0, swept with the road's
  // half-width so it follows the curve instead of overhanging the shoulder.
  const startLine = buildStartLine(spline, circuit.road, START_COLOR);
  group.add(startLine);

  const gates: ResolvedGate[] = [];
  circuit.checkpoints.forEach((cp, i) => {
    const resolved = resolveGate(circuit, spline, cp, i, "checkpoint");
    const mesh = createGate(cp.width, cp.height, CHECKPOINT_COLOR);
    mesh.name = `gate:${cp.id}`;
    mesh.position.set(resolved.position.x, resolved.position.y, resolved.position.z);
    mesh.rotation.y = resolved.heading;
    group.add(mesh);
    gates.push(resolved);
  });

  const finishResolved = resolveGate(
    circuit,
    spline,
    { id: "finish", name: "Finish", t: circuit.finish.t, width: circuit.finish.gate.width, height: circuit.finish.gate.height },
    gates.length,
    "finish",
  );
  const finishMesh = createGate(circuit.finish.gate.width, circuit.finish.gate.height, FINISH_COLOR);
  finishMesh.name = "gate:finish";
  finishMesh.position.set(finishResolved.position.x, finishResolved.position.y, finishResolved.position.z);
  finishMesh.rotation.y = finishResolved.heading;
  group.add(finishMesh);
  gates.push(finishResolved);

  const foliage = buildFoliage(circuit, spline, terrain);
  group.add(foliage.group);

  const props = buildProps(circuit, spline, terrain, options.props ?? { enabled: false, impostorDistance: 0 });
  group.add(props.group);

  group.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(group);
  const minimap = resolveMinimapPath(circuit.minimap, spline);
  const containment = createContainment(circuit, spline);

  return {
    circuit,
    group,
    gates,
    surfaces: spans,
    road,
    terrain,
    foliage,
    props,
    containment,
    bounds,
    minimap,
  };
}

/** Release every geometry/material the world created. Idempotent. */
export function disposeStageWorld(world: StageWorld): void {
  world.group.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (Array.isArray(material)) {
      for (const entry of material) entry.dispose();
    } else if (material) {
      material.dispose();
    }
  });
  world.group.clear();
}
