import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { StageLibrary } from "../src/stage/library";
import { createRaceVsCpuScene } from "../src/scenes/raceVsCpuScene";
import { CAR_COLORS, skinCarWithHero } from "../src/scenes/heroCar";
import {
  configureGroundTexture,
  skinWorldGround,
  type GroundTextures,
} from "../src/assets/apply";
import type { SurfaceType } from "../src/stage/types";

const library = new StageLibrary();
const circuit = library.load(library.list()[0]!.id);

/**
 * #APEX-78 — the playable Race-vs-CPU scene must expose the SAME hero-car skin
 * targets (+ its one shared world) as the solo/stage path, so `applyVisuals()` can
 * bind the delivered art onto whichever scene is actually rendering. Before this
 * the vs-CPU scene built fresh `buildCarMesh` boxes and exposed nothing to skin,
 * so the shipped mode stayed procedural while time trial showed the hero car.
 */
describe("Race vs CPU scene visuals (#APEX-78)", () => {
  function heroTemplate(): THREE.Group {
    const template = new THREE.Group();
    const mk = (name: string, color: number) =>
      new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ name, color }));
    template.add(mk("paint", 0xffffff));
    template.add(mk("glass", 0x10141c));
    template.add(mk("tyre", 0x14181d));
    template.add(mk("rim", 0x9aa0a6));
    template.add(mk("livery", 0xf5f5f5));
    return template;
  }

  function materialNames(car: THREE.Object3D): string[] {
    const names = new Set<string>();
    car.traverse((object) => {
      const material = (object as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) {
        for (const entry of material) names.add(entry.name);
      } else if (material) {
        names.add(material.name);
      }
    });
    return [...names];
  }

  it("exposes the player + every CPU mesh as hero-car skin targets", () => {
    const scene = createRaceVsCpuScene(circuit, { seed: 7 });
    expect(scene.carMeshes.length).toBe(1 + scene.controller.drivers.length);
    expect(scene.carMeshes[0]).toBe(scene.playerMesh);
    // Deterministic field: 4 CPU opponents => 5 live cars, all initially the
    // un-skinned boxy fallback (unnamed materials — no "paint"/"glass" split).
    expect(scene.carMeshes.length).toBe(5);
    for (const car of scene.carMeshes) {
      const names = materialNames(car);
      expect(names).not.toContain("paint");
      expect(names).not.toContain("livery");
    }
    scene.dispose();
  });

  it("skins every car in carMeshes with the hero split and per-car tints", () => {
    const scene = createRaceVsCpuScene(circuit, { seed: 7 });
    const template = heroTemplate();
    const tints: number[] = [];
    scene.carMeshes.forEach((car, i) => {
      const color = CAR_COLORS[i % CAR_COLORS.length]!;
      expect(skinCarWithHero(car, template, color)).toBe(true);
      const names = materialNames(car);
      for (const required of ["paint", "glass", "tyre", "rim", "livery"]) {
        expect(names).toContain(required);
      }
      let paint: THREE.MeshStandardMaterial | undefined;
      car.traverse((object) => {
        const material = (object as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (material?.name === "paint") paint = material;
      });
      tints.push(paint!.color.getHex());
    });
    // Per-car paint tints: the player is tinted the hero palette's own colour and
    // no two skinned cars share a material instance (the shared-template hazard).
    expect(tints[0]).toBe(CAR_COLORS[0]);
    expect(new Set(tints).size).toBe(tints.length);
    scene.dispose();
  });

  it("skins the one shared vs-CPU world so cars and ground bind together", () => {
    const scene = createRaceVsCpuScene(circuit, { seed: 7 });
    const terrainSurface = scene.world.terrain.surface as SurfaceType;
    const ground: GroundTextures = {
      tarmac: configureGroundTexture(new THREE.Texture()),
      [terrainSurface]: configureGroundTexture(new THREE.Texture()),
    };
    const normals: GroundTextures = {
      tarmac: new THREE.Texture(),
      [terrainSurface]: new THREE.Texture(),
    };
    const bound = skinWorldGround(scene.world, ground, normals, { max: 16, cap: 8 });
    expect(bound).toBeGreaterThanOrEqual(1);
    expect((scene.world.terrain.mesh.material as THREE.MeshStandardMaterial).map).not.toBeNull();
    expect((scene.world.terrain.mesh.material as THREE.MeshStandardMaterial).normalMap).not.toBeNull();
    expect((scene.world.road.material as THREE.MeshStandardMaterial).map).not.toBeNull();
    scene.dispose();
  });

  it("reapplying the hero skin is idempotent across a Restart (meshes reused)", () => {
    const scene = createRaceVsCpuScene(circuit, { seed: 7 });
    const template = heroTemplate();
    const first = scene.carMeshes.map((car) => {
      skinCarWithHero(car, template, CAR_COLORS[0]!);
      return car.children[0];
    });
    // A Restart re-places the field but never rebuilds the meshes; the SAME skin
    // call on the SAME groups is a no-op, so the hero clone survives untouched.
    scene.controller.restart();
    scene.carMeshes.forEach((car) => {
      expect(skinCarWithHero(car, template, CAR_COLORS[1]!)).toBe(true);
    });
    scene.carMeshes.forEach((car, i) => {
      expect(car.children[0]).toBe(first[i]);
    });
    scene.dispose();
  });
});
