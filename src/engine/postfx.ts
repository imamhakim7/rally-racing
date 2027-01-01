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
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { AfterimagePass } from "three/addons/postprocessing/AfterimagePass.js";
import { FilmPass } from "three/addons/postprocessing/FilmPass.js";
import type { QualityPreset } from "./capabilities";
import { aaaConfigFor } from "./aaa-config";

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
  };
}

interface ComposerSet {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass | null;
  bokehPass: BokehPass | null;
  afterimagePass: AfterimagePass | null;
  filmPass: FilmPass | null;
  ssaoPass: SSAOPass | null;
}

/**
 * A lazy wrapper over three's `EffectComposer` chain. On `low`, the composer is
 * skipped and the scene renders directly; on `medium`/`high`, it is built on the
 * first `render()` with the AAA passes layered between RenderPass and OutputPass:
 *
 * `RenderPass → SSAO → Bloom → Bokeh → Afterimage → Film → SMAA → OutputPass`.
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

  /** Runtime motion-blur scale (0 = off, 1 = full). Multiplied into the damp. */
  setMotionBlurScale(scale: number): void {
    const after = this.passes?.afterimagePass;
    if (!after) return;
    const s = Math.max(0, Math.min(scale, 1));
    (after.uniforms as { damp: { value: number } }).damp.value = s * 0.7;
  }

  /** Runtime preset change (the adaptive governor steps the preset down). */
  setConfig(config: PostFxConfig): void {
    const wasEnabled = this.config.enabled;
    this.config = config;
    if (config.enabled && !this.passes) return; // build lazily on the next render
    if (!config.enabled) {
      this.passes?.composer.dispose();
      this.passes = null; // drop the chain; `render()` falls back to the renderer
      return;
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

  dispose(): void {
    this.passes?.composer.dispose();
    this.passes = null;
  }
}

function buildComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  config: PostFxConfig,
  size: { width: number; height: number },
): ComposerSet {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  let ssaoPass: SSAOPass | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  let bokehPass: BokehPass | null = null;
  let afterimagePass: AfterimagePass | null = null;
  let filmPass: FilmPass | null = null;

  if (config.ssaoSamples > 0) {
    try {
      ssaoPass = new SSAOPass(scene, camera, size.width || 1, size.height || 1);
      ssaoPass.kernelRadius = 8;
      ssaoPass.minDistance = 0.005;
      ssaoPass.maxDistance = 0.1;
      composer.addPass(ssaoPass);
    } catch {
      // SSAO is optional — a missing module must never break the boot.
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
  }
  if (config.dofAperture > 0) {
    try {
      bokehPass = new BokehPass(scene, camera, {
        focus: 30,
        aperture: config.dofAperture * 0.00002,
        maxblur: config.dofMaxBlur,
      });
      composer.addPass(bokehPass);
    } catch {
      // DOF is optional.
    }
  }
  if (config.motionBlurDamp > 0) {
    try {
      afterimagePass = new AfterimagePass(config.motionBlurDamp);
      composer.addPass(afterimagePass);
    } catch {
      // motion blur is optional.
    }
  }
  if (config.filmGrain > 0) {
    try {
      filmPass = new FilmPass(config.filmGrain);
      composer.addPass(filmPass);
    } catch {
      // grain is optional.
    }
  }
  if (config.aa === "smaa") {
    composer.addPass(new SMAAPass());
  }
  composer.addPass(new OutputPass());
  if (size.width > 0) composer.setSize(size.width, size.height);
  return { composer, bloomPass, bokehPass, afterimagePass, filmPass, ssaoPass };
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
