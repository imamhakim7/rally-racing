import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createAssetLoader, resolveAssetNames, resolveAssetUrl } from "../src/assets/loader";
import {
  bindGroundTexture,
  configureGroundTexture,
  createCloudLayer,
  GROUND_SURFACES,
  injectLogoImage,
  skinWorldGround,
  type GroundTextures,
} from "../src/assets/apply";
import type { StageWorld } from "../src/stage/types";

describe("resolveAssetUrl / resolveAssetNames (#APEX-65)", () => {
  it("re-bases a root-absolute manifest URL onto a sub-path base", () => {
    expect(resolveAssetUrl("/assets/models/car-hero.a1b2c3d4.glb", "https://x.example/game/")).toBe(
      "https://x.example/game/assets/models/car-hero.a1b2c3d4.glb",
    );
  });

  it("leaves a fully-qualified URL unchanged", () => {
    expect(resolveAssetUrl("https://cdn.example/a.glb", "https://x/")).toBe("https://cdn.example/a.glb");
  });

  it("resolves logical names and returns undefined for unknown or a null manifest", () => {
    const manifest = { assets: [{ logicalName: "car-hero", url: "/assets/models/car-hero.a.glb", kind: "model" }] };
    const resolver = resolveAssetNames(manifest, "https://x/game/");
    expect(resolver.url("car-hero")).toBe("https://x/game/assets/models/car-hero.a.glb");
    expect(resolver.url("missing")).toBeUndefined();
    expect(resolveAssetNames(null, "https://x/").url("car-hero")).toBeUndefined();
  });
});

describe("createAssetLoader (#APEX-65)", () => {
  it("parses a fetched manifest and resolves + exposes it; null manifest on failure", async () => {
    const loader = await createAssetLoader({
      base: "http://localhost/",
      fetchJson: async () => ({
        assets: [
          { logicalName: "car-hero", url: "/assets/models/car-hero.a1.glb", kind: "model" },
          { logicalName: "apex-logo", url: "/assets/textures/apex-logo.b2.svg", kind: "texture" },
          { logicalName: "tarmac", url: "/assets/textures/tarmac.c3.ktx2", kind: "texture" },
        ],
      }),
    });
    expect(loader.manifest).not.toBeNull();
    expect(loader.resolve("car-hero")).toBe("http://localhost/assets/models/car-hero.a1.glb");
    expect(loader.svgUrl("apex-logo")).toBe("http://localhost/assets/textures/apex-logo.b2.svg");
    // Unknown logical name and a failed fetch both degrade without throwing.
    expect(loader.resolve("nope")).toBeUndefined();
    await expect(loader.loadTexture("nope")).resolves.toBeNull();
    loader.dispose();

    const failed = await createAssetLoader({
      base: "http://localhost/",
      fetchJson: async () => {
        throw new Error("offline");
      },
    });
    expect(failed.manifest).toBeNull();
    expect(failed.resolve("car-hero")).toBeUndefined();
    failed.dispose();
  });
});

describe("ground/cloud/logo application (#APEX-65)", () => {
  it("GROUND_SURFACES covers exactly the eight authored surfaces", () => {
    expect([...GROUND_SURFACES].sort()).toEqual(
      ["dirt", "grass", "gravel", "mud", "sand", "snow", "tarmac", "water"].sort(),
    );
  });

  it("binds a tiled sRGB texture onto a standard material", () => {
    const texture = new THREE.Texture();
    const material = new THREE.MeshStandardMaterial();
    bindGroundTexture(material, texture, 40, { max: 16, cap: 8 });
    expect(material.map).toBe(texture);
    expect(texture.wrapS).toBe(THREE.RepeatWrapping);
    expect(texture.wrapT).toBe(THREE.RepeatWrapping);
    expect(texture.colorSpace).toBe(THREE.SRGBColorSpace);
    expect(texture.repeat.x).toBe(40);
  });

  it("skins a world's terrain + road surfaces and reports how many were bound", () => {
    const tarmac = configureGroundTexture(new THREE.Texture());
    const dirt = new THREE.Texture();
    // The road is asphalt regardless of its authored physics surface (a gravel
    // stage must still read as grey tarmac — the REWORK "ROAD IDENTITY" fix).
    const world = {
      terrain: { surface: "dirt", mesh: { material: new THREE.MeshStandardMaterial() } },
      circuit: { road: { surface: "gravel" } },
      road: { material: new THREE.MeshStandardMaterial() },
    } as unknown as StageWorld;
    expect(skinWorldGround(world, { tarmac, dirt }, {}, { max: 16, cap: 8 })).toBe(2);
    expect((world.road.material as THREE.MeshStandardMaterial).map).toBe(tarmac);
    expect((world.terrain.mesh.material as THREE.MeshStandardMaterial).map).toBe(dirt);
  });

  it("builds a fog-immune, unlit cloud layer from the clouds texture", () => {
    const layer = createCloudLayer(new THREE.Texture(), 1400, 150, { max: 16, cap: 8 });
    expect(layer.name).toBe("clouds");
    const material = layer.material as THREE.MeshBasicMaterial;
    expect(material.fog).toBe(false);
    expect(material.map).not.toBeNull();
  });

  it("is a no-op for a missing logo URL", () => {
    expect(injectLogoImage(null, undefined as unknown as Document)).toBe(0);
  });

  it("no-texture worlds remain unsinned (empty ground map)", () => {
    const empty: GroundTextures = {};
    const world = {
      terrain: { surface: "dirt", mesh: { material: new THREE.MeshStandardMaterial() } },
      circuit: { road: { surface: "tarmac" } },
      road: { material: new THREE.MeshStandardMaterial() },
    } as unknown as StageWorld;
    expect(skinWorldGround(world, empty, {}, { max: 16, cap: 8 })).toBe(0);
    expect((world.road.material as THREE.MeshStandardMaterial).map).toBeNull();
  });
});
