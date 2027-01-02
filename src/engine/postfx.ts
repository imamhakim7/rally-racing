/**
 * AAA post-processing stack (#APEX-87).
 *
 * Browser translation of the console spec: ACES + bloom + SMAA remain the base
 * (unchanged from #APEX-83), and on `medium`/`high` the composer gains SSAO (contact
 * shadowing), BokehPass (depth of field, auto-focused on the player), AfterimagePass
 * (motion-blur smear on the velocity-driven tail), and FilmPass (subtle grain). At
 * `low` the composer is skipped entirely so the frame budget survives on a Chromebook.
 *
 * The module stays split into a **pure** decision (`computePostFxConfig`, testable
 * headlessly) and a thin `PostFxStack` wrapper over three's addons that only touches
 * GL on the first `render()`.
 */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { AfterimagePass } from "three/addons/postprocessing/AfterimagePass.js";
import { FilmPass } from "three/addons/postprocessing/FilmPass.js";
import type { QualityPreset } from "./capabilities";
import { aaaConfigFor, GRADE_LOOK_PRESETS } from "./aaa-config";
import { GradeShader, makeGradeLutTexture, SRGBOutputShader, type GradeLook } from "./grade";

/** The tone mapping the slice ships. Constant so the pipeline identity never
 *  drifts between the boot path and the adaptive preset step-down. */
export const ACES_TONE_MAPPING = THREE.ACESFilmicToneMapping;
/** The output colour space the slice ships (three.js r152+ managed colour). */
export const SRGB_OUTPUT = THREE.SRGBColorSpace;

export type PostAa = "smaa" | "none";

/** The observable, DOM/GL-free description of the active post stack (#APEX-83,
 *  extended #APEX-87 with the AAA passes). Every field has a `false`/`0` value at
 *  `low`, and the composer is skipped entirely there. */
export interface PostFxConfig {
  /** Composer passes enabled (bloom + AO + DOF + grain + AA). `false` renders the
   *  scene directly. */
  enabled: boolean;
  /** HDR bloom enabled (only meaningful when `enabled`). */
  bloom: boolean;
  bloomStrength: number;
  /** Luminance above which a pixel blooms (linear HDR). */
  bloomThreshold: number;
  /** Tone-mapping exposure multiplier. */
  exposure: number;
  /** Always ACES filmic. Reported so evidence can assert it is wired. */
  toneMapping: THREE.ToneMapping;
  /** Effective anti-aliasing: SMAA when the composer runs, none at `low`. */
  aa: PostAa;
  // --- AAA extensions (#APEX-87) ---
  /** Screen-space ambient occlusion samples (0 = disabled). */
  ssaoSamples: number;
  /** Depth of field aperture (0 = disabled). Auto-focus tracks the player car. */
  dofAperture: number;
  /** Bokeh max blur in pixels (relative; scaled by resolution). */
  dofMaxBlur: number;
  /** Film grain strength (0 = disabled). Subtle — 0.02–0.06 typical. */
  filmGrain: number;
  /** Afterimage damp for motion blur (0 = disabled). Higher = longer smear. */
  motionBlurDamp: number;
  // --- AAA grade (#APEX-106) ---
  /** The filmic grade pass is composed (after tone mapping, before grain). */
  gradeEnabled: boolean;
  /** The active per-biome grade look. Static per scene → screenshot-deterministic. */
  gradeLook: GradeLook;
  /** 3D colour-LUT texture size (0 = the analytical curve only). */
  gradeLutSize: number;
  /** Soft highlight roll-off strength. */
  gradeRolloff: number;
}

/**
 * Resolve the post-processing configuration for a capability preset. Pure: a
 * preset always maps to the same config, which is what makes the mapping testable
 * and keeps boot and adaptation on the same colour pipeline (see ADR 0005).
 */
