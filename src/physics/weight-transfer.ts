/**
 * Weight-transfer observation (#APEX-83).
 *
 * The single-track vehicle model redistributes grip implicitly through its axle
 * force balance; what it does *not* expose is the body's weight transfer, which is
 * what the camera needs to sell the feel (nose dive under braking, roll through a
 * corner). This module turns the body-frame accelerations the model already
 * integrates into the two first-order body-roll/pitch signals, purely and
 * deterministically, so it is unit-testable and never changes the force model the
 * seeded CPU-driving sweeps depend on (lesson L1).
 */
import { clamp } from "./util";

const GRAVITY = 9.81;

export interface WeightTransfer {
  /** Longitudinal acceleration in g (positive = forward / acceleration). */
  gLong: number;
  /** Lateral acceleration in g (positive = to the car's right). */
  gLat: number;
  /** Body pitch in radians: positive = nose up (accel squat), negative = dive. */
  pitch: number;
  /** Body roll in radians: positive = roll toward the inside of the turn. */
  roll: number;
}

export interface WeightTransferGain {
  /** Radians of pitch per g of longitudinal acceleration. */
  pitch?: number;
  /** Radians of roll per g of lateral acceleration. */
  roll?: number;
  /** Clamp magnitude for both angles (radians). */
  max?: number;
}

/**
 * Convert body-frame accelerations into g-loads and a first-order
 * pitch/roll transfer. Monotonic and clamped so hard inputs cannot flip the camera
 * through a singularity; the camera rig smooths these further.
 */
export function weightTransferG(
  ax: number,
  ay: number,
  gain: WeightTransferGain = {},
): WeightTransfer {
  const pitchGain = gain.pitch ?? 0.3;
  const rollGain = gain.roll ?? 0.55;
  const max = gain.max ?? 0.16;
  const gLong = ax / GRAVITY;
  const gLat = ay / GRAVITY;
  // Nose-up positive: accel squats the rear, braking dives the nose.
  const pitch = clamp(gLong * pitchGain, -max, max);
  // Roll away from the lateral load: a leftward lateral g rolls the body right.
  const roll = clamp(-gLat * rollGain, -max, max);
  // Normalise a -0 from a zero input so callers can compare against plain 0.
  return { gLong, gLat, pitch: pitch === 0 ? 0 : pitch, roll: roll === 0 ? 0 : roll };
}
