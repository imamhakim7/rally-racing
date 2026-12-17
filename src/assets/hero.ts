/**
 * Real asset-pack source generator (#APEX-65 / #APEX-73).
 *
 * Produces the committed `assets/source` files that replace the procedural /
 * placeholder visuals. Everything is deterministic — the same seed always yields
 * the same bytes — so the committed sources and their content hashes are
 * reproducible (the #APEX-6 invariant). The pack:
 *
 *   car-hero.glb      — hero rally car (LOD0): a lofted, tapered body (nose and
 *                       tail) built from rounded cross-sections, a raised cabin
 *                       with a dark windscreen/rear window and a painted roof, a
 *                       boot, flared wheel arches, four round wheels (dark tyre +
 *                       lighter rim), a thin rear spoiler on two struts (NOT a
 *                       slab over the roof) and front/rear light details. The
 *                       racing livery (twin stripes + a door number roundel) is
 *                       REAL geometry on its own non-tinted material, so the
 *                       per-car paint tint recolours only the `paint` body while
 *                       the livery stays white (the #APEX-73 fix for the smeared
 *                       livery-texture defect).
 *   car-hero-lod1.glb — LOD1 (tapered body, glass cabin, round wheels).
 *   pine.glb          — a low-poly conifer (trunk + tapered boughs).
 *   boulder.glb       — a faceted boulder.
 *   {surface}.png     — tileable ground (a texture per authored `SurfaceType`;
 *                       high-contrast fine + macro detail so it reads at racing
 *                       distance; `tarmac` is sourced from the third-party
 *                       register (#APEX-84), not generated here).
 *   {surface}-normal.png — a tangent-space normal map per generated surface (the
 *                       generated material relief the terrain/road bind at
 *                       runtime; `tarmac-normal` is third-party too, #APEX-84).
 *   clouds.png        — soft cloud billows for the sky treatment.
 *   apex-logo.svg     — the raster-free UI wordmark/service mark.
 *   impact.wav        — a thud loop for the impact bus.
 *   opponent.wav      — a distant engine loop for the opponent bus.
 *
 * `sample.ts` calls `buildHeroAssets()` and writes the whole pack; `assets:build`
 * compresses, hashes and budget-checks it exactly like the original sample.
 */
import { Document, NodeIO } from "@gltf-transform/core";
import sharp from "sharp";

/* ------------------------------------------------------------------ geometry */

interface Box {
  center: [number, number, number];
  size: [number, number, number];
}

/** Interleaved mesh attributes (owned by a glTF accessor's ArrayBuffer). */
interface MeshData {
  positions: Float32Array<ArrayBuffer>;
  normals: Float32Array<ArrayBuffer>;
  uvs: Float32Array<ArrayBuffer>;
  indices: Uint16Array<ArrayBuffer>;
}

