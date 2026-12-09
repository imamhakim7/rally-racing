import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  bindGroundNormalMap,
  bindGroundTexture,
  resolveAnisotropy,
  type AnisotropyBounds,
} from "../src/assets/apply";
import { QUALITY_PRESETS, type QualityPresetId } from "../src/engine/capabilities";

// A GPU that supports the full PALETTE of the presets (SwiftShader/desktop all
// report >= 16). The headless bind must honour the CAP, not the GPU's maximum.
const GPU_MAX = 16;

describe("resolveAnisotropy (#APEX-80)", () => {
  it("caps the GPU max at the preset cap for high/medium/low", () => {
    expect(resolveAnisotropy(GPU_MAX, QUALITY_PRESETS.high.anisotropy)).toBe(8);
    expect(resolveAnisotropy(GPU_MAX, QUALITY_PRESETS.medium.anisotropy)).toBe(4);
    expect(resolveAnisotropy(GPU_MAX, QUALITY_PRESETS.low.anisotropy)).toBe(1);
  });

  it("honours a GPU max below the cap (anisotropy is min, not the cap)", () => {
    expect(resolveAnisotropy(2, QUALITY_PRESETS.high.anisotropy)).toBe(2);
  });

  it("floors at 1 when the GPU reports no anisotropic filtering (0)", () => {
    // three.js `getMaxAnisotropy()` returns 0 when EXT_texture_filter_anisotropic
    // is absent — `min(0, cap)` is 0, which is not a legal anisotropy. A low
    // preset (cap 1) must still report 1, never 0.
    expect(resolveAnisotropy(0, QUALITY_PRESETS.high.anisotropy)).toBe(1);
    expect(resolveAnisotropy(0, QUALITY_PRESETS.low.anisotropy)).toBe(1);
  });
});

describe("bound textures sample at the preset cap (#APEX-80)", () => {
  it("map and normalMap anisotropy equal the preset cap for every tier", () => {
    const tiers: QualityPresetId[] = ["high", "medium", "low"];
    for (const tier of tiers) {
      const cap = QUALITY_PRESETS[tier].anisotropy;
      const bounds: AnisotropyBounds = { max: GPU_MAX, cap };

      const albedo = new THREE.Texture();
      const normal = new THREE.Texture();
      const material = new THREE.MeshStandardMaterial();
      bindGroundTexture(material, albedo, 48, bounds);
      bindGroundNormalMap(material, normal, 48, bounds);

      expect(albedo.anisotropy).toBe(cap);
      expect(normal.anisotropy).toBe(cap);
      expect(material.map).toBe(albedo);
      expect(material.normalMap).toBe(normal);
    }
  });

  it("a low preset still binds 1, not 0 (legal value, still renders)", () => {
    const material = new THREE.MeshStandardMaterial();
    const albedo = new THREE.Texture();
    bindGroundTexture(material, albedo, 48, { max: 0, cap: 1 });
    expect(albedo.anisotropy).toBe(1);
  });
});

describe("one anisotropy predicate (#APEX-80 source tooth)", () => {
  const srcRoot = join(process.cwd(), "src");
  const applySource = readFileSync(join(srcRoot, "assets/apply.ts"), "utf8");

  function listSourceFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return listSourceFiles(path);
      return entry.name.endsWith(".ts") ? [path] : [];
    });
  }

  it("assigns texture anisotropy in exactly one place (the bind helper)", () => {
    // The single write `texture.anisotropy = value`. A second write would let a
    // call site drift from the resolved value exactly like the duplicated
    // controls this repo has been burned by (#PLT-576/#PLT-577).
    const writes = applySource.match(/\.anisotropy\s*=/g) ?? [];
    expect(writes).toHaveLength(1);

    // Nothing else in src/ may write a texture's anisotropy (a literal or a
    // re-typed clamp). capability presets use `anisotropy: 8` (a colon), which is
    // an object literal, not an assignment, so it is deliberately ignored here.
    const offenders: string[] = [];
    for (const file of listSourceFiles(srcRoot)) {
      const source = readFileSync(file, "utf8");
      if (file !== join(srcRoot, "assets/apply.ts") && /\.anisotropy\s*=/.test(source)) {
        offenders.push(relative(process.cwd(), file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it("computes the clamp in exactly one place (no re-typed min)", () => {
    // One `Math.min(`, and it is the resolver's own. A call site that re-types
    // `Math.min(max, cap)` would drift from the preset the moment the tiers change.
    expect(applySource.match(/Math\.min\(/g)).toHaveLength(1);
    expect(applySource).toMatch(/return Math\.max\(1, Math\.min\(max, cap\)\);/);
  });

  it("never assigns a literal anisotropy anywhere in src/", () => {
    const offenders: string[] = [];
    for (const file of listSourceFiles(srcRoot)) {
      const source = readFileSync(file, "utf8");
      // `anisotropy = <number literal>` — i.e. a hard-coded sample count written
      // straight onto a texture instead of running it through the resolver.
      if (/\.anisotropy\s*=\s*\d/.test(source)) {
        offenders.push(relative(process.cwd(), file));
      }
    }
    expect(offenders).toEqual([]);
  });
});
