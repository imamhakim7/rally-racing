import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// #APEX-46 — the play path is the one file no unit test imports. Pin the wiring
// seams by name so a later rebase cannot silently drop the car-driven detector or
// re-introduce the HUD keyboard harness.
const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
const hud = readFileSync(new URL("../src/race/hud.ts", import.meta.url), "utf8");
const boot = readFileSync(new URL("../src/race/index.ts", import.meta.url), "utf8");
const vsCpu = readFileSync(new URL("../src/race/raceVsCpu.ts", import.meta.url), "utf8");

describe("src/main.ts — car-driven gate wiring (#APEX-46)", () => {
  it("feeds the detector from the player car's in-world position and the stage gates", () => {
    expect(main).toMatch(/toRaceGates\(/);
    expect(main).toMatch(/gates:\s*toRaceGates\(/);
    expect(main).toMatch(/carPosition:\s*\(\)\s*=>/);
    expect(main).toMatch(/race\.setGates\(/);
    // C1: the detector must read the in-world player car, not a second `Vehicle`.
    expect(main).toMatch(/carPosition:\s*\(\)\s*=>[^\n]*playerCar\(\)/);
    expect(main).not.toMatch(/new Vehicle\(/);
    expect(main).not.toMatch(/createTelemetryHarness\(/);
  });

  it("sources HUD telemetry from the player car, not a shadow vehicle", () => {
    expect(main).toMatch(/createVehicleTelemetryFeed\(/);
    expect(main).toMatch(/telemetry\.read\(\)\.speedKmh/);
    expect(main).not.toMatch(/createPlayerTelemetryFeed\(/);
  });

  it("places the car on the start line and exposes an evidence hook", () => {
    expect(main).toMatch(/spawnAtStart\(/);
    expect(main).toMatch(/placeCar/);
  });
});

describe("src/race/hud.ts — keyboard harness removed (#APEX-46)", () => {
  it("no longer simulates gate crossings from the keyboard", () => {
    expect(hud).not.toMatch(/onCrossGate/);
    expect(hud).not.toMatch(/currentStageGateIds/);
    // No digit-gate branch and no `F` => finish branch.
    expect(hud).not.toMatch(/\^\[1-9\]\$/);
    expect(hud).not.toMatch(/key === "f"/);
  });
});

describe("src/race/index.ts — bootRace owns the detector (#APEX-46)", () => {
  it("creates a detector from the gates and feeds crossings to the session", () => {
    expect(boot).toMatch(/new GateCrossingDetector\(/);
    expect(boot).toMatch(/session\.crossGate\(gateId\)/);
    expect(boot).toMatch(/carPosition/);
  });

  it("re-arms the detector when a closed-loop finish advances the lap (#APEX-52)", () => {
    // A closed circuit runs several laps; the finish resets the controller's
    // per-lap gate order, so the in-world detector must re-arm at the line.
    expect(boot).toMatch(/currentLap/);
    expect(boot).toMatch(/detector\.reset\(\)/);
  });
});

describe("src/race/raceVsCpu.ts — per-car detector re-arms (#APEX-63)", () => {
  it("re-arms the player detector on start, restart and quit", () => {
    // Every new run (menu start / restart) re-arms so the same gates can be
    // crossed again, and quit clears the crossing state.
    expect(vsCpu).toMatch(/detector\.reset\(\)/);
    expect(vsCpu).toMatch(/new GateCrossingDetector\(/);
  });

  it("feeds the player's own in-world position into its detector", () => {
    expect(vsCpu).toMatch(/detector\.update\(\{ x: next\.x, z: next\.z \}\)/);
    expect(vsCpu).toMatch(/race\.crossGate\(gateId\)/);
  });
});
