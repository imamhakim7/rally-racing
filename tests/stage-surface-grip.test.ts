import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { StageLibrary } from "../src/stage/library";
import { physicsSurfaceAt } from "../src/ai/surface";
import { weatherGripMultiplier } from "../src/stage/weather";
import { WEATHER_PRESETS } from "../src/stage/types";
import type { SurfaceId } from "../src/physics/surface";
import type { SurfaceType } from "../src/stage/types";

const library = new StageLibrary();
const stages = library.list().map((entry) => library.load(entry.id));

/** The physics class each stage surface resolves to (#APEX-2 mapping). */
const PHYSICS: Record<SurfaceType, SurfaceId> = {
  tarmac: "tarmac",
  gravel: "gravel",
  dirt: "gravel",
  sand: "gravel",
  grass: "gravel",
  snow: "mud",
  mud: "mud",
  water: "mud",
};

/** Source files under `src/` that are not the weather module itself. */
function sourcesOutsideWeather(): string[] {
  const root = new URL("../src", import.meta.url).pathname;
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".ts") && !path.endsWith("/stage/weather.ts")) out.push(path);
    }
  };
  walk(root);
  return out;
}

describe("stage surface grip parity (#APEX-28 AC2)", () => {
  it("resolves every shipped surface zone to its authored grip and physics class", () => {
    for (const circuit of stages) {
      for (const zone of circuit.surfaces) {
        const midpoint = zone.to >= 1 ? (zone.from + zone.to) / 2 : zone.from + (zone.to - zone.from) / 2;
        const surface = physicsSurfaceAt(circuit, midpoint);
        expect(surface.stageType, `${circuit.id}/${zone.id}`).toBe(zone.surface);
        expect(surface.id, `${circuit.id}/${zone.id}`).toBe(PHYSICS[zone.surface]);
        expect(surface.lateralGrip, `${circuit.id}/${zone.id}`).toBeCloseTo(zone.grip, 6);
        expect(surface.longitudinalGrip, `${circuit.id}/${zone.id}`).toBeCloseTo(zone.grip, 6);
      }
    }
  });

  it("covers the acceptance surfaces tarmac, gravel, snow and dirt", () => {
    const seen = new Set(stages.flatMap((c) => c.surfaces.map((z) => z.surface)));
    for (const required of ["tarmac", "gravel", "snow", "dirt"] as const) {
      expect(seen.has(required), `no shipped zone uses ${required}`).toBe(true);
    }
  });
});

describe("#APEX-42 the gameplay grip resolver reads the weather preset", () => {
  // `physicsSurfaceAt` is the resolver the AI race's physics step uses, so these
  // assertions are on the gameplay path — not a test-only call of the mapping.
  it("scales the authored grip by the preset's gripMultiplier (rain < fog <= dusk < clear)", () => {
    for (const circuit of stages) {
      for (const zone of circuit.surfaces) {
        const t = zone.from + (zone.to - zone.from) / 2;
        const clear = physicsSurfaceAt(circuit, t, "clear");
        for (const preset of WEATHER_PRESETS) {
          const scaled = physicsSurfaceAt(circuit, t, preset);
          const ratio = scaled.grip / clear.grip;
          // The authored zone grip is positive and the clamp (0.05..1.5) never
          // binds for a shipped zone, so the ratio is exactly the preset.
          expect(ratio, `${circuit.id}/${zone.id}/${preset}`).toBeCloseTo(
            weatherGripMultiplier(preset),
            6,
          );
          expect(scaled.stageType).toBe(zone.surface);
          expect(scaled.id).toBe(PHYSICS[zone.surface]);
        }
        expect(physicsSurfaceAt(circuit, t, "rain").grip).toBeLessThan(clear.grip);
        expect(physicsSurfaceAt(circuit, t, "fog").grip).toBeLessThanOrEqual(
          physicsSurfaceAt(circuit, t, "dusk").grip,
        );
      }
    }
  });

  it("defaults to clear, so callers that pass no weather keep the authored grip", () => {
    for (const circuit of stages) {
      const zone = circuit.surfaces[0]!;
      const t = zone.from + (zone.to - zone.from) / 2;
      expect(physicsSurfaceAt(circuit, t).grip).toBeCloseTo(physicsSurfaceAt(circuit, t, "clear").grip, 6);
    }
  });

  it("has a real caller outside src/stage (the gameplay path, not just tests)", () => {
    const callers = sourcesOutsideWeather().filter((path) =>
      readFileSync(path, "utf8").includes("applyWeatherToGrip("),
    );
    expect(callers.map((p) => p.replace(/^.*\/src\//, "src/"))).toContain("src/ai/surface.ts");
  });
});
