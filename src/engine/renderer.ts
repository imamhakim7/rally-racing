import * as THREE from "three";
import { QUALITY_PRESETS, type QualityPreset } from "./capabilities";
import {
  ACES_TONE_MAPPING,
  computePostFxConfig,
  PostFxStack,
  SRGB_OUTPUT,
  type PostFxConfig,
} from "./postfx";
import type { GradeLook } from "./grade";

/**
 * The draw/memory counters the in-game overlay reports (#APEX-43). Structural
 * and readonly: three's `renderer.info` satisfies it, and a test fake can pass
 * fixed numbers without constructing a GL context.
 */
export interface RendererInfoSnapshot {
  readonly render: { readonly calls: number; readonly triangles: number };
  readonly memory: { readonly geometries: number; readonly textures: number };
}

/**
 * Minimal rendering surface the engine depends on. `createRenderer` returns the
 * real WebGL implementation; tests inject a fake so the app/scene lifecycle can
 * be verified headlessly (no GL context required).
 */
export interface RendererHandle {
  readonly domElement: HTMLCanvasElement;
  /** The preset currently applied (diagnostics/evidence). */
  readonly quality?: QualityPreset;
  /**
   * Draw calls + geometry/texture counts from the last render (#APEX-43).
   * Optional so test fakes and alternative renderers need not implement it.
   */
  readonly info?: RendererInfoSnapshot;
  render(scene: THREE.Scene, camera: THREE.Camera): void;
  /**
   * The underlying WebGL renderer. Optional so test fakes need not supply one;
   * the #APEX-65 asset loader uses it to `detectSupport` for KTX2 textures.
   */
  readonly raw?: THREE.WebGLRenderer;
  /** Resize the drawing buffer to CSS pixels × devicePixelRatio. */
  setSize(width: number, height: number): void;
  /**
   * Apply the runtime-mutable half of a preset (#APEX-13 adaptive quality).
   * Optional so test fakes and alternative renderers need not implement it.
   */
  setQuality?(quality: QualityPreset): void;
  /**
   * The active post-processing state (#APEX-83): ACES tonemapping + sRGB are always
   * on, bloom + SMAA when the preset enables the composer. Observable so evidence
   * scripts and tests assert the WRC-class pipeline is wired (lesson L6).
   */
  readonly postFx?: PostFxConfig;
  /** #APEX-87: names of the CONSTRUCTED composer passes (evidence gates must be
   *  able to tell a configured pass from a built one). Empty pre-frame / at low. */
  postFxPasses?(): string[];
  /** #APEX-87: focus the depth-of-field bokeh pass at a world distance (metres).
   *  A no-op on `low` (the composer is skipped). */
  setFocusDistance?(metres: number): void;
  /** #APEX-87: scale the velocity-driven motion-blur smear (0..1). */
  setMotionBlurScale?(scale: number): void;
  /** #APEX-106: switch the per-biome grade look (uniform-level; no rebuild). */
  setGradeLook?(look: GradeLook): void;
  dispose(): void;
}

/** The minimal renderer surface `applyRuntimeQuality` writes to. */
export interface RuntimeQualityTarget {
  setPixelRatio(value: number): void;
  readonly shadowMap: {
    enabled: boolean;
    type: THREE.ShadowMapType;
    needsUpdate: boolean;
  };
}

/**
 * The **single** writer for the runtime-mutable preset fields (#APEX-13).
 *
 * Both the boot path and the adaptive governor call this, so a preset cannot mean
 * one thing when the renderer is created and another when the frame budget steps
 * it down. `antialias` is a context-creation attribute and anisotropy/shadow-map
 * size are owned by textures and lights, so they deliberately live outside this
 * function (see `docs/openspecs/APEX-13.md`).
 */
export function applyRuntimeQuality(
  target: RuntimeQualityTarget,
  quality: QualityPreset,
  devicePixelRatio: number,
): void {
  target.setPixelRatio(Math.min(devicePixelRatio || 1, quality.maxPixelRatio));
  target.shadowMap.enabled = quality.shadows !== false;
  target.shadowMap.type =
    quality.shadows === "basic" ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  // A changed shadow mode must take effect on the next render, not wait for a
  // light to become dirty.
  target.shadowMap.needsUpdate = true;
}

/**
 * The engine requires WebGL2 — no WebGL1 fallback (three.js dropped it in r163).
 * `antialias` is a **context-creation** attribute: a context created once on a
 * canvas cannot be re-requested with different attributes, so the quality preset
 * must decide it before the app canvas context exists (hence the boot probe).
 */
