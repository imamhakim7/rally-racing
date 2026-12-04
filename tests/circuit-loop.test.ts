import { describe, expect, it } from "vitest";
import { StageLibrary } from "../src/stage/library";
import {
  CIRCUIT_TARGET_LENGTH_M,
  sampleSpline,
} from "../src/stage/spline";

// #APEX-52 AC1/AC2/AC4: every bundled circuit is a closed loop whose start and
// finish meet seamlessly, is at least the agreed target length, and has no gaps
// or dead ends along the centreline.
const library = new StageLibrary();
const stages = library.list().map((entry) => library.load(entry.id));

describe("#APEX-52 closed-loop circuits", () => {
  it("ships at least one stage (the loop checks are not vacuous)", () => {
    expect(stages.length).toBeGreaterThanOrEqual(6);
  });

  it("marks every bundled circuit closed (AC1)", () => {
    for (const circuit of stages) {
      expect(circuit.spline.closed, circuit.id).toBe(true);
    }
  });

  it("meets the agreed target length on every circuit (AC2)", () => {
    for (const circuit of stages) {
      const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
      expect(spline.length, circuit.id).toBeGreaterThanOrEqual(CIRCUIT_TARGET_LENGTH_M);
    }
  });

  it("shares one seam sample between the end and the start (AC1/AC4)", () => {
    for (const circuit of stages) {
      const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
      const start = spline.sampleAtT(0).position;
      const end = spline.sampleAtT(1).position;
      // 1 cm tolerance: the loop closes on itself with no gap.
      expect(Math.hypot(end.x - start.x, end.y - start.y, end.z - start.z), circuit.id)
        .toBeLessThanOrEqual(0.01);
    }
  });

  it("places the start pose on the loop and the finish at the seam (AC1)", () => {
    for (const circuit of stages) {
      const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
      const seam = spline.sampleAtT(1).position;
      // The authored start is the curve's first control point, which is the seam.
      expect(Math.hypot(circuit.start.position[0] - seam.x, circuit.start.position[2] - seam.z), circuit.id)
        .toBeLessThanOrEqual(0.01);
      // The finish gate resolves to the same world point as the start.
      const finish = spline.sampleAtT(circuit.finish.t).position;
      expect(Math.hypot(finish.x - circuit.start.position[0], finish.z - circuit.start.position[2]), circuit.id)
        .toBeLessThanOrEqual(0.01);
    }
  });

  it("advances monotonically with no gaps, teleports or dead ends (AC4)", () => {
    for (const circuit of stages) {
      const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
      const step = circuit.road.sampleStep;
      let previous = -1;
      for (let i = 0; i < spline.count; i += 1) {
        const d = spline.distances[i]!;
        expect(d, `${circuit.id} sample ${i}`).toBeGreaterThanOrEqual(previous);
        if (i > 0) {
          const delta = d - previous;
          // Cross-sections are evenly spaced; nothing may jump a full sample gap.
          expect(delta, `${circuit.id} step ${i}`).toBeGreaterThan(0);
          expect(delta, `${circuit.id} step ${i}`).toBeLessThanOrEqual(step * 2);
        }
        previous = d;
      }
      // `distances` is Float32; compare against the Float64 length with slack.
      expect(Math.abs(spline.distances[spline.count - 1]! - spline.length), circuit.id)
        .toBeLessThan(0.01);
    }
  });

  it("defaults a closed circuit to a multi-lap definition", async () => {
    const { toStageDefinition, DEFAULT_CLOSED_LOOP_LAPS } = await import("../src/stage/race-adapter");
    for (const circuit of stages) {
      const stage = toStageDefinition(circuit, 1500);
      expect(stage.laps, circuit.id).toBe(DEFAULT_CLOSED_LOOP_LAPS);
      expect(stage.laps!).toBeGreaterThan(1);
    }
  });
});
