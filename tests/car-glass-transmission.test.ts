/**
 * #APEX-87 R1/R3 (platform reviewer gate): the low tier must not pay three.js'
 * transmission pass, and NO caller may arm it by accident.
 *
 * A MeshPhysicalMaterial with `transmission > 0` makes WebGLRenderer re-render
 * the WHOLE scene into a transmission render target every frame it draws that
 * material. The glass house carried `transmission: 0.3` at every preset, so
 * `?quality=low` measured 1.93ms vs 0.30ms per tick in the shipped bundle —
 * the single largest cost the "cheapest" preset was paying, against AC2.
 *
 * R3 (review of R1/R2): defaulting that option to 0.3 left the shipped routes
 * that never pass a preset — playable Race-vs-CPU and attract `?race=` — armed
 * at low anyway (measured 1.433ms vs 0.65ms/tick with 4 transmissive car-glass
 * materials at `?quality=low&race=alpine-forest`). A default that silently
 * costs a whole extra scene render per frame is the defect: the expensive
 * behaviour must be OPT-IN.
 *
 * The contract these tests pin:
 *  1. the preset table is the one writer of the per-tier value (low = 0);
 *  2. `buildCarMesh` DEFAULTS to 0 — a caller cannot arm the pass by accident;
 *     the AAA preset path opts in with the table's value;
 *  3. both legacy race scenes (attract `?race=` and Race-vs-CPU) thread the
 *     preset: at low the WHOLE scene has zero transmissive materials; at
 *     medium/high the glass still carries the table's refraction (positive
 *     control, so a global "always 0" cannot pass these tests);
 *  4. a player car built (or REBUILT by the runtime step-down) at low contains
 *     NO material with transmission > 0 — a scene-wide invariant, so adding a
 *     second transmissive part later fails here rather than in a perf number.
 */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { AAA_CONFIG } from "../src/engine/aaa-config";
import { captureRace } from "../src/ai/capture";
import { buildCarMesh } from "../src/scenes/carMesh";
import { createAiRaceScene } from "../src/scenes/aiRaceScene";
import { createRaceVsCpuScene } from "../src/scenes/raceVsCpuScene";
import { createPlayerCar } from "../src/scenes/playerCar";
import {
  StageLibrary,
  buildStageWorld,
  sampleSpline,
  type StagePlayerContext,
} from "../src/stage";
import { clone, makeStageDocument } from "./stage-fixtures";

// The real shipped stage (alpine-forest is first in the catalogue) — the same
// circuit the two broken routes boot.
const raceLibrary = new StageLibrary();
const raceCircuit = raceLibrary.load(raceLibrary.list()[0]!.id);

function contextFor(): StagePlayerContext {
  const library = new StageLibrary([{ source: "test-stage.json", data: clone(makeStageDocument()) }]);
  const circuit = library.load(library.list()[0]!.id);
  return {
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 3000),
    world: buildStageWorld(circuit),
    circuit,
    spline: sampleSpline(circuit.spline, circuit.road.sampleStep),
    weather: () => circuit.weather,
  };
}

function transmissiveMaterials(root: THREE.Object3D): THREE.MeshPhysicalMaterial[] {
  const hits: THREE.MeshPhysicalMaterial[] = [];
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    const list = Array.isArray(m) ? m : m ? [m] : [];
    for (const one of list) {
      const phys = one as THREE.MeshPhysicalMaterial;
      if (typeof phys.transmission === "number" && phys.transmission > 0) hits.push(phys);
    }
  });
  return hits;
}

function glassOf(car: THREE.Object3D): THREE.MeshPhysicalMaterial {
  const glass = car.getObjectByName("car-glass") as THREE.Mesh;
  return glass.material as THREE.MeshPhysicalMaterial;
}

