/**
 * Shared rally chase camera (#APEX-83).
 *
 * The playable paths each hand-rolled a fixed-offset chase camera; this module
 * replaces the player-car one with a single projection that *sells* the car feel:
 *
 * - **Drift-follow** — the camera's facing direction lags the car body yaw while
 *   the tail is out, so a slide reads in frame instead of the camera hiding it.
 * - **Speed/drift FOV kick** — a squared speed ramp plus a drift bonus widens the
 *   lens so a fast, sliding corner feels faster.
 * - **Weight transfer** — the g-derived pitch/roll from `VehicleTelemetry` dives
 *   and rolls the camera, gated by the motion policy.
 *
 * The two knobs are pure (`driftYawLag`, `chaseFov`) so the *feel* is unit-tested
 * headlessly; `CameraRig` just positions a three.js camera from them.
 */
import * as THREE from "three";
import { FULL_MOTION, type MotionPolicy } from "../engine/motion";
import type { VehicleTelemetry } from "../physics/vehicle";
import { clamp, damp, wrapAngle } from "../physics/util";

export interface CarPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

/** How far (radians) the camera's facing lags the car body yaw while sliding.
 *  Zero when not sliding and under reduced motion. */
export function driftYawLag(
  slipAngle: number,
  yawRate: number,
  motion: MotionPolicy,
): number {
  if (motion.reduced) return 0;
  // Lag toward the side the tail is already going: prefer the body slip sign, fall
  // back to the yaw-rate sign, and default forward when both are (near) zero.
  const direction =
    slipAngle !== 0 ? Math.sign(slipAngle) : yawRate !== 0 ? Math.sign(yawRate) : 1;
  const magnitude = clamp(Math.abs(slipAngle) * 1.1 + Math.abs(yawRate) * 0.05, 0, 0.5);
  return direction * magnitude;
}

/** Chase-camera vertical FOV: a rectangular speed ramp plus a drift bonus. */
export function chaseFov(
  speed: number,
  drifting: boolean,
  motion: MotionPolicy,
  baseFov: number,
  topSpeed: number,
  maxFovKick: number,
  driftFovKick: number,
): number {
  if (motion.reduced) return baseFov;
  const t = clamp(speed / topSpeed, 0, 1);
  return baseFov + maxFovKick * t * t + (drifting ? driftFovKick : 0);
}

export interface CameraRigOptions {
  /** Car-local chase offset (right, up, forward) — default `(0, 4.5, -10)`. */
  offset?: THREE.Vector3;
  /** How far ahead of the car the camera aims (m). */
  lookAhead?: number;
  /** Look height above the car (m). */
  lookHeight?: number;
  /** Base vertical FOV (degrees). */
  baseFov?: number;
  /** Reference top speed the FOV kick saturates at (m/s). */
  topSpeed?: number;
  maxFovKick?: number;
  driftFovKick?: number;
  motion?: MotionPolicy;
}

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const YAW_RATE = 6;
const FOV_RATE = 5;

/**
 * Smooths yaw + FOV and positions `camera` behind `pose` each step. `snap` hard
 * resets the smoothing (teleport/reset); `step` advances it with a fixed `dt`.
 */
export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  private readonly offset0: THREE.Vector3;
  private readonly motion: MotionPolicy;
  private readonly lookAhead: number;
  private readonly lookHeight: number;
  private readonly baseFov: number;
  private readonly topSpeed: number;
  private readonly maxFovKick: number;
  private readonly driftFovKick: number;
  private smoothedYaw = 0;
  private smoothedFov: number;
  private readonly offset = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private lastTransfer: { pitch: number; roll: number } = { pitch: 0, roll: 0 };

  constructor(camera: THREE.PerspectiveCamera, options: CameraRigOptions = {}) {
    this.camera = camera;
    this.offset0 = options.offset ?? new THREE.Vector3(0, 4.5, -10);
    this.lookAhead = options.lookAhead ?? 7;
    this.lookHeight = options.lookHeight ?? 1.2;
    this.baseFov = options.baseFov ?? camera.fov;
    this.topSpeed = options.topSpeed ?? 52;
    this.maxFovKick = options.maxFovKick ?? 6;
    this.driftFovKick = options.driftFovKick ?? 4;
    this.motion = options.motion ?? FULL_MOTION;
    this.smoothedFov = this.baseFov;
  }

  /** Smoothed facing yaw (radians), for tests/evidence. */
  get yaw(): number {
    return this.smoothedYaw;
  }

  /** Smoothed FOV (degrees), for tests/evidence. */
  get fov(): number {
    return this.smoothedFov;
  }

  /** Last applied camera roll (radians) — zero under reduced motion. */
  get roll(): number {
    return this.lastTransfer.roll;
  }

  /** Place the camera instantly (reset/teleport). */
  snap(pose: CarPose): void {
    this.smoothedYaw = pose.yaw;
    this.smoothedFov = this.baseFov;
    this.lastTransfer = { pitch: 0, roll: 0 };
    this.apply(pose, this.smoothedFov, this.lastTransfer);
  }

  /** Advance the smoothing and place the camera (one fixed step). */
  step(pose: CarPose, telemetry: VehicleTelemetry, dt: number): void {
    const lag = driftYawLag(telemetry.slipAngle, telemetry.yawRate, this.motion);
    const targetYaw = wrapAngle(pose.yaw + lag);
    this.smoothedYaw = this.smoothedYaw + wrapAngle(targetYaw - this.smoothedYaw) * damp(YAW_RATE, dt);

    const targetFov = chaseFov(
      telemetry.speed,
      telemetry.drifting,
      this.motion,
      this.baseFov,
      this.topSpeed,
      this.maxFovKick,
      this.driftFovKick,
    );
    this.smoothedFov = this.smoothedFov + (targetFov - this.smoothedFov) * damp(FOV_RATE, dt);

    const wt = telemetry.weightTransfer;
    this.lastTransfer = {
      pitch: this.motion.reduced ? 0 : wt.pitch,
      roll: this.motion.reduced ? 0 : wt.roll,
    };
    this.apply(pose, this.smoothedFov, this.lastTransfer);
  }

  /** Reposition the camera at an interpolated pose without advancing smoothing. */
  positionAt(pose: CarPose): void {
    this.apply(pose, this.smoothedFov, this.lastTransfer);
  }

  private apply(pose: CarPose, fov: number, transfer: { pitch: number; roll: number }): void {
    this.offset.copy(this.offset0).applyAxisAngle(Y_AXIS, this.smoothedYaw);
    // Dive under braking lowers the aim; roll tips the horizon into the corner.
    const lift = transfer.pitch * -0.5;
    this.camera.position.set(
      pose.x + this.offset.x,
      pose.y + this.offset.y + lift,
      pose.z + this.offset.z,
    );
    this.target.set(
      pose.x + Math.sin(this.smoothedYaw) * this.lookAhead,
      pose.y + this.lookHeight + lift,
      pose.z + Math.cos(this.smoothedYaw) * this.lookAhead,
    );
    this.camera.lookAt(this.target);
    // Roll the horizon (local view-axis rotation) into/away from the corner.
    this.camera.rotateZ(-transfer.roll * 0.55);
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
  }
}
