import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  applyRuntimeQuality,
  type RuntimeQualityTarget,
} from "../src/engine/renderer";
import { QUALITY_PRESETS } from "../src/engine/capabilities";

interface StubTarget extends RuntimeQualityTarget {
  ratio: number;
  shadowMap: { enabled: boolean; type: THREE.ShadowMapType; needsUpdate: boolean };
}

function stubTarget(): StubTarget {
  const target: StubTarget = {
    ratio: 1,
    shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap, needsUpdate: false },
    setPixelRatio(value: number) {
      target.ratio = value;
    },
  };
  return target;
}

describe("applyRuntimeQuality (#APEX-13)", () => {
  it("applies the high preset's pixel-ratio cap and soft shadows", () => {
    const target = stubTarget();
    applyRuntimeQuality(target, QUALITY_PRESETS.high, 2);
    expect(target.ratio).toBe(2);
    expect(target.shadowMap.enabled).toBe(true);
    expect(target.shadowMap.type).toBe(THREE.PCFSoftShadowMap);
    expect(target.shadowMap.needsUpdate).toBe(true);
  });

  it("caps a high-DPI display at the preset ratio", () => {
    const target = stubTarget();
    applyRuntimeQuality(target, QUALITY_PRESETS.medium, 3);
    expect(target.ratio).toBe(1.5);
    expect(target.shadowMap.enabled).toBe(true);
    expect(target.shadowMap.type).toBe(THREE.PCFShadowMap);
  });

  it("disables shadow maps at low and drops to 1x", () => {
    const target = stubTarget();
    applyRuntimeQuality(target, QUALITY_PRESETS.low, 2);
    expect(target.ratio).toBe(1);
    expect(target.shadowMap.enabled).toBe(false);
    expect(target.shadowMap.needsUpdate).toBe(true);
  });

  it("never raises the ratio above the device's own", () => {
    const target = stubTarget();
    applyRuntimeQuality(target, QUALITY_PRESETS.high, 1.25);
    expect(target.ratio).toBe(1.25);
  });
});

describe("one runtime-quality writer", () => {
  const source = readFileSync(new URL("../src/engine/renderer.ts", import.meta.url), "utf8");

  it("is called by both the boot path and RendererHandle.setQuality", () => {
    // One definition + two call sites. A second copy of the preset application
    // (boot written once, adaptation written again) would drift exactly like the
    // duplicated controls this repo has been burned by (#PLT-576/#PLT-577).
    expect(source.match(/applyRuntimeQuality\(/g)).toHaveLength(3);
    expect(source).toMatch(/applyRuntimeQuality\(\s*renderer,\s*\{ \.\.\.bootPreset, maxPixelRatio \}/);
    expect(source).toMatch(/setQuality\(next\) \{\s*current = next;\s*applyRuntimeQuality\(renderer, next/);
  });

  it("does not touch the boot-only antialias flag at runtime", () => {
    const start = source.indexOf("export function applyRuntimeQuality");
    const end = source.indexOf("\n}\n", start) + 3;
    const body = source.slice(start, end);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    expect(body).not.toMatch(/antialias/);
  });
});
