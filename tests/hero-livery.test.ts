import { describe, expect, it } from "vitest";
import { NodeIO } from "@gltf-transform/core";
import { HERO_MATERIALS, STRIPES, WHEELS, bodySections, buildCarGlb } from "../src/assets/hero";

/**
 * The material a straight-down vertical ray through `(x, z)` sees first — i.e.
 * the topmost surface of the built hero GLB at that point.
 */
async function topMaterialAt(x: number, z: number): Promise<string | null> {
  const glb = await buildCarGlb(0);
  const doc = await new NodeIO().readBinary(glb);
  let best: { y: number; mat: string } | null = null;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute("POSITION")!.getArray()!;
      const idx = prim.getIndices()!.getArray()!;
      const mat = prim.getMaterial()!.getName();
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t]! * 3;
        const b = idx[t + 1]! * 3;
        const c = idx[t + 2]! * 3;
        const ax = pos[a]!, az = pos[a + 2]!, ay = pos[a + 1]!;
        const bx = pos[b]!, bz = pos[b + 2]!, by = pos[b + 1]!;
        const cx = pos[c]!, cz = pos[c + 2]!, cy = pos[c + 1]!;
        const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
        if (Math.abs(d) < 1e-9) continue;
        const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
        const l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
        const l3 = 1 - l1 - l2;
        if (l1 < -0.001 || l2 < -0.001 || l3 < -0.001) continue;
        const y = l1 * ay + l2 * by + l3 * cy;
        if (!best || y > best.y) best = { y, mat };
      }
    }
  }
  return best?.mat ?? null;
}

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

  it("renders every racing stripe on top of its panel (not buried in the body)", async () => {
    // Each STRIPES box is a decal that must be the topmost surface at its own
    // centre. A stripe a few mm inside the painted roof cap / boot deck is
    // depth-clipped away — the exact regression #APEX-77 found.
    for (const stripe of STRIPES) {
      const mat = await topMaterialAt(stripe.center[0], stripe.center[2]);
      expect(mat, `stripe at x=${stripe.center[0]} z=${stripe.center[2]}`).toBe("livery");
    }
  });
});
