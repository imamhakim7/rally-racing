/**
 * Player rally car composed over the resolved `StageWorld` (#APEX-45).
 *
 * The default route's stage scene is a static inspection scene: this module is the
 * one piece that makes it playable. It reuses the existing stack rather than
 * rebuilding it — `buildCarMesh` for appearance, `Vehicle` (#APEX-2) for the fixed
 * -timestep physics, `physicsSurfaceAt` (#APEX-28/#APEX-42) for the authored,
 * weather-scaled grip and `StageWorld.containment` (#APEX-28) for the soft ribbon
 * barrier — and adds a chase camera that trails the car.
 *
 * It implements the stage scene's `StagePlayer` port, so `createStageScene` drives
 * it on the same fixed step as everything else and rebuilds it on a stage swap.
 * The car is placed (and the camera attached) at construction, so it is on screen
 * before the first fixed step.
 */
import * as THREE from "three";
import type { Surface } from "../physics/surface";
import {
  NEUTRAL_INPUT,
  Vehicle,
  type VehicleInput,
  type VehicleTelemetry,
} from "../physics/vehicle";
import { clamp } from "../physics/util";
import { physicsSurfaceAt } from "../ai/surface";
import type { StagePlayer, StagePlayerContext } from "../stage/scene";
import { buildCarMesh } from "./carMesh";

export interface PlayerCarOptions {
  /**
   * Pulls the latest driver command each fixed step (e.g. `() => input.read()`).
   * When omitted the car is inert until `setInput` is called — the deterministic
   * test path.
   */
  input?: () => VehicleInput;
  /** Car body colour (defaults to the shared rally red). */
  color?: number;
}

export interface PlayerCar extends StagePlayer {
  readonly vehicle: Vehicle;
  /** The car's three.js group (positioned in world space). */
  readonly mesh: THREE.Group;
  /** Physics surface under the car as of the last step. */
  readonly surface: Surface;
  /** Arc-length fraction of the car's last projection onto the centreline. */
  readonly progress: number;
  telemetry(): VehicleTelemetry;
  /** Deterministic command override; ignored when an `input` source is wired. */
  setInput(input: VehicleInput): void;
  /** Interpolated world position of the car (for tooling/HUD, #APEX-47). */
  position(): { x: number; z: number };
  /** Current ground speed in km/h (for the race HUD telemetry, #APEX-46). */
  speedKmh(): number;
  /**
   * Teleport the car to a world pose with zero velocity (#APEX-46 evidence/tooling
   * hook). Used to set a starting pose; the car still crosses gates by driving.
   */
  place(x: number, z: number, yaw?: number): void;
  /** Return to the start pose (start line, zero velocity, camera attached). */
  reset(): void;
}

/** Chase camera expressed in the car's local frame: above and behind. */
const CAMERA_OFFSET = new THREE.Vector3(0, 4.5, -10);
/** How far ahead of the car the camera aims (m). */
const CAMERA_LOOK_AHEAD = 7;
/** Camera aim height above the road (m). */
const CAMERA_LOOK_HEIGHT = 1.2;

interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function disposeObject(root: THREE.Object3D): void {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (Array.isArray(material)) {
      for (const entry of material) entry.dispose();
    } else if (material) {
      material.dispose();
    }
  });
}

export function createPlayerCar(
  context: StagePlayerContext,
  options: PlayerCarOptions = {},
): PlayerCar {
  const { scene, camera, world, circuit, spline, weather } = context;
  const vehicle = new Vehicle();
  const mesh = buildCarMesh(options.color);
  scene.add(mesh);

  // Start pose: authored start position/heading, ground height from the centreline.
  const startX = circuit.start.position[0];
  const startZ = circuit.start.position[2];
  const startYaw = (circuit.start.headingDeg * Math.PI) / 180;

  const roadY = (t: number): number => spline.sampleAtT(clamp(t, 0, 1)).position.y;

  let heldInput: VehicleInput = { ...NEUTRAL_INPUT };
  let currentSurface: Surface = physicsSurfaceAt(circuit, 0, weather());
  let progress = 0;
  let telemetry: VehicleTelemetry = vehicle.telemetry();
  let previous: Pose = { x: startX, y: roadY(0), z: startZ, yaw: startYaw };
  let current: Pose = { ...previous };
  let disposed = false;

  const offset = new THREE.Vector3();
  const target = new THREE.Vector3();

  function applyCar(pose: Pose): void {
    mesh.position.set(pose.x, pose.y, pose.z);
    mesh.rotation.y = pose.yaw;
  }

  function applyCamera(pose: Pose): void {
    offset.copy(CAMERA_OFFSET).applyAxisAngle(new THREE.Vector3(0, 1, 0), pose.yaw);
    camera.position.set(pose.x + offset.x, pose.y + offset.y, pose.z + offset.z);
    target.set(
      pose.x + Math.sin(pose.yaw) * CAMERA_LOOK_AHEAD,
      pose.y + CAMERA_LOOK_HEIGHT,
      pose.z + Math.cos(pose.yaw) * CAMERA_LOOK_AHEAD,
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }

  function place(pose: Pose): void {
    applyCar(pose);
    applyCamera(pose);
  }

  function placeAt(x: number, z: number, yaw: number): void {
    vehicle.reset({ x, z, yaw });
    progress = world.containment.project(x, z).t;
    currentSurface = physicsSurfaceAt(circuit, progress, weather());
    telemetry = vehicle.telemetry();
    previous = { x, y: roadY(progress), z, yaw };
    current = { ...previous };
    place(current);
  }

  function reset(): void {
    placeAt(startX, startZ, startYaw);
  }

  reset();

  return {
    vehicle,
    mesh,
    get surface() {
      return currentSurface;
    },
    get progress() {
      return progress;
    },
    telemetry() {
      return telemetry;
    },
    setInput(input) {
      heldInput = { ...input };
    },
    position() {
      return { x: current.x, z: current.z };
    },
    speedKmh() {
      return telemetry.speedKmh;
    },
    place(x, z, yaw = 0) {
      placeAt(x, z, yaw);
    },
    reset,
    update(dt) {
      if (disposed) return;
      // Freeze the pre-step pose so `interpolate` renders a smooth path even
      // though the physics is discrete (the engine's fixed-timestep contract).
      previous = { ...current };

      const state = vehicle.getState();
      const projection = world.containment.project(state.x, state.z);
      currentSurface = physicsSurfaceAt(circuit, projection.t, weather());

      const input = options.input ? options.input() : heldInput;
      vehicle.step(input, dt, currentSurface);
      // Soft roadside barrier: pull a car that ran wide back onto the corridor and
      // damp it, exactly as the CPU field does (#APEX-28).
      world.containment.apply(vehicle);

      const next = vehicle.getState();
      progress = world.containment.project(next.x, next.z).t;
      current = { x: next.x, y: roadY(progress), z: next.z, yaw: next.yaw };
      telemetry = vehicle.telemetry();
      place(current);
    },
    interpolate(alpha) {
      if (disposed) return;
      const t = clamp(alpha, 0, 1);
      const pose: Pose = {
        x: lerp(previous.x, current.x, t),
        y: lerp(previous.y, current.y, t),
        z: lerp(previous.z, current.z, t),
        yaw: lerp(previous.yaw, current.yaw, t),
      };
      place(pose);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      scene.remove(mesh);
      disposeObject(mesh);
    },
  };
}
