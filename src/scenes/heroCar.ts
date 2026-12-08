/**
 * Hero-car asset skinning (#APEX-65).
 *
 * `buildCarMesh` (#APEX-2) is the readable boxy stand-in that initialises in sync
 * with the scene. When the real hero-car GLB arrives from the pipeline, this
 * module swaps the placeholder's children for a tinted clone of it, so the field
 * upgrades in place without disturbing the group's world transform (position /
 * yaw) that the scenes already drive. Until (or if never) the model arrives, the
 * boxy fallback stays — asset loading is never allowed to break a scene.
 */
import * as THREE from "three";

/** A palette shared with the race scenes so the field keeps its distinct colours. */
export const CAR_COLORS: readonly number[] = [0xd23c3c, 0x38bdf8, 0xf2c94c, 0x5fbf7f, 0xc084fc, 0xfb923c];

/** `userData` flag marking a car group that already carries the hero clone. */
const SKINNED_KEY = "apexHeroSkinned";

/**
 * Replace a `buildCarMesh` group's children with a tinted hero clone.
 *
 * Every mesh keeps its own **cloned** material: `Object3D.clone(true)` would share
 * material instances, so tinting one car would recolour every car in the field and
 * mutate the template. The tint is applied only to the hero material named `paint`,
 * so the livery turns with the car colour and the (single-material) model keeps its
 * finish metadata. Idempotent: a `stageScene` stage swap re-applies onto the same
 * group only when the placeholder has actually been rebuilt, so the hero geometry
 * (shared across clones by design) is never disposed a second time.
 *
 * Returns `false` when there is no hero model — the caller leaves the placeholder.
 */
export function skinCarWithHero(
  group: THREE.Object3D,
  template: THREE.Object3D,
  color: number,
): boolean {
  if ((group.userData as Record<string, unknown>)[SKINNED_KEY] === true) return true;

  const clone = template.clone(true);
  clone.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!(mesh as THREE.Mesh).isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const material = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (Array.isArray(material)) {
      (mesh as { material: THREE.Material | THREE.Material[] }).material = material.map((m) =>
        tintMaterial(m, color),
      );
    } else if (material) {
      (mesh as { material: THREE.Material | THREE.Material[] }).material = tintMaterial(material, color);
    }
  });
  if (!clone.children.length) return false;

  for (const child of [...group.children]) {
    disposeObject(child);
    group.remove(child);
  }
  group.add(clone);
  (group.userData as Record<string, unknown>)[SKINNED_KEY] = true;
  return true;
}

/** Clone a material so the caller can tint it independently; tint only the `paint`. */
function tintMaterial(material: THREE.Material, color: number): THREE.Material {
  const cloned = material.clone();
  const std = cloned as THREE.MeshStandardMaterial;
  if (cloned.name === "paint" && std.color) std.color.setHex(color);
  return cloned;
}

function disposeObject(object: THREE.Object3D): void {
  object.traverse((entry) => {
    const mesh = entry as THREE.Mesh;
    if ((mesh as THREE.Mesh).isMesh) mesh.geometry?.dispose();
    const material = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (Array.isArray(material)) {
      for (const item of material) item.dispose();
    } else {
      material?.dispose();
    }
  });
}
