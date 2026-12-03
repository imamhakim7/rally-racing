import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  SKY_KEYFRAMES,
  TIME_FRACTIONS,
  createSkyRig,
  nearestTimeOfDay,
  skyState,
  timeOfDayFraction,
} from "../src/stage/sky";

describe("#APEX-29 dynamic sky", () => {
  it("maps named times onto day fractions and back", () => {
    expect(timeOfDayFraction("midday")).toBe(TIME_FRACTIONS.midday);
    expect(timeOfDayFraction("dusk")).toBe(TIME_FRACTIONS.dusk);
    expect(timeOfDayFraction(0.25)).toBe(0.25);
    // Out-of-range fractions clamp into [0,1] (a day fraction is a position).
    expect(timeOfDayFraction(1.25)).toBe(1);
    expect(timeOfDayFraction(-0.25)).toBe(0);
    expect(timeOfDayFraction(Number.NaN)).toBe(0);
    expect(nearestTimeOfDay(TIME_FRACTIONS.midday)).toBe("midday");
    expect(nearestTimeOfDay(TIME_FRACTIONS.dusk)).toBe("dusk");
  });

  it("is a pure function of (time, weather)", () => {
    expect(skyState("midday")).toEqual(skyState("midday"));
    expect(skyState(0.5)).toEqual(skyState("midday"));
    expect(skyState("midday", "rain")).not.toEqual(skyState("midday", "clear"));
  });

  it("interpolates the day curve: midday is brighter than dusk and night", () => {
    const noon = skyState("midday");
    const dusk = skyState("dusk");
    const midnight = skyState(0);
    expect(noon.sunIntensity).toBeGreaterThan(dusk.sunIntensity);
    expect(dusk.sunIntensity).toBeGreaterThan(midnight.sunIntensity);
    expect(noon.ambientIntensity).toBeGreaterThan(midnight.ambientIntensity);
  });

  it("lays weather over the sky: rain dims the sun and shortens visibility", () => {
    const clear = skyState("midday", "clear");
    const rain = skyState("midday", "rain");
    expect(rain.weather).toBe("rain");
    expect(rain.sunIntensity).toBeLessThan(clear.sunIntensity);
    expect(rain.fogFar).toBeLessThan(clear.fogFar);
    expect(rain.gripMultiplier).toBeLessThan(1);
    // Fog is the shortest visibility, rain the slickest surface.
    expect(skyState("midday", "fog").fogFar).toBeLessThan(rain.fogFar);
    expect(rain.gripMultiplier).toBeLessThan(skyState("midday", "fog").gripMultiplier);
  });

  it("the keyframe curve covers the whole day, in order", () => {
    expect(SKY_KEYFRAMES.length).toBeGreaterThanOrEqual(3);
    expect(SKY_KEYFRAMES[0]!.at).toBe(0);
    expect(SKY_KEYFRAMES.at(-1)!.at).toBe(1);
    for (let i = 1; i < SKY_KEYFRAMES.length; i += 1) {
      expect(SKY_KEYFRAMES[i]!.at).toBeGreaterThan(SKY_KEYFRAMES[i - 1]!.at);
    }
  });

  it("applies a rig to a scene and re-applies on setWeather/setTimeOfDay", () => {
    const scene = new THREE.Scene();
    const rig = createSkyRig(scene, { timeOfDay: "midday", weather: "clear" });

    expect(scene.children).toContain(rig.sun);
    expect(scene.children).toContain(rig.ambient);
    expect(rig.timeOfDay).toBe("midday");
    expect(rig.weather).toBe("clear");

    const clear = rig.state;
    const rainy = rig.setWeather("rain");
    expect(rainy.weather).toBe("rain");
    expect(rig.sun.intensity).toBeCloseTo(rainy.sunIntensity, 6);
    expect(rig.sun.intensity).toBeLessThan(clear.sunIntensity);
    expect((scene.fog as THREE.Fog).far).toBeCloseTo(rainy.fogFar, 6);

    // `dusk` forces the time of day; the state and the sun both follow.
    const dusk = rig.setWeather("dusk");
    expect(dusk.timeOfDay).toBe("dusk");
    expect(rig.timeOfDay).toBe("dusk");

    const noon = rig.setTimeOfDay("midday");
    expect(noon.timeOfDay).toBe("midday");
    expect(rig.sun.position.y).toBeCloseTo(noon.sunDirection[1], 6);

    // An unknown preset is ignored rather than crashing the render loop.
    expect(rig.setWeather("snow" as never)).toBe(rig.state);

    rig.dispose();
    expect(scene.children).not.toContain(rig.sun);
    expect(scene.children).not.toContain(rig.ambient);
  });
});
