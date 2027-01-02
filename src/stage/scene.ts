/**
 * `SceneHandle` adapter for stage circuits.
 *
 * Provides a single three.js scene whose contents are swapped by `load(id)`. It
 * implements the engine's `SceneHandle` port, so `createEngine(canvas, {
 * sceneHandle })` renders the currently selected stage, and the stage select
 * can change circuits live without reloading the page (or the WebGL context).
 */
import * as THREE from "three";
import { CSM } from "three/addons/csm/CSM.js";
import type { SceneHandle } from "../engine/scene";
import type { QualityPresetId } from "../engine/capabilities";
import { aaaConfigFor } from "../engine/aaa-config";
import type { StageLibrary } from "./library";
import { buildStageWorld, disposeStageWorld } from "./world";
import { sampleSpline, type SampledSpline } from "./spline";
import { createSkyRig, type SkyRig } from "./sky";
import { bakeProbeGrid, type ProbeGrid } from "./probes";
import type { StageCircuit, StageWorld, WeatherPreset, PropsTier } from "./types";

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
  /** #APEX-87: the active quality preset (AAA feature tiers). When absent, the
   *  player car builds on the legacy path so #APEX-45 static-scene tests stay. */
  quality?: QualityPresetId;
  /** #APEX-87: the live WebGL renderer, for the reflection rig's CubeCamera. */
  renderer?: THREE.WebGLRenderer;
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
  /**
   * #APEX-87 review C1: capture the DRIVE state so a runtime quality change —
   * which rebuilds the car's render half (LOD, materials, smoke, cube rig) —
   * does not reset the sim. A step-down lands mid-corner on a throttling
   * device; without the carry the car teleports to the start line with zero
   * velocity while the stage clock keeps running. Opaque: the scene hands back
   * the exact object the outgoing handle produced; only the implementation
   * knows its shape.
   */
  driveSnapshot?(): DriveCarry;
  /** Restore a snapshot from this player's own implementation (see above). */
  restoreDrive?(carry: DriveCarry): void;
}

/** Opaque drive-state token (#APEX-87 review C1), produced by `driveSnapshot`. */
export type DriveCarry = unknown;

export interface StageSceneOptions {
  /**
   * Build the player car for a freshly built world. Omitted ⇒ the scene stays the
   * static inspection scene (the #APEX-4 contract, used by unit tests).
   */
  player?: (context: StagePlayerContext) => StagePlayer | null;
  /** #APEX-87: the active quality preset, drives AAA feature tiers + GI probe bake. */
  quality?: QualityPresetId;
  /** #APEX-87: the live WebGL renderer for reflection captures. */
  renderer?: THREE.WebGLRenderer;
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
  /** #APEX-87: baked GI probe grid, or `null` on `low`. */
  readonly probes: ProbeGrid | null;
  /** #APEX-87: attach the live WebGL renderer after engine boot; enables the
   *  player's cube-camera reflection rig (the player is rebuilt once). */
  attachRenderer(gl: THREE.WebGLRenderer | null | undefined): void;
  /** #APEX-87 review B1: runtime preset change (the adaptive frame-budget
   *  governor). Tears the previous tier's AAA purchases down — cascade lights
   *  patched into every material, baked GI, the reflection rig and the smoke
   *  pool — and rebuilds at the new tier. The renderer half lives on
   *  RendererHandle.setQuality; both must be driven together (main.ts). */
  setQuality(quality: QualityPresetId): void;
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

/** #APEX-110: resolve the props tier a quality preset buys. */
function propsTierFor(quality: QualityPresetId | undefined): PropsTier {
  const cfg = aaaConfigFor(quality ?? "low");
  return { enabled: cfg.propInstancing, impostorDistance: cfg.propImpostorDistance };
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

  // #APEX-87 review B1: the adaptive frame-budget governor steps the preset at
  // RUNTIME (main.ts). Everything below reads `currentQuality`, never the boot
  // option, so `setQuality` can tear the AAA purchases down (or rebuild them)
  // instead of leaving the cheapest preset paying the AAA bill.
  let currentQuality = options.quality;

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 3000);

