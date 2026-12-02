import { describe, expect, it } from "vitest";
import {
  AudioMixer,
  computeAudioMix,
  kmhFromMetresPerSecond,
  MIX_REFERENCE_SPEED_KMH,
  silentMix,
  speed01FromKmh,
  SURFACE_AUDIO,
  type CarAudioState,
} from "../src/audio/mix-model";
import { SURFACE_IDS, type SurfaceId } from "../src/physics/surface";

function car(overrides: Partial<CarAudioState> = {}): CarAudioState {
  return {
    rpm01: 0.5,
    load01: 0.5,
    speed01: 0.5,
    slip01: 0.5,
    surface: "tarmac",
    impact01: 0,
    ...overrides,
  };
}

const DRY = { wind01: 0, rain01: 0 };

describe("computeAudioMix — AC1 engine tracks rpm and load", () => {
  it("raises engine pitch as rpm rises", () => {
    const low = computeAudioMix(car({ rpm01: 0.1 }), DRY);
    const high = computeAudioMix(car({ rpm01: 0.9 }), DRY);
    expect(high.engine.pitch).toBeGreaterThan(low.engine.pitch);
  });

  it("raises engine gain as load rises (rpm held constant)", () => {
    const coast = computeAudioMix(car({ load01: 0.05 }), DRY);
    const wot = computeAudioMix(car({ load01: 1 }), DRY);
    expect(wot.engine.gain).toBeGreaterThan(coast.engine.gain);
  });

  it("keeps a non-zero idle gain (engine never fully silent under load 0)", () => {
    const idle = computeAudioMix(car({ rpm01: 0.1, load01: 0 }), DRY);
    expect(idle.engine.gain).toBeGreaterThan(0);
  });
});

describe("computeAudioMix — AC2 surface timbre changes measurably", () => {
  it("gives every surface a distinct gain and pitch at identical slip", () => {
    const perSurface = SURFACE_IDS.map((surface) =>
      computeAudioMix(car({ surface, slip01: 0.8, speed01: 0.6 }), DRY),
    );
    const gains = perSurface.map((m) => m.tyres.gain);
    const pitches = perSurface.map((m) => m.tyres.pitch);
    expect(new Set(gains).size).toBe(SURFACE_IDS.length);
    expect(new Set(pitches).size).toBe(SURFACE_IDS.length);
  });

  it("changes tyre gain and pitch between tarmac and gravel", () => {
    const tarmac = computeAudioMix(car({ surface: "tarmac", slip01: 0.7 }), DRY);
    const gravel = computeAudioMix(car({ surface: "gravel", slip01: 0.7 }), DRY);
    expect(gravel.tyres.gain).not.toBeCloseTo(tarmac.tyres.gain);
    expect(gravel.tyres.pitch).not.toBeCloseTo(tarmac.tyres.pitch);
    expect(gravel.tyres.gain).toBeGreaterThan(tarmac.tyres.gain);
  });

  it("silences the tyre bus with no slip and no speed", () => {
    const rolling = computeAudioMix(car({ slip01: 0, speed01: 0 }), DRY);
    expect(rolling.tyres.gain).toBe(0);
  });

  it("exposes the surface on the resolved mix", () => {
    for (const surface of SURFACE_IDS) {
      expect(computeAudioMix(car({ surface }), DRY).surface).toBe(surface);
    }
  });
});

describe("computeAudioMix — AC3 rain and wind layer with the weather preset", () => {
  it("raises the wind layer as wind01 rises", () => {
    const calm = computeAudioMix(car({ speed01: 0.5 }), { wind01: 0, rain01: 0 });
    const windy = computeAudioMix(car({ speed01: 0.5 }), { wind01: 1, rain01: 0 });
    expect(windy.ambience.wind).toBeGreaterThan(calm.ambience.wind);
  });

  it("raises the rain layer as rain01 rises and keeps it independent of wind", () => {
    const dry = computeAudioMix(car({ speed01: 0.5 }), { wind01: 0, rain01: 0 });
    const wet = computeAudioMix(car({ speed01: 0.5 }), { wind01: 0, rain01: 0.8 });
    expect(wet.ambience.rain).toBeGreaterThan(dry.ambience.rain);
    expect(wet.ambience.wind).toBe(dry.ambience.wind);
  });

  it("grows the wind layer with speed", () => {
    const slow = computeAudioMix(car({ speed01: 0.05 }), { wind01: 1, rain01: 0 });
    const fast = computeAudioMix(car({ speed01: 1 }), { wind01: 1, rain01: 0 });
    expect(fast.ambience.wind).toBeGreaterThan(slow.ambience.wind);
  });
});