function boxGeometry(box: Box): MeshData {
  const [cx, cy, cz] = box.center;
  const [sx, sy, sz] = box.size;
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const faces: { normal: [number, number, number]; corners: [number, number, number][] }[] = [
    { normal: [0, 0, 1], corners: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
    { normal: [0, 0, -1], corners: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] },
    { normal: [1, 0, 0], corners: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]] },
    { normal: [-1, 0, 0], corners: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]] },
    { normal: [0, 1, 0], corners: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
    { normal: [0, -1, 0], corners: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
  ];
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  faces.forEach((face, f) => {
    const base = f * 4;
    for (const [x, y, z] of face.corners) {
      positions.push(x + cx, y + cy, z + cz);
      normals.push(...face.normal);
    }
    // Each box face maps the full unit square — irrelevant for the flat-colour
    // primitives, kept because every primitive declares the same attribute set.
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

/**
 * A disc-capped cylinder along +Y with a centre vertex per cap and flat side
 * segments (used for the wheels, then rotated onto the +X axle by wheelGeometry).
 */
function cylinderGeometry(radius: number, height: number, radial: number): MeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const yTop = height / 2;
  const yBottom = -height / 2;

  for (let i = 0; i < radial; i += 1) {
    const angle = (i / radial) * Math.PI * 2;
    positions.push(Math.sin(angle) * radius, yTop, Math.cos(angle) * radius);
    normals.push(0, 1, 0);
    uvs.push(i / radial, 0);
  }
  for (let i = 0; i < radial; i += 1) {
    const angle = (i / radial) * Math.PI * 2;
    positions.push(Math.sin(angle) * radius, yBottom, Math.cos(angle) * radius);
    normals.push(0, -1, 0);
    uvs.push(i / radial, 1);
  }
  const capTop = positions.length / 3;
  positions.push(0, yTop, 0);
  normals.push(0, 1, 0);
  uvs.push(0.5, 0.5);
  const capBottom = positions.length / 3;
  positions.push(0, yBottom, 0);
  normals.push(0, -1, 0);
  uvs.push(0.5, 0.5);
  for (let i = 0; i < radial; i += 1) {
    const next = (i + 1) % radial;
    indices.push(capTop, i, next);
    indices.push(capBottom, radial + next, radial + i);
  }
  const wallBase = positions.length / 3;
  for (let i = 0; i < radial; i += 1) {
    const angle = (i / radial) * Math.PI * 2;
    const nx = Math.sin(angle);
    const nz = Math.cos(angle);
    positions.push(nx * radius, yTop, nz * radius);
    normals.push(nx, 0, nz);
    uvs.push(i / radial, 0);
    positions.push(nx * radius, yBottom, nz * radius);
    normals.push(nx, 0, nz);
    uvs.push(i / radial, 1);
  }
  for (let i = 0; i < radial; i += 1) {
    const a = wallBase + i * 2;
    const b = a + 1;
    const c = wallBase + ((i + 1) % radial) * 2;
    const d = c + 1;
    indices.push(a, b, c, b, d, c);
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

/** A tapered cone along +Y (base y=0, apex y=height) — pine boughs. */
function coneGeometry(radiusBase: number, height: number, radial: number): MeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  // Apex.
  positions.push(0, height, 0);
  normals.push(0, 1, 0);
  uvs.push(0.5, 1);
  // Base ring.
  for (let i = 0; i < radial; i += 1) {
    const angle = (i / radial) * Math.PI * 2;
    positions.push(Math.sin(angle) * radiusBase, 0, Math.cos(angle) * radiusBase);
    normals.push(0, -1, 0);
    uvs.push(i / radial, 0);
  }
  const baseCenter = positions.length / 3;
  positions.push(0, 0, 0);
  normals.push(0, -1, 0);
  uvs.push(0.5, 0);
  for (let i = 0; i < radial; i += 1) {
    indices.push(baseCenter, 1 + ((i + 1) % radial), 1 + i);
  }
  // Sloped skirt (apex + ring).
  for (let i = 0; i < radial; i += 1) {
    const angle = (i / radial) * Math.PI * 2;
    positions.push(Math.sin(angle) * radiusBase, 0, Math.cos(angle) * radiusBase);
    const hyp = Math.hypot(radiusBase, height);
    normals.push((Math.sin(angle) * height) / hyp, radiusBase / hyp, (Math.cos(angle) * height) / hyp);
    uvs.push(i / radial, 0);
  }
  const skirtBase = positions.length / 3;
  for (let i = 0; i < radial; i += 1) {
    indices.push(0, skirtBase + i, skirtBase + ((i + 1) % radial));
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

/** Re-orient a +Y cylinder onto the +X axle at `(x, y, z)` (a rolling wheel). */
function wheelGeometry(
  x: number,
  y: number,
  z: number,
  radius: number,
  thickness: number,
  radial: number,
): MeshData {
  const g = cylinderGeometry(radius, thickness, radial);
  const rotated: number[] = [];
  for (let i = 0; i < g.positions.length; i += 3) {
    const px = g.positions[i]!;
    const py = g.positions[i + 1]!;
    const pz = g.positions[i + 2]!;
    rotated.push(py + x, -px + y, pz + z);
  }
  const normals: number[] = [];
  for (let i = 0; i < g.normals.length; i += 3) {
    const nx = g.normals[i]!;
    const ny = g.normals[i + 1]!;
    const nz = g.normals[i + 2]!;
    normals.push(ny, -nx, nz);
  }
  return {
    positions: new Float32Array(rotated),
    normals: new Float32Array(normals),
    uvs: g.uvs,
    indices: g.indices,
  };
}

/**
 * A rounded-rectangle cross-section ring in the x–y plane (a superellipse with
 * exponent 3, which reads as a car body cross-section: flat roof/sides with
 * rounded shoulders), sampled as `[x, y, x, y, …]` starting at the top (y=-PI/2)
 * so the ring's `y` is its roof/shoulder height about the section centre.
 */
function sectionRing(rx: number, ry: number, segments: number): number[] {
  const pts: number[] = [];
  for (let i = 0; i < segments; i += 1) {
    const ang = (i / segments) * Math.PI * 2 - Math.PI / 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const x = Math.sign(cosA) * rx * Math.pow(Math.abs(cosA), 2 / 3);
    const y = Math.sign(sinA) * ry * Math.pow(Math.abs(sinA), 2 / 3);
    pts.push(x, y);
  }
  return pts;
}

/** One cross-section of a lofted body (a ring at a given `z`). */
interface Section {
  z: number;
  rx: number;
  ry: number;
  /** Vertical centre of the section (the radial-normals axis). */
  y: number;
}

/**
 * Loft a rounded body between `sections` (front-to-back in z), closing the nose
 * and tail with hard caps so the end faces get their own ±z normals. Normals are
 * explicit and outward (radial from each section's vertical axis, ±z on the caps)
 * so the sun lights the flanks and roof correctly without normal averaging. UVs
 * are a coherent automotive unwrap (`u` along the body, `v` around each section —
 * a paint texture would tile stripes along the car with no smearing).
 */
function loftBody(sections: Section[], ringSegments: number): MeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let k = 0; k < sections.length; k += 1) {
    const section = sections[k]!;
    const ring = sectionRing(section.rx, section.ry, ringSegments);
    const u = sections.length === 1 ? 0 : k / (sections.length - 1);
    for (let i = 0; i < ringSegments; i += 1) {
      const x = ring[i * 2]!;
      const yOff = ring[i * 2 + 1]!;
      positions.push(x, section.y + yOff, section.z);
      const len = Math.hypot(x, yOff) || 1;
      normals.push(x / len, yOff / len, 0);
      uvs.push(u, i / ringSegments);
    }
  }

  for (let k = 0; k < sections.length - 1; k += 1) {
    const aBase = k * ringSegments;
    const bBase = (k + 1) * ringSegments;
    for (let i = 0; i < ringSegments; i += 1) {
      const j = (i + 1) % ringSegments;
      indices.push(aBase + i, aBase + j, bBase + j, aBase + i, bBase + j, bBase + i);
    }
  }

  // Caps (nose at index 0, tail at the last index): a fan from the section centre.
  const capAt = (idx: number): void => {
    const section = sections[idx]!;
    const ring = sectionRing(section.rx, section.ry, ringSegments);
    const center = positions.length / 3;
    positions.push(0, section.y, section.z);
    normals.push(0, 0, idx === 0 ? 1 : -1);
    uvs.push(0.5, 0.5);
    const cBase = positions.length / 3;
    for (let i = 0; i < ringSegments; i += 1) {
      const x = ring[i * 2]!;
      const yOff = ring[i * 2 + 1]!;
      positions.push(x, section.y + yOff, section.z);
      normals.push(0, 0, idx === 0 ? 1 : -1);
      uvs.push(
        0.5 + (x / (section.rx * 2 + 1e-3)) * 0.5,
        0.5 + (yOff / (section.ry * 2 + 1e-3)) * 0.5,
      );
    }
    for (let i = 0; i < ringSegments; i += 1) {
      const j = (i + 1) % ringSegments;
      indices.push(center, cBase + i, cBase + j);
    }
  };
  capAt(0);
  capAt(sections.length - 1);

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

/** Accumulating mesh parts for one glTF primitive (one material). */
interface Parts {
  positions: number[];
  normals: number[];
  uvs: number[];
  indices: number[];
}

function appendPart(target: Parts, source: MeshData): void {
  const offset = target.positions.length / 3;
  for (const p of source.positions) target.positions.push(p);
  for (const n of source.normals) target.normals.push(n);
  for (const u of source.uvs) target.uvs.push(u);
  for (const i of source.indices) target.indices.push(i + offset);
}

function appendBox(target: Parts, box: Box): void {
  appendPart(target, boxGeometry(box));
}

function primitiveParts(target: Parts): MeshData {
  return {
    positions: new Float32Array(target.positions),
    normals: new Float32Array(target.normals),
    uvs: new Float32Array(target.uvs),
    indices: new Uint16Array(target.indices),
  };
}

/* ------------------------------------------------------------------- colors */

function toLinear(c: number): number {
  return Math.pow(c / 255, 2.2);
}
function linearColor([r, g, b]: [number, number, number]): [number, number, number, number] {
  return [toLinear(r), toLinear(g), toLinear(b), 1];
}

/* ------------------------------------------------------------------ textures */

function lattice(ix: number, iy: number): number {
  let n = (Math.imul(ix | 0, 0x27d4eb2d) ^ Math.imul(iy | 0, 0x165667b1)) >>> 0;
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4_294_967_296;
}

/**
 * Smooth value noise in [0,1): a lattice at `cells` cells per tile, bilinearly
 * interpolated with smoothstep so neighbouring pixels share gradients. Smooth,
 * low-frequency noise is what reads as *material* at racing distance (broad
 * tonal patches, not twinkling per-pixel grit) AND what the Basis/ETC1S encoder
 * compresses well — the two wants of #APEX-73 agree here.
 */
function valueNoise(x: number, y: number, size: number, cells: number, seed: number): number {
  const gx = (x / size) * cells;
  const gy = (y / size) * cells;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = gx - x0;
  const fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = lattice(x0, y0 + seed);
  const b = lattice(x0 + 1, y0 + seed);
  const c = lattice(x0, y0 + 1 + seed);
  const d = lattice(x0 + 1, y0 + 1 + seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

const GROUND_KINDS = ["gravel", "mud", "grass", "sand", "snow", "dirt", "water", "tarmac"] as const;
type GroundKind = (typeof GROUND_KINDS)[number];

/**
 * Two-octave ground noise in [0,1): a broad macro layer (2 cells per tile) plus
 * a mid-frequency layer (8 cells) at low amplitude. Both layers are FLAT per
 * cell (no interpolation) — large, coherent tonal patches read as material at
 * racing distance AND encode far smaller in Basis/ETC1S than per-pixel grain,
 * which is exactly the "higher contrast + larger detail" the #APEX-73 rework
 * wants without inflating the cold-start payload.
 */
function groundNoise(kind: GroundKind, x: number, y: number, size: number): number {
  const seedA = (GROUND_KINDS.indexOf(kind) + 1) * 7;
  const seedB = (GROUND_KINDS.indexOf(kind) + 2) * 5;
  const fx = x / size;
  const fy = y / size;
  const fine = lattice(Math.floor(fx * 8), Math.floor(fy * 8) + seedA);
  const coarse = lattice(Math.floor(fx * 2), Math.floor(fy * 2) + seedB);
  return Math.max(0, Math.min(1, 0.4 * fine + 0.6 * coarse));
}

/** High-contrast sRGB shade for one ground pixel (see `groundNoise`). */
function groundShade(kind: GroundKind, x: number, y: number, size: number): [number, number, number] {
  const n = groundNoise(kind, x, y, size);
  switch (kind) {
    case "gravel":
      return [156 + n * 96, 148 + n * 88, 122 + n * 60];
    case "mud":
      return [132 + n * 74, 100 + n * 60, 64 + n * 40];
    case "grass":
      return [84 + n * 66, 132 + n * 96, 60 + n * 48];
    case "sand":
      return [150 + n * 84, 132 + n * 76, 88 + n * 52];
    case "snow":
      return [208 + n * 46, 212 + n * 42, 224 + n * 30];
    case "dirt":
      return [148 + n * 88, 118 + n * 68, 84 + n * 46];
    case "water":
      return [64 + n * 40, 108 + n * 48, 150 + n * 54];
    case "tarmac":
      return [120 + n * 60, 120 + n * 60, 124 + n * 58];
  }
}

/** Tileable 128×128 RGB ground texture per surface. Deterministic, high contrast. */
async function makeGroundTexture(kind: GroundKind): Promise<Uint8Array> {
  const size = 128;
  const raw = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const [r, g, b] = groundShade(kind, x, y, size);
      const i = (y * size + x) * 3;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
    }
  }
  return new Uint8Array(await sharp(raw, { raw: { width: size, height: size, channels: 3 } }).png().toBuffer());
}

/**
 * A tangent-space normal map for a surface (#APEX-73): the height field is the
 * same two-scale noise as the albedo (so relief matches colour detail), RGB
 * encodes the surface slope. Deterministic; bound at runtime by `apply.ts`.
 */
async function makeGroundNormalTexture(kind: GroundKind): Promise<Uint8Array> {
  const size = 32;
  const raw = Buffer.alloc(size * size * 4);
  const height = (px: number, py: number): number => {
    const seedA = (GROUND_KINDS.indexOf(kind) + 1) * 7;
    const seedB = (GROUND_KINDS.indexOf(kind) + 2) * 5;
    return 0.6 * valueNoise(px, py, size, 3, seedA) + 0.4 * valueNoise(px, py, size, 8, seedB);
  };
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const x1 = (x - 1 + size) % size;
      const x2 = (x + 1) % size;
      const y1 = (y - 1 + size) % size;
      const y2 = (y + 1) % size;
      const dx = height(x2, y) - height(x1, y);
      const dy = height(x, y2) - height(x, y1);
      // Slope in signed-normal space, folded into the [0,1] octahedral lobe.
      const nx = Math.max(0, Math.min(1, 0.5 - dx * 1.4));
      const ny = Math.max(0, Math.min(1, 0.5 + dy * 1.4));
      const i = (y * size + x) * 4;
      raw[i] = Math.round(nx * 255);
      raw[i + 1] = Math.round(ny * 255);
      raw[i + 2] = 255;
      raw[i + 3] = 255;
    }
  }
  return new Uint8Array(await sharp(raw, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer());
}

/** Soft transparent cloud billows for the sky dome. 64×64 RGBA. */
async function makeCloudsTexture(): Promise<Uint8Array> {
  const size = 64;
  const raw = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const fx = x / size;
      const fy = y / size;
      let sum = 0;
      let amp = 0.5;
      let norm = 0;
      for (let o = 0; o < 4; o += 1) {
        sum += (lattice(Math.floor(fx * 8 * Math.pow(2, o)), Math.floor(fy * 8 * Math.pow(2, o)) + o * 131) * 2 - 1) * amp;
        norm += amp;
        amp *= 0.5;
      }
      const c = Math.max(0, Math.min(1, (sum / norm) * 0.5 + 0.5));
      const i = (y * size + x) * 4;
      const bright = Math.round(168 + c * 87);
      raw[i] = bright;
      raw[i + 1] = bright;
      raw[i + 2] = Math.round(bright * 1.04);
      raw[i + 3] = Math.round(c * 240);
    }
  }
  return new Uint8Array(await sharp(raw, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer());
}

/* --------------------------------------------------------------------- car */

/**
 * The hero-car material names. Only `paint` is re-tinted per car (see
 * `src/scenes/heroCar.ts#tintMaterial`); every other name is frozen so the livery,
 * glass, wheels and lights keep their authored finish on every CPU car.
 */
export const HERO_MATERIALS = [
  "paint",
  "glass",
  "tyre",
  "rim",
  "livery",
  "trim",
  "light",
  "tail",
] as const;

interface MaterialBuild {
  name: string;
  /** sRGB base colour (converted to linear for the glTF base-colour factor). */
  color: [number, number, number];
  metallic: number;
  roughness: number;
  emissive?: [number, number, number];
}

const MAT_PAINT: MaterialBuild = { name: "paint", color: [238, 242, 246], metallic: 0.12, roughness: 0.42 };
const MAT_GLASS: MaterialBuild = { name: "glass", color: [24, 29, 36], metallic: 0.35, roughness: 0.18 };
const MAT_TYRE: MaterialBuild = { name: "tyre", color: [18, 20, 22], metallic: 0.0, roughness: 0.92 };
const MAT_RIM: MaterialBuild = { name: "rim", color: [196, 200, 205], metallic: 0.55, roughness: 0.4 };
const MAT_LIVERY: MaterialBuild = { name: "livery", color: [244, 246, 249], metallic: 0.05, roughness: 0.5 };
const MAT_TRIM: MaterialBuild = { name: "trim", color: [30, 33, 38], metallic: 0.2, roughness: 0.6 };
const MAT_LIGHT: MaterialBuild = { name: "light", color: [255, 250, 235], metallic: 0.1, roughness: 0.3, emissive: [3.5, 3.2, 2.2] };
const MAT_TAIL: MaterialBuild = { name: "tail", color: [120, 16, 14], metallic: 0.1, roughness: 0.3, emissive: [1.8, 0.1, 0.08] };

/** Body cross-sections front-to-back (nose → tail). Tapers at both ends. */
export function bodySections(): Section[] {
  return [
    { z: 1.95, rx: 0.5, ry: 0.32, y: 0.58 },
    { z: 1.55, rx: 0.74, ry: 0.36, y: 0.6 },
    { z: 1.18, rx: 0.9, ry: 0.4, y: 0.6 },
    { z: 0.4, rx: 0.92, ry: 0.42, y: 0.6 },
    { z: -0.3, rx: 0.92, ry: 0.42, y: 0.6 },
    { z: -1.18, rx: 0.9, ry: 0.4, y: 0.6 },
    { z: -1.6, rx: 0.8, ry: 0.36, y: 0.6 },
    { z: -2.02, rx: 0.58, ry: 0.32, y: 0.59 },
  ];
}

/** Cabin greenhouse cross-sections (cowl → roofline → rear base). */
function cabinSections(): Section[] {
  return [
    { z: 0.7, rx: 0.62, ry: 0.2, y: 1.06 },
    { z: 0.18, rx: 0.62, ry: 0.17, y: 1.3 },
    { z: -0.55, rx: 0.62, ry: 0.17, y: 1.31 },
    { z: -1.02, rx: 0.62, ry: 0.21, y: 1.02 },
  ];
}

/**
 * Twin racing stripes: one segment per top panel (bonnet, roof, boot). Each
 * segment rides a hair ABOVE the panel it decals so the livery is always the
 * topmost surface: the roof cap tops out at y=1.53 (centre 1.49 + 0.04), so the
 * roof stripes sit at 1.545; the boot deck peaks around y≈0.985 at its front
 * edge, so the boot stripes sit at 1.00. (A stripe a few mm inside the panel is
 * depth-clipped to invisible — see #APEX-77.)
 */
export const STRIPES: Box[] = [
  { center: [-0.3, 1.03, 0.92], size: [0.17, 0.02, 1.28] },
  { center: [0.3, 1.03, 0.92], size: [0.17, 0.02, 1.28] },
  { center: [-0.28, 1.545, -0.16], size: [0.16, 0.02, 1.5] },
  { center: [0.28, 1.545, -0.16], size: [0.16, 0.02, 1.5] },
  { center: [-0.3, 1.0, -1.55], size: [0.17, 0.02, 0.7] },
  { center: [0.3, 1.0, -1.55], size: [0.17, 0.02, 0.7] },
];

/** Wheel positions: front at +z, rear at -z (forward is +z). */
export const WHEELS: readonly (readonly [number, number])[] = [
  [0.84, 1.18],
  [-0.84, 1.18],
  [0.84, -1.18],
  [-0.84, -1.18],
] as const;

/** Build the hero-car GLB for a LOD level (0 = full, 1 = cheap). */
export async function buildCarGlb(lod: 0 | 1): Promise<Uint8Array> {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const byMaterial = new Map<string, Parts>();

  const parts = (name: string): Parts => {
    let p = byMaterial.get(name);
    if (!p) {
      p = { positions: [], normals: [], uvs: [], indices: [] };
      byMaterial.set(name, p);
    }
    return p;
  };

  // Flared wheel arches: a shallow box bulge at each wheel, proud of the body
  // side so the cut-out reads as a flare rather than a flush slab.
  const archFor = (x: number, z: number): Box => ({
    center: [Math.sign(x) * 1.0, 0.64, z],
    size: [0.3, 0.4, 0.62],
  });

  if (lod === 1) {
    appendPart(parts("paint"), loftBody(bodySections(), 6));
    appendPart(parts("glass"), loftBody(cabinSections(), 6));
    appendBox(parts("paint"), { center: [0, 1.49, -0.16], size: [1.36, 0.08, 1.5] });
    for (const [x, z] of WHEELS) {
      appendPart(parts("tyre"), wheelGeometry(x, 0.38, z, 0.4, 0.24, 8));
    }
  } else {
    appendPart(parts("paint"), loftBody(bodySections(), 10));
    appendPart(parts("glass"), loftBody(cabinSections(), 8));
    // Painted roof cap over the roofline (the cabin loft stays glass on the sides).
    appendBox(parts("paint"), { center: [0, 1.49, -0.16], size: [1.36, 0.08, 1.5] });
    // Flared wheel arches.
    for (const [x, z] of WHEELS) appendBox(parts("paint"), archFor(x, z));
    // Round wheels: dark tyre + lighter rim.
    for (const [x, z] of WHEELS) {
      appendPart(parts("tyre"), wheelGeometry(x, 0.38, z, 0.4, 0.24, 12));
      appendPart(parts("rim"), wheelGeometry(x, 0.38, z, 0.24, 0.26, 10));
    }
    // Thin rear spoiler on two struts (over the boot, not the roof).
    appendBox(parts("paint"), { center: [0, 1.05, -1.85], size: [1.72, 0.05, 0.34] });
    appendBox(parts("paint"), { center: [-0.55, 0.82, -1.82], size: [0.06, 0.4, 0.2] });
    appendBox(parts("paint"), { center: [0.55, 0.82, -1.82], size: [0.06, 0.4, 0.2] });
    // Front & rear light details (white headlamps, red tail lamps).
    appendBox(parts("light"), { center: [-0.48, 0.66, 1.9], size: [0.2, 0.14, 0.06] });
    appendBox(parts("light"), { center: [0.48, 0.66, 1.9], size: [0.2, 0.14, 0.06] });
    appendBox(parts("tail"), { center: [-0.44, 0.7, -2.0], size: [0.18, 0.14, 0.06] });
    appendBox(parts("tail"), { center: [0.44, 0.7, -2.0], size: [0.18, 0.14, 0.06] });
    // Racing livery: twin stripes (bonnet/roof/boot) + a white door roundel with
    // a dark number bar — geometry decals, never a tinted texture.
    for (const stripe of STRIPES) appendBox(parts("livery"), stripe);
    appendPart(parts("livery"), wheelGeometry(0.92, 0.66, -0.3, 0.24, 0.02, 16));
    appendPart(parts("livery"), wheelGeometry(-0.92, 0.66, -0.3, 0.24, 0.02, 16));
    appendBox(parts("trim"), { center: [0.925, 0.66, -0.3], size: [0.02, 0.2, 0.07] });
    appendBox(parts("trim"), { center: [-0.925, 0.66, -0.3], size: [0.02, 0.2, 0.07] });
    // Dark bumpers add depth to the nose and tail.
    appendBox(parts("trim"), { center: [0, 0.42, 1.86], size: [1.72, 0.2, 0.12] });
    appendBox(parts("trim"), { center: [0, 0.44, -1.94], size: [1.62, 0.24, 0.1] });
  }

  const scene = doc.createScene("Stage");
  for (const name of HERO_MATERIALS) {
    const part = byMaterial.get(name);
    if (!part) continue;
    const { positions, normals, uvs, indices } = primitiveParts(part);
    const prim = doc
      .createPrimitive()
      .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(positions).setBuffer(buffer))
      .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(normals).setBuffer(buffer))
      .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(uvs).setBuffer(buffer))
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(indices).setBuffer(buffer));
    prim.setMaterial(makeMaterial(doc, materialDef(name)));
    prim.setMode(4); // TRIANGLES
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  }

  const io = new NodeIO();
  return io.writeBinary(doc);
}

