import { describe, expect, it } from "vitest";
import { StageLibrary } from "../src/stage/library";
import { createRaceField } from "../src/ai/race";
import { sampleSpline } from "../src/stage/spline";
import { createRaceVsCpuController, nearestDistanceAlongLine } from "../src/race/raceVsCpu";
import type { RacingLine } from "../src/ai/types";
import type { RaceGate } from "../src/race/gate-crossing";
import type { StageCircuit } from "../src/stage/types";

const library = new StageLibrary();
const stage = library.list()[0]!;
const circuit = library.load(stage.id);
const DT = 1 / 60;

function buildGates(c: StageCircuit): RaceGate[] {
  const spline = sampleSpline(c.spline, c.road.sampleStep);
  const frame = (t: number) => {
    const f = spline.sampleAtT(t);
    return { x: f.position.x, z: f.position.z, heading: Math.atan2(f.tangent.x, f.tangent.z) };
  };
  const checkpoints = [...c.checkpoints].sort((a, b) => a.t - b.t);
  return [
    ...checkpoints.map((cp) => ({ id: cp.id, width: cp.width, ...frame(cp.t) })),
    { id: "finish", width: c.finish.gate.width, ...frame(c.finish.t) },
  ];
}

describe("vs-CPU live standings measure (#APEX-69)", () => {
  it("projects a world point onto the racing line's arc distance", () => {
    const field = createRaceField(circuit, { cars: [{ id: "c" }], seed: 1, tier: "normal" });
    const line: RacingLine = field.line;
    // A point on the line at a known distance projects back to that distance.
    const target = line.sampleAtDistance(400);
    expect(nearestDistanceAlongLine(line, target.position.x, target.position.z)).toBeCloseTo(400, 0);
    // Bounded to [0, length].
    const end = line.sampleAtDistance(line.length);
    expect(nearestDistanceAlongLine(line, end.position.x, end.position.z)).toBeGreaterThanOrEqual(0);
  });

  it("ranks the player by arc distance, before any gate split", () => {
    const controller = createRaceVsCpuController({
      circuit,
      tier: "normal",
      seed: 7,
      gates: buildGates(circuit),
      opponentCount: 4,
    });
    controller.start();
    // Enter racing: the countdown (3 s) is ~180 steps; step a little further so the
    // cars have moved but the player has crossed no gate yet.
    for (let i = 0; i < 190; i += 1) controller.update(DT);
    expect(controller.phase).toBe("racing");

    const player = controller.standings.find((s) => s.isPlayer);
    expect(player).toBeDefined();
    // Arc distance is > 0 (the player was placed on the grid and has driven)
    // even though race.progressRatio (the gate ratio) is still 0 here.
    expect(player!.distance).toBeGreaterThan(0);
    expect(player!.distance).toBeLessThanOrEqual(controller.line.length);
  });

  it("starts the player at the grid arc distance, not always last", () => {
    const controller = createRaceVsCpuController({
      circuit,
      tier: "normal",
      seed: 7,
      gates: buildGates(circuit),
      opponentCount: 4,
    });
    controller.start();
    // The field places the front row at `max driver.distance`; the player joins at
    // that distance (pole), so before movement the player shares the lead, never
    // trailing the whole pack at 0.
    const player = controller.standings.find((s) => s.isPlayer)!;
    const front = Math.max(...controller.drivers.map((d) => d.distance));
    expect(player.distance).toBeCloseTo(front, 5);
    expect(controller.standings[0]!.distance).toBeGreaterThanOrEqual(0);
  });

  it("gives the leader a non-null gap and clamps every gap to the reference lap time", () => {
    const controller = createRaceVsCpuController({
      circuit,
      tier: "normal",
      seed: 7,
      gates: buildGates(circuit),
      opponentCount: 4,
    });
    controller.start();
    for (let i = 0; i < 190; i += 1) controller.update(DT);
    const standings = controller.standings;
    const referenceTime = controller.line.referenceTime;
    expect(referenceTime).toBeGreaterThan(0);
    expect(standings[0]!.gap).not.toBeNull();
    for (const row of standings) {
      if (row.gap === null) continue;
      expect(Number.isFinite(row.gap)).toBe(true);
      expect(Math.abs(row.gap!)).toBeLessThanOrEqual(referenceTime);
    }
  });
});
