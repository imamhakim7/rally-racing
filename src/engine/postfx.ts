/**
 * Post-processing for the playable renderer (#APEX-83).
 *
 * ACES filmic tone mapping + sRGB output are applied by the WebGL renderer on every
 * preset (composer or not); the composer adds HDR bloom + SMAA (post AA) on the
 * presets that can afford it (`high`/`medium`) and is skipped at `low`, so a weak
 * device never pays for the extra passes.
 *
 * The module is split into a **pure** decision (`computePostFxConfig`) that unit
 * tests can exercise headlessly, and a thin `PostFxStack` wrapper over three's
 * addons that only touches GL on the first `render()`. HDR image-based lighting
 * (`applyHdrEnvironment`) is a separate, best-effort step: it gives PBR metalness/
 * clearcoat a real env to reflect instead of reading black.
 */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { QualityPreset } from "./capabilities";

/** The tone mapping the slice ships. Constant so the pipeline identity never
 *  drifts between the boot path and the adaptive preset step-down. */
export const ACES_TONE_MAPPING = THREE.ACESFilmicToneMapping;
/** The output colour space the slice ships (three.js r152+ managed colour). */
export const SRGB_OUTPUT = THREE.SRGBColorSpace;

export type PostAa = "smaa" | "none";

/** The observable, DOM/GL-free description of the active post stack (#APEX-83). */
export interface PostFxConfig {
  /** Composer passes enabled (bloom + post AA). `false` renders the scene directly. */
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
}

/**
 * Resolve the post-processing configuration for a capability preset. Pure: a
 * preset always maps to the same config, which is what makes the mapping testable
 * and keeps boot and adaptation on the same colour pipeline (see ADR 0005).
 */
export function computePostFxConfig(quality: QualityPreset): PostFxConfig {
  const enabled = quality.postFx !== false;
  return {
    enabled,
    bloom: enabled,
    bloomStrength: enabled ? 0.55 : 0,
    bloomThreshold: enabled ? 0.8 : 1,
    exposure: quality.id === "high" ? 1.0 : quality.id === "medium" ? 0.92 : 1.0,
    toneMapping: ACES_TONE_MAPPING,
    aa: enabled ? "smaa" : "none",
  };
}

interface ComposerSet {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass | null;
}

/**
 * A lazy wrapper over three's `EffectComposer` chain
 * (`RenderPass` → `UnrealBloomPass` → `SMAAPass` → `OutputPass`). The composer is
 * only built on the first `render()` when `enabled`, so constructing a stack (and
 * importing this module) requires no GL context — the config surface is testable
 * headlessly while the GL chain is exercised by the browser gate.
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
  }

  dispose(): void {
    // Release the composer's render targets before dropping the reference, so a
    // preset step-down or teardown does not leak GPU buffer pairs.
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
  let bloomPass: UnrealBloomPass | null = null;
  if (config.bloom) {
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width || 1, size.height || 1),
      config.bloomStrength,
      0.4,
      config.bloomThreshold,
    );
    composer.addPass(bloomPass);
  }
  if (config.aa === "smaa") {
    composer.addPass(new SMAAPass());
  }
  // OutputPass applies the renderer's ACES tone mapping + sRGB transfer last.
  composer.addPass(new OutputPass());
  if (size.width > 0) composer.setSize(size.width, size.height);
  return { composer, bloomPass };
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
      // The scratch blur cubemaps/RTs live in the generator, not the returned
      // target; release them once the environment texture is extracted.
      pmrem.dispose();
    }
    scene.environment = pmremCache.texture;
    scene.environmentIntensity = 0.65;
    return true;
  } catch {
    return false;
  }
}
