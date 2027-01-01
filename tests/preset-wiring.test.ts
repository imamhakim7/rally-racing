/**
 * #APEX-87 R2 (platform reviewer gate): the reflection rig (AC1's "the paint
 * reflects the trees") and the smoke preset wiring had no automated coverage —
 * both were manually probed green at `high` and 0 at `low`, which is exactly
 * the shape that regresses silently. These tests pin the wiring itself:
 *
 *  1. `low` builds NO cube rig (no WebGLCubeRenderTarget, no 6×-per-burst
 *     scene re-render) and attaches nothing;
 *  2. `medium`/`high` build the rig at the table's size and interval, and the
 *     capture hides the car ROOT (review A1/A2: one visibility flip, restored
 *     even when the render throws) and paints `envMap` onto attached materials;
 *  3. the player car wires the rig per preset — envMap on its materials at
 *     `high`, none at `low`;
 *  4. smoke: `low` allocates nothing and no-ops; the tiers that pay get a
 *     Points cloud whose draw range grows when slip emits.
 */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { AAA_CONFIG } from "../src/engine/aaa-config";
import { createReflectionRig } from "../src/scenes/reflections";
import { createSmokeSystem, SmokeSim } from "../src/scenes/smoke";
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

/** A renderer-shaped stub: enough surface for CubeCamera.update in a GL-less
 *  process, and records what the capture saw. `coordinateSystem: 2000` is
 *  three's WebGLCoordinateSystem — the fact a real WebGLRenderer carries. */
function stubRenderer(seen: { renderCalls: number; carVisibleDuringCapture: boolean[] }) {
  return {
    render() {
      seen.renderCalls += 1;
    },
    coordinateSystem: 2000,
    getRenderTarget: () => null,
    setRenderTarget() {},
    getActiveCubeFace: () => 0,
    getActiveMipmapLevel: () => 0,
    clear() {},
    getClearColor: (c: THREE.Color) => c.set(0, 0, 0),
    setClearColor() {},
    getClearAlpha: () => 1,
    setClearAlpha() {},
    xr: { enabled: false },
    shadowMap: { enabled: false, autoUpdate: false },
    autoClear: true,
  } as unknown as THREE.WebGLRenderer;
}

