/**
 * Browser-AAA rendering constants (#APEX-87).
 *
 * The target spec names console-scale numbers (223k tris/car, 45k probes ×512 rays,
 * 3.5cm voxels). Those blow a WebGL2 frame budget by 10×–1000×. This module is the
 * single authority for the **browser-AAA translation** of every feature: how many
 * cascades, probes, particles and camera passes each quality preset pays for.
 *
 * The mapping is pure and headless-testable (lesson L58): a preset name is a label;
 * the numbers in this table are what a boot path, an adaptive step-down and a
 * screenshot can all agree on. Every feature in this module also has a `null` entry
 * for `low`, so a weak device never buys a pass it cannot afford.
 */
import type { QualityPresetId } from "./capabilities";

/** The AAA feature tiers a preset can opt into. Each has a budget. */
export interface AaaConfig {
  /** Cascaded shadow map split count. `1` = single map; `2`/`3` = CSM with
   *  logarithmic splits. */
  csmCascades: 0 | 1 | 2 | 3;
  /** Shadow map resolution per cascade. */
  cascadeMapSize: number;
  /** SSAO enabled + sample count (0 = off). Halved at `medium`. */
  ssaoSamples: 0 | 8 | 16;
  /** Light-probe grid resolution (NxN probes around the road, 0 = off). Probes
   *  bake irradiance cubemaps; a per-pixel ambient replaces 45k×512 ray GI. */
  probeGrid: 0 | 8 | 16;
  /** Rays per probe on the *bake* side (baked once, reused at runtime). */
  probeRays: number;
  /** Cube-camera reflections on the player car (0 = disabled, 1 = 1 rig). */
  reflectionProbes: 0 | 1;
  /** Reflection cube-map resolution (256 high, 128 medium). */
  reflectionResolution: number;
  /** Live particles per burst — the browser analogue of volumetric smoke cells.
   *  Emitted from wheel-slip events, updated on the CPU, drawn as billboards. */
  smokeParticles: number;
  /** Particle lifetime in seconds. */
  smokeLifetime: number;
  /** Post-FX camera passes enabled: DOF, motion blur, film grain. Off at `low`. */
  cameraFx: boolean;
  /** Motion blur strength multiplier (0 = disabled). Multiplied into the existing
   *  DOM overlay AND a velocity-scaled shader pass. */
  motionBlurStrength: number;
  /** Film grain strength (0 = disabled; 1 = full). Subtle, 0.02–0.06. */
  filmGrainStrength: number;
  /** Depth of field aperture — 0 disables the DOF pass, 1 = wide-open. */
  dofAperture: number;
  /** Focus distance auto-rigs to the player car when true. */
  dofAutoFocus: boolean;
  /** Mesh budget for the player car body (LOD0). 15k is the browser ceiling;
   *  1k is the legacy stand-in. */
  carBodyTriangles: number;
  /** Normal map enabled (baked normal for asphalt/tarmac/gravel surfaces). */
  useNormalMaps: boolean;
  /** Vertex-baked AO on terrain (1 = enabled, ~10% darker creases). */
  terrainVertexAO: boolean;
}

/**
 * The table. `low` skips every AAA pass to stay under 16ms/frame on a Chromebook;
 * `medium` gets half the probe grid, half the SSAO samples, one cascade less, no
 * DOF; `high` runs the full stack.
 *
 * The budgets are derived from `TERRAIN_BUDGET.maxTriangles` (16k), the existing
 * ACES + bloom cost, and the frame-budget gate (60fps → 16.7ms). A pass that
 * cannot fit gets dropped before the preset ships.
 */
export const AAA_CONFIG: Record<QualityPresetId, AaaConfig> = {
  high: {
    csmCascades: 3,
    cascadeMapSize: 1024,
    ssaoSamples: 16,
    probeGrid: 16,
    probeRays: 64, // 16×16 × 64 rays ≈ 16k rays baked once — vs 23M in the console spec
    reflectionProbes: 1,
    reflectionResolution: 256,
    smokeParticles: 64,
    smokeLifetime: 1.8,
    cameraFx: true,
    motionBlurStrength: 1,
    filmGrainStrength: 0.03,
    dofAperture: 0.6,
    dofAutoFocus: true,
    carBodyTriangles: 12_000,
    useNormalMaps: true,
    terrainVertexAO: true,
  },
  medium: {
    csmCascades: 2,
    cascadeMapSize: 1024,
    ssaoSamples: 8,
    probeGrid: 8,
    probeRays: 32,
    reflectionProbes: 1,
    reflectionResolution: 128,
    smokeParticles: 32,
    smokeLifetime: 1.2,
    cameraFx: true,
    motionBlurStrength: 0.6,
    filmGrainStrength: 0.02,
    dofAperture: 0.3,
    dofAutoFocus: true,
    carBodyTriangles: 6_000,
    useNormalMaps: true,
    terrainVertexAO: true,
  },
  low: {
    csmCascades: 0,
    cascadeMapSize: 0,
    ssaoSamples: 0,
    probeGrid: 0,
    probeRays: 0,
    reflectionProbes: 0,
    reflectionResolution: 0,
    smokeParticles: 0,
    smokeLifetime: 0,
    cameraFx: false,
    motionBlurStrength: 0,
    filmGrainStrength: 0,
    dofAperture: 0,
    dofAutoFocus: false,
    carBodyTriangles: 1_200,
    useNormalMaps: false,
    terrainVertexAO: false,
  },
};

/** Resolve the AAA config for a preset. Unknown names fall back to `low` so a
 *  malformed preset cannot accidentally boot the full pipeline. */
export function aaaConfigFor(quality: QualityPresetId): AaaConfig {
  return AAA_CONFIG[quality] ?? AAA_CONFIG.low;
}
