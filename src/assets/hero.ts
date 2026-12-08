/**
 * Real asset-pack source generator (#APEX-65).
 *
 * Produces the committed `assets/source` files that replace the procedural /
 * placeholder visuals. Everything is deterministic — the same seed always yields
 * the same bytes — so the committed sources and their content hashes are
 * reproducible (the #APEX-6 invariant). The pack:
 *
 *   car-hero.glb      — hero rally car (LOD0): a "paint"-named tintable livery
 *                       with a metallic-roughness base-colour texture, 4 wheels
 *                       and a rear spoiler.
 *   car-hero-lod1.glb — LOD1 (flat paint, no texture, far fewer triangles).
 *   pine.glb          — a low-poly conifer (trunk + tapered boughs).
 *   boulder.glb       — a faceted boulder.
 *   gravel/mud/grass/sand/snow/dirt/water/tarmac.png — tileable ground (a texture
 *                     per authored `SurfaceType`; `tarmac` is the grey asphalt the
 *                     road binds in every biome).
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
 * A disc-capped cylinder along +Y with a centre vertex per cap, flat side
 * segments and 0..1 polar UVs (used for wheels, rotated onto the +X axle).
 */
function cylinderGeometry(
  radius: number,
  height: number,
  radial: number,
): MeshData {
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
  // Base fan.
  for (let i = 0; i < radial; i += 1) {
    indices.push(baseCenter, 1 + ((i + 1) % radial), 1 + i);
  }
  // Sloped skirt (apex + ring).
  for (let i = 0; i < radial; i += 1) {
    const angle = (i / radial) * Math.PI * 2;
    positions.push(Math.sin(angle) * radiusBase, 0, Math.cos(angle) * radiusBase);
    // Slope normal (outward).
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

function wheelGeometry(x: number, y: number, z: number, radius: number, thickness: number, radial: number): MeshData {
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
  let n = Math.imul(ix | 0, 0x27d4eb2d) ^ Math.imul(iy | 0, 0x165667b1);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4_294_967_296;
}

const GROUND_KINDS = ["gravel", "mud", "grass", "sand", "snow", "dirt", "water", "tarmac"] as const;
type GroundKind = (typeof GROUND_KINDS)[number];

/**
 * Tileable 128×128 RGB ground texture per surface. Deterministic.
 *
 * The terrain/road materials render the texture as a **multiply** over the mesh's
 * per-vertex surface colour, so a texture darker than grey dims the whole scene
 * (the REWORK "DAYLIGHT" defect). Every shade is therefore authored BRIGHT — it sits
 * a short way below white so the surface noise adds detail without pulling the
 * vertex hue's brightness down. `tarmac` is a neutral grey asphalt so the driving
 * surface reads as grey tarmac in every biome; dirt/grass/sand hue comes from the
 * biome's vertex colours the texture multiplies over, keeping them the "shoulders".
 */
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

function groundShade(kind: GroundKind, x: number, y: number, size: number): [number, number, number] {
  const n = (cx: number, cy: number): number => lattice(Math.floor(cx * 8), Math.floor(cy * 8) + cx * 7);
  const fx = x / size;
  const fy = y / size;
  let v: number;
  switch (kind) {
    case "gravel":
      v = 210 + (n(fx, fy) + n(fy + 2, fx)) * 30;
      return [v + 14, v - 4, v - 30];
    case "mud":
      return [186 + n(fx + 1, fy) * 30, 146 + n(fy + 3, fx) * 22, 98 + n(fx, fy + 5) * 16];
    case "grass":
      v = 172 + n(fx + 5, fy) * 42;
      return [v, v + 76 + n(fy + 7, fx) * 26, v - 8];
    case "sand":
      return [228 + n(fx + 3, fy) * 20, 204 + n(fy + 2, fx) * 20, 146 + n(fx, fy + 4) * 22];
    case "snow":
      return [242, 245, 253 + n(fx, fy) * 2];
    case "dirt":
      return [206 + n(fx + 4, fy) * 32, 176 + n(fy + 5, fx) * 26, 128 + n(fx, fy + 3) * 18];
    case "water":
      return [92 + n(fx + 6, fy) * 18, 154 + n(fy + 1, fx) * 34, 202 + n(fx, fy + 8) * 26];
    case "tarmac":
      v = 178 + (n(fx, fy) + n(fy + 3, fx)) * 30;
      return [v, v, v + 6];
  }
}

/** Soft transparent cloud billows for the sky dome. 256×256 RGBA. */
async function makeCloudsTexture(): Promise<Uint8Array> {
  const size = 256;
  const raw = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const fx = x / size;
      const fy = y / size;
      let sum = 0;
      let amp = 0.5;
      let norm = 0;
      for (let o = 0; o < 4; o += 1) {
        sum += (lattice(Math.floor(fx * Math.pow(2, o) * 8), Math.floor(fy * Math.pow(2, o) * 8) + o * 131) * 2 - 1) * amp;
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

async function buildCarGlb(lod: 0 | 1): Promise<Uint8Array> {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const parts: Parts = { positions: [], normals: [], uvs: [], indices: [] };

  if (lod === 1) {
    appendBox(parts, { center: [0, 0.72, 0], size: [1.9, 0.66, 3.8] });
    appendBox(parts, { center: [0, 1.28, -0.25], size: [1.5, 0.56, 1.7] });
    for (const [x, z] of [[0.95, 1.2], [-0.95, 1.2], [0.95, -1.2], [-0.95, -1.2]] as const) {
      appendBox(parts, { center: [x, 0.36, z], size: [0.28, 0.72, 0.26] });
    }
  } else {
    appendBox(parts, { center: [0, 0.58, 0.1], size: [1.88, 0.58, 3.7] });
    appendBox(parts, { center: [0, 0.82, -2.02], size: [1.82, 0.4, 0.72] });
    appendBox(parts, { center: [0, 1.06, 0.12], size: [1.44, 0.5, 1.9] });
    appendBox(parts, { center: [0, 1.22, 0.06], size: [1.3, 0.32, 1.46] });
    appendBox(parts, { center: [0, 0.26, -2.12], size: [2.04, 0.16, 0.5] });
    appendBox(parts, { center: [0, 1.36, 0.26], size: [0.6, 0.22, 0.8] });
    appendBox(parts, { center: [0, 1.34, 1.78], size: [2.02, 0.1, 0.5] });
    appendBox(parts, { center: [0, 1.16, 1.72], size: [0.16, 0.34, 0.42] });
    for (const [x, z] of [[0.88, 1.18], [-0.88, 1.18], [0.88, -1.18], [-0.88, -1.18]] as const) {
      appendBox(parts, { center: [x, 0.78, z], size: [0.22, 0.26, 1.0] });
    }
    for (const [x, z] of [[1.0, 1.2], [-1.0, 1.2], [1.0, -1.2], [-1.0, -1.2]] as const) {
      appendPart(parts, wheelGeometry(x, 0.38, z, 0.4, 0.3, 14));
      appendBox(parts, { center: [x, 0.38, z], size: [0.08, 0.44, 0.44] });
    }
  }

  const { positions, normals, uvs, indices } = primitiveParts(parts);
  const primitive = doc
    .createPrimitive()
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(positions).setBuffer(buffer))
    .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(normals).setBuffer(buffer))
    .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(uvs).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(indices).setBuffer(buffer));

  if (lod === 0) {
    const livery = await makeLiveryTexture();
    const paint = doc
      .createMaterial("paint")
      .setBaseColorTexture(doc.createTexture("livery").setImage(livery).setMimeType("image/png"))
      .setBaseColorFactor([1, 1, 1, 1])
      // Low metalness: a high-metal paint has almost no diffuse term, so without an
      // environment map it renders near black under the sun+hemisphere rigs
      // (the REWORK "near-black car" defect). Keep it painted, not mirror-like.
      .setMetallicFactor(0.12)
      .setRoughnessFactor(0.45);
    primitive.setMaterial(paint);
  } else {
    const paint = doc
      .createMaterial("paint")
      .setBaseColorFactor(linearColor([210, 60, 60]))
      .setMetallicFactor(0.4)
      .setRoughnessFactor(0.5);
    primitive.setMaterial(paint);
  }

  doc
    .createScene("Stage")
    .addChild(doc.createNode("hero-car").setMesh(doc.createMesh(lod === 0 ? "hero-car" : "hero-car-lod1").addPrimitive(primitive)));

  const io = new NodeIO();
  return io.writeBinary(doc);
}

/**
 * The hero car's RGBA at one livery pixel. The body panels are box faces that
 * each map the WHOLE texture, so any x-dependent detail (roundels, numerals,
 * vertical stripes) stretches into smeared black rings on the rear (the REWORK
 * "hero car rear texture" blocker). The livery is therefore a flat near-white
 * base — per-car tint stays the car colour — plus one soft horizontal roof band
 * that is uniform in x, so column-wise tiling checks it has no high-frequency edge.
 */
export function liveryShade(y: number, size = 256): [number, number, number, number] {
  const roofBand = y > size / 2 && y < size * 0.625;
  return roofBand ? [200, 206, 212, 255] : [244, 246, 248, 255];
}

async function makeLiveryTexture(): Promise<Uint8Array> {
  const size = 256;
  const raw = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = liveryShade(y, size);
      const i = (y * size + x) * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  return new Uint8Array(await sharp(raw, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer());
}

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

/** Build every #APEX-65 source asset as `[file name, bytes]` pairs. */
export async function buildHeroAssets(): Promise<[string, Uint8Array][]> {
  const outputs: [string, Uint8Array][] = [];
  outputs.push(["car-hero.glb", await buildCarGlb(0)]);
  outputs.push(["car-hero-lod1.glb", await buildCarGlb(1)]);
  outputs.push(["pine.glb", await buildPineGlb()]);
  outputs.push(["boulder.glb", await buildBoulderGlb()]);
  for (const kind of GROUND_KINDS) {
    outputs.push([`${kind}.png`, await makeGroundTexture(kind)]);
  }
  outputs.push(["clouds.png", await makeCloudsTexture()]);
  outputs.push(["apex-logo.svg", makeLogoSvg()]);
  outputs.push(["impact.wav", makeLoopAudio("impact")]);
  outputs.push(["opponent.wav", makeLoopAudio("opponent")]);
  return outputs;
}
