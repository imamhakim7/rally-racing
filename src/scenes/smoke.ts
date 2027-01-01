/**
 * Volumetric-style tire smoke / dust (#APEX-87).
 *
 * Browser translation of the console's 3.5cm voxel volumetric smoke: a particle
 * pool of soft billboards emitted from the rear wheels under wheel-slip events,
 * with upward buoyancy, turbulence, and lifetime-based fade. Reads as a dense,
 * moving volume from 3m chase-cam distance without any compute pass.
 *
 * Pure simulation (a typed array of particles updated by `step(dt)`) + a THREE
 * `Points` mesh with a canvas-drawn soft-disc sprite and per-vertex alpha. The
 * sim is headless-testable without GL; the mesh construction is guarded on
 * `renderer != null`.
 */
import * as THREE from "three";
import { aaaConfigFor } from "../engine/aaa-config";
import type { QualityPresetId } from "../engine/capabilities";

interface Particle {
  alive: boolean;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number; maxLife: number;
  size: number;
  seed: number;
}

export interface SmokeOptions {
  quality: QualityPresetId;
  /** Spawn particles at these world-space wheel centres each `emit(dt, slip)`. */
  emitWorld?: () => Array<{ x: number; y: number; z: number }>;
  /** A deterministic seeded RNG (defaults to a fixed-seed mulberry32 so sims
   *  reproduce in CI screenshots). */
  rng?: () => number;
}

export interface SmokeSystem {
  readonly mesh: THREE.Points | null;
  /** Advance particle physics; called once per fixed step. */
  step(dt: number): void;
  /** Emit one burst scaled by wheel-slip magnitude [0..1]. */
  emit(slip: number): void;
  dispose(): void;
}

/** A deterministic 32-bit PRNG so screenshot sims are stable. */
function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SOFT_DISC_SIZE = 128;
function buildSoftDiscTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = SOFT_DISC_SIZE;
  c.height = SOFT_DISC_SIZE;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.Texture();
  const g = ctx.createRadialGradient(
    SOFT_DISC_SIZE / 2, SOFT_DISC_SIZE / 2, 0,
    SOFT_DISC_SIZE / 2, SOFT_DISC_SIZE / 2, SOFT_DISC_SIZE / 2,
  );
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.55, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SOFT_DISC_SIZE, SOFT_DISC_SIZE);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** The pure simulation, decoupled from three so tests can exercise it. */
export class SmokeSim {
  readonly particles: Particle[];
  private readonly rng: () => number;
  /** Max puff lifetime (seconds) — the table's `smokeLifetime`, not a second
   *  authority in `emit` (#APEX-87 review R1). Puffs spread over
   *  [0.56×lifetime, lifetime]. */
  private readonly lifetime: number;
  /** Simulation clock: turbulence phases off THIS, never the wall clock, so
   *  seeded sims are reproducible frame-for-frame (#APEX-87 review A5). */
  private simTime = 0;
  constructor(maxParticles: number, rng: () => number, lifetime = 1.8) {
    this.rng = rng;
    this.lifetime = lifetime;
    this.particles = new Array(maxParticles);
    for (let i = 0; i < maxParticles; i += 1) {
      this.particles[i] = {
        alive: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 0, size: 0, seed: 0,
      };
    }
  }
  private nextFree(): Particle | null {
    for (const p of this.particles) {
      if (p && !p.alive) return p;
    }
    // Steal the oldest.
    let oldest: Particle | null = null;
    for (const p of this.particles) {
      if (!p) continue;
      if (!oldest || p.life > oldest.life) oldest = p;
    }
    return oldest;
  }
  emit(x: number, y: number, z: number, intensity: number): void {
    const cfgMax = this.particles.length;
    if (cfgMax === 0) return;
    const want = Math.max(1, Math.round(intensity * cfgMax * 0.18));
    for (let i = 0; i < want; i += 1) {
      const p = this.nextFree();
      if (!p) return;
      const angle = this.rng() * Math.PI * 2;
      const speed = 0.4 + this.rng() * 0.8;
      p.alive = true;
      p.x = x + (this.rng() - 0.5) * 0.4;
      p.y = y + 0.02 + this.rng() * 0.05;
      p.z = z + (this.rng() - 0.5) * 0.4;
      p.vx = Math.cos(angle) * speed * 0.6;
      p.vy = 0.2 + this.rng() * 0.4; // buoyancy
      p.vz = Math.sin(angle) * speed * 0.6;
      p.maxLife = this.lifetime * (0.56 + this.rng() * 0.44);
      p.life = 0;
      p.size = 0.6 + this.rng() * 0.9;
      p.seed = this.rng() * 1000;
    }
  }
  step(dt: number, turbulence: number): void {
    this.simTime += dt;
    const t = this.simTime;
    for (const p of this.particles) {
      if (!p.alive) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.alive = false;
        continue;
      }
      // Curl-noise-like turbulent push (cheap; per-particle seeded phase).
      const px = p.x * 0.4 + p.seed;
      const pz = p.z * 0.4 - p.seed;
      const nx = Math.sin(t * 0.7 + px) * turbulence * dt;
      const nz = Math.cos(t * 0.9 + pz) * turbulence * dt;
      p.vx += nx;
      p.vz += nz;
      // Buoyancy accelerates as the puff ages; drag slows it near the end.
      p.vy += 0.6 * dt;
      const drag = 1 - Math.min(0.95, p.life / p.maxLife * 0.9);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vx *= drag;
      p.vy *= drag;
      p.vz *= drag;
      // Soft expand.
      p.size *= 1 + dt * 0.8;
    }
  }
  /** Copy alive particles into a flat Float32Array (positions + life + size). */
  fillBuffer(
    positions: Float32Array,
    life: Float32Array,
    size: Float32Array,
  ): number {
    let k = 0;
    for (const p of this.particles) {
      if (!p.alive) continue;
      positions[k * 3 + 0] = p.x;
      positions[k * 3 + 1] = p.y;
      positions[k * 3 + 2] = p.z;
      life[k] = p.life / p.maxLife;
      size[k] = p.size;
      k += 1;
    }
    return k;
  }
}

