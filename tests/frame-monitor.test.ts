import { describe, expect, it } from "vitest";
import {
  DEGRADE_AFTER_WINDOWS,
  FRAME_SAMPLE_STALL_MS,
  FRAME_WINDOW_SAMPLES,
  FrameMonitor,
  isValidFrameSample,
  lowerQualityPreset,
} from "../src/engine/frame-monitor";
import { FRAME_BUDGET_MS, summarizeFrames } from "../src/engine/frame-budget";

const BUDGET = { targetMs: FRAME_BUDGET_MS, toleranceMs: 0 };
const GOOD = 10; // well inside 16.667 ms
const OVER = 30; // well outside it

function monitor(overrides: { windowSize?: number; degradeAfter?: number; initialPreset?: "low" | "medium" | "high" } = {}) {
  return new FrameMonitor({
    budget: BUDGET,
    windowSize: overrides.windowSize ?? 4,
    degradeAfter: overrides.degradeAfter ?? DEGRADE_AFTER_WINDOWS,
    initialPreset: overrides.initialPreset,
  });
}

/** Push `count` frames, returning the window that closed on the last one. */
function feed(m: FrameMonitor, frameMs: number, count: number) {
  let last = null;
  for (let i = 0; i < count; i++) last = m.push(frameMs);
  return last;
}

describe("frame sample predicate", () => {
  it("accepts plausible frame durations and drops stalls/invalid values", () => {
    expect(isValidFrameSample(1)).toBe(true);
    expect(isValidFrameSample(FRAME_BUDGET_MS)).toBe(true);
    expect(isValidFrameSample(FRAME_SAMPLE_STALL_MS)).toBe(true);

    expect(isValidFrameSample(0)).toBe(false);
    expect(isValidFrameSample(-1)).toBe(false);
    expect(isValidFrameSample(Number.NaN)).toBe(false);
    expect(isValidFrameSample(Infinity)).toBe(false);
    expect(isValidFrameSample(FRAME_SAMPLE_STALL_MS + 1)).toBe(false);
  });
});

describe("FrameMonitor windows", () => {
  it("exposes the effective budget from the FrameBudget", () => {
    const m = new FrameMonitor({ budget: { targetMs: 16, toleranceMs: 2 } });
    expect(m.budgetMs).toBe(18);
    expect(m.preset).toBe("high");
    expect(m.stats).toBeNull();
  });

  it("does not close a window before windowSize valid samples", () => {
    const m = monitor({ windowSize: 4 });
    expect(m.push(GOOD)).toBeNull();
    expect(m.push(GOOD)).toBeNull();
    expect(m.push(GOOD)).toBeNull();
    expect(m.stats).toBeNull();
    const window = m.push(GOOD);
    expect(window).not.toBeNull();
    expect(window!.stats.samples).toBe(4);
    expect(m.stats?.samples).toBe(4);
  });

  it("uses the same summariser as the CI gate (p95, not max)", () => {
    const m = monitor({ windowSize: 3 });
    const window = m.push(5) ?? m.push(6) ?? m.push(7);
    expect(window!.stats).toEqual(summarizeFrames([5, 6, 7], m.budgetMs));
  });

  it("keeps the preset while windows are within budget", () => {
    const m = monitor({ windowSize: 4 });
    for (let i = 0; i < 10; i += 1) {
      const window = feed(m, GOOD, 4);
      expect(window!.degraded).toBe(false);
      expect(window!.preset).toBe("high");
    }
    expect(m.preset).toBe("high");
  });
});

describe("adaptive quality policy", () => {
  it("does not degrade on a single over-budget window", () => {
    const m = monitor({ windowSize: 4, degradeAfter: 2 });
    const window = feed(m, OVER, 4);
    expect(window!.stats.ok).toBe(false);
    expect(window!.degraded).toBe(false);
    expect(window!.consecutiveOverBudget).toBe(1);
    expect(m.preset).toBe("high");
  });

  it("steps down one preset after two consecutive over-budget windows", () => {
    const m = monitor({ windowSize: 4, degradeAfter: 2 });
    expect(feed(m, OVER, 4)!.degraded).toBe(false);
    const second = feed(m, OVER, 4)!;
    expect(second.degraded).toBe(true);
    expect(second.preset).toBe("medium");
    expect(second.consecutiveOverBudget).toBe(0); // counter reset after the step
    expect(m.preset).toBe("medium");
  });

  it("walks high → medium → low and stops at low", () => {
    const m = monitor({ windowSize: 4, degradeAfter: 2 });
    feed(m, OVER, 4);
    expect(feed(m, OVER, 4)!.preset).toBe("medium");
    feed(m, OVER, 4);
    const low = feed(m, OVER, 4)!;
    expect(low.degraded).toBe(true);
    expect(low.preset).toBe("low");

    // Nowhere left to go: further misses are evidence, not another step.
    for (let i = 0; i < 6; i += 1) {
      const window = feed(m, OVER, 4)!;
      expect(window.degraded).toBe(false);
      expect(window.preset).toBe("low");
    }
    expect(m.preset).toBe("low");
  });

  it("resets the consecutive counter after an in-budget window", () => {
    const m = monitor({ windowSize: 4, degradeAfter: 2 });
    feed(m, OVER, 4); // 1 consecutive
    expect(feed(m, GOOD, 4)!.degraded).toBe(false); // reset
    expect(feed(m, OVER, 4)!.degraded).toBe(false); // 1 again, not 2
    expect(m.preset).toBe("high");
    expect(feed(m, OVER, 4)!.degraded).toBe(true); // 2 consecutive
    expect(m.preset).toBe("medium");
  });

  it("honours the boot capability preset", () => {
    const m = monitor({ initialPreset: "medium", windowSize: 4, degradeAfter: 2 });
    feed(m, OVER, 4);
    expect(feed(m, OVER, 4)!.preset).toBe("low");
  });

  it("never counts stalls or invalid samples as evidence", () => {
    const m = monitor({ windowSize: 4, degradeAfter: 2 });
    for (let i = 0; i < 20; i += 1) {
      expect(m.push(FRAME_SAMPLE_STALL_MS + 1)).toBeNull();
      expect(m.push(Number.NaN)).toBeNull();
      expect(m.push(0)).toBeNull();
    }
    expect(m.stats).toBeNull();
    expect(m.preset).toBe("high");
  });
});

describe("constants and preset order", () => {
  it("uses a ~2 s window and two consecutive misses by default", () => {
    expect(FRAME_WINDOW_SAMPLES).toBe(120);
    expect(DEGRADE_AFTER_WINDOWS).toBe(2);
  });

  it("lowerQualityPreset walks down and clamps at low", () => {
    expect(lowerQualityPreset("high")).toBe("medium");
    expect(lowerQualityPreset("medium")).toBe("low");
    expect(lowerQualityPreset("low")).toBeNull();
  });
});
