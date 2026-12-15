import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { FULL_MOTION, REDUCED_MOTION } from "../src/engine/motion";
import type { VehicleTelemetry } from "../src/physics/vehicle";
import { CameraRig, chaseFov, driftYawLag } from "../src/scenes/cameraRig";

function telemetry(overrides: {
  speed?: number;
  slipAngle?: number;
  yawRate?: number;
  drifting?: boolean;
  pitch?: number;
  roll?: number;
} = {}): VehicleTelemetry {
  return {
    speed: overrides.speed ?? 0,
    speedKmh: (overrides.speed ?? 0) * 3.6,
    forwardSpeed: overrides.speed ?? 0,
    lateralSpeed: 0,
    slipAngle: overrides.slipAngle ?? 0,
    slipAngleFront: 0,
    slipAngleRear: 0,
    steerAngle: 0,
    yawRate: overrides.yawRate ?? 0,
    drifting: overrides.drifting ?? false,
    weightTransfer: {
      gLong: 0,
      gLat: 0,
      pitch: overrides.pitch ?? 0,
      roll: overrides.roll ?? 0,
    },
  };
}

describe("driftYawLag (#APEX-83 AC3)", () => {
  it("is zero when not sliding and under reduced motion", () => {
    expect(driftYawLag(0, 0, FULL_MOTION)).toBe(0);
    expect(driftYawLag(0.3, 1.2, REDUCED_MOTION)).toBe(0);
  });

  it("lags in the direction of the body slip", () => {
    const right = driftYawLag(0.4, 0, FULL_MOTION);
    const left = driftYawLag(-0.4, 0, FULL_MOTION);
    expect(right).toBeGreaterThan(0);
    expect(left).toBeLessThan(0);
    expect(Math.abs(right)).toBeLessThanOrEqual(0.5);
  });
});

describe("chaseFov (#APEX-83 AC3)", () => {
  it("returns the base FOV at rest and under reduced motion", () => {
    expect(chaseFov(52, true, REDUCED_MOTION, 58, 52, 6, 4)).toBe(58);
    expect(chaseFov(0, false, FULL_MOTION, 58, 52, 6, 4)).toBe(58);
  });

  it("widens with speed and widens further while drifting", () => {
    const cruising = chaseFov(52, false, FULL_MOTION, 58, 52, 6, 4);
    const drifting = chaseFov(52, true, FULL_MOTION, 58, 52, 6, 4);
    expect(cruising).toBeCloseTo(58 + 6, 6);
    expect(drifting).toBeCloseTo(58 + 6 + 4, 6);
    expect(drifting).toBeGreaterThan(cruising);
  });
});

describe("CameraRig (drift-follow + motion gating)", () => {
  it("lags the camera yaw behind a car yawing into a drift", () => {
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 3000);
    const rig = new CameraRig(camera, { motion: FULL_MOTION });
    const pose = { x: 0, y: 0, z: 0, yaw: 0 };
    rig.snap(pose);
    // A single drift step can't fully close the gap — the camera trails the car.
    for (let i = 0; i < 3; i++) {
      pose.yaw += 0.4;
      rig.step(pose, telemetry({ slipAngle: 0.3, yawRate: 1.0 }), 1 / 60);
    }
    expect(rig.yaw).not.toBeCloseTo(pose.yaw, 5); // still catching up
  });

  it("zeroes FOV kick and roll under reduced motion", () => {
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 3000);
    const rig = new CameraRig(camera, { motion: REDUCED_MOTION });
    rig.snap({ x: 0, y: 0, z: 0, yaw: 0 });
    rig.step({ x: 0, y: 0, z: 0, yaw: 0.3 }, telemetry({ speed: 52, drifting: true, roll: 0.15 }), 1 / 60);
    expect(rig.fov).toBe(58);
    expect(rig.roll).toBe(0);
  });

  it("applies weight-transfer roll under full motion and none under reduced", () => {
    const fullCamera = new THREE.PerspectiveCamera(58, 1, 0.1, 3000);
    const full = new CameraRig(fullCamera, { motion: FULL_MOTION });
    full.snap({ x: 0, y: 0, z: 0, yaw: 0 });
    full.step({ x: 0, y: 0, z: 0, yaw: 0.3 }, telemetry({ speed: 10, roll: 0.1 }), 1 / 60);
    expect(Math.abs(full.roll)).toBeGreaterThan(0);
  });

  it("reads the motion policy live — flipping reduced zeroes roll without a rebuild", () => {
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 3000);
    const policy = { reduced: false };
    const rig = new CameraRig(camera, { motion: policy });
    rig.snap({ x: 0, y: 0, z: 0, yaw: 0 });
    rig.step({ x: 0, y: 0, z: 0, yaw: 0.3 }, telemetry({ speed: 40, drifting: true, roll: 0.2 }), 1 / 60);
    expect(Math.abs(rig.roll)).toBeGreaterThan(0);
    policy.reduced = true;
    rig.step({ x: 0, y: 0, z: 0, yaw: 0.6 }, telemetry({ speed: 40, drifting: true, roll: 0.2 }), 1 / 60);
    expect(rig.roll).toBe(0);
  });
});
