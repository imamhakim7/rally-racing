/**
 * Runtime visual-asset application (#APEX-65).
 *
 * The pipeline emits hashed models + KTX2 ground/sky textures + an SVG UI logo.
 * This module is the pure, headless-testable "skin" that binds those assets onto
 * the placeholder scene once they arrive, so the procedural art is replaced in
 * place without disturbing the geometry the gameplay already drives.
 *
 * Every binding is a no-op when the asset failed to load (`null`), which keeps the
 * procedural fallback (and therefore a playable race) intact on a bad fetch.
 */
import * as THREE from "three";
import type { StageWorld, SurfaceType } from "../stage/types";

/** The authored stage surfaces the pack ships a ground texture for (one each). */
export const GROUND_SURFACES: readonly SurfaceType[] = [
  "tarmac",
  "gravel",
  "dirt",
  "grass",
  "water",
  "sand",
  "snow",
  "mud",
];

export type GroundTextures = Partial<Record<SurfaceType, THREE.Texture>>;

/** Configure a tiled, sRGB ground texture in place (idempotent). */
export function configureGroundTexture(texture: THREE.Texture, repeat = 32): THREE.Texture {
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(repeat, repeat);
  texture.needsUpdate = true;
  if (!texture.name) texture.name = "ground";
  return texture;
}

/** Bind a ground texture to a standard material's base-colour map. */
export function bindGroundTexture(
  material: THREE.MeshStandardMaterial,
  texture: THREE.Texture,
  repeat = 32,
): void {
  configureGroundTexture(texture, repeat);
  material.map = texture;
  material.needsUpdate = true;
}

/**
 * Skin a built world with its biome ground textures: the terrain's own surface and
 * the road's asphalt. The road is always bound to the **tarmac** texture (grey
 * asphalt) so the driving surface reads as a road in every biome; the terrain keeps
 * its authored surface texture, which stays the dirt/grass/sand/snow "shoulder"
 * around the ribbon (the REWORK "ROAD IDENTITY" fix). Vertex colours (per-surface
 * tint + ridge gradient) are preserved — the texture multiplies them, adding the
 * noise/material detail. Returns the number of distinct textures bound (up to 2).
 */
export function skinWorldGround(world: StageWorld, ground: GroundTextures): number {
  const bound = new Set<string>();
  const terrainSurface = world.terrain.surface;
  const terrainTexture = ground[terrainSurface];
  const roadTexture = ground.tarmac;
  if (terrainTexture) {
    bindGroundTexture(world.terrain.mesh.material as THREE.MeshStandardMaterial, terrainTexture, 48);
    bound.add(terrainSurface);
  }
  if (roadTexture) {
    // A terrain surface that is also tarmac would otherwise bind the same Texture
    // instance twice with two different `repeat`s (48 then 40, last write wins).
    // Clone so the road tiles independently of the terrain.
    const material = terrainSurface === "tarmac" ? roadTexture.clone() : roadTexture;
    bindGroundTexture(world.road.material as THREE.MeshStandardMaterial, material, 40);
    bound.add("tarmac");
  }
  return bound.size;
}

/**
 * A fog-immune, unlit cloud billow layer for the sky treatment. The sky rig still
 * owns `scene.background`/`fog`; this only adds a soft overhead layer from the
 * `clouds` texture so the sky asset is genuinely drawn, not just shipped.
 */
export function createCloudLayer(clouds: THREE.Texture, size = 1400, height = 150): THREE.Mesh {
  configureGroundTexture(clouds, 3);
  const material = new THREE.MeshBasicMaterial({
    map: clouds,
    transparent: true,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = height;
  mesh.name = "clouds";
  mesh.matrixAutoUpdate = true;
  return mesh;
}

/**
 * Inject the raster-free SVG wordmark over the menu + loading text headers. Pure
 * DOM decoration: it prepends an `<img class="apex-logo">` (built from nodes, no
 * `innerHTML`, keeping the XSS-safe invariant) into each shell that is currently
 * mounted, and returns how many were updated. `null` URL ⇒ no-op.
 */
export function injectLogoImage(logoUrl: string | null, doc: Document): number {
  if (!logoUrl) return 0;
  let placed = 0;
  for (const host of doc.querySelectorAll(".apex-loading__panel, .apex-menu__hero")) {
    if (host.querySelector("img.apex-logo")) continue;
    const img = doc.createElement("img");
    img.className = "apex-logo";
    img.src = logoUrl;
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    host.prepend(img);
    placed += 1;
  }
  return placed;
}
