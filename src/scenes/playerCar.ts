/**
 * Player rally car composed over a `StageWorld` (#APEX-45).
 *
 * One in-world `Vehicle` driven by the shared input manager (or a deterministic
 * `setInput` override for tests), followed by the #APEX-83 drift-follow `CameraRig`.
 * The interpolation contract mirrors the engine's fixed timestep: physics advances
 * on `update(dt)` once per fixed step, and `interpolate(alpha)` renders a pose
 * between the last and current step so the car reads smooth independent of frame
 * rate.
 */
import * as THREE from "three";
import type { Surface } from "../physics/surface";
import type { VehicleState } from "../physics/vehicle";
import {
  NEUTRAL_INPUT,
  Vehicle,
  type VehicleInput,
  type VehicleTelemetry,
} from "../physics/vehicle";
import { clamp } from "../physics/util";
import { physicsSurfaceAt } from "../ai/surface";
import type { DriveCarry, StagePlayer, StagePlayerContext } from "../stage/scene";
import type { MotionPolicy } from "../engine/motion";
import type { QualityPresetId } from "../engine/capabilities";
import { aaaConfigFor } from "../engine/aaa-config";
import { CameraRig } from "./cameraRig";
import { buildCarMesh } from "./carMesh";
import { createSmokeSystem } from "./smoke";
import { createReflectionRig, type ReflectionRig } from "./reflections";

export interface PlayerCarOptions {
  /**
   * Pulls the latest driver command each fixed step (e.g. `() => input.read()`).
   * When omitted the car is inert until `setInput` is called — the deterministic
   * test path.
   */
  input?: () => VehicleInput;
  /** Car body colour (defaults to the shared rally red). */
  color?: number;
  /** Camera motion policy (#APEX-83); reduced motion disables the drift/FOV/roll. */
  motion?: MotionPolicy;
  /**
   * #APEX-87: the quality preset drives the AAA feature set on this car —
   * PBR clearcoat, vertex-baked AO, smoke, cube-camera reflections, wheel spin/
   * steer animation. When absent the car is built on the legacy mid-fidelity
   * path (no smoke, no reflections) to preserve the #APEX-45 static-scene tests.
   */
  quality?: QualityPresetId;
  /** The renderer (only needed when `quality != low` and the reflection rig runs). */
  renderer?: THREE.WebGLRenderer;
}

export interface PlayerCar extends StagePlayer {
  /** #APEX-87 review C1: the concrete player ALWAYS implements the carry —
   *  the base interface keeps it optional for legacy/thin handles. */
  driveSnapshot(): DriveCarry;
  restoreDrive(carry: DriveCarry): void;
  readonly vehicle: Vehicle;
  /** The car's three.js group (positioned in world space). */
  readonly mesh: THREE.Group;
  /** The drift-follow chase camera rig (#APEX-83). */
  readonly cameraRig: CameraRig;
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
  // #APEX-87: when a quality preset is supplied, build the car with PBR clearcoat,
  // vertex-baked AO and headlight emissives; otherwise keep the legacy stand-in
  // so the #APEX-45 static-scene tests see the same mesh shape.
  const aaa = options.quality ? aaaConfigFor(options.quality) : null;
  const mesh = options.quality
    ? buildCarMesh({
        color: options.color ?? 0xd23c3c,
        maxTriangles: aaa?.carBodyTriangles ?? 4000,
        pbr: (aaa?.carClearcoat ?? 0) > 0,
        bakeVertexAO: aaa?.carVertexAO ?? false,
        headlightEmissive: options.quality === "low" ? 0 : 0.8,
        // #APEX-87 R1/R3: the preset writer is the ONLY place transmission is
        // decided; `low` is 0, so the rebuilt car on a runtime step-down drops
        // three.js' transmission pass with it (buildPlayer() runs from
        // StageScene.setQuality, so this line IS the step-down path). R3: the
        // no-profile fallback is 0, not the old 0.3 — a caller cannot arm the
        // pass by accident on any path.
        transmission: aaa?.carGlassTransmission ?? 0,
      })
    : buildCarMesh(options.color);
  scene.add(mesh);
  // #APEX-83: the chase camera is a drift-follow rig (yaw lags the car, speed/drift
  // FOV kick, weight-transfer roll) gated by the motion policy.
  const rig = new CameraRig(camera, { motion: options.motion });

  // #APEX-87: tire-smoke system on `medium`/`high`, emitted from wheel-slip.
  const smoke = options.quality ? createSmokeSystem({
    quality: options.quality,
    emitWorld: () => {
      // Emit from each rear wheel, in world space, with the current pose.
      const wheels = (mesh.userData.wheels as THREE.Group[] | undefined) ?? [];
      return wheels.filter((w) => w.userData.wheelKind === "b").map((w) => {
        const v = new THREE.Vector3();
        w.getWorldPosition(v);
        return { x: v.x, y: v.y, z: v.z };
      });
    },
  }) : null;
  if (smoke?.mesh) scene.add(smoke.mesh);

