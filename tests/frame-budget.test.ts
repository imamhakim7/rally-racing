import { describe, expect, it } from "vitest";
import {
  FRAME_BUDGET_MS,
  effectiveBudgetMs,
  percentile,
  summarizeFrames,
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
