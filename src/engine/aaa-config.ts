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
import type { GradeLook, GradeParams } from "./grade";

/** A tier's colour-grade block (#APEX-106). Tier-scoped LUT/roll-off budget plus
 *  the per-biome creative look (lift/gamma/gain/saturation). */
export interface GradeTier {
  /** 3D colour-LUT texture size. `0` = the analytical curve only — the `low`
   *  tier foregoes the LUT texture, `medium` bakes a small one, `high` a full. */
  lutSize: 0 | 17 | 33;
  /** Soft highlight roll-off strength 0..1. */
  rolloff: number;
  /** Per-biome lift/gamma/gain/saturation. */
  looks: Record<GradeLook, GradeParams>;
}

/**
 * The four creative looks — content, tier-independent. Each value is an ASC-CDL
 * lift/gamma/gain (`applyGrade` convention) with a saturation multiplier. The tier
 * decides the LUT budget; the look is the same grade on every tier.
 */
export const GRADE_LOOK_PRESETS: Record<GradeLook, GradeParams> = {
  dawn: { lift: [0.03, 0.02, 0.0], gamma: [1.0, 1.0, 1.06], gain: [1.08, 1.0, 0.94], saturation: 1.05 },
  desert: { lift: [0.05, 0.03, 0.02], gamma: [0.96, 0.99, 1.04], gain: [1.12, 1.05, 0.9], saturation: 1.15 },
  forest: { lift: [0.0, 0.02, 0.0], gamma: [1.0, 0.97, 1.0], gain: [0.96, 1.04, 0.96], saturation: 1.1 },
  night: { lift: [0.0, 0.01, 0.04], gamma: [0.86, 0.92, 1.0], gain: [0.82, 0.85, 1.0], saturation: 1.05 },
};
/** The AAA feature tiers a preset can opt into. Each has a budget. */
export interface AaaConfig {
  /** Cascaded shadow map split count. `1` = single map; `2`/`3` = CSM with
   *  logarithmic splits. */
  csmCascades: 0 | 1 | 2 | 3;
  /** Shadow map resolution per cascade. */
  cascadeMapSize: number;
  /** SSAO enabled + sample count (0 = off). Halved at `medium`. */
  ssaoSamples: 0 | 8 | 16;
  /** Light-probe grid: stations sampled ALONG the road (0 = off). The bake is
   *  stations × 4 lateral offsets, each with 8 fixed sky-visibility samples —
   *  64 probes × 8 samples at `high`, vs the console spec's 45k × 512. */
  probeGrid: 0 | 8 | 16;
  /** Cube-camera reflections on the player car (0 = disabled, 1 = 1 rig). */
  reflectionProbes: 0 | 1;
  /** Capture a reflection every N simulation steps (0 unused when probes = 0).
   *  Lives HERE, not at the rig's call site (#APEX-87 review R1: the interval
   *  used to be a second authority hardcoded in the reflection module). */
  reflectionEvery: 6 | 12;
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
  /** Mesh budget for the player car body (LOD0). 15k is the browser ceiling;
   *  1k is the legacy stand-in. */
  carBodyTriangles: number;
  /** Clearcoat strength of the car-paint physical material (0 = the legacy
   *  Phong-ish stand-in; the paint tier, NOT a triangle knife-edge). */
  carClearcoat: number;
  /** Vertex-baked crease AO on the CAR body (dark in panel joins). */
  carVertexAO: boolean;
  /** Glass transmission strength (#APEX-87 R1). ANY value > 0 makes three.js
   *  re-render the whole scene into a transmission render target every frame —
   *  measured 1.93ms vs 0.30ms per tick at `?quality=low` in the shipped
   *  bundle, so the low tier must pay ZERO here; the glass falls back to the
   *  opacity-only PBR blend that costs one blended draw. */
  carGlassTransmission: number;
  /** Master flag for the filmic grade pass (#APEX-106). `false` at `low` — the
   *  composer is skipped there. */
  gradeEnabled: boolean;
  /** The per-tier grade block (LUT size, roll-off, per-biome looks). */
  grade: GradeTier;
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
    reflectionProbes: 1,
    reflectionResolution: 256,
    reflectionEvery: 6,
    smokeParticles: 64,
    smokeLifetime: 1.8,
    cameraFx: true,
    motionBlurStrength: 1,
    filmGrainStrength: 0.03,
    dofAperture: 0.6,
    carBodyTriangles: 12_000,
    carClearcoat: 1,
    carVertexAO: true,
    carGlassTransmission: 0.3,
    gradeEnabled: true,
    grade: { lutSize: 33, rolloff: 1, looks: GRADE_LOOK_PRESETS },
  },
  medium: {
    csmCascades: 2,
    cascadeMapSize: 1024,
    ssaoSamples: 8,
    probeGrid: 8,
    reflectionProbes: 1,
    reflectionResolution: 128,
    reflectionEvery: 12,
    smokeParticles: 32,
    smokeLifetime: 1.2,
    cameraFx: true,
    motionBlurStrength: 0.6,
    filmGrainStrength: 0.02,
    dofAperture: 0.3,
    carBodyTriangles: 6_000,
    carClearcoat: 0.8,
    carVertexAO: true,
    carGlassTransmission: 0.3,
    gradeEnabled: true,
    grade: { lutSize: 17, rolloff: 1, looks: GRADE_LOOK_PRESETS },
  },
  low: {
    csmCascades: 0,
    cascadeMapSize: 0,
    ssaoSamples: 0,
    probeGrid: 0,
    reflectionProbes: 0,
    reflectionResolution: 0,
    reflectionEvery: 6,
    smokeParticles: 0,
    smokeLifetime: 0,
    cameraFx: false,
    motionBlurStrength: 0,
    filmGrainStrength: 0,
    dofAperture: 0,
    carBodyTriangles: 1_200,
    carClearcoat: 0,
    carVertexAO: false,
    // #APEX-87 R1: the transmission pass is a WHOLE extra scene render inside
    // three.js — it is the largest single per-tick cost the "cheapest" preset
    // was paying, and AC2 is exactly what it violates.
    carGlassTransmission: 0,
    // #APEX-106: `low` is the curve only — the analytical lift/gamma/gain, NO
    // 3D LUT texture. The composer is skipped at `low` anyway; the flag + LUT
    // budget are the null entry, exactly like every other feature here.
    gradeEnabled: false,
    grade: { lutSize: 0, rolloff: 1, looks: GRADE_LOOK_PRESETS },
  },
};
/** Resolve the AAA config for a preset. Unknown names fall back to `low` so a
 *  malformed preset cannot accidentally boot the full pipeline. */
export function aaaConfigFor(quality: QualityPresetId): AaaConfig {
  // Own-property check, not a truthiness fallback (#PLT-671 class): a prototype
  // key like "toString" is truthy and must never index into the table.
  return Object.hasOwn(AAA_CONFIG, quality) ? AAA_CONFIG[quality] : AAA_CONFIG.low;
}
/** Shape predicate for the quality id — the ONE validation beside every read of
 *  an untrusted string into the preset table (#APEX-87 security pass). */
export function isQualityPresetId(value: unknown): value is QualityPresetId {
  return typeof value === "string" && Object.hasOwn(AAA_CONFIG, value);
}
