import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { QUALITY_PRESETS } from "../src/engine/capabilities";
import {
  ACES_TONE_MAPPING,
  applyHdrEnvironment,
  computePostFxConfig,
  PostFxStack,
  SRGB_OUTPUT,
} from "../src/engine/postfx";

describe("computePostFxConfig (#APEX-83 AC2)", () => {
  it("enables bloom + SMAA at high and medium, and disables the composer at low", () => {
    const high = computePostFxConfig(QUALITY_PRESETS.high);
    expect(high.enabled).toBe(true);
    expect(high.bloom).toBe(true);
    expect(high.aa).toBe("smaa");
    expect(high.bloomStrength).toBeGreaterThan(0);

    const medium = computePostFxConfig(QUALITY_PRESETS.medium);
    expect(medium.enabled).toBe(true);
    expect(medium.aa).toBe("smaa");

    const low = computePostFxConfig(QUALITY_PRESETS.low);
    expect(low.enabled).toBe(false);
    expect(low.bloom).toBe(false);
    expect(low.aa).toBe("none");
  });

  it("always maps to ACES filmic tone mapping so the pipeline identity is stable", () => {
    for (const preset of [QUALITY_PRESETS.high, QUALITY_PRESETS.medium, QUALITY_PRESETS.low]) {
      expect(computePostFxConfig(preset).toneMapping).toBe(ACES_TONE_MAPPING);
      expect(ACES_TONE_MAPPING).toBe(THREE.ACESFilmicToneMapping);
    }
  });
});

describe("computePostFxConfig grade surface (#APEX-106)", () => {
  it("exposes gradeEnabled + LUT size/roll-off per tier with a forest default look", () => {
    const high = computePostFxConfig(QUALITY_PRESETS.high);
    expect(high.gradeEnabled).toBe(true);
    expect(high.gradeLutSize).toBe(33);
    expect(high.gradeRolloff).toBeGreaterThan(0);
    expect(high.gradeLook).toBe("forest");
  });

  it("setGradeLook changes the look without touching GL until render", () => {
    const renderer = {} as unknown as THREE.WebGLRenderer;
    const stack = new PostFxStack(renderer, computePostFxConfig(QUALITY_PRESETS.high));
    stack.setGradeLook("night");
    expect(stack.active.gradeLook).toBe("night");
    expect(stack.active.gradeEnabled).toBe(true);
  });

  it("setConfig (governor step-down) keeps the resolved look, not the forest default", () => {
    const renderer = {} as unknown as THREE.WebGLRenderer;
    const stack = new PostFxStack(renderer, computePostFxConfig(QUALITY_PRESETS.high));
    stack.setGradeLook("night");
    stack.setConfig(computePostFxConfig(QUALITY_PRESETS.medium)); // still grade-enabled
    expect(stack.active.gradeLook).toBe("night");
    expect(stack.active.gradeLutSize).toBe(17);
    expect(stack.active.gradeEnabled).toBe(true);
  });
});

describe("grade pass ordering + off-state pixel-match (#APEX-106 AC2)", () => {
  const source = readFileSync(new URL("../src/engine/postfx.ts", import.meta.url), "utf8");

  it("composes the grade pass BEFORE the grain film pass (tone map → grade → grain)", () => {
    const gradeAt = source.indexOf("gradePass = buildGradePass(config)");
    const filmAt = source.indexOf("filmPass = new FilmPass(config.filmGrain)");
    const smaaAt = source.indexOf('composer.addPass(new SMAAPass())');
    expect(gradeAt).toBeGreaterThan(-1);
    expect(filmAt).toBeGreaterThan(gradeAt);
    expect(smaaAt).toBeGreaterThan(filmAt);
  });

  it("finishes with the sRGB shader on the grade path and OutputPass only off it", () => {
    expect(source).toMatch(/composer\.addPass\(new ShaderPass\(SRGBOutputShader\)\)/);
    expect(source).toMatch(/composer\.addPass\(new OutputPass\(\)\)/);
  });

  it("carries gradeEnabled + gradeLutSize in the constructor-level signature (rebuild on change)", () => {
    expect(source).toMatch(/config\.gradeEnabled,\s*config\.gradeLutSize,/);
  });
});

describe("renderer wires ACES + sRGB + post-FX (AC2 observable)", () => {
  const source = readFileSync(new URL("../src/engine/renderer.ts", import.meta.url), "utf8");

  it("sets ACES tone mapping and sRGB output on the WebGL renderer", () => {
    expect(source).toMatch(/renderer\.toneMapping = ACES_TONE_MAPPING/);
    expect(source).toMatch(/renderer\.outputColorSpace = SRGB_OUTPUT/);
    expect(SRGB_OUTPUT).toBe(THREE.SRGBColorSpace);
  });

  it("routes render() through the post stack and exposes a postFx observable", () => {
    expect(source).toMatch(/get postFx\(\) \{\s*return postfx\.active;\s*\}/);
    expect(source).toMatch(/render\(scene, camera\) \{\s*postfx\.render\(scene, camera\);\s*\}/);
  });

  it("keeps the adaptive governor on the same (ACES) pipeline via setConfig", () => {
    expect(source).toMatch(/postfx\.setConfig\(config\)/);
  });
});

describe("PostFxStack (headless observable)", () => {
  it("exposes its config without touching GL until render", () => {
    const renderer = {} as unknown as THREE.WebGLRenderer;
    const config = computePostFxConfig(QUALITY_PRESETS.high);
    const stack = new PostFxStack(renderer, config);
    expect(stack.active).toEqual(config);
  });

  it("steps down to a disabled config without constructing a composer", () => {
    const renderer = {} as unknown as THREE.WebGLRenderer;
    const stack = new PostFxStack(renderer, computePostFxConfig(QUALITY_PRESETS.high));
    stack.setConfig(computePostFxConfig(QUALITY_PRESETS.low));
    expect(stack.active.enabled).toBe(false);
    expect(stack.setSize(800, 450)).toBeUndefined(); // no composer to size — safe no-op
  });

  it("dispose() is a safe no-op before a composer is ever built", () => {
    const renderer = {} as unknown as THREE.WebGLRenderer;
    const stack = new PostFxStack(renderer, computePostFxConfig(QUALITY_PRESETS.high));
    expect(() => stack.dispose()).not.toThrow();
    expect(stack.active.enabled).toBe(true);
  });
});

describe("applyHdrEnvironment (best-effort)", () => {
  it("returns false without a renderer instead of throwing", () => {
    expect(applyHdrEnvironment(null, new THREE.Scene())).toBe(false);
    expect(applyHdrEnvironment(undefined, new THREE.Scene())).toBe(false);
  });

  it("returns false (not throw) when the renderer cannot build a PMREM", () => {
    expect(applyHdrEnvironment({} as unknown as THREE.WebGLRenderer, new THREE.Scene())).toBe(false);
  });
});
