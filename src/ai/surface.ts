/**
 * Stage-surface adapter for the vehicle model.
 *
 * #APEX-4 describes a road as a list of surface zones (`tarmac | gravel | dirt |
 * grass | water | sand | snow | mud`) each with an absolute `grip` scalar.
 * #APEX-2's `Vehicle` only knows four physics surfaces. Rather than let the car
 * feel like generic gravel everywhere, this module maps a stage zone to the
 * nearest physics surface for rolling resistance/id but takes the grip values
 * **from the zone data**, so the car grips exactly what the road paint shows.
 */
import type { Surface, SurfaceId } from "../physics/surface";
import type { StageCircuit, SurfaceType, WeatherPreset } from "../stage/types";
import { applyWeatherToGrip } from "../stage/weather";

/** Nearest physics surface for a stage surface type (drives rolling resistance). */
const PHYSICS_SURFACE: Record<SurfaceType, SurfaceId> = {
  tarmac: "tarmac",
  gravel: "gravel",
  dirt: "gravel",
  sand: "gravel",
  grass: "gravel",
  snow: "mud",
  mud: "mud",
  water: "mud",
};

const ROLLING: Record<SurfaceId, number> = {
  tarmac: 0.012,
  gravel: 0.02,
  mud: 0.035,
  ice: 0.008,
};

const LABEL: Record<SurfaceType, string> = {
  tarmac: "Tarmac",
  gravel: "Gravel",
  dirt: "Dirt",
  grass: "Grass",
  water: "Water",
  sand: "Sand",
  snow: "Snow",
  mud: "Mud",
};

export interface PhysicsSurface extends Surface {
  /** The stage surface type this was derived from. */
  stageType: SurfaceType;
  /** The zone's authored grip scalar (0..1). */
  grip: number;
}

function make(type: SurfaceType, grip: number): PhysicsSurface {
  const clamped = Math.min(Math.max(grip, 0.05), 1.5);
  const id = PHYSICS_SURFACE[type];
  return {
    id,
    stageType: type,
    grip: clamped,
    label: `${LABEL[type]} (${id})`,
    // Grip comes from the zone; rolling resistance from the physics class.
    lateralGrip: clamped,
    longitudinalGrip: clamped,
    rollingResistance: ROLLING[id],
    color: 0x000000,
  };
}

/**
 * True when the physics surface at `t` was scaled by the weather rather than the
 * authored zone grip (#APEX-42). Kept separate so a resolver test can prove the
 * weather reached the gameplay path without reaching into the weather module.
 */
export const WEATHER_GRIP_PATH = "physicsSurfaceAt";

/**
 * The physics surface active at arc-length fraction `t`, under the active weather
 * preset.
 *
 * Mirrors `stage/road.surfaceAt` but also carries the zone's grip, so a driver's
 * speed profile and the car's tyre forces read the same road. #APEX-42: the grip
 * the physics step reads is the authored zone grip scaled by the weather preset
 * (`rain` 0.65, `fog` 0.8, `dusk` 0.95, `clear` 1) through the ONE mapping in
 * `stage/weather.ts`; before this the argument was ignored and `rain` drove like
 * `clear`. Weather is optional and defaults to `clear`, so existing callers and
 * the authored-grip parity tests are unchanged.
 */
export function physicsSurfaceAt(
  circuit: StageCircuit,
  t: number,
  weather: WeatherPreset = "clear",
): PhysicsSurface {
  const clamped = Math.min(Math.max(t, 0), 1);
  const zone = circuit.surfaces.find(
    (z) => clamped >= z.from && (clamped < z.to || z.to >= 1),
  );
  if (zone) return make(zone.surface, applyWeatherToGrip(zone.grip, weather));
  return make(circuit.road.surface, applyWeatherToGrip(0.8, weather));
}