  // #APEX-29: the rig owns the lights, the background and the fog, and layers the
  // circuit's weather preset on them. A stage's `weather` therefore reaches the
  // scene instead of only existing in the document.
  const sky = createSkyRig(scene, { shadowMapSize: 1024 });

  const firstId = initialId ?? library.list()[0]!.id;
  let world: StageWorld = buildStageWorld(library.load(firstId), { props: propsTierFor(currentQuality) });
  scene.add(world.group);
  sky.setWeather(world.circuit.weather);
  frameCamera(camera, world.circuit);
  world.props.updateLOD(camera.position);

  // #APEX-87: bake the GI probe grid for the active world (null on `low`).
  let probes: ProbeGrid | null = null;
  const giObjects: THREE.Object3D[] = [];
  let giProbe: THREE.LightProbe | null = null;
  function bakeProbes(): void {
    if (currentQuality === "low" || !currentQuality) return;
    const s = sampleSpline(world.circuit.spline, world.circuit.road.sampleStep);
    const terrain = world.terrain;
    probes = bakeProbeGrid(world.circuit, s, terrain, sky.state, currentQuality);
    for (const o of probes.toScene()) {
      scene.add(o);
      giObjects.push(o);
      if (o instanceof THREE.LightProbe) giProbe = o;
    }
  }
  bakeProbes();