export function computePostFxConfig(quality: QualityPreset): PostFxConfig {
  const enabled = quality.postFx !== false;
  const aaa = aaaConfigFor(quality.id);
  return {
    enabled,
    bloom: enabled,
    bloomStrength: enabled ? 0.55 : 0,
    bloomThreshold: enabled ? 0.8 : 1,
    exposure: quality.id === "high" ? 1.0 : quality.id === "medium" ? 0.92 : 1.0,
    toneMapping: ACES_TONE_MAPPING,
    aa: enabled ? "smaa" : "none",
    ssaoSamples: enabled ? aaa.ssaoSamples : 0,
    dofAperture: enabled ? aaa.dofAperture : 0,
    dofMaxBlur: enabled ? 0.01 : 0,
    filmGrain: enabled ? aaa.filmGrainStrength : 0,
    motionBlurDamp: enabled && aaa.cameraFx ? 0.55 * aaa.motionBlurStrength : 0,
    gradeEnabled: enabled && aaa.gradeEnabled,
    gradeLook: "forest",
    gradeLutSize: enabled && aaa.gradeEnabled ? aaa.grade.lutSize : 0,
    gradeRolloff: enabled && aaa.gradeEnabled ? aaa.grade.rolloff : 0,
  };
}

interface ComposerSet {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass | null;
  bokehPass: BokehPass | null;
  afterimagePass: AfterimagePass | null;
  filmPass: FilmPass | null;
  ssaoPass: SSAOPass | null;
  gradePass: ShaderPass | null;
  /** Names of the passes that CONSTRUCTED successfully, in chain order. The
   *  production minifier mangles constructor names, so evidence gates need the
   *  names recorded where each pass was added (#APEX-87 security pass). */
  passNames: string[];
}

/**
 * A lazy wrapper over three's `EffectComposer` chain. On `low`, the composer is
 * skipped and the scene renders directly; on `medium`/`high`, it is built on the
 * first `render()` with the AAA passes layered between RenderPass and OutputPass:
 *
 * `RenderPass → SSAO → Bloom → Bokeh → Afterimage → [Grade] → Film → SMAA → OutputPass`.
 *
 * SSAO reads depth + normals from the same scene, so it is built once per scene;
 * Bokeh needs the same scene + camera and reads the depth map. Constructing the
 * stack (and importing this module) requires no GL context — the config surface is
 * testable headlessly while the GL chain is exercised by the browser gate.
 */
export class PostFxStack {
  private readonly renderer: THREE.WebGLRenderer;
  private config: PostFxConfig;
  private passes: ComposerSet | null = null;
  private builtSignature: string | null = null;
  private size: { width: number; height: number } = { width: 0, height: 0 };

  constructor(renderer: THREE.WebGLRenderer, config: PostFxConfig) {
    this.renderer = renderer;
    this.config = config;
  }

  get active(): PostFxConfig {
    return this.config;
  }

  render(scene: THREE.Scene, camera: THREE.Camera): void {
    if (!this.config.enabled) {
      this.renderer.render(scene, camera);
      return;
    }
    if (!this.passes) {
      this.passes = buildComposer(this.renderer, scene, camera, this.config, this.size);
      this.builtSignature = this.signatureOf(this.config);
    }
    this.passes.composer.render();
  }

  setSize(width: number, height: number): void {
    this.size = { width, height };
    this.passes?.composer.setSize(width, height);
  }

  /** Runtime DOF focus: the player car distance (world metres). Only applied when
   *  the bokeh pass is present. Called by the scene on each update. */
  setFocusDistance(distance: number): void {
    const bokeh = this.passes?.bokehPass;
    if (!bokeh || !Number.isFinite(distance)) return;
    const mat = bokeh.materialBokeh as unknown as { uniforms: { focus: { value: number } } } | undefined;
    if (mat?.uniforms?.focus) {
      const d = Math.max(0.5, Math.min(distance, 400));
      mat.uniforms.focus.value = d;
    }
  }

