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
   *  Cheap when called from the update loop; respects the configured interval.
   *  `carRoot` is hidden for the capture BY IDENTITY — one visibility flip of
   *  the root (three skips an invisible subtree), not a name-prefix scan that
   *  silently captures a renamed part (#APEX-87 review A1/A2). */
  update(
    frame: number,
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    worldPos: THREE.Vector3,
    carRoot?: THREE.Object3D | null,
  ): void;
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
  const interval = cfg.reflectionEvery; // table-driven (#APEX-87 review R1)
  const attached = new Set<THREE.Material>();

  return {
    target,
    update(frame, renderer, scene, worldPos, carRoot) {
      if (frame % interval !== 0) return;
      // Lift the rig above the car's roof (~1.6m) so the cube captures the sky
      // and trees, not the asphalt.
      camera.position.set(worldPos.x, worldPos.y + 1.6, worldPos.z);
      let restored: (() => void) | null = null;
      if (carRoot) {
        // One flip on the root: three's projectObject early-returns on an
        // invisible parent, so the whole car (body, wheels, glass, lights) is
        // out of the capture with a name-independent guarantee.
        const wasVisible = carRoot.visible;
        carRoot.visible = false;
        restored = () => {
          carRoot.visible = wasVisible;
        };
      } else {
        // Fallback (no root supplied, e.g. an older caller): hide any mesh whose
        // name carries the car prefix. Weaker than the root flip and kept only
        // for compatibility — callers should pass carRoot.
        const hidden: THREE.Object3D[] = [];
        scene.traverse((o) => {
          if ((o as THREE.Mesh).isMesh && o.name.startsWith("car-")) {
            if ((o as THREE.Mesh).visible) {
              hidden.push(o);
              (o as THREE.Mesh).visible = false;
            }
          }
        });
        restored = () => {
          for (const o of hidden) (o as THREE.Mesh).visible = true;
        };
      }
      try {
        camera.update(renderer, scene);
      } finally {
        restored?.();
      }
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