  // #APEX-87: cascaded shadow maps on `medium`/`high` replace the single 1024px
  // sun map. The sky keeps the sun for lighting colour/intensity; the CSM owns
  // the shadow (its own N directional lights), so the sun's own shadow is off
  // to avoid double maps. `low` keeps the legacy single-map path untouched.
  let csm: CSM | null = null;
  /** The light *travel* direction: the sky stores the sun's position, so travel
   *  is its negation (sun → ground). */
  function sunTravelDirection(target: THREE.Vector3): THREE.Vector3 {
    const d = sky.state.sunDirection;
    return target.set(-d[0], -d[1], -d[2]).normalize();
  }
  function setupCascades(): void {
    const cfg = currentQuality ? aaaConfigFor(currentQuality) : null;
    if (!cfg || cfg.csmCascades < 2) return;
    sky.sun.castShadow = false;
    csm = new CSM({
      parent: scene,
      camera,
      cascades: cfg.csmCascades,
      shadowMapSize: cfg.cascadeMapSize,
      maxFar: 200,
      mode: "practical",
      lightDirection: sunTravelDirection(new THREE.Vector3()),
      lightIntensity: sky.sun.intensity,
      lightNear: 1,
      lightFar: 250,
    });
    // CSM patches each material's shader to select its cascade's shadow map.
    world.group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) if (m) csm?.setupMaterial(m);
    });
  }
  function teardownCascades(): void {
    if (!csm) return;
    csm.remove();
    // #APEX-87 review B2 class: `remove()` only detaches the lights. Without
    // `dispose()` every patched world material keeps the USE_CSM shader chunk
    // sampling shadow maps of dead lights, and the cascade depth maps (2–3 ×
    // cascadeMapSize²) are never freed. The runtime step-down made this path
    // repeat per transition — it must spend nothing.
    for (const light of csm.lights) light.shadow.map?.dispose();
    csm.dispose();
    csm = null;
    // #APEX-87 review B1: restore the legacy single-map path. Whether shadows
    // actually render is the renderer's call (`applyRuntimeQuality` keeps the
    // map disabled at `low`); the scene's job is to stop CSM from owning the
    // lights once the cascades are gone.
    sky.sun.castShadow = true;
  }
  function clearGis(): void {
    for (const o of giObjects) scene.remove(o);
    giObjects.length = 0;
    giProbe = null;
    probes?.dispose();
    probes = null;
  }
  setupCascades();

  // #APEX-87: the live THREE.WebGLRenderer arrives after engine boot (main.ts
  // owns the engine); the reflection rig needs it, so the player is rebuilt
  // once it attaches.
  let liveRenderer = options.renderer ?? null;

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
          quality: currentQuality,
          renderer: liveRenderer ?? undefined,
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
    get probes() {
      return probes;
    },
    load(id) {
      if (disposed) throw new Error("stage scene is disposed");
      const circuit = library.load(id);
      if (circuit.id === world.circuit.id) return circuit;
      scene.remove(world.group);
      disposeStageWorld(world);
      // Re-bake probes + re-attach cascades for the new circuit.
      clearGis();
      teardownCascades();
      world = buildStageWorld(circuit, { props: propsTierFor(currentQuality) });
      scene.add(world.group);
      sky.setWeather(circuit.weather);
      frameCamera(camera, circuit);
      world.props.updateLOD(camera.position);
      bakeProbes();
      setupCascades();
      buildPlayer();
      return circuit;
    },
    update(dt) {
      // The static scene has nothing to step; with a player car the fixed step
      // drives the vehicle, its surface reading and the chase camera (#APEX-45).
      player?.update(dt);
      // #APEX-110: re-partition prop impostors to the live camera (a no-op at
      // `low`, where the layer is off, and at `medium`, where impostors are 0).
      world.props.updateLOD(camera.position);
      // #APEX-87: cascades follow the camera; light colour/intensity follow the
      // live sky rig so a weather change re-lights the shadows within a frame.
      if (csm) {
        camera.updateMatrixWorld();
        sunTravelDirection(csm.lightDirection);
        for (const light of csm.lights) {
          light.intensity = sky.sun.intensity;
          light.color.copy(sky.sun.color);
        }
        csm.update();
      }
      // #APEX-87: GI — the single runtime light probe tracks the baked irradiance
      // at the player's position, so leaving a cliff's shade lifts the ambient.
      if (probes && giProbe && player) {
        const p = player.position();
        const sample = probes.at(p.x, p.z);
        if (sample) {
          const sh0 = giProbe.sh.coefficients[0];
          if (sh0) {
            sh0.set(
              sample.irradiance[0] * sample.ao,
              sample.irradiance[1] * sample.ao,
              sample.irradiance[2] * sample.ao,
            );
          }
        }
      }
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
      teardownCascades();
      clearGis();
      sky.dispose();
      scene.clear();
    },
    attachRenderer(gl) {
      if (disposed || liveRenderer === gl) return;
      liveRenderer = gl ?? null;
      // The reflection rig is built with the player, so rebuild to attach it.
      buildPlayer();
    },
    setQuality(quality) {
      if (disposed || quality === currentQuality) return;
      currentQuality = quality;
      // #APEX-87 review B1: the governor's step-down must reach what the scene
      // bought, not just the renderer + composer. CSM patched its lights into
      // every world material; leaving them parented makes the "cheapest"
      // preset pay 2–3 extra directional lights per fragment, and the player's
      // cube rig keeps re-rendering the scene 6× per burst.
      teardownCascades();
      clearGis();
      setupCascades();
      bakeProbes();
      // #APEX-110: the props layer purchases its impostor billboards at `high`
      // only; a runtime step-down/up must re-materialise them in place (a no-op
      // that drops to the off-state at `low`, matching today's main).
      world.props.setTier(propsTierFor(quality));
      world.props.updateLOD(camera.position);
      // #APEX-87 review C1: rebuilding the player rebuilds a fresh Vehicle at
      // the start line. Capture the drive state first and hand it to the
      // rebuilt car — a step-down mid-stage must not teleport the player or
      // zero their speed while the stage clock keeps running.
      const drive = player?.driveSnapshot?.() ?? null;
      buildPlayer();
      if (drive) player?.restoreDrive?.(drive);
    },
  };
}
