import { describe, expect, it } from "vitest";
import { NodeIO } from "@gltf-transform/core";
import { HERO_MATERIALS, STRIPES, WHEELS, bodySections, buildCarGlb } from "../src/assets/hero";

/**
 * #APEX-73 — the hero car's racing livery is real geometry on a non-tinted
 * material. The old #APEX-65 approach painted the livery into the `paint`
 * texture, whose box-face UVs mapped the WHOLE texture and smeared detail into
 * black rings; those flat-texture guarantees (`liveryShade`) are gone, replaced by
 * a structural contract on the built model.
 */
describe("hero car livery structure (#APEX-73)", () => {
  it("threads the livery through its own non-tinted material, separate from paint", () => {
    expect(HERO_MATERIALS).toContain("paint");
    expect(HERO_MATERIALS).toContain("livery");
    // The livery exists as real parts: at least two door roundels (per side),
    // painted on their own material so a per-car tint never recolours it.
    expect(STRIPES.length).toBeGreaterThanOrEqual(4);
    expect(WHEELS.length).toBe(4);
  });

  it("tapers the lofted body at the nose and tail (a car, not a box)", () => {
    const sections = bodySections();
    const mid = Math.max(...sections.map((s) => s.rx));
    const nose = sections[0]!;
    const tail = sections[sections.length - 1]!;
    expect(nose.rx).toBeLessThan(mid);
    expect(tail.rx).toBeLessThan(mid);
    expect(sections.length).toBeGreaterThanOrEqual(6);
  });

  it("builds a multi-material LOD0 model with a texture-free paint material", async () => {
    const glb = await buildCarGlb(0);
    const doc = await new NodeIO().readBinary(glb);

    const materials = doc.getRoot().listMaterials().map((m) => m.getName());
    for (const name of ["paint", "livery", "glass", "tyre", "rim", "light", "trim"]) {
      expect(materials, `material ${name}`).toContain(name);
    }

    // The livery is geometry, not a tinted texture: `paint` must carry no
    // base-colour texture (which is the thing that smeared on box UVs).
    const paint = doc.getRoot().listMaterials().find((m) => m.getName() === "paint")!;
    expect(paint.getBaseColorTexture()).toBeNull();

    // One primitive per material => several meshes, not a single box.
    const primitives = doc.getRoot().listMeshes().reduce(
      (n, mesh) => n + mesh.listPrimitives().length,
      0,
    );
    expect(primitives).toBeGreaterThanOrEqual(5);
  });

  it("builds deterministic bytes and a smaller LOD1", async () => {
    const a = await buildCarGlb(0);
    const b = await buildCarGlb(0);
    const lod1 = await buildCarGlb(1);
    expect(new Uint8Array(a)).toEqual(new Uint8Array(b));
    expect(lod1.byteLength).toBeLessThan(a.byteLength);
  });
});
