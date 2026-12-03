import { describe, expect, it } from "vitest";
import { WEATHER, applyWeatherToGrip, isWeatherPreset, weatherGripMultiplier } from "../src/stage/weather";
import { WEATHER_PRESETS } from "../src/stage/types";

describe("#APEX-29 weather presets", () => {
  it("has a complete table: every preset, with a label and fog/sun/ambient numbers", () => {
    for (const preset of WEATHER_PRESETS) {
      const state = WEATHER[preset];
      expect(state, preset).toBeDefined();
      expect(state.id).toBe(preset);
      expect(state.label.length).toBeGreaterThan(0);
      expect(state.fogFar).toBeGreaterThan(state.fogNear);
      expect(state.sunScale).toBeGreaterThan(0);
      expect(state.ambientScale).toBeGreaterThan(0);
      expect(state.skyBlend).toBeGreaterThanOrEqual(0);
      expect(state.skyBlend).toBeLessThanOrEqual(1);
    }
  });

  it("orders grip as documented: rain < fog <= dusk < clear (1)", () => {
    expect(weatherGripMultiplier("clear")).toBe(1);
    expect(weatherGripMultiplier("rain")).toBeLessThan(weatherGripMultiplier("fog"));
    expect(weatherGripMultiplier("fog")).toBeLessThanOrEqual(weatherGripMultiplier("dusk"));
    expect(weatherGripMultiplier("dusk")).toBeLessThan(1);
  });

  it("scales an authored grip by the weather and never returns NaN", () => {
    expect(applyWeatherToGrip(0.8, "clear")).toBeCloseTo(0.8, 6);
    expect(applyWeatherToGrip(0.8, "rain")).toBeCloseTo(0.8 * WEATHER.rain.gripMultiplier, 6);
    expect(applyWeatherToGrip(Number.NaN, "rain")).toBe(0);
    expect(applyWeatherToGrip(0.5, "snow" as never)).toBeCloseTo(0.5, 6);
  });

  it("recognises exactly the known ids", () => {
    for (const preset of WEATHER_PRESETS) expect(isWeatherPreset(preset)).toBe(true);
    expect(isWeatherPreset("snow")).toBe(false);
    expect(isWeatherPreset(undefined)).toBe(false);
    expect(isWeatherPreset(1)).toBe(false);
  });

  it("only dusk forces a time of day", () => {
    const forcing = WEATHER_PRESETS.filter((p) => WEATHER[p].forcesTimeOfDay !== undefined);
    expect(forcing).toEqual(["dusk"]);
    expect(WEATHER.dusk.forcesTimeOfDay).toBe("dusk");
  });
});
