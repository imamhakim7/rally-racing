import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { StageLibrary } from "../src/stage/library";
import { createStageScene } from "../src/stage/scene";
import { clone, makeStageDocument } from "./stage-fixtures";

function twoStageLibrary(): StageLibrary {
  const alpha = clone(makeStageDocument());
  alpha.id = "alpha";
  alpha.name = "Alpha Stage";
  const beta = clone(makeStageDocument());
  beta.id = "beta";
  beta.name = "Beta Stage";
  beta.biome = "coastal";
  return new StageLibrary([
    { source: "alpha.json", data: alpha },
    { source: "beta.json", data: beta },
  ]);
}

describe("stage scene handle", () => {
  it("implements the engine SceneHandle port", () => {
    const scene = createStageScene(twoStageLibrary());
    expect(scene.scene).toBeDefined();
    expect(scene.camera).toBeDefined();
    expect(typeof scene.update).toBe("function");
    expect(typeof scene.interpolate).toBe("function");
    expect(typeof scene.resize).toBe("function");
    expect(typeof scene.dispose).toBe("function");
    scene.dispose();
  });

  it("swaps stages live and disposes the previous world (AC8)", () => {
    const scene = createStageScene(twoStageLibrary());
    expect(scene.current.id).toBe("alpha");

    const previousGeometry = scene.world.road.geometry;
    const spy = vi.spyOn(previousGeometry, "dispose").mockImplementation(() => {});

    const circuit = scene.load("beta");

    expect(circuit.id).toBe("beta");
    expect(scene.current.id).toBe("beta");
    expect(scene.scene.getObjectByName("stage:alpha")).toBeUndefined();
    expect(scene.scene.getObjectByName("stage:beta")).toBeDefined();
    expect(spy).toHaveBeenCalledTimes(1);

    scene.dispose();
  });

  it("keeps the camera aspect in sync and guards zero size", () => {
    const scene = createStageScene(twoStageLibrary());
    scene.resize(1600, 900);
    expect(scene.camera.aspect).toBeCloseTo(1600 / 900, 6);
    scene.resize(0, 0);
    expect(scene.camera.aspect).toBe(1);
    scene.dispose();
  });

  it("is inert after dispose", () => {
    const scene = createStageScene(twoStageLibrary());
    scene.dispose();
    scene.dispose(); // idempotent
    expect(() => scene.load("beta")).toThrow(/disposed/);
  });
});

describe("#APEX-29 scene sky and weather", () => {
  it("owns a sky rig and applies the stage's weather preset", () => {
    const alpha = clone(makeStageDocument());
    alpha.id = "alpha-weather";
    alpha.name = "Alpha Weather";
    const rainy = clone(makeStageDocument());
    rainy.id = "rainy";
    rainy.name = "Rainy Stage";
    (rainy as Record<string, unknown>).weather = "rain";
    const library = new StageLibrary([
      { source: "alpha-weather.json", data: alpha },
      { source: "rainy.json", data: rainy },
    ]);

    const scene = createStageScene(library);
    expect(scene.sky).toBeDefined();
    expect(scene.sky.weather).toBe("clear");

    // A stage that asks for rain must reach the scene, not just the document.
    const circuit = scene.load("rainy");
    expect(circuit.weather).toBe("rain");
    expect(scene.sky.weather).toBe("rain");
    expect((scene.scene.fog as THREE.Fog).far).toBeCloseTo(scene.sky.state.fogFar, 6);

    scene.dispose();
  });

  it("removes the rig's lights on dispose", () => {
    const scene = createStageScene(twoStageLibrary());
    const sun = scene.sky.sun;
    expect(scene.scene.children).toContain(sun);
    scene.dispose();
    expect(scene.scene.children).not.toContain(sun);
  });
});

