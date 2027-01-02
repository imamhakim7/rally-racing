/**
 * Map a stage's biome + time of day onto one of the four grade looks (#APEX-106).
 *
 * The terrain `Biome` (`forest/alpine/coastal/valley/canyon/desert/tundra`) is the
 * *texture* vocabulary; the four grade looks (`dawn/desert/forest/night`) are the
 * grading dimension. This table is the single, deterministic bridge between them.
 * Same biome + time always resolve the same look — there is no time-varying state,
 * so a graded screenshot is reproducible under the fixed seed.
 */
import type { GradeLook } from "../engine/grade";
import { timeOfDayFraction, type TimeOfDaySpec } from "./sky";

/** Sunlit biomes fold onto a grade look. Cool/alpine coasts read warm and tundra
 *  reads dark — the two remaining slots. */
const BIOME_LOOK: Record<string, GradeLook> = {
  desert: "desert",
  canyon: "desert",
  forest: "forest",
  valley: "forest",
  alpine: "forest",
  coastal: "dawn",
  tundra: "night",
};

/** The night band at the ends of the day curve, and the golden-hour shoulders. */
const NIGHT_LO = 0.08;
const NIGHT_HI = 0.92;
const GOLDEN_LO = 0.28;
const GOLDEN_HI = 0.72;

/**
 * Resolve the grade look for a biome and a time of day. Golden hour (dawn/dusk,
 * `fraction < 0.28 || >= 0.72`) → `dawn`; night (`<= 0.08 || >= 0.92`) → `night`;
 * sunlit hours resolve by biome, falling back to `forest`.
 */
export function gradeLookFor(biome: string, timeOfDay: TimeOfDaySpec = "midday"): GradeLook {
  const f = timeOfDayFraction(timeOfDay);
  if (f <= NIGHT_LO || f >= NIGHT_HI) return "night";
  if (f < GOLDEN_LO || f >= GOLDEN_HI) return "dawn";
  return BIOME_LOOK[biome] ?? "forest";
}
