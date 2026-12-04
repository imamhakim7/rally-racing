import { describe, expect, it } from "vitest";
import { RaceController } from "../src/race/race";
import { createDemoStage, defineStage } from "../src/race/stage";
import type { StageDefinition } from "../src/race/types";

// #APEX-52 AC3/AC5: crossing the finish line on a multi-lap stage increments the
// lap counter and resets per-lap progress; only the final lap ends the run; a
// single-lap stage behaves exactly as before.
const FIXED_STEP = 1 / 60;

function advance(controller: RaceController, seconds: number): void {
  let remaining = seconds;
  while (remaining > 1e-9) {
    const dt = Math.min(FIXED_STEP, remaining);
    controller.update(dt);
    remaining -= dt;
  }
}

function lapStage(laps: number): StageDefinition {
  const demo = createDemoStage();
  return defineStage({ ...demo, id: `laps-${laps}`, name: `Laps ${laps}`, laps });
}

/** Race a lap cleanly: every checkpoint in order, then the finish line. */
function raceLap(controller: RaceController, secondsPerGate = 1): void {
  for (const checkpoint of controller.stage!.checkpoints) {
    advance(controller, secondsPerGate);
    controller.crossGate(checkpoint.id);
  }
  advance(controller, secondsPerGate);
  controller.crossGate(controller.stage!.finishId);
}

function beginRacing(controller: RaceController, stage: StageDefinition): void {
  controller.startStage(stage);
  advance(controller, stage.countdownSeconds);
}

describe("#APEX-52 lap-aware RaceController", () => {
  it("exposes laps from the stage and starts on lap 1 (AC3)", () => {
    const controller = new RaceController();
    controller.startStage(lapStage(3));
    expect(controller.totalLaps).toBe(3);
    expect(controller.currentLap).toBe(1);
    expect(controller.completedLaps).toBe(0);
  });

  it("increments the lap counter and resets progress at the line (AC3)", () => {
    const controller = new RaceController();
    beginRacing(controller, lapStage(3));

    // Lap 1: a checkpoint must move progress off zero.
    advance(controller, 1);
    controller.crossGate("cp-1");
    expect(controller.progressRatio).toBeGreaterThan(0);

    raceLap(controller);

    expect(controller.phase).toBe("racing");
    expect(controller.currentLap).toBe(2);
    expect(controller.completedLaps).toBe(1);
    expect(controller.lapTimes).toHaveLength(1);
    // Next checkpoint is the first gate again, and progress is back to zero.
    expect(controller.nextCheckpoint?.id).toBe("cp-1");
    expect(controller.progressRatio).toBe(0);
  });

  it("only the final lap finishes the run, recording every lap time (AC3)", () => {
    const controller = new RaceController();
    beginRacing(controller, lapStage(3));

    raceLap(controller);
    expect(controller.currentLap).toBe(2);

    raceLap(controller);
    expect(controller.phase).toBe("racing");
    expect(controller.currentLap).toBe(3);
    expect(controller.completedLaps).toBe(2);

    raceLap(controller);
    expect(controller.phase).toBe("finished");
    expect(controller.currentLap).toBe(3);
    expect(controller.completedLaps).toBe(3);
    expect(controller.lapTimes).toHaveLength(3);

    const result = controller.result!;
    expect(result.valid).toBe(true);
    expect(result.laps).toBe(3);
    expect(result.lapTimes).toHaveLength(3);
    expect(result.lapTimes!.every((t) => t > 0)).toBe(true);
  });

  it("keeps a single-lap stage unchanged: the first crossing finishes (AC5)", () => {
    const controller = new RaceController();
    controller.startStage(createDemoStage());
    expect(controller.totalLaps).toBe(1);

    beginRacing(controller, createDemoStage());
    raceLap(controller);

    expect(controller.phase).toBe("finished");
    expect(controller.currentLap).toBe(1);
    expect(controller.completedLaps).toBe(1);
    expect(controller.lapTimes).toHaveLength(1);
    expect(controller.result!.laps).toBe(1);
  });

  it("projects the finish across the laps still to run, not just this lap (AC3)", () => {
    const controller = new RaceController();
    const stage = lapStage(3);
    beginRacing(controller, stage);

    // Two full laps at 2 s per gate, then onto lap 3 and through its first gate:
    // 18 s elapsed, ~0.27 of the lap done, two laps' pace already banked.
    raceLap(controller, 2);
    raceLap(controller, 2);
    expect(controller.currentLap).toBe(3);
    advance(controller, 2);
    controller.crossGate("cp-1");

    // The projection must account for the laps still to run. The old per-lap
    // formula (total elapsed / lap ratio ≈ 18 / 0.27 ≈ 66 s) ranked this clearly
    // faster player last; the lap-aware projection lands them first.
    expect(controller.projectedPosition).toBe(1);
  });

  it("restart returns to lap 1 with a clean lap tape (AC3)", () => {
    const controller = new RaceController();
    const stage = lapStage(2);
    beginRacing(controller, stage);

    raceLap(controller);
    expect(controller.completedLaps).toBe(1);
    expect(controller.lapTimes).toHaveLength(1);

    controller.restart();
    expect(controller.currentLap).toBe(1);
    expect(controller.completedLaps).toBe(0);
    expect(controller.lapTimes).toHaveLength(0);
  });

  it("rejects a non-integer or sub-1 lap count", () => {
    const demo = createDemoStage();
    expect(() => defineStage({ ...demo, laps: 0 })).toThrow(/laps/);
    expect(() => defineStage({ ...demo, laps: 1.5 })).toThrow(/laps/);
    expect(() => defineStage({ ...demo, laps: -2 })).toThrow(/laps/);
  });
});
