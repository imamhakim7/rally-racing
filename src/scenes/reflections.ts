/**
 * Cube-camera reflection rig (#APEX-87).
 *
 * Browser translation of "rays from the car paint to the trees": one small
 * CubeCamera orbiting just above the car, re-rendered every N frames (default
 * 6 → ~10Hz at 60fps). The rendered cubemap is assigned to the paint's `envMap`
 * so the clearcoat reads the trees and sky *behind* the car, not a static PMREM
 * room. The car itself is hidden from its own capture (`visible = false` during
 * the pass) so no ghost geometry leaks.
 *
 * At `low` no rig is built (the PMREM room env stays). At `medium` a 128 cube
 * updates every 12 frames; at `high` 256 every 6.
 */
import * as THREE from "three";
import { aaaConfigFor } from "../engine/aaa-config";
import type { QualityPresetId } from "../engine/capabilities";

export interface ReflectionRig {
  readonly target: THREE.WebGLCubeRenderTarget | null;
  /** Re-render the cube (car hidden) and assign to each material's `envMap`.
   *  Cheap when called from the update loop; respects the configured interval. */
  update(frame: number, renderer: THREE.WebGLRenderer, scene: THREE.Scene, worldPos: THREE.Vector3): void;
  /** Hook into a body material so it reads this rig's envMap. */
  attachTo(material: THREE.Material): void;
  dispose(): void;
}

export function createReflectionRig(
  quality: QualityPresetId,
): ReflectionRig {
  const cfg = aaaConfigFor(quality);
  if (cfg.reflectionProbes === 0 || typeof THREE.WebGLCubeRenderTarget !== "function") {
    return {
      target: null,
      update() {},
      attachTo() {},
      dispose() {},
    };
  }
  const res = Math.max(64, cfg.reflectionResolution);
  const target = new THREE.WebGLCubeRenderTarget(res, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  const camera = new THREE.CubeCamera(0.4, 200, target);
  const interval = quality === "high" ? 6 : 12;
  const attached = new Set<THREE.Material>();

  return {
    target,
    update(frame, renderer, scene, worldPos) {
      if (frame % interval !== 0) return;
      // Lift the rig above the car's roof (~1.6m) so the cube captures the sky
      // and trees, not the asphalt.
      camera.position.set(worldPos.x, worldPos.y + 1.6, worldPos.z);
      const carGroup = (camera.parent ?? scene) as THREE.Object3D;
      // Hide the player car during capture so it doesn't bake into its own env.
      const hidden: THREE.Object3D[] = [];
      carGroup.traverse((o) => {
        if ((o as THREE.Mesh).isMesh && o.name.startsWith("car-")) {
          if ((o as THREE.Mesh).visible) {
            hidden.push(o);
            (o as THREE.Mesh).visible = false;
          }
        }
      });
      camera.update(renderer, scene);
      for (const o of hidden) (o as THREE.Mesh).visible = true;
    },
    attachTo(material) {
      if (attached.has(material)) return;
      attached.add(material);
      const anyMat = material as { envMap?: THREE.Texture; needsUpdate?: boolean };
      anyMat.envMap = target.texture;
      anyMat.needsUpdate = true;
    },
    dispose() {
      target.dispose();
      attached.clear();
    },
  };
}
