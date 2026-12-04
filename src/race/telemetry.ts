/**
 * Telemetry port for the race HUD, minimap, pace notes and audio (#APEX-47).
 *
 * The consumers only ever need a tiny snapshot of the car, so they consume a
 * *port* rather than the whole vehicle: that keeps the overlay testable and lets
 * the source change without touching them.
 *
 * The source is now the **single in-world `Vehicle`** (#APEX-45) driven by the
 * engine's fixed step. This port is a **read-only projection** of that one
 * simulation (epic architecture, principle 2 "One simulation, many views"): it
 * does not own or step a vehicle of its own. The former keyboard-driven harness
 * (`createTelemetryHarness`) is gone from the playable path — a second, invisible
 * vehicle is exactly the divergence this ticket removes. The deterministic
 * headless harness (#APEX-9, `runHeadlessRace`) is unrelated and stays for tests.
 */
import { getSurface, type Surface } from "../physics/surface";
import type { VehicleTelemetry } from "../physics/vehicle";
import type { HudTelemetry } from "./hud-model";

/**
 * A source the consumers read each frame: the minimal structural view of the one
 * in-world vehicle the feed projects. Implemented by the player car (#APEX-45),
 * kept structural so the race layer never imports `three.js` or the scene.
 */
export interface VehicleTelemetrySource {
  /** Physics telemetry as of the last fixed step (speed/slip/yaw). */
  telemetry(): VehicleTelemetry;
  /** Interpolated world position in the x/z plane. */
  position(): { x: number; z: number };
  /** The resolved physics surface under the car as of the last step. */
  readonly surface: Surface;
  /** Arc-length fraction of the car's projection onto the centreline, [0,1]. */
  readonly progress: number;
}

/** A source the consumers read each frame, with lifecycle hooks the boot owns. */
export interface TelemetryFeed {
  /** Latest snapshot; must never throw. */
  read(): HudTelemetry;
  /**
   * World position in the x/z plane, for consumers that need arc-length (the
   * pace-note scheduler, #APEX-18) or a listener (#APEX-17). `null` when the
   * source has no position yet.
   */
  position?(): { x: number; z: number } | null;
  /** The resolved physics surface under the car (audio bus, #APEX-17). */
  surface?(): Surface;
  /** Tyre slip normalised `0..1` (audio tyre bus, #APEX-17). */
  slip?(): number;
  /** Release listeners. Idempotent. */
  dispose(): void;
}

const NEUTRAL: HudTelemetry = { speedKmh: 0 };
/** Surface reported when there is no in-world car (static scene / headless). */
const DEFAULT_SURFACE = getSurface("tarmac");
/** Slip angle that counts as full tyre scrub (45°), for the `0..1` audio unit. */
const SLIP_ANGLE_FULL = Math.PI / 4;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/**
 * Normalise the physics slip into the `0..1` unit the audio model wants
 * (`CarAudioState.slip01`): the slip angle against a 45° reference, with a floor
 * while the drift flag is set so a handbrake slide is audible.
 */
export function slip01FromTelemetry(telemetry: VehicleTelemetry): number {
  const angle = Math.min(1, Math.abs(telemetry.slipAngle) / SLIP_ANGLE_FULL);
  return clamp01(telemetry.drifting ? Math.max(angle, 0.8) : angle);
}

/**
 * Project the **one in-world vehicle** (#APEX-45) for every consumer.
 *
 * `source` is pulled on every read rather than captured once: the player car is
 * rebuilt on a stage swap, and a captured reference would project a disposed car
 * (or none at all). Reading a missing car is neutral, never a throw.
 */
export function createVehicleTelemetryFeed(
  source: () => VehicleTelemetrySource | null,
): TelemetryFeed {
  return {
    read: () => {
      const car = source();
      if (!car) return { ...NEUTRAL };
      const telemetry = car.telemetry();
      return { speedKmh: telemetry.speedKmh, progressRatio: car.progress };
    },
    position: () => source()?.position() ?? null,
    surface: () => source()?.surface ?? DEFAULT_SURFACE,
    slip: () => {
      const car = source();
      return car ? slip01FromTelemetry(car.telemetry()) : 0;
    },
    // The feed owns no resources: the scene owns the car's lifecycle. Idempotent.
    dispose: () => {},
  };
}
