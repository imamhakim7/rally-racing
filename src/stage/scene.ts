/**
 * `SceneHandle` adapter for stage circuits.
 *
 * Provides a single three.js scene whose contents are swapped by `load(id)`. It
 * implements the engine's `SceneHandle` port, so `createEngine(canvas, {
 * sceneHandle })` renders the currently selected stage, and the stage select
 * can change circuits live without reloading the page (or the WebGL context).
 */
import * as THREE from "three";
import type { SceneHandle } from "../engine/scene";
import type { StageLibrary } from "./library";
import { buildStageWorld, disposeStageWorld } from "./world";
import { sampleSpline, type SampledSpline } from "./spline";
import { createSkyRig, type SkyRig } from "./sky";
import type { StageCircuit, StageWorld, WeatherPreset } from "./types";

/**
 * Everything a player-car implementation needs for one built world (#APEX-45).
 * Passed to the injected factory so the stage subsystem never imports the scene
 * subsystem: `src/main.ts` is the composition root that supplies the real one.
 */
export interface StagePlayerContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  world: StageWorld;
  circuit: StageCircuit;
  /** The world's sampled centreline (start pose, road height, projection). */
  spline: SampledSpline;
  /** Live sky weather, so the grip the car reads follows runtime changes. */
  weather: () => WeatherPreset;
}

/** A drivable player car driven by the engine's fixed step. */
export interface StagePlayer {
  /** Advance the simulation by one fixed `dt` (no rendering). */
  update(dt: number): void;
  /** Apply render interpolation for `alpha` in [0,1) (no drawing). */
  interpolate(alpha: number): void;
  dispose(): void;
  /**
   * Interpolated world x/z position (#APEX-46). The race detector reads this, so
   * the race is scored from the car the player actually drives — never a second,
   * hidden `Vehicle` that can drift out of sync with it.
   */
  position(): { x: number; z: number };
  /** Current ground speed in km/h (#APEX-46), for the race HUD telemetry. */
  speedKmh(): number;
}

export interface StageSceneOptions {
  /**
   * Build the player car for a freshly built world. Omitted ⇒ the scene stays the
   * static inspection scene (the #APEX-4 contract, used by unit tests).
   */
  player?: (context: StagePlayerContext) => StagePlayer | null;
}

export interface StageSceneHandle extends SceneHandle {
  /** Swap to another stage by id; disposes the previous world. Returns the circuit. */
  load(id: string): StageCircuit;
  readonly current: StageCircuit;
  readonly world: StageWorld;
  /** Sky/weather rig (#APEX-29); switching weather also updates the terrain lighting. */
  readonly sky: SkyRig;
  /** The drivable player car (#APEX-45), or `null` in the static scene. */
  readonly player: StagePlayer | null;
}

function frameCamera(camera: THREE.PerspectiveCamera, circuit: StageCircuit): void {
  const points = circuit.spline.points;
  const a = points[0]!;
  const b = points[1] ?? points[0]!;
  const forward = new THREE.Vector3(b.x - a.x, 0, b.z - a.z);
  if (forward.lengthSq() < 1e-6) forward.set(0, 0, 1);
  forward.normalize();
  camera.position.set(a.x - forward.x * 22, a.y + 11, a.z - forward.z * 22);
  camera.lookAt(a.x + forward.x * 12, a.y + 1, a.z + forward.z * 12);
}

/** Build a scene handle that renders the stage selected from `library`. */
export function createStageScene(
  library: StageLibrary,
  initialId?: string,
  options: StageSceneOptions = {},
): StageSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e13);
  scene.fog = new THREE.Fog(0x0b0e13, 80, 320);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 3000);

  // #APEX-29: the rig owns the lights, the background and the fog, and layers the
  // circuit's weather preset on them. A stage's `weather` therefore reaches the
  // scene instead of only existing in the document.
  const sky = createSkyRig(scene, { shadowMapSize: 1024 });

  const firstId = initialId ?? library.list()[0]!.id;
  let world: StageWorld = buildStageWorld(library.load(firstId));
  scene.add(world.group);
  sky.setWeather(world.circuit.weather);
  frameCamera(camera, world.circuit);

  let disposed = false;
  let player: StagePlayer | null = null;

  /**
   * Build the player car (#APEX-45) for the current world, replacing any previous
   * one (stage swap). The factory lives in the scene layer; when it is absent the
   * scene is the static inspection scene the #APEX-4 tests expect.
   */
  function buildPlayer(): void {
    player?.dispose();
    player = options.player
      ? options.player({
          scene,
          camera,
          world,
          circuit: world.circuit,
          spline: sampleSpline(world.circuit.spline, world.circuit.road.sampleStep),
          weather: () => sky.weather,
        })
      : null;
  }

  buildPlayer();

  return {
    scene,
    camera,
    get current() {
      return world.circuit;
    },
    get world() {
      return world;
    },
    get sky() {
      return sky;
    },
    get player() {
      return player;
    },
    load(id) {
      if (disposed) throw new Error("stage scene is disposed");
      const circuit = library.load(id);
      if (circuit.id === world.circuit.id) return circuit;
      scene.remove(world.group);
      disposeStageWorld(world);
      world = buildStageWorld(circuit);
      scene.add(world.group);
      sky.setWeather(circuit.weather);
      frameCamera(camera, circuit);
      buildPlayer();
      return circuit;
    },
    update(dt) {
      // The static scene has nothing to step; with a player car the fixed step
      // drives the vehicle, its surface reading and the chase camera (#APEX-45).
      player?.update(dt);
    },
    interpolate(alpha) {
      // Nothing to interpolate until the vehicle (#APEX-2) drives the camera.
      player?.interpolate(alpha);
    },
    resize(width, height) {
      const safeWidth = width > 0 ? width : 1;
      const safeHeight = height > 0 ? height : 1;
      camera.aspect = safeWidth / safeHeight;
      camera.updateProjectionMatrix();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      player?.dispose();
      player = null;
      disposeStageWorld(world);
      sky.dispose();
      scene.clear();
    },
  };
}
