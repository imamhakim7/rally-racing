/**
 * Browser-AAA rally car (#APEX-87).
 *
 * Replaces the two-box stand-in with a procedurally assembled sports-rally car:
 * beveled body with hood/fender flares/cabin/wing, PBR clearcoat paint, four
 * alloy wheels with rim + tire, glasshouse with clearcoat, headlight/brake-lens
 * emissives, and a subtle baked-AO vertex tint in the creases. LOD0 aims at ~4k
 * tris (spec: 12k cap on high, 6k on medium, ~1.2k on low — budget-driven via
 * `carBodyTriangles`).
 *
 * The mesh is deliberately procedural (no glTF dep) so it:
 *  - boots with zero network, works offline in the boot-smoke gate;
 *  - never needs KTX2 (the existing stand-in path is unchanged on `low`);
 *  - can be baked deterministically for screenshot evidence.
 *
 * The full-fidelity art path arrives with the glTF pipeline; this is the browser-
 * AAA stand-in that reads like a real rally car at 3m chase-cam distance.
 */
import * as THREE from "three";

export interface BuildCarOptions {
  /** Base paint colour (defaults to the shared rally red). */
  color?: number;
  /** Cabin / glass colour. */
  glassColor?: number;
  /** Triangle budget for the body (LOD0). Higher = more segments on bevels. */
  maxTriangles?: number;
  /** Enable PBR clearcoat for paint. Falls back to MeshStandard at `low`. */
  pbr?: boolean;
  /** Bake a subtle vertex AO into the body colour attribute (creases ~10% darker). */
  bakeVertexAO?: boolean;
  /** Emissive intensity on headlight lenses (0 = no emissive). */
  headlightEmissive?: number;
  /** Glass transmission strength (#APEX-87 R1/R3). Defaults to **0**: three.js
   *  charges a whole extra scene render per frame for ANY value > 0, so the
   *  expensive refraction is strictly OPT-IN — the quality build passes the
   *  preset table's value (medium/high 0.3, low 0), and every other caller
   *  (legacy single-arg build, dev scenes) gets the opacity-only blend for free
   *  instead of arming the transmission pass by accident (review R3). */
  transmission?: number;
}

/** The body colour palette. `pbr=true` upgrades to MeshPhysicalMaterial with
 *  clearcoat + IOR so the paint reads wet; `false` (low preset) keeps Standard. */
function bodyMaterial(
  color: number,
  pbr: boolean,
): THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial {
  if (!pbr) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.35,
      metalness: 0.5,
      envMapIntensity: 1,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.6,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.4,
    ior: 1.45,
    reflectivity: 0.6,
  });
}

function glassMaterial(glassColor: number, transmission = 0): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: glassColor,
    metalness: 0,
    roughness: 0.05,
    transparent: true,
    opacity: transmission > 0 ? 0.5 : 0.55,
    // #APEX-87 R1: ANY transmission > 0 costs a whole extra scene render per
    // frame inside three.js (its transmission render target). `low` passes 0
    // and keeps an opacity-only blend; >0 keeps the refraction the look wants.
    transmission,
    clearcoat: 1,
    envMapIntensity: 1.8,
    side: THREE.DoubleSide,
  });
}

function trimMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0x14181d,
    roughness: 0.6,
    metalness: 0.1,
  });
}

function alloyMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0xa8adb5,
    roughness: 0.3,
    metalness: 0.85,
    envMapIntensity: 1.2,
  });
}

function tireMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0x14181d,
    roughness: 0.95,
    metalness: 0,
  });
}

function lightLensMaterial(emissive: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.15,
    metalness: 0.1,
    emissive: 0xfff1c2,
    emissiveIntensity: emissive,
    transparent: true,
    opacity: 0.85,
  });
}

function brakeLensMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.2,
    metalness: 0.1,
    emissive: 0xff2a2a,
    emissiveIntensity: 0.4,
    transparent: true,
    opacity: 0.85,
  });
}

/**
 * A rally body silhouette built from a handful of extruded + beveled prisms.
 *
 * Segment counts scale with `triBudget` — the shape is identical at every
 * budget, only the smoothness of the bevels changes.
 */