function materialDef(name: string): MaterialBuild {
  if (name === "glass") return MAT_GLASS;
  if (name === "tyre") return MAT_TYRE;
  if (name === "rim") return MAT_RIM;
  if (name === "livery") return MAT_LIVERY;
  if (name === "trim") return MAT_TRIM;
  if (name === "light") return MAT_LIGHT;
  if (name === "tail") return MAT_TAIL;
  return MAT_PAINT;
}

function makeMaterial(doc: Document, def: MaterialBuild) {
  const material = doc
    .createMaterial(def.name)
    .setBaseColorFactor(linearColor(def.color))
    .setMetallicFactor(def.metallic)
    .setRoughnessFactor(def.roughness)
    .setDoubleSided(true);
  if (def.emissive) {
    material.setEmissiveFactor([def.emissive[0], def.emissive[1], def.emissive[2]]);
  }
  return material;
}

/* --------------------------------------------------------------- pine/rock */

async function buildPineGlb(): Promise<Uint8Array> {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const parts: Parts = { positions: [], normals: [], uvs: [], indices: [] };
  appendBox(parts, { center: [0, 0.5, 0], size: [0.28, 1.0, 0.28] });
  appendPart(parts, coneGeometry(1.0, 1.2, 7));
  appendPart(parts, coneGeometry(0.72, 1.05, 7));
  appendPart(parts, coneGeometry(0.44, 0.95, 7));

  const { positions, normals, uvs, indices } = primitiveParts(parts);
  const leaf = doc
    .createMaterial("leaf")
    .setBaseColorFactor(linearColor([46, 96, 54]))
    .setRoughnessFactor(0.9);
  const prim = doc
    .createPrimitive()
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(positions).setBuffer(buffer))
    .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(normals).setBuffer(buffer))
    .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(uvs).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(indices).setBuffer(buffer));
  prim.setMaterial(leaf);
  doc.createScene("Stage").addChild(doc.createNode("pine").setMesh(doc.createMesh("pine").addPrimitive(prim)));

  const io = new NodeIO();
  return io.writeBinary(doc);
}

