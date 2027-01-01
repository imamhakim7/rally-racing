/**
 * Baked light-probe grid (#APEX-87).
 *
 * Real geometry: the bake walks the road centreline and drops a probe at each
 * of `probeGrid` stations (16 on high = 16 stations × 4 lateral offsets = 64
 * probes; 8 × 4 = 32 on medium; 0 on low) at lateral offsets
 * {−half, −0.2·half, +0.2·half, +half} of the terrain-corridor half-width.
 * Each probe then takes **8 road-aligned visibility samples**: terrain height
 * at `probePos + dir·step` for 8 (along, lateral) directions, where occlusion
 * is `max(0, terrainHeight − probeEyeHeight)` normalised over a fixed wall
 * height. That yields a per-probe `ao` in [0.35, 1] which tints the sky-ambient
 * + sun irradiance baked into the probe.
 *
 * At runtime the scene's `scene.environmentIntensity` and the ambient
 * hemisphere's colours are interpolated from the probes nearest the player, so
 * a car driving from the open side of the corridor toward a banked ridge
 * genuinely loses measured sky visibility (the ao gradient is asserted in
 * tests/probes.test.ts) without any per-frame ray work.
 *
 * The bake is a **pure function** of the circuit + sky state: same stage + same
 * weather = same probe table (testable headlessly, deterministic — no clock or
 * RNG). At runtime `at(x, z)` returns an interpolated probe with an `ao`
 * (ambient occlusion) and `irradiance` value.
 */
import * as THREE from "three";
import type { SampledSpline } from "./spline";
import type { SkyState } from "./sky";
import type { TerrainBuild } from "./types";
import type { StageCircuit } from "./types";
import { aaaConfigFor } from "../engine/aaa-config";
import type { QualityPresetId } from "../engine/capabilities";

/** Probe eye height above the road centreline (m), the datum for occlusion. */
const PROBE_EYE_HEIGHT = 1.2;
/** Terrain this far (m) above the eye fully blocks a visibility sample. */
const OCCLUSION_WALL_HEIGHT = 3;

/** A single baked probe: the SH-L2 coefficient set (9 vectors) is too heavy for
 *  the runtime path; we store the low-order bands (L0, L1) which is enough for
 *  an ambient gradient. */
export interface Probe {
  x: number;
  z: number;
  /** RGB ambient colour (linear space). */
  irradiance: [number, number, number];
  /** 0 = fully occluded (cliff), 1 = fully open (sky). */
  ao: number;
}

export interface ProbeGrid {
  readonly size: number;
  readonly probes: readonly Probe[];
  /** World-space bounds the grid covers (for `at()` clamp). */
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number; step: number };
  /** Bilinear sample at a world x/z. */
  at(x: number, z: number): { irradiance: [number, number, number]; ao: number } | null;
  /** One stable THREE.LightProbe (SH L0, refreshed at runtime from `at()`), or
   *  empty when the grid is disabled (low preset). */
  toScene(): THREE.Object3D[];
  dispose(): void;
}

/** A pure, deterministic bake: walk the road centreline and drop 4 probes per
 *  station (lateral offsets {−half, −0.2·half, +0.2·half, +half}, `half` being
 *  the terrain-corridor half-width), i.e. `probeGrid` stations × 4 laterals =
 *  64 probes on high, 32 on medium, 0 on low. Each probe takes 8 road-aligned
 *  visibility samples at `probePos + dir·step` (terrain height above the probe
 *  eye → `ao` in [0.35, 1]) and tints the current sky into `irradiance`. */