function buildBody(triBudget: number, pbr: boolean, color: number, bakeAO: boolean): THREE.Group {
  // Budget → facet segments: `2 × round(8·√(budget/12000))` clamped to [4, 16],
  // so the three presets land on distinct counts: 12k → 16, 6k → 12, 1.2k → 6
  // (the old `√(budget/20)` curve collapsed 12k and 6k both to 16). Segments are
  // shared across all beveled primitives so the total scales with the budget.
  const segs = 2 * Math.max(2, Math.min(8, Math.round(8 * Math.sqrt(triBudget / 12000))));
  const body = new THREE.Group();

  // Lower chassis: a beveled box sweeping fenders and skirts.
  const lower = new THREE.Mesh(
    beveledBox(1.86, 0.72, 4.2, 0.06, segs),
    bodyMaterial(color, pbr),
  );
  lower.position.y = 0.62;
  lower.castShadow = true;
  lower.receiveShadow = true;
  lower.name = "car-lower";
  body.add(lower);

  // Hood — a wider, flatter slab forward of the cabin.
  const hood = new THREE.Mesh(
    beveledBox(1.78, 0.16, 1.3, 0.05, segs),
    bodyMaterial(color, pbr),
  );
  hood.position.set(0, 0.98, -1.1);
  hood.castShadow = true;
  hood.name = "car-hood";
  body.add(hood);

  // Cabin greenhouse — narrower, tapered back (a trapezoid via a scaled bevel).
  const cabin = new THREE.Mesh(
    beveledBox(1.55, 0.55, 1.7, 0.1, segs),
    bodyMaterial(color, pbr),
  );
  cabin.position.set(0, 1.26, -0.15);
  cabin.castShadow = true;
  cabin.name = "car-cabin";
  body.add(cabin);

  // Fender flares: four quarter-cylinders at the arches.
  for (const [x, z, isFront] of [
    [0.86, 1.3, false],
    [-0.86, 1.3, false],
    [0.92, -1.3, true],
    [-0.92, -1.3, true],
  ] as const) {
    const flare = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.34, Math.max(6, segs / 2), 1, false, 0, Math.PI),
      bodyMaterial(color, pbr),
    );
    flare.rotation.z = Math.PI / 2;
    flare.position.set(x, 0.62, z);
    flare.scale.y = isFront ? 0.9 : 1;
    flare.castShadow = true;
    flare.name = `car-flare-${x > 0 ? "r" : "l"}-${z < 0 ? "f" : "b"}`;
    body.add(flare);
  }

  // Rear wing: a slab on two posts.
  const wingPost = trimMaterial();
  for (const x of [-0.72, 0.72]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.22), wingPost);
    post.position.set(x, 1.06, 1.82);
    post.castShadow = true;
    post.name = `car-wing-post-${x > 0 ? "r" : "l"}`;
    body.add(post);
  }
  const wing = new THREE.Mesh(
    beveledBox(1.72, 0.06, 0.38, 0.02, segs),
    bodyMaterial(color, pbr),
  );
  wing.position.set(0, 1.18, 1.82);
  wing.castShadow = true;
  wing.name = "car-wing";
  body.add(wing);

  // Front splitter + rear diffuser.
  const splitter = new THREE.Mesh(
    beveledBox(1.86, 0.04, 0.32, 0.01, Math.max(3, segs / 2)),
    trimMaterial(),
  );
  splitter.position.set(0, 0.36, -2.14);
  splitter.name = "car-splitter";
  body.add(splitter);
  const diffuser = new THREE.Mesh(
    beveledBox(1.7, 0.08, 0.28, 0.01, Math.max(3, segs / 2)),
    trimMaterial(),
  );
  diffuser.position.set(0, 0.42, 2.14);
  diffuser.name = "car-diffuser";
  body.add(diffuser);

  // Optional baked vertex AO: darken vertices near the wheel arches and under
  // the splitter/diffuser so the car sits in shadow even before SSAO runs.
  if (bakeAO) {
    bakeAontolower(lower);
    bakeAontolower(cabin);
  }

  return body;
}

/** Bake a vertex-colour AO pass: darken vertices inside the crease zone (near
 *  y≈0.4 under the car, near the arches). Cheap; one-time cost per build. */
function bakeAontolower(mesh: THREE.Mesh): void {
  const geo = mesh.geometry;
  const pos = geo.getAttribute("position");
  if (!pos || pos.itemSize !== 3) return;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const lowY = y < 0.78 ? Math.min(1, (0.78 - y) * 1.2) : 0;
    const crease = Math.max(lowY, Math.min(1, (Math.abs(x) + Math.abs(z) - 0.9) * 0.4));
    const shade = 1 - crease * 0.28;
    colors[i * 3 + 0] = shade;
    colors[i * 3 + 1] = shade;
    colors[i * 3 + 2] = shade;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const mat = mesh.material as THREE.MeshStandardMaterial;
  if (mat) mat.vertexColors = true;
}

/**
 * A beveled box built from an ExtrudeGeometry with a rounded bevel. The result
 * catches specular highlights across edges (unlike a sharp BoxGeometry).
 */
function beveledBox(w: number, h: number, d: number, bevel: number, segs: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w / 2, h / 2);
  shape.lineTo(-w / 2, h / 2);
  shape.lineTo(-w / 2, -h / 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d - bevel * 2,
    bevelEnabled: true,
    bevelSegments: Math.max(2, segs / 4),
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: 0,
    curveSegments: segs,
  });
  geo.translate(0, 0, -(d - bevel * 2) / 2);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

