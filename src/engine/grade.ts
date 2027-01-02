/**
 * Filmic colour grade (#APEX-106).
 *
 * A final linear-space grade over the post chain: ASC-CDL style lift/gamma/gain +
 * saturation + a soft highlight roll-off, driven by per-biome presets declared in
 * aaa-config. The existing ACES tone mapping stays ahead of it; on the graded path
 * the grade is composed *after* tone mapping and *before* the grain finish, and the
 * sRGB encode stays the very last step (see `postfx.ts`).
 *
 * The module is split into a **pure** half (the `applyGrade` curve + the 3D-LUT bake —
 * both headless-testable) and a GLSL half (the `GradeShader` the `ShaderPass` runs).
 * The LUT is the honest "LUT-style 3D texture" the `low` tier foregoes: it bakes the
 * exact same curve the shader computes analytically, so `applyGrade` is the single
 * reference for both paths.
 */
import * as THREE from "three";

/** The four grade looks the epic names. Grading dimension, NOT the terrain `Biome`. */
export const GRADE_LOOKS = ["dawn", "desert", "forest", "night"] as const;
export type GradeLook = (typeof GRADE_LOOKS)[number];

/** A linear RGB triple. */
export type RGB = readonly [number, number, number];

/** ASC-CDL grade parameters, linear-space. Identity = no change. */
export interface GradeParams {
  /** Lift: per-channel additive offset (0 = identity). */
  lift: RGB;
  /** Gamma: per-channel power (1 = identity). Follows three's ColourCorrectionShader
   *  convention: `gain * pow(color + lift, gamma)`. */
  gamma: RGB;
  /** Gain: per-channel multiplier (1 = identity). */
  gain: RGB;
  /** Saturation multiplier (1 = identity). */
  saturation: number;
}

/** The neutral grade: applying it is a no-op (the pixel-match identity). */
export const IDENTITY_GRADE: GradeParams = {
  lift: [0, 0, 0],
  gamma: [1, 1, 1],
  gain: [1, 1, 1],
  saturation: 1,
};

/** RGB luminance (Rec. 709) for the luma-preserving saturation step. */
const LUMA: readonly [number, number, number] = [0.2126, 0.7152, 0.0722];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * The curve. Applies saturation, then `gain * pow(color + lift, gamma)`, then a
 * soft shoulder roll-off `x * (1 + r) / (1 + r * x)` (r = 0 → identity) that keeps
 * the highlights off the clip while the mid-tones/shadow lift shape the look.
 *
 * Pure and deterministic: the same inputs always yield the same triple. This is
 * the single reference both the runtime shader and the 3D LUT bake use.
 */
export function applyGrade(
  color: RGB,
  params: GradeParams = IDENTITY_GRADE,
  rolloff = 1,
): RGB {
  const luma =
    color[0] * LUMA[0] + color[1] * LUMA[1] + color[2] * LUMA[2];
  const graded: RGB = [
    luma + (color[0] - luma) * params.saturation,
    luma + (color[1] - luma) * params.saturation,
    luma + (color[2] - luma) * params.saturation,
  ];
  const r = clamp01(rolloff);
  const out: number[] = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) {
    const lifted = Math.max(graded[i]! + params.lift[i]!, 0);
    const cdl = params.gain[i]! * Math.pow(lifted, params.gamma[i]!);
    const shoulderMul = r <= 0 ? 1 : (1 + r) / (1 + r * cdl);
    out[i] = cdl * shoulderMul;
  }
  return [out[0]!, out[1]!, out[2]!];
}

/**
 * Bake the curve into a 3D LUT lattice `size³ × RGBA` (Float32). The grid coordinate
 * `(i, j, k)` maps input `(i, j, k) / (size - 1)` onto `applyGrade` of that input —
 * i.e. the LUT stores `LUT[c] = grade(c)` so a shader sample of `texture(lut, c)`
 * equals the curve. `size < 2` returns an empty lattice (`low` uses no LUT).
 */
export function buildGradeLutData(
  size: number,
  params: GradeParams = IDENTITY_GRADE,
  rolloff = 1,
): Float32Array {
  const n = Math.floor(size);
  if (!Number.isFinite(n) || n < 2) return new Float32Array(0);
  const data = new Float32Array(n * n * n * 4);
  const step = 1 / (n - 1);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      for (let k = 0; k < n; k += 1) {
        const graded = applyGrade([i * step, j * step, k * step], params, rolloff);
        // Input (r,g,b) = (i,j,k) must land at the texel the GPU reads for
        // `texture(gradeLut, vec3(r,g,b))`. WebGL lays a Data3DTexture out x
        // fastest (x=r, y=g, z=b) → index `r + g*n + b*n*n`. Writing blue-fastest
        // (`r*n*n + g*n + b`) is the classic R↔B transpose.
        const o = (i + j * n + k * n * n) * 4;
        data[o] = graded[0]!;
        data[o + 1] = graded[1]!;
        data[o + 2] = graded[2]!;
        data[o + 3] = 1;
      }
    }
  }
  return data;
}