async function buildBoulderGlb(): Promise<Uint8Array> {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const parts: Parts = { positions: [], normals: [], uvs: [], indices: [] };
  appendBox(parts, { center: [0, 0.4, 0], size: [1.0, 0.8, 0.8] });
  appendBox(parts, { center: [0.35, 0.62, 0.18], size: [0.6, 0.6, 0.5] });
  appendBox(parts, { center: [-0.3, 0.3, -0.2], size: [0.5, 0.5, 0.5] });

  const { positions, normals, uvs, indices } = primitiveParts(parts);
  const rock = doc
    .createMaterial("rock")
    .setBaseColorFactor(linearColor([134, 128, 118]))
    .setRoughnessFactor(0.9);
  const prim = doc
    .createPrimitive()
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(positions).setBuffer(buffer))
    .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(normals).setBuffer(buffer))
    .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(uvs).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(indices).setBuffer(buffer));
  prim.setMaterial(rock);
  doc.createScene("Stage").addChild(doc.createNode("boulder").setMesh(doc.createMesh("boulder").addPrimitive(prim)));

  const io = new NodeIO();
  return io.writeBinary(doc);
}

/**
 * The raster-free service mark: a chevron "A" plus the "P E X" letterforms, so the
 * wordmark reads "APEX" (#APEX-74). The three non-chevron glyphs carry stable `id`s
 * (`glyph-p`/`glyph-e`/`glyph-x`) so `tests/hero-logo.test.ts` can pin the glyph
 * *set* and reject a reintroduced I/D/H ("AIDH"). No `<text>` nodes: the letters are
 * vector shapes, so the glyph set is greppable without a font.
 */
