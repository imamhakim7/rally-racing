import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  StageLibrary,
  buildStageWorld,
  sampleSpline,
  disposeStageWorld,
  createStageScene,
  type StagePlayerContext,
} from "../src/stage";
import { createPlayerCar, type PlayerCar } from "../src/scenes/playerCar";
import type { VehicleInput } from "../src/physics/vehicle";
import { clone, makeStageDocument } from "./stage-fixtures";

const DRIVE: VehicleInput = { throttle: 1, brake: 0, steer: 0, handbrake: false };
const DT = 1 / 60;

function singleStageLibrary(mutate?: (doc: Record<string, unknown>) => void): StageLibrary {
  const doc = clone(makeStageDocument());
  mutate?.(doc);
  return new StageLibrary([{ source: "test-stage.json", data: doc }]);
}

function contextFor(library: StageLibrary, id?: string): StagePlayerContext {
  const circuit = id ? library.load(id) : library.load(library.list()[0]!.id);
  const world = buildStageWorld(circuit);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 3000);
  const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
  return { scene, camera, world, circuit, spline, weather: () => circuit.weather };
}

/** Arc-length fraction of a point on a context's centreline. */
function progressOf(context: StagePlayerContext, x: number, z: number): number {
  return context.world.containment.project(x, z).t;
}

function steps(car: PlayerCar, input: VehicleInput, count: number): void {
  for (let i = 0; i < count; i += 1) {
    car.setInput(input);
    car.update(DT);
    car.interpolate(0.5);
  }
}

