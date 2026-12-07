/**
 * Runtime asset loader (#APEX-65).
 *
 * The #APEX-6 pipeline emits a content-addressed `manifest.json` plus hashed
 * models/textures/audio under `/assets/`. This module is the runtime bridge that
 * loads the *visual* half of that manifest — the hero-car GLBs, the biome ground +
 * sky KTX2 textures and the raster-free SVG UI art — which the audio loader
 * (#APEX-17) already covers for sound.
 *
 * Everything is loaded from the app origin (`base`, default `document.baseURI`)
 * through a manifest lookup, never from a hard-coded CDN. The three.js loaders
 * here decode meshopt geometry and Basis/KTX2 textures at runtime; a failure on
 * any single asset resolves to `null` so the procedural fallback art stays on
 * screen rather than breaking the race.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { resolveAudioUrl } from "../audio/assets";

/** A manifest row (subset reused by the audio bridge, #APEX-17). */
export interface AssetRecord {
  logicalName: string;
  url: string;
  kind: string;
  contentType?: string;
  bytes?: number;
}

export interface AssetManifest {
  assets: AssetRecord[];
}

/** Resolve a manifest `/assets/...` URL against a base (sub-path safe). */
export function resolveAssetUrl(url: string, base: string | URL): string {
  return resolveAudioUrl(url, base);
}

export interface AssetResolver {
  /** Resolve a logical asset name to its absolute, content-addressed URL. */
  url(name: string): string | undefined;
}

/**
 * Build a logical-name → absolute-URL resolver from a parsed manifest. Pure and
 * headless-testable; returns `null` for a manifest with no files (a missing/inert
 * fetch must mean "no assets", not a crash).
 */
export function resolveAssetNames(manifest: AssetManifest | null, base: string | URL): AssetResolver {
  const byName = new Map<string, string>();
  if (manifest) {
    for (const asset of manifest.assets) byName.set(asset.logicalName, resolveAssetUrl(asset.url, base));
  }
  return {
    url(name) {
      return byName.get(name);
    },
  };
}

export interface AssetLoaderOptions {
  /** Absolute base to resolve manifest URLs against. Default `document.baseURI`. */
  base?: string | URL;
  /** Fetch JSON text for the manifest. Defaults to global `fetch`. */
  fetchJson?: (url: string) => Promise<unknown>;
  /** Raw WebGL renderer for KTX2 format support detection. */
  renderer?: { raw?: THREE.WebGLRenderer };
}

export interface RuntimeAssetLoader {
  readonly manifest: AssetManifest | null;
  resolve(name: string): string | undefined;
  /** Resolve the raster-free SVG UI art to an `<img>`-ready URL (or embed target). */
  svgUrl(name: string): string | undefined;
  /** Load a GLB model by logical name; `null` on failure. */
  loadModel(name: string): Promise<THREE.Object3D | null>;
  /** Load a KTX2/Basis texture by logical name; `null` on failure. */
  loadTexture(name: string): Promise<THREE.Texture | null>;
  dispose(): void;
}

const defaultBase = (): string | URL =>
  typeof document !== "undefined" ? document.baseURI : "http://localhost/";

/**
 * Fetch the manifest and prepare the three.js loaders. Model/texture loads are
 * lazy + cached: the caller requests the logical names it wants, and each failure
 * degrades to `null` (the procedural fallback remains). `fetchJson`/`base` are
 * injectable so the URL + manifest logic is unit-tested without a DOM.
 */
export async function createAssetLoader(options: AssetLoaderOptions = {}): Promise<RuntimeAssetLoader> {
  const fetchJson = options.fetchJson ?? defaultFetchJson;
  const base = options.base ?? defaultBase();
  const raw = options.renderer?.raw ?? null;

  let manifest: AssetManifest | null = null;
  try {
    const parsed = await fetchJson(resolveAssetUrl("assets/manifest.json", base));
    if (parsed && typeof parsed === "object" && Array.isArray((parsed as AssetManifest).assets)) {
      manifest = parsed as AssetManifest;
    }
  } catch {
    manifest = null;
  }
  const resolver = resolveAssetNames(manifest, base);

  const ktx2 = new KTX2Loader();
  // No `setTranscoderPath`: three.js loads the Basis transcoder from its own
  // `new URL(..., import.meta.url)` reference, which Vite content-hashes into
  // `dist/assets/` and marks immutable — no public/ mirror needed.
  if (raw) ktx2.detectSupport(raw);

  const gltf = new GLTFLoader();
  gltf.setMeshoptDecoder(MeshoptDecoder);
  gltf.setKTX2Loader(ktx2);

  const modelCache = new Map<string, Promise<THREE.Object3D | null>>();
  const textureCache = new Map<string, Promise<THREE.Texture | null>>();

  return {
    manifest,
    resolve(name) {
      return resolver.url(name);
    },
    svgUrl(name) {
      return resolver.url(name);
    },
    loadModel(name) {
      const url = resolver.url(name);
      if (!url) return Promise.resolve(null);
      let pending = modelCache.get(name);
      if (!pending) {
        pending = gltf
          .loadAsync(url)
          .then((gltfResult) => {
            if (gltfResult.scene) return gltfResult.scene;
            return gltfResult.scenes[0] ?? null;
          })
          .catch(() => null);
        modelCache.set(name, pending);
      }
      return pending;
    },
    loadTexture(name) {
      const url = resolver.url(name);
      if (!url) return Promise.resolve(null);
      let pending = textureCache.get(name);
      if (!pending) {
        pending = ktx2.loadAsync(url).catch(() => null);
        textureCache.set(name, pending);
      }
      return pending;
    },
    dispose() {
      modelCache.clear();
      textureCache.clear();
      ktx2.dispose();
    },
  };
}

async function defaultFetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`asset manifest ${url}: HTTP ${response.status}`);
  return response.json();
}
