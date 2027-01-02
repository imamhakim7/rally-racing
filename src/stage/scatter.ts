/**
 * Shared deterministic scatter core, generalised out of the #APEX-29 foliage
 * layer and reused by the #APEX-110 procedural prop scatter.
 *
 * Everything here is pure and headless-testable: the seeded PRNG and the
 * unit-primitive normalisation are byte-for-byte identical to the originals so
 * the deterministic screenshot contract (same seed ⇒ same instances) survives the
 * move, and the ground sampler is the ONE place an instance is dropped onto the
 * *rendered* terrain mesh rather than an analytically recomputed height.
 */
import * as THREE from "three";
import type { TerrainBuild } from "./types";

/** Deterministic 32-bit PRNG (mulberry32); returns floats in `[0,1)`. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Normalise a primitive to the instance contract: base at y=0, top at y=1. An
 * instance scale is then literally the prop/plant's height, whatever primitive it
 * is (an icosahedron's vertices do not reach its circumradius on every axis).
 */
export function unitPrimitive(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const height = box.max.y - box.min.y || 1;
  geometry.translate(0, -box.min.y, 0);
  geometry.scale(1, 1 / height, 1);
  geometry.computeBoundingBox();
  return geometry;
}

/**
 * Ground-truth height comes from the *rendered* terrain mesh, not the analytic
 * `heightAt` field: the mesh is a coarse grid whose triangles interpolate the
 * heights linearly, so recomputing the continuous surface leaves scatter hung a
 * few decimetres in the air on a curved ridge (the REWORK "floating foliage"
 * blocker). A single reused raycaster drops each instance onto the actual
 * triangle beneath it; the analytic height is only the fallback when a scatter
 * lands past the ribbon edge.
 */
export function createGroundSampler(
  terrain: TerrainBuild,
): (x: number, z: number, fallback: number) => number {
  terrain.mesh.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster();
  const rayOrigin = new THREE.Vector3();
  const downward = new THREE.Vector3(0, -1, 0);
  return (x: number, z: number, fallback: number): number => {
    rayOrigin.set(x, fallback + 256, z);
    raycaster.set(rayOrigin, downward);
    const [hit] = raycaster.intersectObject(terrain.mesh, false);
    return hit ? hit.point.y : fallback;
  };
}