  // #APEX-87: cube-camera reflection rig — attaches the cubemap to every body
  // material so the clearcoat reflects the trees and sky behind the car.
  let reflections: ReflectionRig | null = null;
  if (options.quality && options.renderer) {
    const rig = createReflectionRig(options.quality);
    reflections = rig;
    if (rig.target) {
      mesh.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(m)) for (const one of m) rig.attachTo(one);
        else if (m) rig.attachTo(m);
      });
    }
  }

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
  let wheelSpin = 0;
  let frame = 0;
  const reflectionPos = new THREE.Vector3();
  const wheels = (mesh.userData.wheels as THREE.Group[] | undefined) ?? [];
  let frontWheelSign = 1;

  function applyCar(pose: Pose): void {
    mesh.position.set(pose.x, pose.y, pose.z);
    mesh.rotation.y = pose.yaw;
  }

  function applyWheels(input: VehicleInput): void {
    // #APEX-87: front wheels steer; all wheels roll on current velocity.
    for (const w of wheels) {
      const isFront = w.userData.wheelKind === "f";
      const yawOffset = isFront ? input.steer * 0.55 * frontWheelSign : 0;
      // Steer group: the visible steering rotation lives around the wheel's local
      // y (we use a child group so rolling doesn't fight yaw).
      w.rotation.y = yawOffset;
      // Rolling about local z (cylinder is along local x after build).
      for (const child of w.children) child.rotation.x = wheelSpin;
    }
  }

  function placeAt(
    x: number,
    z: number,
    yaw: number,
    velocity?: { vLong: number; vLat: number; yawRate: number },
  ): void {
    vehicle.reset({ x, z, yaw });
    // #APEX-87 review C1: a quality rebuild restores the pose WITH the car's
    // velocities — the plain place()/reset() hooks zero them, this does not.
    if (velocity) vehicle.setState(velocity);
    progress = world.containment.project(x, z).t;
    currentSurface = physicsSurfaceAt(circuit, progress, weather());
    telemetry = vehicle.telemetry();
    previous = { x, y: roadY(progress), z, yaw };
    current = { ...previous };
    applyCar(current);
    rig.snap(current);
  }

  function reset(): void {
    placeAt(startX, startZ, startYaw);
  }

  reset();

  return {
    vehicle,
    mesh,
    cameraRig: rig,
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
    driveSnapshot() {
      // `getState()` is already a defensive copy (vehicle.ts).
      return { vehicle: vehicle.getState() } satisfies { vehicle: VehicleState };
    },
    restoreDrive(carry) {
      // Trust boundary: the scene round-trips an opaque token that came from
      // THIS implementation; validate the shape rather than indexing blind.
      const s = carry as { vehicle?: Partial<VehicleState> } | null | undefined;
      const v = s?.vehicle;
      if (
        !v ||
        ![v.x, v.z, v.yaw, v.vLong, v.vLat, v.yawRate].every((n) => Number.isFinite(n))
      ) {
        return; // fall back to the fresh start pose rather than teleporting to NaN
      }
      placeAt(v.x!, v.z!, v.yaw!, { vLong: v.vLong!, vLat: v.vLat!, yawRate: v.yawRate! });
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
      applyCar(current);
      // #APEX-83: advance the drift-follow camera on the same fixed step.
      rig.step(current, telemetry, dt);
      // #APEX-87: wheel animation + smoke emission + reflection cube update.
      const speedMs = telemetry.speedKmh / 3.6;
      wheelSpin += (speedMs / 0.42) * dt; // tyre radius ≈ 0.42 m
      applyWheels(input);
      if (smoke) {
        const slip = Math.min(1, Math.abs(telemetry.slipAngle ?? 0) * 1.4);
        smoke.emit(slip);
        smoke.step(dt);
      }
      if (reflections && options.renderer) {
        frame += 1;
        // Reuse one vector across steps (#APEX-87 review A3: the chase rig ran
        // in the fixed-step loop; per-step allocation churned under load).
        reflectionPos.set(current.x, current.y, current.z);
        reflections.update(frame, options.renderer, scene, reflectionPos, mesh);
      }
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
      applyCar(pose);
      rig.positionAt(pose);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      smoke?.dispose();
      if (smoke?.mesh) scene.remove(smoke.mesh);
      if (options.renderer) reflections?.dispose();
      scene.remove(mesh);
      disposeObject(mesh);
    },
  };
}