export function bakeProbeGrid(
  circuit: StageCircuit,
  spline: SampledSpline,
  terrain: TerrainBuild,
  sky: SkyState,
  quality: QualityPresetId,
): ProbeGrid {
  const cfg = aaaConfigFor(quality);
  const size = cfg.probeGrid;
  if (size === 0) {
    return emptyGrid();
  }
  // Step along the spline; N probes per half-width.
  const n = size;
  const total = Math.max(1, n);
  // Half-width of the corridor band (terrain ribbon).
  const half = Math.max(4, circuit.terrain.corridorWidth / 2 - 2);
  const probes: Probe[] = [];
  const step = spline.length / total;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  const sunDir = new THREE.Vector3(sky.sunDirection[0], sky.sunDirection[1], sky.sunDirection[2]).normalize();
  const sun = new THREE.Color(sky.sunColor).multiplyScalar(sky.sunIntensity);
  const ambientSky = new THREE.Color(sky.ambientSky).multiplyScalar(sky.ambientIntensity);

  for (let i = 0; i < total; i += 1) {
    const t = i / Math.max(1, total - 1);
    const s = spline.sampleAtT(t);
    const tangent = new THREE.Vector3(s.tangent.x, 0, s.tangent.z).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x);
    for (const latFrac of [-1, -0.2, 0.2, 1]) {
      const lx = s.position.x + normal.x * half * latFrac;
      const lz = s.position.z + normal.z * half * latFrac;
      // Occlusion: 8 road-aligned visibility samples at `probePos + dir·step`,
      // expressed in the terrain accessor's (arc-length t, signed lateral m)
      // frame. A sample whose terrain height stands above the probe's eye
      // height occludes that direction, proportionally to how far above
      // (fully at OCCLUSION_WALL_HEIGHT m). Deterministic — pure geometry.
      const probeY = s.position.y + PROBE_EYE_HEIGHT;
      const rayOffsets = [
        [3, 0], [-3, 0], [0, 3], [0, -3], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5],
      ] as const;
      const tLocal = Math.max(0, Math.min(1, t));
      const probeLateral = latFrac * half;
      let occlusionSum = 0;
      for (const [along, lateral] of rayOffsets) {
        const tRay = Math.max(0, Math.min(1, tLocal + along / Math.max(spline.length, 1)));
        const ht = terrain.sampleHeight(tRay, probeLateral + lateral);
        occlusionSum += Math.min(1, Math.max(0, ht - probeY) / OCCLUSION_WALL_HEIGHT);
      }
      const ao = 1 - (occlusionSum / rayOffsets.length) * 0.65;
      // Irradiance: sky ambient + a fraction of the sun tinted by sun visibility.
      const sunVis = Math.max(0, sunDir.y * 0.6 + 0.4) * ao;
      const r = Math.min(1, ambientSky.r + sun.r * sunVis * 0.4);
      const g = Math.min(1, ambientSky.g + sun.g * sunVis * 0.4);
      const b = Math.min(1, ambientSky.b + sun.b * sunVis * 0.4);
      probes.push({ x: lx, z: lz, irradiance: [r, g, b], ao });
      if (lx < minX) minX = lx;
      if (lx > maxX) maxX = lx;
      if (lz < minZ) minZ = lz;
      if (lz > maxZ) maxZ = lz;
    }
  }
  const stepSize = Math.max(step / 4, 4);

  return {
    size: probes.length,
    probes,
    bounds: { minX, maxX, minZ, maxZ, step: stepSize },
    at(x, z) {
      const first = probes[0];
      if (!probes.length || !first) return null;
      // Bilinear sample: find the 4 nearest probes by linear scan (small N).
      let bestA = first;
      let bestB = first;
      let bestC = first;
      let bestD = first;
      let dA = Infinity;
      let dB = Infinity;
      let dC = Infinity;
      let dD = Infinity;
      for (const p of probes) {
        const d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
        if (d < dA) { dD = dC; bestD = bestC; dC = dB; bestC = bestB; dB = dA; bestB = bestA; dA = d; bestA = p; }
        else if (d < dB) { dD = dC; bestD = bestC; dC = dB; bestC = bestB; dB = d; bestB = p; }
        else if (d < dC) { dD = dC; bestD = bestC; dC = d; bestC = p; }
        else if (d < dD) { dD = d; bestD = p; }
      }
      const w = (d: number) => 1 / Math.max(1, Math.sqrt(d));
      const wa = w(dA), wb = w(dB), wc = w(dC), wd = w(dD);
      const sum = wa + wb + wc + wd;
      const irr: [number, number, number] = [
        (bestA.irradiance[0] * wa + bestB.irradiance[0] * wb + bestC.irradiance[0] * wc + bestD.irradiance[0] * wd) / sum,
        (bestA.irradiance[1] * wa + bestB.irradiance[1] * wb + bestC.irradiance[1] * wc + bestD.irradiance[1] * wd) / sum,
        (bestA.irradiance[2] * wa + bestB.irradiance[2] * wb + bestC.irradiance[2] * wc + bestD.irradiance[2] * wd) / sum,
      ];
      const ao = (bestA.ao * wa + bestB.ao * wb + bestC.ao * wc + bestD.ao * wd) / sum;
      return { irradiance: irr, ao };
    },
    toScene() {
      // A single THREE.LightProbe (SH L0) whose colour the player-car update
      // refreshes from `at(playerX, playerZ)`. We keep the probe object stable
      // so scene-graph churn is O(1); the colour mutates.
      if (!probes.length) return [];
      const p = probes[Math.floor(probes.length / 2)];
      if (!p) return [];
      const sh = new THREE.SphericalHarmonics3();
      const sh0 = sh.coefficients[0];
      if (sh0) sh0.set(p.irradiance[0], p.irradiance[1], p.irradiance[2]);
      const probe = new THREE.LightProbe(sh, 1);
      probe.name = "sarawedi-gi-probe";
      return [probe];
    },
    dispose() {},
  };
}

function emptyGrid(): ProbeGrid {
  return {
    size: 0,
    probes: [],
    bounds: { minX: 0, maxX: 0, minZ: 0, maxZ: 0, step: 1 },
    at() { return null; },
    toScene() { return []; },
    dispose() {},
  };
}