/**
 * The 3D LUT texture over a given lattice size. `lutSize === 0` → `null` (the curve
 * only). Built once per grade (constructed, not per-frame); the texture owns no
 * external state, so it is screenshot-deterministic.
 */
export function makeGradeLutTexture(
  lutSize: number,
  params: GradeParams,
  rolloff: number,
): THREE.Data3DTexture | null {
  const n = Math.floor(lutSize);
  if (!Number.isFinite(n) || n < 2) return null;
  const data = buildGradeLutData(n, params, rolloff);
  const lut = new THREE.Data3DTexture(data, n, n, n);
  // Float32 RGBA + LinearFilter needs `OES_texture_float_linear` (present on the CI
  // GPU and the desktop/mobile targets the `medium`/`high` tiers serve; `low` keeps
  // the no-LUT curve fallback for weak devices).
  lut.format = THREE.RGBAFormat;
  lut.type = THREE.FloatType;
  lut.minFilter = THREE.LinearFilter;
  lut.magFilter = THREE.LinearFilter;
  lut.generateMipmaps = false;
  lut.needsUpdate = true;
  return lut;
}

const curveGlsl = /* glsl */ `
  vec3 apexGrade(vec3 c, vec3 lift_, vec3 gamma_, vec3 gain_, float sat, float rollout) {
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    vec3 graded = mix(vec3(luma), c, sat);
    graded = gain_ * pow(max(graded + lift_, 0.0), gamma_);
    graded = graded * (1.0 + rollout) / (1.0 + rollout * graded);
    return graded;
  }
`;

/**
 * The grade shader for the `ShaderPass` tail. Tone mapping runs FIRST (ACES films —
 * the existing display transform stays ahead of the grade) and the grade follows
 * (3D LUT when `lutSize > 0`, else the analytical curve), still in linear space.
 * The grain finish and the sRGB encode stay AFTER it (see `postfx.ts`), so the final
 * `SRGBOutputShader` is the very last step on the graded path.
 */
export const GradeShader = {
  name: "GradeShader",
  defines: { ACES_FILMIC_TONE_MAPPING: "" },
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    gradeLut: { value: null as THREE.Data3DTexture | null },
    lift: { value: new THREE.Vector3(0, 0, 0) },
    gamma: { value: new THREE.Vector3(1, 1, 1) },
    gain: { value: new THREE.Vector3(1, 1, 1) },
    saturation: { value: 1 },
    rolloff: { value: 1 },
    lutSize: { value: 0 },
    toneMappingExposure: { value: 1 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform sampler3D gradeLut;
    uniform vec3 lift;
    uniform vec3 gamma;
    uniform vec3 gain;
    uniform float saturation;
    uniform float rolloff;
    uniform float lutSize;
    #include <tonemapping_pars_fragment>
    varying vec2 vUv;
    ${curveGlsl}
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 color = texel.rgb;
      #ifdef ACES_FILMIC_TONE_MAPPING
        color = ACESFilmicToneMapping(color);
      #endif
      if (lutSize > 0.5) {
        // texture(s) maps s to texel (s*lutSize - 0.5); sample at the boxel CENTRE
        // that holds the entry for this colour (same inset three's LUTPass uses), so
        // LinearFilter returns the exact baked grade instead of blending neighbours.
        float pixelWidth = 1.0 / lutSize;
        vec3 uvw = clamp(color, 0.0, 1.0) * (1.0 - pixelWidth) + vec3(0.5 * pixelWidth);
        color = texture(gradeLut, uvw).rgb;
      } else {
        color = apexGrade(color, lift, gamma, gain, saturation, rolloff);
      }
      gl_FragColor = vec4(color, texel.a);
    }`,
};

/**
 * The final sRGB encode on the graded path — the same `sRGBTransferOETF` the
 * existing `OutputPass` applies, split out so the grade + grain can run on linear
 * tone-mapped colour first. Present ONLY on the graded path; the neutral path keeps
 * the unchanged `OutputPass`.
 */
export const SRGBOutputShader = {
  name: "SRGBOutputShader",
  defines: { SRGB_TRANSFER: "" },
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      #ifdef SRGB_TRANSFER
        color = sRGBTransferOETF(color);
      #endif
      gl_FragColor = color;
    }`,
};
