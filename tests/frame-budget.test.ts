import { describe, expect, it } from "vitest";
import {
  FRAME_BUDGET_MS,
  MAX_SPIKE_RATIO,
  SPIKE_BUDGET_FACTOR,
  effectiveBudgetMs,
  percentile,
  spikeBudgetMs,
  summarizeFrames,
  withinSpikeBudget,
} from "../src/engine/frame-budget";

describe("percentile", () => {
  it("returns 0 for an empty array", () => {
    expect(percentile([], 50)).toBe(0);
  });

  it("returns the single sample for any percentile", () => {
    expect(percentile([7], 0)).toBe(7);
    expect(percentile([7], 50)).toBe(7);
    expect(percentile([7], 100)).toBe(7);
  });

  it("interpolates between ranks (nearest-rank with linear weight)", () => {
    const samples = [1, 2, 3, 4, 5];
    expect(percentile(samples, 0)).toBe(1);
    expect(percentile(samples, 50)).toBe(3);
    expect(percentile(samples, 100)).toBe(5);
    // rank = 0.95 * 4 = 3.8 -> between 4 and 5, weight 0.8.
    expect(percentile(samples, 95)).toBeCloseTo(4.8, 10);
  });

  it("clamps out-of-range percentiles", () => {
    expect(percentile([1, 2, 3], -10)).toBe(1);
    expect(percentile([1, 2, 3], 150)).toBe(3);
  });
});

describe("summarizeFrames", () => {
  it("flags an empty sample set as not ok", () => {
    const stats = summarizeFrames([], 16.667);
    expect(stats.samples).toBe(0);
    expect(stats.ok).toBe(false);
  });

  it("summarises mean, p50, p95, max and over-budget count", () => {
    // 20 samples: 0..19 ms, budget 16.667.
    const samples = Array.from({ length: 20 }, (_, i) => i);
    const stats = summarizeFrames(samples, FRAME_BUDGET_MS);
    expect(stats.samples).toBe(20);
    expect(stats.mean).toBeCloseTo(9.5, 10);
    expect(stats.p50).toBeCloseTo(9.5, 10);
    expect(stats.p95).toBeCloseTo(18.05, 10);
    expect(stats.max).toBe(19);
    expect(stats.overBudget).toBe(3); // 17, 18, 19
    expect(stats.ok).toBe(false); // p95 18.05 > 16.667
  });

  it("is ok when p95 is within budget", () => {
    const samples = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const stats = summarizeFrames(samples, FRAME_BUDGET_MS);
    expect(stats.p95).toBeCloseTo(9.55, 10);
    expect(stats.overBudget).toBe(0);
    expect(stats.ok).toBe(true);
  });

  it("does not sort or mutate the caller's array", () => {
    const samples = [5, 1, 3];
    summarizeFrames(samples, 16.667);
    expect(samples).toEqual([5, 1, 3]);
  });

  it("drops non-finite and negative samples", () => {
    const stats = summarizeFrames([1, Number.NaN, -2, Infinity, 3], 16.667);
    expect(stats.samples).toBe(2);
    expect(stats.max).toBe(3);
  });
});

describe("effectiveBudgetMs", () => {
  it("adds the tolerance to the target", () => {
    expect(effectiveBudgetMs({ targetMs: 16.667, toleranceMs: 8 })).toBeCloseTo(24.667, 10);
  });
});

describe("frame spikes (#APEX-44)", () => {
  it("counts samples above twice the budget, not above the budget", () => {
    // Budget 10ms: 15ms is over budget but not a spike; 21ms is a spike.
    const stats = summarizeFrames([9, 9, 15, 21], 10);
    expect(stats.overBudget).toBe(2);
    expect(stats.spikes).toBe(1);
    expect(stats.spikeRatio).toBeCloseTo(0.25, 10);
    expect(spikeBudgetMs(10)).toBe(10 * SPIKE_BUDGET_FACTOR);
  });

  it("allows exactly 1% of frames to be spikes and rejects anything above", () => {
    const atLimit = summarizeFrames([...Array(99).fill(10), 40], 16.667);
    expect(atLimit.spikes).toBe(1);
    expect(atLimit.spikeRatio).toBeCloseTo(MAX_SPIKE_RATIO, 10);
    expect(withinSpikeBudget(atLimit)).toBe(true);

    const overLimit = summarizeFrames([...Array(98).fill(10), 40, 40], 16.667);
    expect(overLimit.spikes).toBe(2);
    expect(withinSpikeBudget(overLimit)).toBe(false);
  });

  it("bounds a tail a passing p95 does not", () => {
    // p95 is 10ms (well inside 16.667ms) while 3% of frames cost 3x the budget.
    const samples = [...Array(97).fill(10), 50, 50, 50];
    const stats = summarizeFrames(samples, FRAME_BUDGET_MS);
    expect(stats.ok).toBe(true);
    expect(stats.spikes).toBe(3);
    expect(withinSpikeBudget(stats)).toBe(false);
  });

  it("treats an empty window as no evidence, not a violation", () => {
    const stats = summarizeFrames([], 16.667);
    expect(stats.spikes).toBe(0);
    expect(stats.spikeRatio).toBe(0);
    expect(withinSpikeBudget(stats)).toBe(true);
  });
});
