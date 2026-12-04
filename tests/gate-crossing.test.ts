import { describe, expect, it } from "vitest";
import { GateCrossingDetector, type RaceGate } from "../src/race/gate-crossing";
import { StageSession } from "../src/race/session";
import { StageLibrary, buildStageWorld, toRaceGates, toStageDefinition } from "../src/stage";

/**
 * A gate at the origin with no yaw: its plane is z = 0, normal (0, 1), aperture
 * spans x in [-width/2, width/2]. Local +z is heading 0, so "forward" is +z.
 */
function gateAtOrigin(id = "cp-1", width = 8): RaceGate {
  return { id, x: 0, z: 0, heading: 0, width };
}

describe("GateCrossingDetector — forward crossings", () => {
  it("emits a gate once when the car drives forward through its aperture", () => {
    const detector = new GateCrossingDetector([gateAtOrigin()]);
    detector.update({ x: 0, z: -5 }); // behind the plane
    const crossed = detector.update({ x: 0, z: 5 }); // past the plane, on-centre
    expect(crossed).toEqual(["cp-1"]);
    // A second forward sample does not re-emit (once per run).
    expect(detector.update({ x: 0, z: 6 })).toEqual([]);
  });

  it("does not emit when the car drives backwards through the gate", () => {
    const detector = new GateCrossingDetector([gateAtOrigin()]);
    detector.update({ x: 0, z: 5 }); // already past
    expect(detector.update({ x: 0, z: -5 })).toEqual([]);
  });

  it("ignores a sub-millimetre seam offset on a start/finish line (#APEX-52)", () => {
    // A car spawned on a closed loop's start/finish line reads a hair negative
    // (float error); driving off must not count as completing a lap.
    const detector = new GateCrossingDetector([gateAtOrigin()]);
    detector.update({ x: 0, z: -1e-6 }); // on the plane, not meaningfully behind
    expect(detector.update({ x: 0, z: 0.5 })).toEqual([]);
    // A genuine approach from behind still crosses.
    detector.reset();
    detector.update({ x: 0, z: -3 });
    expect(detector.update({ x: 0, z: 3 })).toEqual(["cp-1"]);
  });

  it("rejects a crossing beside the post (outside the aperture)", () => {
    const detector = new GateCrossingDetector([gateAtOrigin("cp-1", 4)]);
    detector.update({ x: 10, z: -5 }); // to the side of a 4 m-wide gate
    expect(detector.update({ x: 10, z: 5 })).toEqual([]);
  });

  it("interpolates the crossing point so a fast step cannot tunnel", () => {
    const detector = new GateCrossingDetector([gateAtOrigin()]);
    detector.update({ x: 0, z: -200 });
    expect(detector.update({ x: 0, z: 200 })).toEqual(["cp-1"]);
  });

  it("uses the interpolated sample for the aperture test on a diagonal crossing", () => {
    // Start far to the side but end on-centre: the interpolated crossing point is
    // well inside the aperture even though both raw samples straddle it.
    const detector = new GateCrossingDetector([gateAtOrigin("cp-1", 4)]);
    detector.update({ x: -30, z: -30 });
    expect(detector.update({ x: 30, z: 30 })).toEqual(["cp-1"]);
  });

  it("emits multiple gates crossed in one step in gate order", () => {
    const gates: RaceGate[] = [
      { id: "a", x: 0, z: 0, heading: 0, width: 8 },
      { id: "b", x: 0, z: 10, heading: 0, width: 8 },
      { id: "c", x: 0, z: 20, heading: 0, width: 8 },
    ];
    const detector = new GateCrossingDetector(gates);
    detector.update({ x: 0, z: -5 });
    expect(detector.update({ x: 0, z: 25 })).toEqual(["a", "b", "c"]);
  });

  it("honours the gate heading (normal = (sin h, cos h))", () => {
    // 90-degree heading: the plane is x = 0 and forward is +x.
    const detector = new GateCrossingDetector([{ id: "g", x: 0, z: 0, heading: Math.PI / 2, width: 8 }]);
    detector.update({ x: -5, z: 0 });
    expect(detector.update({ x: 5, z: 0 })).toEqual(["g"]);
  });
});