describe("computeAudioMix — invariants and edge cases", () => {
  it("is pure (identical inputs give a deeply equal mix)", () => {
    const a = computeAudioMix(car(), { wind01: 0.3, rain01: 0.2 });
    const b = computeAudioMix(car(), { wind01: 0.3, rain01: 0.2 });
    expect(a).toEqual(b);
  });

  it("clamps every gain into [0,1] and keeps pitch finite/positive", () => {
    for (const m of [silentMix(), computeAudioMix(car({ load01: 5, slip01: 5 }), { wind01: 5, rain01: 5 })]) {
      expect(m.engine.gain).toBeGreaterThanOrEqual(0);
      expect(m.engine.gain).toBeLessThanOrEqual(1);
      expect(m.tyres.gain).toBeGreaterThanOrEqual(0);
      expect(m.tyres.gain).toBeLessThanOrEqual(1);
      expect(m.ambience.wind).toBeLessThanOrEqual(1);
      expect(m.ambience.rain).toBeLessThanOrEqual(1);
      expect(m.impacts.gain).toBeLessThanOrEqual(1);
      expect(Number.isFinite(m.engine.pitch)).toBe(true);
      expect(m.engine.pitch).toBeGreaterThan(0);
    }
  });

  it("never throws and falls back to neutral on non-finite / missing input", () => {
    expect(() => computeAudioMix(null, null)).not.toThrow();
    const m = computeAudioMix(
      car({ rpm01: NaN, load01: Infinity, speed01: -3, slip01: NaN }),
      { wind01: NaN, rain01: Infinity },
    );
    expect(Number.isFinite(m.engine.pitch)).toBe(true);
    expect(m.engine.gain).toBeGreaterThanOrEqual(0);
    expect(m.tyres.gain).toBe(0);
  });

  it("uses a distinct timbre row per surface", () => {
    const rows = SURFACE_IDS.map((s: SurfaceId) => SURFACE_AUDIO[s]);
    expect(new Set(rows.map((r) => r.tyresGain)).size).toBe(SURFACE_IDS.length);
    expect(new Set(rows.map((r) => r.tyresPitch)).size).toBe(SURFACE_IDS.length);
  });
});

describe("AudioMixer — smoothing", () => {
  it("snaps to the target on the first step and reuses one object", () => {
    const mixer = new AudioMixer();
    const first = mixer.step(car({ rpm01: 1, load01: 1 }), { wind01: 1, rain01: 1 }, 1 / 60);
    const target = mixer.target(car({ rpm01: 1, load01: 1 }), { wind01: 1, rain01: 1 });
    expect(first.engine.gain).toBeCloseTo(target.engine.gain);
    const second = mixer.step(car({ rpm01: 0, load01: 0 }), DRY, 1 / 60);
    expect(second).toBe(first); // same object identity: no per-step allocation
  });

  it("eases toward a new target and reset() snaps back", () => {
    const mixer = new AudioMixer({ smoothing: 8 });
    mixer.step(car({ load01: 1, slip01: 1 }), DRY, 1);
    const loud = mixer.current.engine.gain;
    const eased = mixer.step(car({ load01: 0, slip01: 0 }), DRY, 1 / 60);
    expect(eased.engine.gain).toBeLessThan(loud);
    expect(eased.engine.gain).toBeGreaterThan(0);
    const reset = mixer.reset();
    expect(reset).toEqual(silentMix());
  });
});

// #APEX-17 review finding: the `?race=` scene normalised `RaceCarSample.speed`
// (m/s) with the km/h divisor, so at 52 m/s the mix topped out around 0.26 and
// the bus gains were ~4x too quiet. Both scene paths now share one mapping, and
// this pins the unit conversion so it cannot drift back.
describe("speed normalisation shares one unit scale (#APEX-17)", () => {
  it("converts metres per second to the km/h scale the mix uses", () => {
    expect(kmhFromMetresPerSecond(0)).toBe(0);
    expect(kmhFromMetresPerSecond(10)).toBeCloseTo(36);
    // 52 m/s is ~187 km/h: the reference car's top speed.
    expect(kmhFromMetresPerSecond(52)).toBeCloseTo(187.2);
  });

  it("maps a top-speed car to (almost) full engine/tyre energy, not a quarter", () => {
    const atTopSpeed = speed01FromKmh(kmhFromMetresPerSecond(52));
    expect(atTopSpeed).toBeCloseTo(0.936);
    expect(atTopSpeed).toBeGreaterThan(0.9);
    // The old code read 52 / 200 = 0.26 — unambiguously the bug.
    expect(atTopSpeed).not.toBeCloseTo(52 / 200);
  });

  it("clamps at the reference speed and never emits NaN", () => {
    expect(speed01FromKmh(0)).toBe(0);
    expect(speed01FromKmh(MIX_REFERENCE_SPEED_KMH)).toBe(1);
    expect(speed01FromKmh(MIX_REFERENCE_SPEED_KMH * 2)).toBe(1);
    expect(speed01FromKmh(-10)).toBe(0);
    expect(speed01FromKmh(Number.NaN)).toBe(0);
    // A malformed speed reads as stopped (silent), never full-loud.
    expect(speed01FromKmh(Number.POSITIVE_INFINITY)).toBe(0);
    expect(kmhFromMetresPerSecond(Number.NaN)).toBe(0);
  });

  it("feeds the same normalised speed into the mix regardless of the source", () => {
    const mps = 30; // ~108 km/h
    const fromMs = computeAudioMix({ speed01: speed01FromKmh(kmhFromMetresPerSecond(mps)) }, null);
    const fromKmh = computeAudioMix({ speed01: speed01FromKmh(mps * 3.6) }, null);
    expect(fromMs).toEqual(fromKmh);
    expect(fromMs.engine.gain).toBeGreaterThan(0);
  });
});