describe("#APEX-87 R1 glass transmission is preset-gated", () => {
  it("the preset table is the one writer: low pays zero, medium/high keep the refraction", () => {
    expect(AAA_CONFIG.low.carGlassTransmission).toBe(0);
    expect(AAA_CONFIG.medium.carGlassTransmission).toBeGreaterThan(0);
    expect(AAA_CONFIG.high.carGlassTransmission).toBeGreaterThan(0);
  });

  it("buildCarMesh defaults to the CHEAP glass; the preset path opts in", () => {
    const low = buildCarMesh({ maxTriangles: 1200, pbr: false, transmission: 0 });
    const glass = low.getObjectByName("car-glass") as THREE.Mesh;
    expect((glass.material as THREE.MeshPhysicalMaterial).transmission).toBe(0);
    // Opacity-only glass: still a blended transparent draw, so the cabin reads.
    expect((glass.material as THREE.MeshPhysicalMaterial).transparent).toBe(true);

    // #APEX-87 R3: the default is 0, NOT the old 0.3. Every legacy caller
    // (single-arg colour, or no args at all — e.g. the dev physics scene) gets
    // the cheap glass; arming the per-frame scene re-render is opt-in.
    expect(glassOf(buildCarMesh(0xd23c3c)).transmission).toBe(0);
    expect(glassOf(buildCarMesh()).transmission).toBe(0);

    // Opt-in carries the exact value (this is what the AAA preset passes).
    expect(glassOf(buildCarMesh({ color: 0xd23c3c, transmission: 0.3 })).transmission).toBeCloseTo(
      0.3,
      5,
    );
  });

  it("a player car built at low has NO transmissive material anywhere in its subtree", () => {
    const context = contextFor();
    const car = createPlayerCar(context, { quality: "low" });
    // Scene-wide, not just car-glass: any part that grows a transmission value
    // later re-introduces the whole-scene render pass and must fail here.
    expect(transmissiveMaterials(car.mesh), "low tier must not pay the transmission pass").toEqual([]);
  });

  it("a player car built at high keeps the refraction it pays for", () => {
    const context = contextFor();
    const car = createPlayerCar(context, { quality: "high" });
    expect(glassOf(car.mesh).transmission).toBe(AAA_CONFIG.high.carGlassTransmission);
  });
});

describe("#APEX-87 R3 the legacy race routes thread the preset (#APEX-87 reviewer R3)", () => {
  // These are the two routes the R3 finding measured at 1.433ms vs 0.65ms/tick
  // with 4 transmissive car-glass materials at `?quality=low&race=alpine-forest`:
  // the builders used to default to 0.3 regardless of tier, and the scene-wide
  // zero-transmission assertion covered only the player car.

  it("attract race (`?race=`) at low: the WHOLE scene carries zero transmissive materials", () => {
    // Ghost cars are built on the same path, so the attract route WITH a ghost
    // (`?race=<stage>&ghost=7`) is inside the traversal too.
    const ghost = captureRace(raceCircuit, { seed: 7 }).trace;
    const scene = createAiRaceScene(raceCircuit, { seed: 7, quality: "low", ghost });
    expect(scene.carCount).toBeGreaterThanOrEqual(4); // the measured 4-glass field is really here
    const hits = transmissiveMaterials(scene.scene);
    expect(hits, "low tier must not pay the transmission pass on the attract route").toEqual([]);
    scene.dispose();
  });

  it("playable Race-vs-CPU at low: the WHOLE scene carries zero transmissive materials", () => {
    const scene = createRaceVsCpuScene(raceCircuit, { seed: 1, quality: "low" });
    expect(scene.carMeshes.length).toBeGreaterThanOrEqual(2); // player + CPU field really here
    const hits = transmissiveMaterials(scene.scene);
    expect(hits, "low tier must not pay the transmission pass on the Race-vs-CPU route").toEqual([]);
    scene.dispose();
  });

  it("both race scenes at medium/high keep the table's refraction (positive control)", () => {
    for (const tier of ["medium", "high"] as const) {
      const ai = createAiRaceScene(raceCircuit, { seed: 7, quality: tier });
      const vs = createRaceVsCpuScene(raceCircuit, { seed: 1, quality: tier });
      // The look survives: every car glass carries the preset table's value.
      for (const car of ai.carMeshes) {
        expect(glassOf(car).transmission).toBe(AAA_CONFIG[tier].carGlassTransmission);
      }
      for (const car of vs.carMeshes) {
        expect(glassOf(car).transmission).toBe(AAA_CONFIG[tier].carGlassTransmission);
      }
      ai.dispose();
      vs.dispose();
    }
  });

  it("a race scene built WITHOUT a preset also defaults to the cheap glass", () => {
    // The R3 property in its purest form: forgetting to thread the preset may
    // never arm a per-frame scene re-render by accident.
    const ai = createAiRaceScene(raceCircuit, { seed: 7 });
    const vs = createRaceVsCpuScene(raceCircuit, { seed: 1 });
    expect(transmissiveMaterials(ai.scene)).toEqual([]);
    expect(transmissiveMaterials(vs.scene)).toEqual([]);
    ai.dispose();
    vs.dispose();
  });
});