export function makeLogoSvg(): Uint8Array {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="160" viewBox="0 0 640 160" role="img" aria-label="Apex Rally">' +
    // A — the chevron service mark (orange triangle over a dark counter).
    '<path d="M20 132 L90 16 L160 132 Z" fill="#ffb02e"/>' +
    '<path d="M62 132 L90 70 L118 132 Z" fill="#1a1f2b"/>' +
    // P — stem + rounded bowl that closes back to the stem at mid-height.
    '<path id="glyph-p" fill="#f4f6fb" d="M176 132 L176 16 L216 16 L216 132 Z M216 16 L340 16 C376 16 356 44 356 76 C356 104 340 76 216 76 Z"/>' +
    // E — left spine + three equal-width bars.
    '<path id="glyph-e" fill="#f4f6fb" d="M376 16 L512 16 L512 46 L408 46 L408 64 L512 64 L512 94 L408 94 L408 110 L512 110 L512 132 L376 132 Z"/>' +
    // X — two crossing amber strokes.
    '<path id="glyph-x" fill="none" stroke="#ffb02e" stroke-width="34" stroke-linecap="round" d="M532 16 L616 132 M616 16 L532 132"/>' +
    "</svg>\n";
  return new TextEncoder().encode(svg);
}

/* --------------------------------------------------------------------- audio */

