import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  StageLibrary,
  buildStageWorld,
  sampleSpline,
  createStageScene,
  type StageCircuit,
  type StagePlayer,
  type StagePlayerContext,
  type DriveCarry,
} from "../src/stage";
import { createPlayerCar } from "../src/scenes/playerCar";
import type { VehicleInput } from "../src/physics/vehicle";
import { clone, makeStageDocument } from "./stage-fixtures";

// #APEX-87 review C1: the frame-budget governor steps the preset DURING a
// stage; the rebuild that carries (LOD/materials/smoke/rig) must not rebuild
// the SIM. A step-down that teleports the car to the start line with zero
// velocity while the stage clock runs is a Critical gameplay regression.

const DRIVE: VehicleInput = { throttle: 1, brake: 0, steer: 0, handbrake: false };
const DT = 1 / 60;

function singleStageLibrary(): StageLibrary {
  return new StageLibrary([{ source: "test-stage.json", data: clone(makeStageDocument()) }]);
}

function contextFor(circuit: StageCircuit): StagePlayerContext {
  return {
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 3000),
    world: buildStageWorld(circuit),
    circuit,
    spline: sampleSpline(circuit.spline, circuit.road.sampleStep),
    weather: () => circuit.weather,
  };
}

describe("drive carry across a quality rebuild (#APEX-87 review C1)", () => {
  it("player level: snapshot/restore survives a rebuild with position AND velocity", () => {
    const library = singleStageLibrary();
    const context = contextFor(library.load(library.list()[0]!.id));

    const before = createPlayerCar(context, { quality: "low" });
    for (let i = 0; i < 120; i += 1) {
      before.setInput(DRIVE);
      before.update(DT);
    }
    const posBefore = before.position();
    const speedBefore = before.speedKmh();
    const progressBefore = before.progress;
    expect(speedBefore).toBeGreaterThan(5); // it actually drove
    const carry = before.driveSnapshot();
    before.dispose();

    // A rebuild: a fresh car starts at the start line with zero velocity…
    const rebuilt = createPlayerCar(context, { quality: "low" });
    expect(rebuilt.speedKmh()).toBe(0); // sanity: nothing carried without restoreDrive
    rebuilt.restoreDrive(carry);

    const posAfter = rebuilt.position();
    expect(posAfter.x).toBeCloseTo(posBefore.x, 3);
    expect(posAfter.z).toBeCloseTo(posBefore.z, 3);
    expect(rebuilt.speedKmh()).toBeCloseTo(speedBefore, 1);
    expect(rebuilt.progress).toBeCloseTo(progressBefore, 4);
    rebuilt.dispose();
  });

  it("player level: a junk carry is refused, not applied (no NaN teleport)", () => {
    const library = singleStageLibrary();
    const context = contextFor(library.load(library.list()[0]!.id));
    const car = createPlayerCar(context, { quality: "low" });
    const start = car.position();
    for (const junk of [
      undefined,
      null,
      {},
      { vehicle: {} },
      { vehicle: { x: NaN, z: 0, yaw: 0, vLong: 0, vLat: 0, yawRate: 0 } },
    ]) {
      car.restoreDrive(junk as DriveCarry);
      expect(Number.isFinite(car.position().x)).toBe(true);
      expect(car.position().x).toBeCloseTo(start.x, 5);
      expect(car.position().z).toBeCloseTo(start.z, 5);
    }
    car.dispose();
  });

  it("scene level: setQuality rebuilds the player but restores its drive state", () => {
    const library = singleStageLibrary();
    interface Fake extends StagePlayer {
      readonly token: DriveCarry;
      readonly restored: DriveCarry[];
    }
    const made: Fake[] = [];
    const player = (_context: StagePlayerContext): StagePlayer => {
      const fake: Fake = {
        token: { marker: made.length },
        restored: [],
        update() {},
        interpolate() {},
        position: () => ({ x: 1, z: 2 }),
        speedKmh: () => 42,
        dispose() {},
        driveSnapshot: () => fake.token,
        restoreDrive(carry) {
          fake.restored.push(carry);
        },
      };
      made.push(fake);
      return fake;
    };

    const handle = createStageScene(library, undefined, { player, quality: "low" });
    expect(made.length).toBe(1);
    handle.setQuality("high");
    expect(made.length).toBe(2);
    // The rebuilt player received the OUTGOING player's token…
    expect(made[1]!.restored).toEqual([made[0]!.token]);
    // …and the purchase actually happened alongside (this is the B1 half).
    const sun = handle.sky.sun;
    const csmLights = handle.scene.children.filter(
      (o) => o instanceof THREE.DirectionalLight && o !== sun,
    ).length;
    expect(csmLights).toBe(3); // high buys its cascades
    expect(sun.castShadow).toBe(false);

    handle.setQuality("low");
    expect(made.length).toBe(3);
    expect(made[2]!.restored).toEqual([made[1]!.token]);
    handle.dispose();
  });

  it("scene level: a player without the carry hooks still survives setQuality", () => {
    const library = singleStageLibrary();
    let built = 0;
    const player = (): StagePlayer => {
      built += 1;
      return {
        update() {},
        interpolate() {},
        dispose() {},
        position: () => ({ x: 0, z: 0 }),
        speedKmh: () => 0,
      } satisfies StagePlayer;
    };
    const handle = createStageScene(library, undefined, { player, quality: "low" });
    expect(() => handle.setQuality("high")).not.toThrow();
    expect(built).toBe(2);
    handle.dispose();
  });
});
