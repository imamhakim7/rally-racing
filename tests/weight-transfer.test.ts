import { describe, expect, it } from "vitest";
import { getSurface } from "../src/physics/surface";
import { Vehicle, type VehicleInput } from "../src/physics/vehicle";
import { weightTransferG } from "../src/physics/weight-transfer";

const DT = 1 / 60;
const TARMAC = getSurface("tarmac");

describe("weightTransferG (#APEX-83 AC3)", () => {
  it("is all zero at rest", () => {
    expect(weightTransferG(0, 0)).toEqual({ gLong: 0, gLat: 0, pitch: 0, roll: 0 });
  });

  it("pitches the nose down under braking and up under acceleration", () => {
    const braking = weightTransferG(-9.81, 0); // ~-1g deceleration
    expect(braking.gLong).toBeCloseTo(-1, 5);
    expect(braking.pitch).toBeLessThan(0);

    const accelerating = weightTransferG(9.81, 0); // ~+1g launch
    expect(accelerating.gLong).toBeCloseTo(1, 5);
    expect(accelerating.pitch).toBeGreaterThan(0);
  });

  it("rolls opposite to the lateral load", () => {
    const rightward = weightTransferG(0, 9.81); // lateral g to the right
    expect(rightward.gLat).toBeCloseTo(1, 5);
    expect(rightward.roll).toBeLessThan(0);
  });

  it("clamps both angles to the configured maximum", () => {
    const hard = weightTransferG(-9.81 * 4, 0, { max: 0.1 });
    expect(hard.pitch).toBeCloseTo(-0.1, 6);
  });
});

describe("Vehicle reports weight transfer without changing the force model", () => {
  it("reports zero g-loads at reset", () => {
    const car = new Vehicle();
    expect(car.telemetry().weightTransfer).toEqual({ gLong: 0, gLat: 0, pitch: 0, roll: 0 });
  });

  it("reports forward g-load and nose-up pitch under sustained throttle", () => {
    const car = new Vehicle();
    const DRIVE: VehicleInput = { throttle: 1, brake: 0, steer: 0, handbrake: false };
    for (let i = 0; i < 60; i++) car.step(DRIVE, DT, TARMAC);
    expect(car.telemetry().weightTransfer.gLong).toBeGreaterThan(0);
    expect(car.telemetry().weightTransfer.pitch).toBeGreaterThan(0);
  });

  it("reports nose-down pitch under hard braking", () => {
    const car = new Vehicle();
    const DRIVE: VehicleInput = { throttle: 1, brake: 0, steer: 0, handbrake: false };
    for (let i = 0; i < 180; i++) car.step(DRIVE, DT, TARMAC);
    const BRAKE: VehicleInput = { throttle: 0, brake: 1, steer: 0, handbrake: false };
    for (let i = 0; i < 20; i++) car.step(BRAKE, DT, TARMAC);
    expect(car.telemetry().weightTransfer.gLong).toBeLessThan(0);
    expect(car.telemetry().weightTransfer.pitch).toBeLessThan(0);
  });
});
