/**
 * In-world gate-crossing detection (#APEX-46).
 *
 * The race loop's only world input is `RaceController.crossGate(id)` (#APEX-3).
 * Before this module the browser fed it from a keyboard harness hosted by the HUD;
 * now it is fed from the player car's position against the stage gate transforms
 * (`StageWorld.gates`, #APEX-4).
 *
 * This module is deliberately **pure geometry** — no `three.js`, no DOM, no clock —
 * so it is headless-testable and does not depend on the player-car rendering
 * (#APEX-45). It consumes a minimal structural `RaceGate` and a car position in the
 * x/z plane, and reports the ids of gates the car has driven forward through since
 * the previous call.
 *
 * Gate frame (matches `buildStageWorld`): the group's local +z runs along the
 * centreline tangent and local +x spans the aperture, so with heading `h`:
 *   - plane normal (direction of travel through the gate) = (sin h, cos h)
 *   - aperture/width axis                                  = (cos h, -sin h)
 */

/** A gate resolved to world space; structurally satisfied by `ResolvedGate`. */
export interface RaceGate {
  id: string;
  /** Gate centre, x. */
  x: number;
  /** Gate centre, z. */
  z: number;
  /** Yaw in radians (local +z along the centreline). */
  heading: number;
  /** Full aperture width across the road (metres). */
  width: number;
}

/** A car position in the x/z plane. */
export interface PlanePosition {
  x: number;
  z: number;
}

/**
 * How far behind a gate plane the car must have been for a crossing to count.
 * Absorbs the sub-millimetre float error between a circuit's authored start pose
 * and the seam-sampled finish gate on a closed loop (#APEX-52), so a car resting
 * on the start/finish line is not reported as having crossed it. Real crossings
 * approach at centimetres per frame, so the margin never suppresses one.
 */
const CROSSING_MARGIN_M = 1e-3;

/** Signed distance from the gate plane along its normal (positive = past the gate). */
function planeDistance(gate: RaceGate, x: number, z: number): number {
  return (x - gate.x) * Math.sin(gate.heading) + (z - gate.z) * Math.cos(gate.heading);
}

/** Signed lateral offset from the gate centre along its width axis. */
function lateralOffset(gate: RaceGate, x: number, z: number): number {
  return (x - gate.x) * Math.cos(gate.heading) - (z - gate.z) * Math.sin(gate.heading);
}

/**
 * Tracks a single car across frames and reports forward gate crossings.
 *
 * A crossing is a sign change of the gate's signed plane distance from negative to
 * non-negative (forward), where the *interpolated* crossing point lies within the
 * gate's aperture (`|lateral| <= width / 2`). Interpolation means a large per-frame
 * step cannot tunnel through a gate, and passing beside a post on the gate's plane
 * is correctly rejected.
 *
 * Each gate is reported at most once per run; call `reset()` (new run) or
 * `setGates()` (new stage) to re-arm.
 */
export class GateCrossingDetector {
  private gates: RaceGate[];
  private readonly crossed = new Set<string>();
  private hasPrevious = false;
  private prevX = 0;
  private prevZ = 0;

  constructor(gates: readonly RaceGate[] = []) {
    this.gates = [...gates];
  }

  /** Replace the gate set and re-arm (a stage swap starts a fresh detector). */
  setGates(gates: readonly RaceGate[]): void {
    this.gates = [...gates];
    this.reset();
  }

  /** Re-arm every gate and forget the previous position (a new run). */
  reset(): void {
    this.crossed.clear();
    this.hasPrevious = false;
  }

  /**
   * Advance one sample and return the ids of gates crossed since the previous
   * call, in gate order. `null` (no telemetry) returns `[]` and leaves the
   * previous sample intact so a dropped frame cannot fabricate a crossing.
   */
  update(position: PlanePosition | null): string[] {
    if (!position || !Number.isFinite(position.x) || !Number.isFinite(position.z)) {
      return [];
    }

    if (!this.hasPrevious) {
      this.prevX = position.x;
      this.prevZ = position.z;
      this.hasPrevious = true;
      return [];
    }

    const prevX = this.prevX;
    const prevZ = this.prevZ;
    this.prevX = position.x;
    this.prevZ = position.z;

    const crossedNow: string[] = [];
    for (const gate of this.gates) {
      if (this.crossed.has(gate.id)) continue;
      if (this.crosses(gate, prevX, prevZ, position.x, position.z)) {
        this.crossed.add(gate.id);
        crossedNow.push(gate.id);
      }
    }
    return crossedNow;
  }

  private crosses(gate: RaceGate, prevX: number, prevZ: number, x: number, z: number): boolean {
    const dPrev = planeDistance(gate, prevX, prevZ);
    const dCurr = planeDistance(gate, x, z);
    // Forward crossing only: the car must have been genuinely behind the plane.
    // A closed loop's finish line sits at the spline seam, so a car spawned on
    // the start line reads a hair negative from float error (#APEX-52); a
    // sub-millimetre margin stops that becoming a phantom lap-completing
    // crossing, while any real approach (centimetres per frame) still counts.
    if (!(dPrev < -CROSSING_MARGIN_M && dCurr >= 0)) return false;

    // Interpolate to the crossing point so a fast step cannot tunnel and a clip
    // beside a post is rejected against the aperture at the actual crossing.
    const span = dPrev - dCurr; // > 0
    const t = span === 0 ? 0 : dPrev / span; // in [0,1]
    const crossX = prevX + (x - prevX) * t;
    const crossZ = prevZ + (z - prevZ) * t;
    const lateral = lateralOffset(gate, crossX, crossZ);
    return Math.abs(lateral) <= gate.width / 2;
  }
}
