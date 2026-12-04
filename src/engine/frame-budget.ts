/**
 * Frame-budget statistics (#APEX-16), the measurement half of the epic's
 * `FrameBudget`/`FrameStats` contract (#APEX-13).
 *
 * Pure and headless: it turns a list of per-frame (or per-step) durations in
 * milliseconds into the percentiles CI asserts against, so the performance smoke
 * is a data check, not a hand-rolled comparison in a script. The simulation
 * harness is deterministic, but wall-clock timing is not, so callers pass a
 * budget with margin — the gate catches regressions, it does not chase noise.
 */

/** The 60 fps frame target: 1000/60 ms. */
export const FRAME_BUDGET_MS = 1000 / 60;

/**
 * A *spike* is a frame costing more than twice the effective budget (#APEX-44).
 * A p95 inside the budget does not bound the tail: 4 frames in 100 can each cost
 * 3× the budget and the p95 still passes. The epic's explicit tail rule — no
 * more than 1% of frames over 2× budget — therefore gets its own sample count,
 * its own ratio and its own predicate, all in the one summariser.
 */
export const SPIKE_BUDGET_FACTOR = 2;

/** The share of frames allowed to exceed twice the budget: 1% (#APEX-44). */
export const MAX_SPIKE_RATIO = 0.01;

/** A frame time budget plus the slack a CI/software-rendered run is allowed. */
export interface FrameBudget {
  /** The target cost of one frame, in milliseconds (defaults to 1000/60). */
  targetMs: number;
  /** Extra slack added to `targetMs` before a sample counts as over budget. */
  toleranceMs: number;
}

/** The summary the performance gate asserts against. */
export interface FrameStats {
  /** Number of samples summarised. */
  samples: number;
  /** Arithmetic mean, in milliseconds (`0` when there are no samples). */
  mean: number;
  /** Median sample, in milliseconds. */
  p50: number;
  /** 95th-percentile sample, in milliseconds. */
  p95: number;
  /** Largest sample, in milliseconds. */
  max: number;
  /** Samples strictly greater than `budgetMs`. */
  overBudget: number;
  /** Samples strictly greater than `spikeBudgetMs(budgetMs)` (2× the budget). */
  spikes: number;
  /** `spikes / samples` (`0` when there are no samples). */
  spikeRatio: number;
  /** The effective budget the samples were compared to. */
  budgetMs: number;
  /** `true` when `p95 <= budgetMs`. */
  ok: boolean;
}

/**
 * The `p`-th percentile of an ascending-sorted numeric array (nearest-rank).
 * `p` is in `[0, 100]`; an empty array yields `0`. Kept injectable so tests can
 * pin the exact interpolation rather than trusting a library.
 */
export function percentile(sortedAscending: readonly number[], p: number): number {
  if (sortedAscending.length === 0) return 0;
  const clamped = Math.min(100, Math.max(0, p));
  const rank = (clamped / 100) * (sortedAscending.length - 1);
  const lower = Math.floor(rank);
  const upper = Math.ceil(rank);
  if (lower === upper) return sortedAscending[lower]!;
  const weight = rank - lower;
  return sortedAscending[lower]! * (1 - weight) + sortedAscending[upper]! * weight;
}

/**
 * Summarise frame/step durations (ms) against a budget. Non-finite or negative
 * samples are dropped so a clock hiccup cannot silently poison the percentile.
 * `ok` is `p95 <= budgetMs` — the epic's "fails closed when the budget is
 * exceeded" with the p95 as the representative frame.
 */
export function summarizeFrames(samplesMs: readonly number[], budgetMs: number): FrameStats {
  const clean = samplesMs.filter((v) => Number.isFinite(v) && v >= 0).slice().sort((a, b) => a - b);
  if (clean.length === 0) {
    return {
      samples: 0,
      mean: 0,
      p50: 0,
      p95: 0,
      max: 0,
      overBudget: 0,
      spikes: 0,
      spikeRatio: 0,
      budgetMs,
      ok: false,
    };
  }
  const total = clean.reduce((sum, v) => sum + v, 0);
  const p95 = percentile(clean, 95);
  const spikes = clean.filter((v) => v > spikeBudgetMs(budgetMs)).length;
  return {
    samples: clean.length,
    mean: total / clean.length,
    p50: percentile(clean, 50),
    p95,
    max: clean[clean.length - 1]!,
    overBudget: clean.filter((v) => v > budgetMs).length,
    spikes,
    spikeRatio: spikes / clean.length,
    budgetMs,
    ok: p95 <= budgetMs,
  };
}

/** The threshold a frame must exceed to count as a spike: `2 × budgetMs`. */
export function spikeBudgetMs(budgetMs: number): number {
  return budgetMs * SPIKE_BUDGET_FACTOR;
}

/**
 * The epic's tail rule (#APEX-44): at most `MAX_SPIKE_RATIO` of frames may be
 * spikes. An empty window has no evidence, so it is not a violation.
 */
export function withinSpikeBudget(stats: FrameStats): boolean {
  return stats.spikeRatio <= MAX_SPIKE_RATIO;
}

/** `targetMs + toleranceMs`, the effective ceiling a sample is compared to. */
export function effectiveBudgetMs(budget: FrameBudget): number {
  return budget.targetMs + budget.toleranceMs;
}
