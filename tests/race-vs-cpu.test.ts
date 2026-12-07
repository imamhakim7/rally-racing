import { describe, expect, it } from "vitest";
import { StageLibrary } from "../src/stage/library";
import { createRaceField, simulateRace } from "../src/ai/race";
import { sampleSpline } from "../src/stage/spline";
import { createRaceVsCpuController } from "../src/race/raceVsCpu";
import type { RaceGate } from "../src/race/gate-crossing";
import type { DifficultyTier } from "../src/ai/difficulty";
import type { StageCircuit } from "../src/stage/types";

const library = new StageLibrary();
const stage = library.list()[0]!;
const circuit = library.load(stage.id);
const DT = 1 / 60;
const MAX_STEPS = Math.ceil(240 / DT);

/** Headless gate list in crossing order: checkpoints (by t) then the finish. */
function buildGates(circuit: StageCircuit): RaceGate[] {
  const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
  const frame = (t: number) => {
    const f = spline.sampleAtT(t);
    return { x: f.position.x, z: f.position.z, heading: Math.atan2(f.tangent.x, f.tangent.z) };
  };
  const checkpoints = [...circuit.checkpoints].sort((a, b) => a.t - b.t);
  return [
    ...checkpoints.map((cp) => ({ id: cp.id, width: cp.width, ...frame(cp.t) })),
    { id: "finish", width: circuit.finish.gate.width, ...frame(circuit.finish.t) },
  ];
}

/** Drive a run to completion (every CPU finished) and return the controller. */
function runToCompletion(
  seeds: number,
  tier: DifficultyTier,
  autopilot: { skill: number; headStart: number },
) {
  const controller = createRaceVsCpuController({
    circuit,
    tier,
    seed: seeds,
    gates: buildGates(circuit),
    autopilot,
  });
  controller.start();
  let steps = 0;
  while (
    !controller.drivers.every((d) => d.finished) &&
    steps < MAX_STEPS
  ) {
    controller.update(DT);
    steps += 1;
  }
  return controller;
}

describe("Race vs CPU controller (#APEX-63)", () => {
  it("builds the identical seeded field as createRaceField (ADR invariants 2)", () => {
    for (const tier of ["easy", "normal", "hard", "rally-legend"] as const) {
      const controller = createRaceVsCpuController({
        circuit,
        tier,
        seed: 7,
        gates: buildGates(circuit),
      });
      const field = createRaceField(circuit, { seed: 7, tier });
      expect(controller.drivers.map((d) => d.id)).toEqual(field.drivers.map((d) => d.id));
      expect(
        controller.drivers.map((d) => ({ distance: d.distance, skill: d.skill })),
      ).toEqual(field.drivers.map((d) => ({ distance: d.distance, skill: d.skill })));
    }
  });

  it("reproduces simulateRace.finishOrder on a non-interactive run (AC3, ADR 0003)", () => {
    // Representative subset (first/middle/last stage × all tiers × two seeds).
    // The exhaustive stage × tier × seed sweep lives in scripts/controller-parity.ts
    // (evidence), keeping the always-run suite fast.
    const all = library.list();
    const stages = [all[0]!, all[Math.floor(all.length / 2)]!, all[all.length - 1]!];
    let failures = 0;
    for (const entry of stages) {
      const c = library.load(entry.id);
      for (const tier of ["easy", "normal", "hard", "rally-legend"] as const) {
        for (const seed of [1, 42]) {
          const oracle = simulateRace(c, { seed, tier });
          const controller = createRaceVsCpuController({
            circuit: c,
            tier,
            seed,
            gates: [],
            autopilot: { skill: 1.1, headStart: 30 },
          });
          controller.start();
          let steps = 0;
          while (!controller.drivers.every((d) => d.finished) && steps < MAX_STEPS) {
            controller.update(DT);
            steps += 1;
          }
          const got = [...controller.drivers]
            .sort((a, b) => (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity))
            .map((d) => d.id);
          if (JSON.stringify(got) !== JSON.stringify(oracle.finishOrder)) {
            failures += 1;
          }
        }
      }
    }
    expect(failures).toBe(0);
  });

  it("lists the player and every CPU in the live standings (AC2)", () => {
    const controller = createRaceVsCpuController({
      circuit,
      tier: "normal",
      seed: 7,
      gates: buildGates(circuit),
      opponentCount: 4,
    });
    controller.start();
    // Step into racing so standings are populated.
    for (let i = 0; i < 190; i += 1) controller.update(DT);
    expect(controller.phase).toBe("racing");
    expect(controller.standings).toHaveLength(5);
    expect(controller.standings.filter((s) => s.isPlayer)).toHaveLength(1);
    expect(controller.standings.filter((s) => !s.isPlayer)).toHaveLength(4);
    // No duplicate id — every car appears exactly once.
    const ids = controller.standings.map((s) => s.id);
    expect(new Set(ids).size).toBe(5);
  });

  it("countdown gates player and CPU (AC4): frozen until racing", () => {
    const controller = createRaceVsCpuController({
      circuit,
      tier: "normal",
      seed: 7,
      gates: buildGates(circuit),
    });
    controller.start();
    expect(controller.phase).toBe("countdown");
    const frozen = controller.drivers.map((d) => d.distance);
    for (let i = 0; i < 90; i += 1) controller.update(DT); // ~1.5 s of countdown
    expect(controller.phase).toBe("countdown");
    expect(controller.drivers.map((d) => d.distance)).toEqual(frozen);
    expect(controller.playerVehicle.getState().vLong).toBe(0);
    expect(controller.playerVehicle.getState().vLat).toBe(0);
  });

  it("restart replays the same seeded field and quit returns to stage select (AC4)", () => {
    const controller = createRaceVsCpuController({
      circuit,
      tier: "normal",
      seed: 7,
      gates: buildGates(circuit),
    });
    controller.start();
    for (let i = 0; i < 190; i += 1) controller.update(DT); // into racing
    expect(controller.phase).toBe("racing");

    controller.restart();
    expect(controller.phase).toBe("countdown");
    expect(controller.drivers.map((d) => d.id).length).toBe(4);

    controller.quit();
    expect(controller.phase).toBe("stage_select");
  });

  it("finishes into a merged result listing player + every CPU (AC3)", () => {
    const controller = runToCompletion(7, "normal", { skill: 1.1, headStart: 30 });
    expect(controller.phase).toBe("finished");
    expect(controller.result).not.toBeNull();
    expect(controller.result!.standings).toHaveLength(5);
    expect(controller.result!.finishOrder).toHaveLength(5);
    expect(new Set(controller.result!.finishOrder).size).toBe(5);
    expect(controller.result!.player.position).toBe(1); // 30 m head start wins the single lap
  });
});
