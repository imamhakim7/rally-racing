/**
 * Adapter to the race-loop contract (#APEX-3).
 *
 * The race loop does not import this module and we do not import the race loop:
 * both agree on a small structural shape. That keeps APEX-4 deliverable while
 * APEX-3 is still in flight, and the mapping lives next to the data it reads.
 */
import type { ResolvedGate, RaceStageShape, StageCircuit } from "./types";
import type { RaceGate } from "../race/gate-crossing";
import type { StageDefinition } from "../race/types";

/**
 * Project a circuit into the ordered gate list the race loop consumes: one entry
 * per checkpoint (0-based `index`) plus a final `finish` gate.
 */
export function toRaceStage(circuit: StageCircuit): RaceStageShape {
  const checkpoints = circuit.checkpoints.map((checkpoint, index) => ({
    id: checkpoint.id,
    index,
    name: checkpoint.name,
  }));
  return {
    id: circuit.id,
    name: circuit.name,
    checkpoints,
    finishId: "finish",
    gateCount: checkpoints.length + 1,
  };
}

/**
 * Project the resolved stage gates (`StageWorld.gates`, #APEX-4) into the flat
 * `RaceGate` shape the in-world detector (#APEX-46) consumes. The gates are in
 * stage order with the finish last, so a crossing list preserves race order.
 */
export function toRaceGates(gates: readonly ResolvedGate[]): RaceGate[] {
  return gates.map((gate) => ({
    id: gate.id,
    x: gate.position.x,
    z: gate.position.z,
    heading: gate.heading,
    width: gate.width,
  }));
}

/** Rally target pace used to synthesise a reference time for a stage. */
const AVERAGE_SPEED_MPS = 18;
const MIN_TARGET_SECONDS = 20;

/**
 * Default lap count for a closed-loop circuit (#APEX-52). A closed centreline's
 * finish line coincides with the start, so a lappable stage runs more than one
 * pass out of the box. Open stages (or an explicit argument) stay single-lap, so
 * hand-built runs are unchanged.
 */
export const DEFAULT_CLOSED_LOOP_LAPS = 3;

function referenceTargets(circuit: StageCircuit, target: number): StageDefinition["referenceSplits"] {
  const ordered = [...circuit.checkpoints].sort((a, b) => a.t - b.t);
  const splits = ordered.map((checkpoint) => ({
    checkpointId: checkpoint.id,
    time: Math.round(Math.max(0, Math.min(1, checkpoint.t)) * target * 1000) / 1000,
  }));
  splits.push({ checkpointId: "finish", time: target });
  return splits;
}

/**
 * The full race-loop definition for a circuit (#APEX-11): the selected stage
 * drives the run's gates, reference pace and opponents, so the race a player
 * starts matches the card they chose. Timing rules are the shared defaults
 * (3-2-1 countdown, +5 s per missed gate, three misses invalidate); the target
 * pace is derived from the sampled centreline length. This is a type-only import
 * of the race contract — no runtime coupling (see the module note above).
 */
export function toStageDefinition(circuit: StageCircuit, lengthM = 500, laps?: number): StageDefinition {
  const target = Math.max(MIN_TARGET_SECONDS, lengthM / AVERAGE_SPEED_MPS);
  const totalLaps =
    laps !== undefined
      ? Math.max(1, Math.floor(laps))
      : circuit.spline.closed
        ? DEFAULT_CLOSED_LOOP_LAPS
        : 1;
  const checkpoints = [...circuit.checkpoints]
    .sort((a, b) => a.t - b.t)
    .map((checkpoint, index) => ({ id: checkpoint.id, index, name: checkpoint.name }));
  return {
    id: circuit.id,
    name: circuit.name,
    checkpoints,
    finishId: "finish",
    countdownSeconds: 3,
    penaltySeconds: 5,
    maxPenalties: 3,
    laps: totalLaps,
    opponents: [
      { name: "Vega", time: Math.round(target * 0.9 * 10) / 10 },
      { name: "Kovač", time: Math.round(target * 1.0 * 10) / 10 },
      { name: "Rustad", time: Math.round(target * 1.1 * 10) / 10 },
    ],
    referenceSplits: referenceTargets(circuit, target),
  };
}