export function getWebGL2Context(
  canvas: HTMLCanvasElement,
  antialias = true,
): WebGL2RenderingContext | null {
  return canvas.getContext("webgl2", {
    antialias,
    alpha: false,
    powerPreference: "high-performance",
  }) as WebGL2RenderingContext | null;
}

export interface CreateRendererOptions {
  /** Cap the device pixel ratio to protect the frame budget. Overrides `quality`. */
  maxPixelRatio?: number;
  /** Capability-derived quality preset (see `capabilities.ts`). */
  quality?: QualityPreset;
}

function buildRenderer(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  options: CreateRendererOptions,
): RendererHandle {
  const quality = options.quality;
  const bootPreset: QualityPreset = quality ?? QUALITY_PRESETS.high;
  const maxPixelRatio = options.maxPixelRatio ?? bootPreset.maxPixelRatio;
  const antialias = quality?.antialias ?? true;

  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias, alpha: false });
  const devicePixelRatio = (): number =>
    (typeof globalThis.devicePixelRatio === "number" ? globalThis.devicePixelRatio : 1) || 1;
  applyRuntimeQuality(
    renderer,
    { ...bootPreset, maxPixelRatio },
    devicePixelRatio(),
  );

  // #APEX-83: ACES filmic tone mapping + sRGB output are the one colour pipeline on
  // every preset; the composer (HDR bloom + SMAA) is added only when the preset
  // enables post-FX, so a `low` device renders the scene directly. `OutputPass`
  // reads these renderer fields and applies them as the final pass (three r152+).
  const postfx = new PostFxStack(renderer, computePostFxConfig(bootPreset));
  renderer.toneMapping = ACES_TONE_MAPPING;
  renderer.outputColorSpace = SRGB_OUTPUT;
  renderer.toneMappingExposure = postfx.active.exposure;

  // The adaptive governor (#APEX-13) may step the preset down after boot; the
  // handle reports the preset actually in use, not the one requested at boot.
  let current = quality;

  return {
    domElement: canvas,
    get quality() {
      return current;
    },
    get info() {
      return renderer.info;
    },
    get raw() {
      return renderer;
    },
    get postFx() {
      return postfx.active;
    },
    postFxPasses() {
      return postfx.passNames();
    },
    render(scene, camera) {
      postfx.render(scene, camera);
    },
    setFocusDistance(metres) {
      postfx.setFocusDistance(metres);
    },
    setMotionBlurScale(scale) {
      postfx.setMotionBlurScale(scale);
    },
    setGradeLook(look) {
      postfx.setGradeLook(look);
    },
    setSize(width, height) {
      renderer.setSize(width, height, false);
      postfx.setSize(width, height);
    },
    setQuality(next) {
      current = next;
      applyRuntimeQuality(renderer, next, devicePixelRatio());
      const config = computePostFxConfig(next);
      renderer.toneMappingExposure = config.exposure;
      postfx.setConfig(config);
    },
    dispose() {
      postfx.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type CreateRendererResult =
  | { ok: true; renderer: RendererHandle }
  | { ok: false; error: string };

/**
 * Non-throwing renderer factory for the boot path: a browser with no WebGL2 (or a
 * context that fails to initialize) yields `{ ok: false }` so `main.ts` can show
 * the graceful fallback screen instead of leaving a black canvas.
 */
export function tryCreateRenderer(
  canvas: HTMLCanvasElement,
  options: CreateRendererOptions = {},
): CreateRendererResult {
  const antialias = options.quality?.antialias ?? true;
  let context: WebGL2RenderingContext | null = null;
  try {
    context = getWebGL2Context(canvas, antialias);
  } catch (error) {
    return { ok: false, error: `WebGL2 context creation threw: ${String(error)}` };
  }
  if (!context) {
    return { ok: false, error: "The canvas could not create a WebGL2 context." };
  }
  try {
    return { ok: true, renderer: buildRenderer(canvas, context, options) };
  } catch (error) {
    return { ok: false, error: `WebGL2 renderer construction failed: ${String(error)}` };
  }
}

/**
 * Create the renderer or throw. Kept for callers that require a context; the
 * browser boot path uses `tryCreateRenderer` for graceful degradation.
 */
export function createRenderer(
  canvas: HTMLCanvasElement,
  options: CreateRendererOptions = {},
): RendererHandle {
  const result = tryCreateRenderer(canvas, options);
  if (!result.ok) {
    throw new Error(`Apex Rally needs a WebGL2 context: ${result.error}`);
  }
  return result.renderer;
}

/** Default preset settings, re-exported for callers/tests. */
export { QUALITY_PRESETS };