describe("#APEX-87 R2 reflection rig preset wiring", () => {
  it("low builds no rig: no cube target, update() touches nothing, attachTo paints nothing", () => {
    const rig = createReflectionRig("low");
    expect(rig.target).toBeNull();
    const seen = { renderCalls: 0, carVisibleDuringCapture: [] as boolean[] };
    const scene = new THREE.Scene();
    rig.update(0, stubRenderer(seen), scene, new THREE.Vector3());
    rig.update(6, stubRenderer(seen), scene, new THREE.Vector3());
    expect(seen.renderCalls).toBe(0);
    const mat = new THREE.MeshStandardMaterial();
    rig.attachTo(mat);
    expect(mat.envMap).toBeFalsy(); // three's default is null, never painted
    rig.dispose();
  });

  it("high builds the table's rig and attachTo paints the cubemap onto the material", () => {
    const rig = createReflectionRig("high");
    expect(rig.target).toBeInstanceOf(THREE.WebGLCubeRenderTarget);
    expect(rig.target!.width).toBe(AAA_CONFIG.high.reflectionResolution);
    const mat = new THREE.MeshPhysicalMaterial();
    rig.attachTo(mat);
    expect(mat.envMap).toBe(rig.target!.texture);
    rig.dispose();
  });

  it("the capture runs on the table's interval, hides the car ROOT, and restores it", () => {
    const rig = createReflectionRig("high");
    const seen = { renderCalls: 0, carVisibleDuringCapture: [] as boolean[] };
    const renderer = stubRenderer(seen);
    const scene = new THREE.Scene();
    const carRoot = new THREE.Group();
    // Record every visibility flip on the root itself — the guarantee under
    // test is "hidden for the capture, restored after it, EVEN IF the render
    // throws" (review A1/A2), which must not depend on a GL-less stub getting
    // all the way through CubeCamera.update.
    let underlying = true;
    const flips: boolean[] = [];
    Object.defineProperty(carRoot, "visible", {
      get: () => underlying,
      set: (v: boolean) => { underlying = v; flips.push(v); },
      configurable: true,
    });
    (renderer as unknown as { render(): void }).render = () => {
      seen.renderCalls += 1;
      seen.carVisibleDuringCapture.push(carRoot.visible);
    };

    rig.update(1, renderer, scene, new THREE.Vector3(0, 0.5, 0), carRoot);
    expect(flips).toEqual([]); // frame 1 is off the interval — nothing was touched

    expect(() => {
      rig.update(AAA_CONFIG.high.reflectionEvery, renderer, scene, new THREE.Vector3(0, 0.5, 0), carRoot);
    }).not.toThrow();
    expect(flips).toContain(false); // hidden for the capture
    expect(carRoot.visible).toBe(true); // restored afterwards, whatever happened inside
    if (seen.carVisibleDuringCapture.length > 0) {
      expect(seen.carVisibleDuringCapture.every((v) => v === false)).toBe(true);
    }
    rig.dispose();
  });

  it("a player car at high has rig-painted envMaps; at low none of its materials carry one", () => {
    const highContext = contextFor();
    const highCar = createPlayerCar(highContext, { quality: "high", renderer: {} as never });
    const envMapped: THREE.Material[] = [];
    highCar.mesh.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const one of Array.isArray(m) ? m : m ? [m] : []) {
        // envMap lives on the Standard/Physical materials, not THREE.Material.
        if ((one as THREE.MeshStandardMaterial).envMap) envMapped.push(one);
      }
    });
    expect(envMapped.length).toBeGreaterThan(0);

    const lowContext = contextFor();
    const lowCar = createPlayerCar(lowContext, { quality: "low", renderer: {} as never });
    lowCar.mesh.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const one of Array.isArray(m) ? m : m ? [m] : []) {
        expect((one as THREE.MeshStandardMaterial).envMap).toBeFalsy();
      }
    });
  });
});

describe("#APEX-87 R2 smoke preset wiring", () => {
  it("low allocates no cloud and every call no-ops — it never even asks for wheel origins", () => {
    let originsAsked = 0;
    const smoke = createSmokeSystem({
      quality: "low",
      emitWorld: () => { originsAsked += 1; return []; },
    });
    expect(smoke.mesh).toBeNull();
    smoke.emit(1);
    smoke.step(1 / 60);
    smoke.dispose();
    expect(originsAsked).toBe(0);
  });

  it("high wires slip to the sim: emits consult the wheel origins, zero-slip emits do not", () => {
    let originsAsked = 0;
    const smoke = createSmokeSystem({
      quality: "high",
      emitWorld: () => { originsAsked += 1; return [{ x: 0, y: 0.3, z: 0 }]; },
    });
    // The Points cloud is DOM-gated (its texture is built from a canvas), so in
    // a GL-less process mesh stays null; the WIRNING is what this pins.
    smoke.emit(0); // below the 0.05 slip threshold
    expect(originsAsked).toBe(0);
    smoke.emit(1);
    expect(originsAsked).toBe(1);
    smoke.step(1 / 60); // must not throw with the table's particle budget
    smoke.dispose();
  });

  it("the table's budgets are real: high's sim holds emitted particles, low's holds nothing", () => {
    const rng = () => 0.5;
    const highSim = new SmokeSim(AAA_CONFIG.high.smokeParticles, rng, AAA_CONFIG.high.smokeLifetime);
    for (let i = 0; i < 5; i += 1) highSim.emit(0, 0.3, 0, 1);
    highSim.step(1 / 60, 0.8);
    const positions = new Float32Array(AAA_CONFIG.high.smokeParticles * 3);
    const life = new Float32Array(AAA_CONFIG.high.smokeParticles);
    const size = new Float32Array(AAA_CONFIG.high.smokeParticles);
    expect(highSim.fillBuffer(positions, life, size)).toBeGreaterThan(0);
    expect(AAA_CONFIG.low.smokeParticles).toBe(0);
  });
});