  /** Runtime motion-blur scale (0 = off, 1 = full). Multiplied into the damp.
   *  The base is the PRESET's damp (`0.55 × motionBlurStrength` from the table)
   *  — using a constant here silently overrode the table from frame 1 on
   *  (#APEX-87 review R1). */
  setMotionBlurScale(scale: number): void {
    const after = this.passes?.afterimagePass;
    if (!after) return;
    const s = Math.max(0, Math.min(scale, 1));
    const base = this.config.motionBlurDamp > 0 ? this.config.motionBlurDamp : 0.7;
    (after.uniforms as { damp: { value: number } }).damp.value = s * base;
  }

  /** Runtime preset change (the adaptive governor steps the preset down). */
  setConfig(config: PostFxConfig): void {
    const wasEnabled = this.config.enabled;
    // The grade look is scene-derived content (boot/stage-swap resolve it), not a
    // tier setting — `computePostFxConfig` defaults it to `forest`. A step-down that
    // rebuilt the chain from the fresh config would silently re-grade a desert/night
    // scene as forest, so carry the active look across the tier change.
    config.gradeLook = this.config.gradeLook;
    this.config = config;
    if (config.enabled && !this.passes) return; // build lazily on the next render
    if (!config.enabled) {
      this.teardown(); // drop the chain; `render()` falls back to the renderer
      return;
    }
    // #APEX-87 review B2: a structural change between two composer-bearing
    // presets (SSAO in/out, DOF aperture/blur — both constructor-only) must
    // REBUILD the chain. Mutating uniforms alone let high→medium keep high's
    // bokeh aperture forever.
    if (wasEnabled && this.passes && this.signatureOf(config) !== this.builtSignature) {
      this.teardown(); // rebuilt lazily on the next render
      return;
    }
    if (wasEnabled && this.passes?.gradePass) {
      // Same structural signature (grade still on at the same LUT size): the pass
      // survives, so re-apply the grade uniforms — this carries exposure/roll-off and
      // the preserved look into the live material instead of leaving the old values.
      applyGradeUniforms(this.passes.gradePass, this.config);
    }
    if (wasEnabled && this.passes?.bloomPass) {
      this.passes.bloomPass.strength = config.bloomStrength;
    }
    if (wasEnabled && this.passes?.filmPass) {
      const u = this.passes.filmPass.uniforms as { intensity?: { value: number } } | undefined;
      if (u?.intensity) u.intensity.value = config.filmGrain;
    }
    if (wasEnabled && this.passes?.afterimagePass) {
      (this.passes.afterimagePass.uniforms as { damp: { value: number } }).damp.value =
        config.motionBlurDamp;
    }
  }

  /** Runtime grade look change (#APEX-106). Content not structure: it mutates the
   *  grade uniforms + rebakes the LUT for the new look without rebuilding the chain.
   *  Static per scene (resolved once at boot), so it does not touch the clock. */
  setGradeLook(look: GradeLook): void {
    this.config.gradeLook = look;
    const grade = this.passes?.gradePass;
    if (grade) applyGradeUniforms(grade, this.config);
  }

  /** Constructor-level shape of the chain — what a uniform mutation cannot fix. */
  private signatureOf(config: PostFxConfig): string {
    return [
      config.ssaoSamples, // exact value: kernelSize is constructor-only (R-1)
      config.bloom,
      config.dofAperture > 0,
      config.dofAperture,
      config.dofMaxBlur,
      config.motionBlurDamp > 0,
      config.filmGrain > 0,
      config.gradeEnabled,
      config.gradeLutSize,
      config.aa,
    ].join("|");
  }

  /** The composed pass chain's names, for evidence gates (#APEX-87 security
   *  pass: the config object alone cannot prove a pass was CONSTRUCTED — a
   *  swallowed constructor failure used to hide exactly that). Empty until the
   *  first composed frame; the gate ticks one. Names are recorded at
   *  construction (constructor.name is mangled by the production minifier). */
  passNames(): string[] {
    return this.passes?.passNames ?? [];
  }

