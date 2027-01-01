/**
 * #APEX-87 R1 (platform reviewer gate): the low tier must not pay three.js'
 * transmission pass.
 *
 * A MeshPhysicalMaterial with `transmission > 0` makes WebGLRenderer re-render
 * the WHOLE scene into a transmission render target every frame it draws that
 * material. The glass house carried `transmission: 0.3` at every preset, so
 * `?quality=low` measured 1.93ms vs 0.30ms per tick in the shipped bundle —
 * the single largest cost the "cheapest" preset was paying, against AC2.
 *
 * The contract these tests pin:
 *  1. the preset table is the one writer of the decision (low = 0);
 *  2. the built glass material follows the option, defaulting to the old look
 *     for the legacy single-arg stand-in;
 *  3. a player car built (or REBUILT by the runtime step-down) at low contains
 *     NO material with transmission > 0 — a scene-wide invariant, so adding a
 *     second transmissive part later fails here rather than in a perf number.
 */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { AAA_CONFIG } from "../src/engine/aaa-config";
import { buildCarMesh } from "../src/scenes/carMesh";
import { createPlayerCar } from "../src/scenes/playerCar";
import {
  StageLibrary,
  buildStageWorld,
  sampleSpline,
  type StagePlayerContext,
} from "../src/stage";
import { clone, makeStageDocument } from "./stage-fixtures";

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

describe("#APEX-87 R1 glass transmission is preset-gated", () => {
  it("the preset table is the one writer: low pays zero, medium/high keep the refraction", () => {
    expect(AAA_CONFIG.low.carGlassTransmission).toBe(0);
    expect(AAA_CONFIG.medium.carGlassTransmission).toBeGreaterThan(0);
    expect(AAA_CONFIG.high.carGlassTransmission).toBeGreaterThan(0);
  });

  it("buildCarMesh honours the option; the legacy stand-in keeps the old look", () => {
    const low = buildCarMesh({ maxTriangles: 1200, pbr: false, transmission: 0 });
    const glass = low.getObjectByName("car-glass") as THREE.Mesh;
    expect((glass.material as THREE.MeshPhysicalMaterial).transmission).toBe(0);
    // Opacity-only glass: still a blended transparent draw, so the cabin reads.
    expect((glass.material as THREE.MeshPhysicalMaterial).transparent).toBe(true);

    const legacy = buildCarMesh(0xd23c3c);
    const legacyGlass = legacy.getObjectByName("car-glass") as THREE.Mesh;
    expect((legacyGlass.material as THREE.MeshPhysicalMaterial).transmission).toBeCloseTo(0.3, 5);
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
    const glass = car.mesh.getObjectByName("car-glass") as THREE.Mesh;
    expect((glass.material as THREE.MeshPhysicalMaterial).transmission)
      .toBe(AAA_CONFIG.high.carGlassTransmission);
  });
});