export function createSmokeSystem(opts: SmokeOptions): SmokeSystem {
  const cfg = aaaConfigFor(opts.quality);
  const max = cfg.smokeParticles;
  if (max === 0) {
    return {
      mesh: null,
      step() {},
      emit() {},
      dispose() {},
    };
  }
  // One lifetime default (the constructor's), not a second here (#APEX-87 A-3):
  // `0` (low) forwards to the default and is moot anyway — max===0 emits nothing.
  const sim = new SmokeSim(max, opts.rng ?? mulberry32(0xc0ffee), cfg.smokeLifetime || undefined);
  let mesh: THREE.Points | null = null;
  let positions: Float32Array | null = null;
  let life: Float32Array | null = null;
  let size: Float32Array | null = null;
  let geometry: THREE.BufferGeometry | null = null;

  if (typeof document !== "undefined") {
    try {
      geometry = new THREE.BufferGeometry();
      positions = new Float32Array(max * 3);
      life = new Float32Array(max);
      size = new Float32Array(max);
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("life", new THREE.BufferAttribute(life, 1));
      geometry.setAttribute("psize", new THREE.BufferAttribute(size, 1));
      const smokeDiscTexture = buildSoftDiscTexture();
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: {
          map: { value: smokeDiscTexture },
        },
        vertexShader: `
          attribute float life;
          attribute float psize;
          varying float vLife;
          void main() {
            vLife = life;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = psize * 220.0 / max(0.1, -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform sampler2D map;
          varying float vLife;
          void main() {
            vec4 t = texture2D(map, gl_PointCoord);
            float fade = 1.0 - vLife;
            gl_FragColor = vec4(0.85, 0.85, 0.88, t.a * fade * 0.6);
            if (gl_FragColor.a < 0.01) discard;
          }
        `,
      });
      mesh = new THREE.Points(geometry, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 10;
    } catch {
      // GL-less environment — return a no-op system.
    }
  }

  return {
    get mesh() {
      return mesh;
    },
    step(dt) {
      sim.step(dt, 0.8);
      if (positions && life && size && geometry) {
        const n = sim.fillBuffer(positions, life, size);
        geometry.setDrawRange(0, n);
        (geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
        (geometry.getAttribute("life") as THREE.BufferAttribute).needsUpdate = true;
        (geometry.getAttribute("psize") as THREE.BufferAttribute).needsUpdate = true;
      }
    },
    emit(slip) {
      const intensity = Math.max(0, Math.min(1, slip));
      if (intensity < 0.05) return;
      const origins = opts.emitWorld?.() ?? [{ x: 0, y: 0.3, z: 0 }];
      for (const o of origins) sim.emit(o.x, o.y, o.z, intensity);
    },
    dispose() {
      geometry?.dispose();
      const m = mesh?.material as THREE.ShaderMaterial | undefined;
      (m?.uniforms?.map?.value as THREE.Texture | undefined)?.dispose?.();
      m?.dispose();
    },
  };
}
