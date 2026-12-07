import { describe, expect, it } from "vitest";
import { RaceController } from "../src/race/race";
import { buildHudState, gearForSpeed, gearLabel } from "../src/race/hud-model";
import { createDemoStage } from "../src/race/stage";
import { SHELL_TOKEN_NAMES, SHELL_TOKENS_CSS } from "../src/ui/tokens";
import { LOADING_TIPS } from "../src/ui/loading";

const FIXED_STEP = 1 / 60;

function advance(controller: RaceController, seconds: number): void {
  let remaining = seconds;
  while (remaining > 1e-9) {
    const dt = Math.min(FIXED_STEP, remaining);
    controller.update(dt);
    remaining -= dt;
  }
}

/** Start the demo run and skip the countdown. */
function racing(): RaceController {
  const controller = new RaceController();
  const stage = createDemoStage();
  controller.startStage(stage);
  advance(controller, stage.countdownSeconds);
  return controller;
}

describe("shell tokens (#APEX-64)", () => {
  it("declares the type, spacing, radius, motion and surface tokens", () => {
    for (const name of [
      "--apex-font-display",
      "--apex-font-mono",
      "--fs-base",
      "--space-4",
      "--radius-md",
      "--dur-slow",
      "--ease-out",
      "--apex-glass",
      "--apex-amber",
      "--focus-color",
    ]) {
      expect(SHELL_TOKEN_NAMES).toContain(name);
      expect(SHELL_TOKENS_CSS).toContain(`${name}:`);
    }
  });

  it("collapses motion durations under reduced motion", () => {
    expect(SHELL_TOKENS_CSS).toMatch(/data-motion="reduced"/);
    expect(SHELL_TOKENS_CSS).toMatch(/prefers-reduced-motion:\s*reduce/);
  });

  it("provides the shared button language for every screen", () => {
    expect(SHELL_TOKENS_CSS).toContain(".apex-btn");
    expect(SHELL_TOKENS_CSS).toContain(".apex-btn--ghost");
    expect(SHELL_TOKENS_CSS).toContain(".apex-sr-only");
  });
});

describe("gear projection (#APEX-64)", () => {
  it("is neutral at a standstill and covers six ratios", () => {
    expect(gearForSpeed(0)).toBe(0);
    expect(gearForSpeed(-5)).toBe(0);
    expect(gearForSpeed(Number.NaN)).toBe(0);
    expect(gearForSpeed(1)).toBe(1);
    expect(gearForSpeed(44)).toBe(1);
    expect(gearForSpeed(45)).toBe(2);
    expect(gearForSpeed(210)).toBe(6);
  });

  it("labels neutral as N and gears as digits", () => {
    expect(gearLabel(0)).toBe("N");
    expect(gearLabel(3)).toBe("3");
  });

  it("surfaces gear and route progress in the HUD state", () => {
    const controller = racing();
    advance(controller, 10);
    const state = buildHudState(controller, { speedKmh: 132 }, []);
    expect(state.gearText).toBe("4");
    expect(state.progressText).toMatch(/^\d{1,3}%$/);
    expect(state.progressFraction === null || (state.progressFraction >= 0 && state.progressFraction <= 1)).toBe(
      true,
    );
  });

  it("renders gear as an em dash when telemetry is absent", () => {
    const state = buildHudState(racing(), null, []);
    expect(state.gearText).toBe("–");
  });
});

describe("loading screen content (#APEX-64)", () => {
  it("ships at least one rotating tip", () => {
    expect(LOADING_TIPS.length).toBeGreaterThan(0);
    for (const tip of LOADING_TIPS) expect(tip.trim().length).toBeGreaterThan(0);
  });
});
