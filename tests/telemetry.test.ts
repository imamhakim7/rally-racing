import { describe, expect, it, vi } from "vitest";
import { getSurface, type Surface } from "../src/physics/surface";
import type { VehicleTelemetry } from "../src/physics/vehicle";
import {
  createVehicleTelemetryFeed,
  slip01FromTelemetry,
  type VehicleTelemetrySource,
} from "../src/race/telemetry";

/** Minimal fake of the in-world car's structural telemetry view. */
function fakeCar(
  overrides: {
    speedKmh?: number;
    slipAngle?: number;
    drifting?: boolean;
    progress?: number;
    x?: number;
    z?: number;
    surface?: Surface;
  } = {},
): VehicleTelemetrySource {
  const {
    speedKmh = 0,
    slipAngle = 0,
    drifting = false,
    progress = 0,
    x = 0,
    z = 0,
    surface = getSurface("gravel"),
  } = overrides;
  const telemetry: VehicleTelemetry = {
    speed: speedKmh / 3.6,
    speedKmh,
    forwardSpeed: speedKmh / 3.6,
    lateralSpeed: 0,
    slipAngle,
    slipAngleFront: slipAngle,
    slipAngleRear: slipAngle,
    steerAngle: 0,
    yawRate: 0,
    drifting,
    weightTransfer: { gLong: 0, gLat: 0, pitch: 0, roll: 0 },
  };
  return {
    telemetry: () => telemetry,
    position: () => ({ x, z }),
    surface,
    progress,
  };
}

describe("createVehicleTelemetryFeed (#APEX-47)", () => {
  it("projects the in-world car's speed and arc-length progress (AC1)", () => {
    const feed = createVehicleTelemetryFeed(() => fakeCar({ speedKmh: 132.4, progress: 0.42 }));
    const snapshot = feed.read();
    expect(snapshot.speedKmh).toBe(132.4);
    expect(snapshot.progressRatio).toBe(0.42);
  });

  it("exposes the car's position, resolved surface and slip (AC1/AC3)", () => {
    const surface = getSurface("mud");
    const feed = createVehicleTelemetryFeed(() =>
      fakeCar({ x: 12, z: -7, surface, slipAngle: Math.PI / 4 }),
    );
    expect(feed.position!()).toEqual({ x: 12, z: -7 });
    expect(feed.surface!().id).toBe("mud");
    expect(feed.slip!()).toBeCloseTo(1, 6);
  });

  it("projects the rebuilt car after a stage swap, not a stale reference (AC4)", () => {
    let car = fakeCar({ speedKmh: 10, progress: 0.1, x: 0, z: 0 });
    const feed = createVehicleTelemetryFeed(() => car);
    expect(feed.read().speedKmh).toBe(10);

    car = fakeCar({ speedKmh: 90, progress: 0.8, x: 500, z: 100 });
    expect(feed.read().speedKmh).toBe(90);
    expect(feed.read().progressRatio).toBe(0.8);
    expect(feed.position!()).toEqual({ x: 500, z: 100 });
  });

  it("is neutral and never throws without an in-world car (AC5)", () => {
    const feed = createVehicleTelemetryFeed(() => null);
    expect(feed.read()).toEqual({ speedKmh: 0 });
    expect(feed.position!()).toBeNull();
    expect(feed.surface!().id).toBe("tarmac");
    expect(feed.slip!()).toBe(0);
    expect(() => feed.dispose()).not.toThrow();
    expect(() => feed.dispose()).not.toThrow();
  });

  it("owns no simulation — reading does not step or mutate the car", () => {
    // The port is a read-only projection (epic principle 2): if it ever stepped
    // the vehicle it would recreate the second-simulation defect this removes.
    const car = fakeCar({ speedKmh: 50 });
    const spy = vi.spyOn(car, "telemetry");
    const feed = createVehicleTelemetryFeed(() => car);
    feed.read();
    feed.slip!();
    expect(spy).toHaveBeenCalled();
    expect("update" in feed).toBe(false);
  });
});

describe("slip01FromTelemetry (#APEX-47)", () => {
  it("maps zero slip to 0 and a 45° slip angle to full scrub", () => {
    expect(slip01FromTelemetry(fakeCar({ slipAngle: 0 }).telemetry())).toBe(0);
    expect(slip01FromTelemetry(fakeCar({ slipAngle: Math.PI / 4 }).telemetry())).toBe(1);
  });

  it("clamps beyond the reference and floors a handbrake drift", () => {
    expect(slip01FromTelemetry(fakeCar({ slipAngle: Math.PI }).telemetry())).toBe(1);
    expect(slip01FromTelemetry(fakeCar({ slipAngle: 0, drifting: true }).telemetry())).toBe(0.8);
  });

  it("returns 0 for a non-finite slip angle rather than NaN", () => {
    expect(slip01FromTelemetry(fakeCar({ slipAngle: Number.NaN }).telemetry())).toBe(0);
  });
});