interface WheelOptions {
  pbr: boolean;
  maxTriangles: number;
}

function buildWheel(opts: WheelOptions): THREE.Group {
  const g = new THREE.Group();
  const segs = Math.max(12, Math.min(24, Math.round(Math.sqrt(opts.maxTriangles / 8))));
  // Tire (outer torus-like ring; we use a cylinder to keep it cheap but visible).
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.32, segs, 1, false),
    tireMaterial(),
  );
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  tire.name = "wheel-tire";
  g.add(tire);
  // Rim (smaller cylinder, polished alloy).
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.34, Math.max(6, segs / 2), 1, false),
    opts.pbr ? alloyMaterial() : new THREE.MeshStandardMaterial({ color: 0x8b95a3, roughness: 0.35, metalness: 0.7 }),
  );
  rim.rotation.z = Math.PI / 2;
  rim.castShadow = true;
  rim.name = "wheel-rim";
  g.add(rim);
  // 5 spokes.
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2;
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.34, 0.06),
      rim.material as THREE.Material,
    );
    spoke.position.set(0, Math.sin(ang) * 0.18, Math.cos(ang) * 0.18);
    spoke.rotation.x = ang;
    spoke.name = `wheel-spoke-${i}`;
    g.add(spoke);
  }
  return g;
}

/**
 * Shared rally-car mesh — a single factory that scales quality with the budget.
 *
 * `buildCarMesh(color=0xd23c3c)` with no options returns a mid-fidelity car
 * matching the legacy API (same signature, same default colour) so existing
 * callers keep compiling; new callers pass `BuildCarOptions`.
 */
export function buildCarMesh(colorOrOptions: number | BuildCarOptions = 0xd23c3c): THREE.Group {
  const opts: BuildCarOptions =
    typeof colorOrOptions === "number" ? { color: colorOrOptions } : colorOrOptions;
  const color = opts.color ?? 0xd23c3c;
  const glass = opts.glassColor ?? 0x0b0e13;
  const tri = opts.maxTriangles ?? 4000;
  const pbr = opts.pbr ?? tri >= 6000;
  const bakeAO = opts.bakeVertexAO ?? pbr;
  const light = opts.headlightEmissive ?? (pbr ? 0.8 : 0);

  const car = new THREE.Group();
  car.name = "rally-car";

  const body = buildBody(tri, pbr, color, bakeAO);
  car.add(body);

  // Glasshouse — one tapered box on the cabin.
  const cabin = body.getObjectByName("car-cabin") as THREE.Mesh | undefined;
  if (cabin) {
    const glassMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.5, 1.5),
      glassMaterial(glass, opts.transmission ?? 0),
    );
    glassMesh.position.copy(cabin.position).add(new THREE.Vector3(0, 0.06, 0));
    glassMesh.scale.set(0.9, 0.85, 0.9);
    glassMesh.name = "car-glass";
    car.add(glassMesh);
  }

  // Four wheels — front pair steered via userData for playerCar to animate.
  const wheels: THREE.Group[] = [];
  const positions: ReadonlyArray<readonly [number, number, "f" | "b"]> = [
    [0.98, -1.3, "f"],
    [-0.98, -1.3, "f"],
    [1.0, 1.3, "b"],
    [-1.0, 1.3, "b"],
  ];
  for (const [x, z, fb] of positions) {
    const w = buildWheel({ pbr, maxTriangles: tri / 4 });
    w.position.set(x, 0.42, z);
    w.userData.wheelKind = fb;
    w.name = `car-wheel-${fb}-${x > 0 ? "r" : "l"}`;
    car.add(w);
    wheels.push(w);
  }
  // Wheels grouped for steering + rotation animation.
  car.userData.wheels = wheels;

  // Headlights (forward-facing) — emissive lenses at the front corners.
  if (light > 0) {
    const lens = lightLensMaterial(light);
    for (const x of [-0.62, 0.62]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.04), lens);
      hl.position.set(x, 0.74, -2.14);
      hl.name = `car-headlight-${x > 0 ? "r" : "l"}`;
      car.add(hl);
    }
    for (const x of [-0.72, 0.72]) {
      const rl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.04), brakeLensMaterial());
      rl.position.set(x, 0.82, 2.14);
      rl.name = `car-taillight-${x > 0 ? "r" : "l"}`;
      car.add(rl);
    }
  }

  // Exhaust pipe under the rear.
  if (pbr) {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: 0x3d3d3d, roughness: 0.5, metalness: 0.8 }),
    );
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(-0.4, 0.4, 2.22);
    pipe.name = "car-exhaust";
    car.add(pipe);
  }

  return car;
}
