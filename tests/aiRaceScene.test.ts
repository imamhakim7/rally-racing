import { describe, expect, it } from "vitest";
import { StageLibrary } from "../src/stage/library";
import { createAiRaceScene } from "../src/scenes/aiRaceScene";
import { weatherGripMultiplier } from "../src/stage/weather";
import { FULL_MOTION, REDUCED_MOTION } from "../src/engine/motion";

const library = new StageLibrary();

describe("visible AI race scene", () => {
  it("renders four cars that make progress along the stage", () => {
    const circuit = library.load(library.list()[0]!.id);
    const scene = createAiRaceScene(circuit, { seed: 7 });
    expect(scene.carCount).toBe(4);

    for (let i = 0; i < 60 * 3; i += 1) {
      scene.update(1 / 60);
      scene.interpolate(0);
    }
    expect(scene.simulationTime).toBeCloseTo(3, 3);
    expect(scene.leaderProgress).toBeGreaterThan(0);
    expect(scene.leaderId).toMatch(/^cpu-/);

    const snap = scene.snapshot();
    expect(snap.cars).toHaveLength(4);
    expect(snap.onScreen).toBeGreaterThanOrEqual(1);
    expect(snap.roadHalfWidth).toBeGreaterThan(0);
    scene.dispose();
  });

  it("runs a full race in which every car stays on the road and never overlaps", () => {
    const circuit = library.load(library.list()[0]!.id);
    const scene = createAiRaceScene(circuit, { seed: 7 });
    const halfWidth = circuit.road.width / 2;

    let minSeparation = Infinity;
    let offRoad = 0;
    let steps = 0;
    // Long circuits (#APEX-52: laps of >=1500 m) need a longer cap than the old
    // short sprints; the loop still breaks as soon as every car finishes.
    while (steps < 60 * 240) {
      scene.update(1 / 60);
      scene.interpolate(0);
      const snap = scene.snapshot();
      for (const car of snap.cars) {
        if (!car.finished && Math.abs(car.centerOffset) > halfWidth + 1e-6) offRoad += 1;
      }
      for (let i = 0; i < snap.cars.length; i += 1) {
        for (let j = i + 1; j < snap.cars.length; j += 1) {
          const d = Math.hypot(
            snap.cars[i]!.x - snap.cars[j]!.x,
            snap.cars[i]!.z - snap.cars[j]!.z,
          );
          minSeparation = Math.min(minSeparation, d);
        }
      }
      steps += 1;
      if (snap.cars.every((c) => c.finished)) break;
    }

    const final = scene.snapshot();
    expect(final.cars.every((c) => c.finished)).toBe(true);
    expect(offRoad).toBe(0);
    expect(minSeparation).toBeGreaterThan(2.0);
    scene.dispose();
  });

  it("applies camera motion only when full motion is allowed (#APEX-12, AC4)", () => {
    const circuit = library.load(library.list()[0]!.id);
    const reduced = createAiRaceScene(circuit, { seed: 7, motion: REDUCED_MOTION });
    const full = createAiRaceScene(circuit, { seed: 7, motion: FULL_MOTION });
    for (let i = 0; i < 60 * 6; i += 1) {
      reduced.update(1 / 60);
      reduced.interpolate(0);
      full.update(1 / 60);
      full.interpolate(0);
    }
    expect(reduced.cameraEffects()).toEqual({ shake: 0, blur: 0 });
    expect(full.cameraEffects().blur).toBeGreaterThan(0);
    expect(full.cameraEffects().shake).toBeGreaterThan(0);
    reduced.dispose();
    full.dispose();
  });

  it("switches weather at runtime and the race physics steps under it (#APEX-42)", () => {
    const circuit = library.load(library.list()[0]!.id);
    // Two identical seeded races: one stays dry, the other is switched to rain
    // through the runtime API. The assertion is on the RACE's own progress — the
    // physics step's output — not a re-derivation of the resolver, so it fails if
    // `update()` ever stops passing `sky.weather` into `physicsSurfaceAt`.
    const dry = createAiRaceScene(circuit, { seed: 7 });
    const wet = createAiRaceScene(circuit, { seed: 7 });
    expect(dry.weather).toBe("clear");
    expect(wet.setWeather("rain")).toBe("rain");
    expect(wet.weather).toBe("rain");
    expect(wet.sky.weather).toBe("rain");
    expect(wet.sky.state.gripMultiplier).toBeCloseTo(weatherGripMultiplier("rain"), 6);

    for (let i = 0; i < 60 * 8; i += 1) {
      dry.update(1 / 60);
      wet.update(1 / 60);
    }
    expect(wet.simulationTime).toBeCloseTo(8, 3);
    // Rain (grip 0.65) must cost measurable progress and speed, not just fog.
    expect(wet.leaderProgress).toBeLessThan(dry.leaderProgress);
    const dryLeader = dry.snapshot().cars.find((car) => car.id === dry.leaderId)!;
    const wetLeader = wet.snapshot().cars.find((car) => car.id === wet.leaderId)!;
    expect(wetLeader.speed).toBeLessThan(dryLeader.speed);
    dry.dispose();
    wet.dispose();
  });

  it("resizes its camera without error", () => {
    const circuit = library.load(library.list()[0]!.id);
    const scene = createAiRaceScene(circuit, { seed: 1 });
    scene.resize(0, 0);
    scene.resize(1280, 720);
    expect(scene.camera.aspect).toBeCloseTo(1280 / 720, 5);
    scene.dispose();
  });
});