function writeWav(sampleRate: number, samples: Float32Array): Uint8Array {
  const count = samples.length;
  const dataBytes = count * 2;
  const buffer = Buffer.alloc(44 + dataBytes);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < count; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]!));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  return new Uint8Array(buffer);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeLoopAudio(name: "impact" | "opponent"): Uint8Array {
  const sampleRate = 22_050;
  const count = Math.floor(sampleRate * 0.5);
  const rand = mulberry32(name === "impact" ? 0x1a11 : 0x0d0d);
  const samples = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const t = i / sampleRate;
    if (name === "impact") {
      samples[i] = (rand() * 2 - 1) * Math.exp(-i / (sampleRate * 0.06));
    } else {
      const tone = 0.4 * Math.sin(2 * Math.PI * 44 * t) + 0.16 * Math.sin(2 * Math.PI * 88 * t);
      samples[i] = (rand() * 2 - 1) * 0.16 + tone * 0.5;
    }
  }
  return writeWav(sampleRate, samples);
}

/* -------------------------------------------------------------------- entry */

/** Build every #APEX-65/#APEX-73 source asset as `[file name, bytes]` pairs. */
export async function buildHeroAssets(): Promise<[string, Uint8Array][]> {
  const outputs: [string, Uint8Array][] = [];
  outputs.push(["car-hero.glb", await buildCarGlb(0)]);
  outputs.push(["car-hero-lod1.glb", await buildCarGlb(1)]);
  outputs.push(["pine.glb", await buildPineGlb()]);
  outputs.push(["boulder.glb", await buildBoulderGlb()]);
  for (const kind of GROUND_KINDS) {
    // #APEX-84/#APEX-85: vetted third-party CC0 assets (Poly Haven) are registered
    // in `docs/assets/third-party-assets.json` with source URL, licence and byte
    // hashes. The generator no longer owns them, so `assets/sample.ts` can never
    // overwrite a licensed source. Licensed diffuses: tarmac, grass, mud, gravel;
    // licensed normals: tarmac-normal, grass-normal, mud-normal (gravel-normal is
    // still generated).
    if (kind === "tarmac" || kind === "grass" || kind === "mud" || kind === "gravel") continue;
    outputs.push([`${kind}.png`, await makeGroundTexture(kind)]);
    outputs.push([`${kind}-normal.png`, await makeGroundNormalTexture(kind)]);
  }
  // Gravel's normal map is still first-party (only the gravel diffuse is licensed).
  outputs.push(["gravel-normal.png", await makeGroundNormalTexture("gravel")]);
  outputs.push(["clouds.png", await makeCloudsTexture()]);
  outputs.push(["apex-logo.svg", makeLogoSvg()]);
  outputs.push(["impact.wav", makeLoopAudio("impact")]);
  outputs.push(["opponent.wav", makeLoopAudio("opponent")]);
  return outputs;
}