describe("#APEX-45 player car scene layer", () => {
  it("AC1: places the car on the road at the start and keeps it on screen", () => {
    const context = contextFor(singleStageLibrary());
    const car = createPlayerCar(context);

    // The car is in the scene graph and at the authored start pose.
    expect(context.scene.children).toContain(car.mesh);
    expect(car.mesh.position.x).toBeCloseTo(0, 5);
    expect(car.mesh.position.z).toBeCloseTo(0, 5);

    // The chase camera is attached and the car projects inside the frustum.
    context.camera.updateMatrixWorld();
    const ndc = car.mesh.position.clone().project(context.camera);
    expect(Math.abs(ndc.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(ndc.y)).toBeLessThanOrEqual(1);
    expect(ndc.z).toBeGreaterThanOrEqual(-1);
    expect(ndc.z).toBeLessThanOrEqual(1);

    car.dispose();
    disposeStageWorld(context.world);
  });

  it("AC2: drives forward under throttle through the fixed physics step", () => {
    const context = contextFor(singleStageLibrary());
    const car = createPlayerCar(context);
    steps(car, DRIVE, 120);

    expect(car.vehicle.getState().vLong).toBeGreaterThan(5);
    expect(car.telemetry().speedKmh).toBeGreaterThan(20);
    // Start heads +Z (headingDeg 0), so the car moved along +Z.
    expect(car.mesh.position.z).toBeGreaterThan(5);
    expect(car.progress).toBeGreaterThan(0);

    car.dispose();
    disposeStageWorld(context.world);
  });

  it("AC2: braking then reversing drives the car backwards", () => {
    const context = contextFor(singleStageLibrary());
    const car = createPlayerCar(context);
    // Build up speed, then hold the brake until the model reverses.
    steps(car, DRIVE, 60);
    steps(car, { throttle: 0, brake: 1, steer: 0, handbrake: false }, 240);
    expect(car.vehicle.getState().vLong).toBeLessThan(-1);
    car.dispose();
    disposeStageWorld(context.world);
  });

  it("AC2: identical inputs and steps produce an identical pose (fixed step)", () => {
    const a = createPlayerCar(contextFor(singleStageLibrary()));
    const b = createPlayerCar(contextFor(singleStageLibrary()));
    steps(a, { throttle: 1, brake: 0, steer: 0.4, handbrake: false }, 200);
    steps(b, { throttle: 1, brake: 0, steer: 0.4, handbrake: false }, 200);
    expect(b.vehicle.getState()).toEqual(a.vehicle.getState());
    expect(b.mesh.position.toArray()).toEqual(a.mesh.position.toArray());
    a.dispose();
    b.dispose();
  });

  it("AC3: the chase camera trails the car and never detaches", () => {
    const context = contextFor(singleStageLibrary());
    const car = createPlayerCar(context);
    // A slalom: full lock one way, then the other — the camera must keep up.
    for (let segment = 0; segment < 8; segment += 1) {
      const steer = segment % 2 === 0 ? 1 : -1;
      steps(car, { throttle: 0.8, brake: 0, steer, handbrake: false }, 45);
      const distance = context.camera.position.distanceTo(car.mesh.position);
      expect(distance).toBeLessThan(25);
      context.camera.updateMatrixWorld();
      const ndc = car.mesh.position.clone().project(context.camera);
      expect(Math.abs(ndc.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(ndc.y)).toBeLessThanOrEqual(1);
    }
    car.dispose();
    disposeStageWorld(context.world);
  });

  it("AC4: authored surface grip changes the drive (tarmac vs low-grip gravel)", () => {
    const tarmac = createPlayerCar(
      contextFor(
        singleStageLibrary((doc) => {
          doc.road = { width: 8, sampleStep: 2, surface: "tarmac", bankingDeg: 0 };
          doc.surfaces = [{ id: "sz", surface: "tarmac", from: 0, to: 1, grip: 1 }];
        }),
      ),
    );
    const gravel = createPlayerCar(
      contextFor(
        singleStageLibrary((doc) => {
          doc.road = { width: 8, sampleStep: 2, surface: "gravel", bankingDeg: 0 };
          doc.surfaces = [{ id: "sz", surface: "gravel", from: 0, to: 1, grip: 0.4 }];
        }),
      ),
    );
    steps(tarmac, DRIVE, 150);
    steps(gravel, DRIVE, 150);
    expect(tarmac.telemetry().speed).toBeGreaterThan(gravel.telemetry().speed * 1.1);
    tarmac.dispose();
    gravel.dispose();
  });

  it("AC4: ribbon containment pulls a runaway car back inside the corridor", () => {
    const context = contextFor(singleStageLibrary());
    const car = createPlayerCar(context);
    // Teleport the car far off the road, still fast.
    car.vehicle.setState({ x: 40, z: 0, vLong: 25, vLat: 0 });
    car.update(DT);

    const state = car.vehicle.getState();
    const lateral = Math.abs(context.world.containment.project(state.x, state.z).lateral);
    expect(lateral).toBeLessThanOrEqual(context.world.containment.halfWidth + 1e-6);
    // Contact damps the speed (impact < 1) rather than carrying it through.
    expect(car.vehicle.getState().vLong).toBeLessThan(25);

    car.dispose();
    disposeStageWorld(context.world);
  });

  it("AC5: every bundled stage is drivable and stays on the corridor", () => {
    const library = new StageLibrary();
    const ids = library.list().map((entry) => entry.id);
    expect(ids.length).toBeGreaterThanOrEqual(6);

    for (const id of ids) {
      const context = contextFor(library, id);
      const car = createPlayerCar(context);
      const start = { x: car.mesh.position.x, z: car.mesh.position.z };
      steps(car, DRIVE, 180);

      const state = car.vehicle.getState();
      const lateral = Math.abs(context.world.containment.project(state.x, state.z).lateral);
      const travelled = Math.hypot(state.x - start.x, state.z - start.z);

      expect(travelled, `${id} should move`).toBeGreaterThan(3);
      expect(lateral, `${id} should stay on the corridor`).toBeLessThanOrEqual(
        context.world.containment.halfWidth + 1e-6,
      );
      expect(progressOf(context, state.x, state.z), `${id} should progress`).toBeGreaterThan(0);

      context.camera.updateMatrixWorld();
      const ndc = car.mesh.position.clone().project(context.camera);
      expect(Math.abs(ndc.x), `${id} car on screen`).toBeLessThanOrEqual(1);
      expect(Math.abs(ndc.y), `${id} car on screen`).toBeLessThanOrEqual(1);

      car.dispose();
      disposeStageWorld(context.world);
    }
  });
});

describe("#APEX-45 stage scene integration", () => {
  it("builds a player for the world and rebuilds it on a stage swap", () => {
    const alpha = clone(makeStageDocument());
    alpha.id = "alpha";
    alpha.name = "Alpha";
    const beta = clone(makeStageDocument());
    beta.id = "beta";
    beta.name = "Beta";
    beta.biome = "coastal";
    const library = new StageLibrary([
      { source: "alpha.json", data: alpha },
      { source: "beta.json", data: beta },
    ]);

    const scene = createStageScene(library, undefined, {
      player: (context) => createPlayerCar(context),
    });
    const first = scene.player as PlayerCar;
    expect(first).toBeTruthy();
    expect(scene.scene.children).toContain(first.mesh);

    first.setInput(DRIVE);
    scene.update(DT);
    scene.interpolate(0.5);
    expect(first.vehicle.getState().vLong).toBeGreaterThan(0);

    scene.load("beta");
    const second = scene.player as PlayerCar;
    expect(second).toBeTruthy();
    expect(second).not.toBe(first);
    expect(scene.scene.children).not.toContain(first.mesh);
    expect(scene.scene.children).toContain(second.mesh);

    scene.dispose();
    expect(scene.player).toBeNull();
  });

  it("stays a static scene when no player factory is supplied", () => {
    const scene = createStageScene(singleStageLibrary());
    expect(scene.player).toBeNull();
    scene.update(DT);
    scene.interpolate(0.5);
    scene.dispose();
  });
});