describe("GateCrossingDetector — samples and lifecycle", () => {
  it("ignores a null (missing telemetry) sample without fabricating a crossing", () => {
    const detector = new GateCrossingDetector([gateAtOrigin()]);
    detector.update({ x: 0, z: -5 });
    expect(detector.update(null)).toEqual([]);
    // The previous sample is preserved, so the next real sample still crosses.
    expect(detector.update({ x: 0, z: 5 })).toEqual(["cp-1"]);
  });

  it("does not cross on the first sample (no previous position)", () => {
    const detector = new GateCrossingDetector([gateAtOrigin()]);
    expect(detector.update({ x: 0, z: 5 })).toEqual([]);
  });

  it("re-arms every gate on reset", () => {
    const detector = new GateCrossingDetector([gateAtOrigin()]);
    detector.update({ x: 0, z: -5 });
    detector.update({ x: 0, z: 5 });
    detector.reset();
    detector.update({ x: 0, z: -5 });
    expect(detector.update({ x: 0, z: 5 })).toEqual(["cp-1"]);
  });

  it("rebuilds and re-arms on setGates (a stage swap)", () => {
    const detector = new GateCrossingDetector([gateAtOrigin("old")]);
    detector.update({ x: 0, z: -5 });
    detector.update({ x: 0, z: 5 });
    detector.setGates([gateAtOrigin("new-1"), gateAtOrigin("new-2")]);
    detector.update({ x: 0, z: -5 });
    expect(detector.update({ x: 0, z: 5 })).toEqual(["new-1", "new-2"]);
  });

  it("ignores non-finite samples", () => {
    const detector = new GateCrossingDetector([gateAtOrigin()]);
    detector.update({ x: 0, z: -5 });
    expect(detector.update({ x: Number.NaN, z: 5 })).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Integration: real stage gate transforms -> detector -> RaceController.
// ---------------------------------------------------------------------------

/** Advance a session by `seconds` in fixed steps (as the engine would). */
function advance(session: StageSession, seconds: number): void {
  let remaining = seconds;
  while (remaining > 1e-9) {
    const dt = Math.min(1 / 60, remaining);
    session.update(dt);
    remaining -= dt;
  }
}

/** A point `distance` metres before/after a gate along its plane normal. */
function alongNormal(gate: RaceGate, distance: number): { x: number; z: number } {
  return { x: gate.x + Math.sin(gate.heading) * distance, z: gate.z + Math.cos(gate.heading) * distance };
}

function fixture(stageId = "alpine-forest") {
  const library = new StageLibrary();
  const circuit = library.load(stageId);
  const world = buildStageWorld(circuit);
  const gates = toRaceGates(world.gates);
  // Single lap so the tests below isolate #APEX-46's car-driven detection from
  // #APEX-52's multi-lap closed-loop default; the lap interplay is covered by
  // the dedicated multi-lap test further down.
  const session = new StageSession(toStageDefinition(circuit, 500, 1));
  const detector = new GateCrossingDetector(gates);
  return { gates, session, detector };
}

/** Drive the detector through a gate and feed any crossings to the race. */
function driveThrough(
  session: StageSession,
  detector: GateCrossingDetector,
  gate: RaceGate,
): string[] {
  detector.update(alongNormal(gate, -3));
  const crossed = detector.update(alongNormal(gate, 3));
  for (const id of crossed) session.crossGate(id);
  return crossed;
}

describe("car-driven gate crossings (#APEX-46 integration)", () => {
  it("records every split and finishes when the car drives all gates in order", () => {
    const { gates, session, detector } = fixture();
    session.start();
    advance(session, 3); // countdown -> racing
    expect(session.phase).toBe("racing");

    for (const gate of gates) {
      advance(session, 1); // 1 s of driving between gates
      expect(driveThrough(session, detector, gate)).toContain(gate.id);
    }

    expect(session.phase).toBe("finished");
    const result = session.result!;
    expect(result.valid).toBe(true);
    expect(result.splits).toHaveLength(gates.length); // checkpoints + finish
    expect(result.missedCount).toBe(0);
    expect(result.penaltySeconds).toBe(0);
    const sum = result.splits.reduce((acc, s) => acc + s.delta, 0);
    expect(result.totalTime).toBeCloseTo(sum, 9);
  });

  it("penalises a skipped gate when the car crosses a later one", () => {
    const { gates, session, detector } = fixture();
    session.start();
    advance(session, 3);
    const [cp1, cp2, ...rest] = gates;

    // Jump past checkpoint 1 without crossing its aperture (first sample records
    // the position, so no crossing), then drive through checkpoint 2.
    detector.update(alongNormal(cp2!, -3));
    expect(detector.update(alongNormal(cp2!, 3))).toEqual([cp2!.id]);
    session.crossGate(cp2!.id);

    expect(session.controller.missedCount).toBe(1);
    expect(session.controller.penaltySeconds).toBe(5);
    expect(session.phase).toBe("racing");

    // Finish the remaining gates; the run stays valid (1 miss <= maxPenalties).
    for (const gate of rest) {
      advance(session, 1);
      driveThrough(session, detector, gate);
    }
    const result = session.result!;
    expect(result.valid).toBe(true);
    expect(result.missedCount).toBe(1);
    expect(result.penaltySeconds).toBe(5);
    expect(cp1!.id).not.toBe(cp2!.id);
  });

  it("invalidates the run when the car skips past the miss limit", () => {
    const { gates, session, detector } = fixture();
    const finish = gates[gates.length - 1]!;
    session.start();
    advance(session, 3);

    // Cross only the finish: every checkpoint is skipped (4 > maxPenalties 3).
    detector.update(alongNormal(finish, -3));
    expect(detector.update(alongNormal(finish, 3))).toEqual([finish.id]);
    session.crossGate(finish.id);

    expect(session.phase).toBe("invalidated");
    const result = session.result!;
    expect(result.valid).toBe(false);
    expect(result.position).toBeNull();
    expect(result.penaltySeconds).toBe(result.missedCount * 5);
  });

  it("finishes only when the car actually crosses the finish aperture", () => {
    const { gates, session, detector } = fixture();
    const finish = gates[gates.length - 1]!;
    session.start();
    advance(session, 3);

    for (const gate of gates) {
      if (gate.id === finish.id) break;
      advance(session, 1);
      driveThrough(session, detector, gate);
    }
    expect(session.phase).toBe("racing"); // all checkpoints done, not the finish
    driveThrough(session, detector, finish);
    expect(session.phase).toBe("finished");
  });

  it("re-arms on restart so the car can finish a second run", () => {
    const { gates, session, detector } = fixture();
    session.start();
    advance(session, 3);
    for (const gate of gates) {
      advance(session, 1);
      driveThrough(session, detector, gate);
    }
    expect(session.phase).toBe("finished");

    // `bootRace` resets the detector when a new run enters the countdown.
    session.restart();
    detector.reset();
    advance(session, 3);
    for (const gate of gates) {
      advance(session, 1);
      driveThrough(session, detector, gate);
    }
    expect(session.phase).toBe("finished");
    expect(session.result!.valid).toBe(true);
    expect(session.result!.missedCount).toBe(0);
  });

  it("re-arms the detector each lap so a closed-loop stage can finish (#APEX-52)", () => {
    const library = new StageLibrary();
    const circuit = library.load("alpine-forest");
    const gates = toRaceGates(buildStageWorld(circuit).gates);
    // No explicit laps: a closed centreline defaults to a multi-lap run (#APEX-52).
    const session = new StageSession(toStageDefinition(circuit, 1200));
    const detector = new GateCrossingDetector(gates);

    session.start();
    advance(session, 3);
    const totalLaps = session.controller.totalLaps;
    expect(totalLaps).toBeGreaterThan(1);

    // Drive every gate on every lap, mirroring `bootRace`: when the finish line
    // advances the lap, re-arm the detector so the same gates count again.
    for (let lap = 0; lap < totalLaps; lap += 1) {
      for (const gate of gates) {
        advance(session, 1);
        const lapBefore = session.controller.currentLap;
        driveThrough(session, detector, gate);
        if (session.controller.currentLap !== lapBefore) detector.reset();
      }
    }

    expect(session.phase).toBe("finished");
    expect(session.controller.completedLaps).toBe(totalLaps);
    expect(session.result!.valid).toBe(true);
    expect(session.result!.missedCount).toBe(0);
  });
});