  /** #APEX-87 review B2: EffectComposer.dispose() only frees its two targets
   *  and the copy pass — every ADDING pass (SSAO: 3 RTs + 4 materials; bokeh:
   *  depth RT; afterimage: 2 RTs; bloom: 11 RTs; SMAA) owns resources that
   *  only its own dispose() frees. A step-down that skipped this leaked ~20
   *  render targets per transition. */
  private teardown(): void {
    if (!this.passes) return;
    for (const pass of this.passes.composer.passes) {
      (pass as unknown as { dispose?: () => void }).dispose?.();
    }
    // The grade LUT Texture is a uniform, not a composer-owned target — free it here
    // so a step-down / rebuild does not leak it (#APEX-106 review R2).
    const grade = this.passes.gradePass;
    if (grade) {
      (grade.uniforms as unknown as { gradeLut?: { value?: { dispose?: () => void } | null } })
        .gradeLut?.value?.dispose?.();
    }
    this.passes.composer.dispose();
    this.passes = null;
    this.builtSignature = null;
  }

  dispose(): void {
    this.teardown();
  }
}

interface GradePassUniforms {
  tDiffuse: { value: THREE.Texture | null };
  gradeLut: { value: THREE.Data3DTexture | null };
  lift: { value: THREE.Vector3 };
  gamma: { value: THREE.Vector3 };
  gain: { value: THREE.Vector3 };
  saturation: { value: number };
  rolloff: { value: number };
  lutSize: { value: number };
  toneMappingExposure: { value: number };
}

/** Resolve the grade uniforms + LUT texture for the active look in a config. */
function applyGradeUniforms(pass: ShaderPass, config: PostFxConfig): void {
  const u = pass.uniforms as unknown as GradePassUniforms;
  const params = GRADE_LOOK_PRESETS[config.gradeLook] ?? GRADE_LOOK_PRESETS.forest;
  u.lift.value.set(params.lift[0], params.lift[1], params.lift[2]);
  u.gamma.value.set(params.gamma[0], params.gamma[1], params.gamma[2]);
  u.gain.value.set(params.gain[0], params.gain[1], params.gain[2]);
  u.saturation.value = params.saturation;
  u.rolloff.value = config.gradeRolloff;
  u.lutSize.value = Math.max(0, Math.floor(config.gradeLutSize));
  u.toneMappingExposure.value = config.exposure;
  // Replacing the LUT must free the previous texture: `ShaderPass.dispose()` (and
  // `ShaderMaterial.dispose()`) do not dispose owned textures, so a look change or a
  // rebuild would otherwise leak ~size³ floats per swap.
  u.gradeLut.value?.dispose();
  u.gradeLut.value =
    config.gradeLutSize > 0
      ? makeGradeLutTexture(config.gradeLutSize, params, config.gradeRolloff)
      : null;
}

function buildGradePass(config: PostFxConfig): ShaderPass {
  const pass = new ShaderPass(GradeShader);
  applyGradeUniforms(pass, config);
  return pass;
}

function buildComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  config: PostFxConfig,
  size: { width: number; height: number },
): ComposerSet {
  const composer = new EffectComposer(renderer);
  const passNames: string[] = [];
  composer.addPass(new RenderPass(scene, camera));
  passNames.push("RenderPass");
  let ssaoPass: SSAOPass | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  let bokehPass: BokehPass | null = null;
  let afterimagePass: AfterimagePass | null = null;
  let filmPass: FilmPass | null = null;
  let gradePass: ShaderPass | null = null;

  if (config.ssaoSamples > 0) {
    try {
      // #APEX-87 review R-1: the 5th ctor arg is kernelSize — omitting it made
      // both tiers run the default 32 taps and the evidence report a tier that
      // never ran (L10: configured ≠ running). The samples number now actually
      // buys what it claims.
      ssaoPass = new SSAOPass(scene, camera, size.width || 1, size.height || 1, config.ssaoSamples);
      ssaoPass.kernelRadius = 8;
      ssaoPass.minDistance = 0.005;
      ssaoPass.maxDistance = 0.1;
      composer.addPass(ssaoPass);
      passNames.push("SSAOPass");
    } catch (error) {
      // SSAO is optional — a missing module must never break the boot. The
      // boot continues, but the failure must be LOUD (#APEX-87 security pass:
      // a silent swallow let a renamed three export ship `ok` evidence with the
      // pass absent; the browser gate fails on console errors, so it gates now).
      console.error("[postfx] SSAOPass unavailable — continuing without SSAO:", error);
    }
  }
  if (config.bloom) {
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width || 1, size.height || 1),
      config.bloomStrength,
      0.4,
      config.bloomThreshold,
    );
    composer.addPass(bloomPass);
    passNames.push("UnrealBloomPass");
  }
  if (config.dofAperture > 0) {
    try {
      bokehPass = new BokehPass(scene, camera, {
        focus: 30,
        aperture: config.dofAperture * 0.00002,
        maxblur: config.dofMaxBlur,
      });
      composer.addPass(bokehPass);
      passNames.push("BokehPass");
    } catch (error) {
      console.error("[postfx] BokehPass unavailable — continuing without DOF:", error);
    }
  }
  if (config.motionBlurDamp > 0) {
    try {
      afterimagePass = new AfterimagePass(config.motionBlurDamp);
      composer.addPass(afterimagePass);
      passNames.push("AfterimagePass");
    } catch (error) {
      console.error("[postfx] AfterimagePass unavailable — continuing without motion blur:", error);
    }
  }
  if (config.gradeEnabled) {
    // #APEX-106: grade AFTER tone mapping, BEFORE grain. The grade pass runs the
    // ACES tone map then the grade; the grain film + SMAA follow it, and the sRGB
    // encode (`SRGBOutputShader`) is the very last step. The neutral path below
    // keeps the unchanged `OutputPass`, so the off-state pixel-matches today.
    try {
      gradePass = buildGradePass(config);
      composer.addPass(gradePass);
      passNames.push("GradePass");
    } catch (error) {
      console.error("[postfx] grade shader unavailable — continuing without grade:", error);
    }
  }
  if (config.filmGrain > 0) {
    try {
      filmPass = new FilmPass(config.filmGrain);
      composer.addPass(filmPass);
      passNames.push("FilmPass");
    } catch (error) {
      console.error("[postfx] FilmPass unavailable — continuing without film grain:", error);
    }
  }
  if (config.aa === "smaa") {
    composer.addPass(new SMAAPass());
    passNames.push("SMAAPass");
  }
  if (gradePass) {
    composer.addPass(new ShaderPass(SRGBOutputShader));
    passNames.push("SRGBOutputPass");
  } else {
    composer.addPass(new OutputPass());
    passNames.push("OutputPass");
  }
  if (size.width > 0) composer.setSize(size.width, size.height);
  return { composer, bloomPass, bokehPass, afterimagePass, filmPass, ssaoPass, gradePass, passNames };
}

/** HDR environment generation is lazily possible once per context; a failure to
 *  build one (missing float-buffer / PMREM) must never break the boot. */
let pmremCache: { renderer: THREE.WebGLRenderer; texture: THREE.Texture } | null = null;

/**
 * Attach HDR image-based lighting to a scene so PBR metalness/clearcoat reflect an
 * environment instead of reading black. Best-effort and idempotent: without a real
 * WebGL renderer, or when PMREM is unavailable, it does nothing and returns `false`.
 */
export function applyHdrEnvironment(renderer: THREE.WebGLRenderer | null | undefined, scene: THREE.Scene): boolean {
  if (!renderer) return false;
  try {
    if (!(pmremCache && pmremCache.renderer === renderer)) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
      pmremCache = { renderer, texture: target.texture };
      pmrem.dispose();
    }
    scene.environment = pmremCache.texture;
    scene.environmentIntensity = 0.65;
    return true;
  } catch {
    return false;
  }
}
