/**
 * Race vs CPU scene (#APEX-63).
 *
 * Renders #APEX-4's road, the player car (#APEX-45) and N CPU cars on the one
 * world, with a chase camera that stays on the player. It does **not** step the
 * cars itself: the pure `RaceVsCpuController` owns the player `Vehicle` and the
 * CPU field, and this scene only advances the controller on its own fixed step
 * and interpolates the meshes between samples (the same split `update`/`interpolate`
 * contract as `AiRaceScene`). The player and CPU therefore never disagree.
 */
import * as THREE from "three";
import type { SceneHandle } from "../engine/scene";
import { clamp } from "../physics/util";
import type { Vehicle } from "../physics/vehicle";
import {
  cameraMotion,
  shakeOffset,
  FULL_MOTION,
  type CameraMotion,
  type MotionPolicy,
} from "../engine/motion";
import { buildStageWorld, disposeStageWorld } from "../stage/world";
import { createSkyRig, type SkyRig } from "../stage/sky";
import type { StageCircuit, StageWorld } from "../stage/types";
import { toRaceGates } from "../stage/race-adapter";
import { aaaConfigFor } from "../engine/aaa-config";
import type { QualityPresetId } from "../engine/capabilities";
import { buildCarMesh } from "./carMesh";
import { createRaceVsCpuController, type RaceVsCpuController } from "../race/raceVsCpu";

export interface RaceVsCpuSceneOptions {
  seed?: number;
  opponentCount?: number;
  tier?: Parameters<typeof createRaceVsCpuController>[0]["tier"];
  playerName?: string;
  /** Pulls the latest player command each step (wired to the InputManager). */
  input?: Parameters<typeof createRaceVsCpuController>[0]["input"];
  motion?: MotionPolicy;
  /** #APEX-87 R3: the resolved quality preset decides the car-glass cost via
   *  the AAA table (`carGlassTransmission`) — the one writer. Omitting it gets
   *  the CHEAP default (transmission 0), never the expensive pass by accident. */
  quality?: QualityPresetId;
}

export interface RaceVsCpuScene extends SceneHandle {
  readonly controller: RaceVsCpuController;
  readonly world: StageWorld;
  readonly sky: SkyRig;
  readonly playerVehicle: Vehicle;
  readonly playerMesh: THREE.Group;
  /**
   * Hero-car skin targets (#APEX-78): the player mesh followed by every CPU mesh,
   * in the same order `applyVisuals()` tints them. Exposed so the shared visual
   * binding in `main.ts` can upgrade the live vs-CPU field the instant it exists,
   * exactly as `AiRaceScene.carMeshes` does for the attract-mode race.
   */
  readonly carMeshes: readonly THREE.Group[];
}

const COLORS = [0x38bdf8, 0xf2c94c, 0x5fbf7f, 0xc084fc, 0xfb923c, 0xf472b6, 0x2dd4bf, 0xfbbf24];
const PLAYER_COLOR = 0xd23c3c;

interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function createRaceVsCpuScene(
  circuit: StageCircuit,
  options: RaceVsCpuSceneOptions = {},
): RaceVsCpuScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e13);
  scene.fog = new THREE.Fog(0x0b0e13, 90, 360);

  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 3000);
  const sky = createSkyRig(scene, { shadowMapSize: 1024 });
  const world = buildStageWorld(circuit);
  scene.add(world.group);

  const controller = createRaceVsCpuController({
    circuit,
    seed: options.seed ?? 1,
    opponentCount: options.opponentCount,
    tier: options.tier ?? "normal",
    playerName: options.playerName,
    gates: toRaceGates(world.gates),
    input: options.input,
    weather: world.circuit.weather,
  });

  // #APEX-87 R3: glass cost comes from the AAA preset table (the one writer).
  // This is the shipped playable Race-vs-CPU route: with the old 0.3 carMesh
  // default it armed three.js' transmission pass even at `low` (reviewer R3:
  // the scene-wide zero-transmission invariant covered only the player car).
  // No preset supplied means no transmission — the expensive pass is opt-in.
  const glassTransmission = options.quality
    ? aaaConfigFor(options.quality).carGlassTransmission
    : 0;

  const playerMesh = buildCarMesh({ color: PLAYER_COLOR, transmission: glassTransmission });
  scene.add(playerMesh);

  const cpuMeshes = controller.drivers.map((_, i) => {
    const mesh = buildCarMesh({
      color: COLORS[i % COLORS.length]!,
      transmission: glassTransmission,
    });
    scene.add(mesh);
    return mesh;
  });

  const playerPose = (): Pose => {
    const s = controller.playerVehicle.getState();
    return { x: s.x, y: world.containment.project(s.x, s.z).position.y, z: s.z, yaw: s.yaw };
  };
  const cpuPose = (driver: (typeof controller.drivers)[number]): Pose => {
    const s = driver.vehicle.getState();
    return { x: s.x, y: world.containment.project(s.x, s.z).position.y, z: s.z, yaw: s.yaw };
  };

  let playerPrev: Pose = playerPose();
  let playerCurr: Pose = { ...playerPrev };
  let cpuPrev: Pose[] = controller.drivers.map(cpuPose);
  let cpuCurr: Pose[] = cpuPrev.map((p) => ({ ...p }));

  function placePlayerMesh(pose: Pose): void {
    playerMesh.position.set(pose.x, pose.y, pose.z);
    playerMesh.rotation.y = pose.yaw;
  }

  function placeCpuMesh(i: number, pose: Pose): void {
    cpuMeshes[i]?.position.set(pose.x, pose.y, pose.z);
    cpuMeshes[i]?.rotation.set(0, pose.yaw, 0);
  }

  const policy = options.motion ?? FULL_MOTION;
  let effects: CameraMotion = { shake: 0, blur: 0 };
  let disposed = false;

  function applyChaseCamera(pose: Pose): void {
    const offset = new THREE.Vector3(0, 4.5, -10).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      pose.yaw,
    );
    camera.position.set(pose.x + offset.x, pose.y + offset.y, pose.z + offset.z);
    camera.lookAt(
      pose.x + Math.sin(pose.yaw) * 7,
      pose.y + 1.2,
      pose.z + Math.cos(pose.yaw) * 7,
    );
    const s = controller.playerVehicle.getState();
    effects = cameraMotion(policy, clamp(Math.hypot(s.vLong, s.vLat) / 45, 0, 1));
    const shake = shakeOffset(0, effects.shake);
    camera.position.x += shake.x;
    camera.position.y += shake.y;
  }

  placePlayerMesh(playerCurr);
  controller.drivers.forEach((_, i) => placeCpuMesh(i, cpuCurr[i]!));
  applyChaseCamera(playerCurr);

  return {
    scene,
    camera,
    controller,
    world,
    sky,
    get playerVehicle() {
      return controller.playerVehicle;
    },
    get playerMesh() {
      return playerMesh;
    },
    carMeshes: [playerMesh, ...cpuMeshes],
    update(dt) {
      if (disposed) return;
      controller.update(dt);

      playerPrev = { ...playerCurr };
      playerCurr = playerPose();
      cpuPrev = cpuCurr.map((p) => ({ ...p }));
      cpuCurr = controller.drivers.map(cpuPose);
    },
    interpolate(alpha) {
      if (disposed) return;
      const t = clamp(alpha, 0, 1);
      placePlayerMesh({
        x: lerp(playerPrev.x, playerCurr.x, t),
        y: lerp(playerPrev.y, playerCurr.y, t),
        z: lerp(playerPrev.z, playerCurr.z, t),
        yaw: lerp(playerPrev.yaw, playerCurr.yaw, t),
      });
      for (let i = 0; i < cpuMeshes.length; i += 1) {
        const a = cpuPrev[i];
        const b = cpuCurr[i];
        if (!a || !b) continue;
        placeCpuMesh(i, {
          x: lerp(a.x, b.x, t),
          y: lerp(a.y, b.y, t),
          z: lerp(a.z, b.z, t),
          yaw: lerp(a.yaw, b.yaw, t),
        });
      }
      applyChaseCamera({
        x: lerp(playerPrev.x, playerCurr.x, t),
        y: lerp(playerPrev.y, playerCurr.y, t),
        z: lerp(playerPrev.z, playerCurr.z, t),
        yaw: lerp(playerPrev.yaw, playerCurr.yaw, t),
      });
    },
    resize(width, height) {
      const w = width > 0 ? width : 1;
      const h = height > 0 ? height : 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeStageWorld(world);
      sky.dispose();
      for (const car of [playerMesh, ...cpuMeshes]) {
        car.traverse((object) => {
          const mesh = object as THREE.Mesh;
          mesh.geometry?.dispose();
          const material = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
          if (Array.isArray(material)) {
            for (const entry of material) entry.dispose();
          } else {
            material?.dispose();
          }
        });
      }
      scene.clear();
    },
  };
}
