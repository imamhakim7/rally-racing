/**
 * In-game frame-budget monitor (#APEX-13).
 *
 * The CI performance smoke (#APEX-16) uses `summarizeFrames` on the deterministic
 * simulation; the shipped game must report the same quantity on the real frame
 * clock. This module owns the sampling half: it turns rendered-frame durations
 * into fixed windows, summarises each window with the **same** `summarizeFrames`
 * the gate uses, and applies a deterministic one-way quality policy.
 *
 * Pure and headless: no DOM, no renderer, no wall clock. `main.ts` feeds it the
 * elapsed time between rendered frames; the overlay and the governor both read
 * the `FrameStats` it returns.
 */
import {
  effectiveBudgetMs,
  summarizeFrames,
  type FrameBudget,
  type FrameStats,
} from "./frame-budget";
import type { QualityPresetId } from "./capabilities";

/** ~2 seconds at 60 fps: long enough to smooth a hitch, short enough to react. */
export const FRAME_WINDOW_SAMPLES = 120;

/**
 * How many consecutive over-budget windows before quality steps down. One window
 * can be a shader compile, a GC pause or a background tab waking up; two in a
 * row is a sustained miss.
 */
export const DEGRADE_AFTER_WINDOWS = 2;

/**
 * A frame longer than this is a **stall** (backgrounded tab, debugger pause,
 * asset decode), not a rendered frame. Counting it would let a 30-second tab
 * switch downgrade quality on a machine that is actually fine.
 */
export const FRAME_SAMPLE_STALL_MS = 1000;

/** Preset order, highest quality first. `low` is terminal in the governor. */
export const QUALITY_STEPS: readonly QualityPresetId[] = ["high", "medium", "low"];

/** The next lower preset, or `null` when already at the lowest. */
export function lowerQualityPreset(preset: QualityPresetId): QualityPresetId | null {
  const index = QUALITY_STEPS.indexOf(preset);
  if (index < 0 || index === QUALITY_STEPS.length - 1) return null;
  return QUALITY_STEPS[index + 1] ?? null;
}

/** A rendered frame counts only when it is a plausible frame duration. */
export function isValidFrameSample(frameMs: number): boolean {
  return Number.isFinite(frameMs) && frameMs > 0 && frameMs <= FRAME_SAMPLE_STALL_MS;
}

export interface FrameMonitorOptions {
  budget: FrameBudget;
  /** The capability-derived preset chosen at boot. Defaults to `high`. */
  initialPreset?: QualityPresetId;
  /** Samples per window. Defaults to `FRAME_WINDOW_SAMPLES`. */
  windowSize?: number;
  /** Consecutive over-budget windows before a step-down. */
  degradeAfter?: number;
}

/** One closed window and the policy decision it produced. */
export interface FrameWindow {
  stats: FrameStats;
  /** The preset **after** this window's decision. */
  preset: QualityPresetId;
  /** `true` only on the window that stepped the preset down. */
  degraded: boolean;
  /** Consecutive over-budget windows counted so far (reset after a step). */
  consecutiveOverBudget: number;
}

/**
 * Samples rendered-frame durations and decides when the quality preset must step
 * down. It never steps up: a two-way governor oscillates between presets on a
 * machine that sits exactly on the budget line.
 */
export class FrameMonitor {
  private readonly budgetMsValue: number;
  private readonly windowSize: number;
  private readonly degradeAfter: number;
  private readonly samples: number[] = [];
  private _preset: QualityPresetId;
  private _stats: FrameStats | null = null;
  private consecutiveOver = 0;

  constructor(options: FrameMonitorOptions) {
    this.budgetMsValue = effectiveBudgetMs(options.budget);
    this.windowSize = Math.max(1, Math.floor(options.windowSize ?? FRAME_WINDOW_SAMPLES));
    this.degradeAfter = Math.max(1, Math.floor(options.degradeAfter ?? DEGRADE_AFTER_WINDOWS));
    this._preset = options.initialPreset ?? "high";
  }

  /** The effective per-frame budget in ms (`targetMs + toleranceMs`). */
  get budgetMs(): number {
    return this.budgetMsValue;
  }

  /** The preset the next window will be judged against. */
  get preset(): QualityPresetId {
    return this._preset;
  }

  /**
   * Adopt a preset applied OUTSIDE the governor (evidence gates raise the tier
   * to force a real step-down — #APEX-87 review R4). This is not a step-UP:
   * the governor still never raises quality on its own; it is told the truth
   * about the current tier so it does not judge a `medium` scene against a
   * `low` floor and report `degraded` that spent nothing.
   */
  setPreset(preset: QualityPresetId): void {
    this._preset = preset;
    this.consecutiveOver = 0;
  }

  /** The last closed window's statistics, or `null` before the first window. */
  get stats(): FrameStats | null {
    return this._stats;
  }

  /**
   * Record one rendered-frame duration in milliseconds.
   *
   * Returns `null` while the window is still filling, and a `FrameWindow` once it
   * closes. Stalls and non-positive/non-finite values are dropped: they carry no
   * evidence about steady-state frame cost.
   */
  push(frameMs: number): FrameWindow | null {
    if (!isValidFrameSample(frameMs)) return null;
    this.samples.push(frameMs);
    if (this.samples.length < this.windowSize) return null;

    const stats = summarizeFrames(this.samples, this.budgetMsValue);
    this.samples.length = 0;
    this._stats = stats;

    // An empty summary is not evidence. `summarizeFrames` only returns that for
    // an empty window, which `isValidFrameSample` makes unreachable — the guard
    // keeps the policy honest if the summariser is ever changed.
    if (stats.samples === 0) {
      this.consecutiveOver = 0;
      return { stats, preset: this._preset, degraded: false, consecutiveOverBudget: 0 };
    }

    // `ok` is `p95 <= budgetMs` in the one summariser (#APEX-16); never
    // re-derive the threshold here.
    if (stats.ok) {
      this.consecutiveOver = 0;
      return { stats, preset: this._preset, degraded: false, consecutiveOverBudget: 0 };
    }

    this.consecutiveOver += 1;
    if (this.consecutiveOver < this.degradeAfter) {
      return {
        stats,
        preset: this._preset,
        degraded: false,
        consecutiveOverBudget: this.consecutiveOver,
      };
    }

    const next = lowerQualityPreset(this._preset);
    // At `low` there is nowhere left to go: keep the evidence, spend nothing.
    if (!next) {
      this.consecutiveOver = 0;
      return { stats, preset: this._preset, degraded: false, consecutiveOverBudget: 0 };
    }

    this._preset = next;
    this.consecutiveOver = 0;
    return { stats, preset: next, degraded: true, consecutiveOverBudget: 0 };
  }
}
