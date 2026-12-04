// #APEX-13 gate probe: the in-game frame-budget instrument and adaptive quality.
//
//   bun scripts/qa-apex13-frame-budget.ts
//
// Deterministic and headless: it drives the real `FrameMonitor`, the real
// `summarizeFrames` and the real `applyRuntimeQuality`, then asserts the wiring
// in `src/main.ts` by source (the boot file is not imported by unit tests, the
// #APEX-26 lesson). Exits non-zero on any failure, so CI can run it beside the
// deterministic perf smoke.
//
// It does NOT claim a real-GPU 60 fps measurement; that is a hardware number.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import {
  FRAME_SAMPLE_STALL_MS,
  FRAME_WINDOW_SAMPLES,
  FrameMonitor,
  isValidFrameSample,
  lowerQualityPreset,
} from "../src/engine/frame-monitor";
import {
  FRAME_BUDGET_MS,
  MAX_SPIKE_RATIO,
  effectiveBudgetMs,
  spikeBudgetMs,
  summarizeFrames,
  withinSpikeBudget,
} from "../src/engine/frame-budget";
import { applyRuntimeQuality, type RuntimeQualityTarget } from "../src/engine/renderer";
import { QUALITY_PRESETS } from "../src/engine/capabilities";
import { formatFrameBudget, frameBudgetAttributes } from "../src/ui/frameOverlay";

const BUDGET = { targetMs: FRAME_BUDGET_MS, toleranceMs: 0 };
const GOOD_MS = 10;
const OVER_MS = 30;
const checks: Array<{ name: string; detail: string }> = [];
let failed = false;

function check(name: string, fn: () => string): void {
  try {
    checks.push({ name, detail: fn() });
  } catch (error) {
    failed = true;
    console.error(`FAIL ${name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function feed(monitor: FrameMonitor, frameMs: number, count: number) {
  let last = null;
  for (let i = 0; i < count; i += 1) last = monitor.push(frameMs);
  return last;
}

function stubTarget(): RuntimeQualityTarget & { ratio: number } {
  const target = {
    ratio: 1,
    shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap as THREE.ShadowMapType, needsUpdate: false },
    setPixelRatio(value: number) {
      target.ratio = value;
    },
  };
  return target;
}

check("sample predicate", () => {
  assert(isValidFrameSample(GOOD_MS), "a normal frame must count");
  assert(!isValidFrameSample(0), "zero is not a frame");
  assert(!isValidFrameSample(Number.NaN), "NaN is not a frame");
  assert(!isValidFrameSample(FRAME_SAMPLE_STALL_MS + 1), "a stall is not a frame");
  assert(FRAME_WINDOW_SAMPLES === 120, `window is ${FRAME_WINDOW_SAMPLES}, expected 120`);
  return "finite/positive/<=1000ms; 120-sample window";
});

check("same summariser as the CI gate", () => {
  const monitor = new FrameMonitor({ budget: BUDGET, windowSize: 4 });
  const window = feed(monitor, GOOD_MS, 4);
  assert(window, "the fourth sample must close a window");
  const expected = summarizeFrames([GOOD_MS, GOOD_MS, GOOD_MS, GOOD_MS], monitor.budgetMs);
  assert(JSON.stringify(window.stats) === JSON.stringify(expected), "stats differ from summarizeFrames");
  assert(
    monitor.budgetMs === effectiveBudgetMs(BUDGET),
    `budget ${monitor.budgetMs} != effectiveBudgetMs ${effectiveBudgetMs(BUDGET)}`,
  );
  assert(window.stats.ok === (window.stats.p95 <= monitor.budgetMs), "ok must be p95 <= budget");
  return `budget ${monitor.budgetMs.toFixed(3)} ms, p95 ${window.stats.p95.toFixed(3)} ms`;
});

check("within-budget frames keep the preset", () => {
  const monitor = new FrameMonitor({ budget: BUDGET, windowSize: 4 });
  for (let i = 0; i < 30; i += 1) {
    const window = feed(monitor, GOOD_MS, 4);
    assert(window && !window.degraded, "a good window must not degrade");
  }
  assert(monitor.preset === "high", `preset ${monitor.preset} != high`);
  return "30 windows at 10 ms stay high";
});

check("sustained miss steps high -> medium -> low, then stops", () => {
  const monitor = new FrameMonitor({ budget: BUDGET, windowSize: 4, degradeAfter: 2 });
  assert(feed(monitor, OVER_MS, 4)?.degraded === false, "one window must not degrade");
  const medium = feed(monitor, OVER_MS, 4);
  assert(medium?.degraded === true && medium.preset === "medium", "second window must step to medium");
  feed(monitor, OVER_MS, 4);
  const low = feed(monitor, OVER_MS, 4);
  assert(low?.degraded === true && low.preset === "low", "fourth window must step to low");
  for (let i = 0; i < 4; i += 1) {
    const window = feed(monitor, OVER_MS, 4);
    assert(window?.degraded === false && window.preset === "low", "low is terminal");
  }
  return "2 consecutive windows per step; low terminal";
});

check("an in-budget window resets the miss counter", () => {
  const monitor = new FrameMonitor({ budget: BUDGET, windowSize: 4, degradeAfter: 2 });
  feed(monitor, OVER_MS, 4);
  assert(feed(monitor, GOOD_MS, 4)?.degraded === false, "good window must not degrade");
  assert(feed(monitor, OVER_MS, 4)?.degraded === false, "one miss after a reset is not two");
  assert(feed(monitor, OVER_MS, 4)?.degraded === true, "two misses after a reset must step");
  return "no punishment for an old miss";
});

check("stalls and invalid samples carry no evidence", () => {
  const monitor = new FrameMonitor({ budget: BUDGET, windowSize: 4 });
  for (let i = 0; i < 20; i += 1) {
    assert(monitor.push(FRAME_SAMPLE_STALL_MS + 1) === null, "stall must be dropped");
    assert(monitor.push(Number.NaN) === null, "NaN must be dropped");
    assert(monitor.push(-1) === null, "negative must be dropped");
  }
  assert(monitor.stats === null, "no window may close on invalid samples");
  assert(monitor.preset === "high", "invalid evidence must not spend quality");
  return "20 stalls + invalid samples: no window, no degrade";
});

check("preset order", () => {
  assert(lowerQualityPreset("high") === "medium", "high -> medium");
  assert(lowerQualityPreset("medium") === "low", "medium -> low");
  assert(lowerQualityPreset("low") === null, "low is terminal");
  return "high -> medium -> low -> null";
});

check("runtime quality writer (high/medium/low)", () => {
  const high = stubTarget();
  applyRuntimeQuality(high, QUALITY_PRESETS.high, 3);
  assert(high.ratio === 2, `high ratio ${high.ratio} != 2`);
  assert(high.shadowMap.enabled && high.shadowMap.type === THREE.PCFSoftShadowMap, "high must use soft shadows");
  assert(high.shadowMap.needsUpdate, "shadow mode change must flag needsUpdate");

  const medium = stubTarget();
  applyRuntimeQuality(medium, QUALITY_PRESETS.medium, 3);
  assert(medium.ratio === 1.5, `medium ratio ${medium.ratio} != 1.5`);
  assert(medium.shadowMap.type === THREE.PCFShadowMap, "medium must use PCF shadows");

  const low = stubTarget();
  applyRuntimeQuality(low, QUALITY_PRESETS.low, 2);
  assert(low.ratio === 1, `low ratio ${low.ratio} != 1`);
  assert(!low.shadowMap.enabled, "low must disable shadow maps");
  return "ratios 2/1.5/1; soft/PCF/off; needsUpdate set";
});

check("overlay projection", () => {
  const stats = summarizeFrames([GOOD_MS, GOOD_MS, GOOD_MS, OVER_MS], FRAME_BUDGET_MS);
  const counters = { drawCalls: 128, triangles: 4096, geometries: 34, textures: 12 };
  const text = formatFrameBudget(stats, "medium", counters);
  assert(text.includes("frame budget 16.7 ms"), `missing budget: ${text}`);
  assert(text.includes("p95"), "missing p95");
  assert(text.includes("over"), "missing over count");
  assert(text.includes("spikes"), "missing spike count");
  assert(text.includes("calls 128"), "missing draw calls (#APEX-43)");
  assert(text.includes("tris 4096"), "missing triangle count (#APEX-13 AC)");
  assert(text.includes("geo 34"), "missing geometry count (#APEX-43)");
  assert(text.includes("tex 12"), "missing texture count (#APEX-43)");
  assert(text.includes("medium"), "missing preset");
  const attrs = frameBudgetAttributes(stats, "medium", counters);
  assert(attrs["data-frame-budget"] === "over", "attributes must flag the window");
  assert(attrs["data-preset"] === "medium", "attributes must name the preset");
  assert(attrs["data-draw-calls"] === "128", "attributes must report draw calls");
  assert(attrs["data-triangles"] === "4096", "attributes must report triangles (#APEX-13 AC)");
  assert(attrs["data-memory-geometries"] === "34", "attributes must report geometries");
  assert(attrs["data-memory-textures"] === "12", "attributes must report textures");
  return text;
});

check("spike tail rule (2x budget, max 1% of frames)", () => {
  assert(spikeBudgetMs(10) === 20, "a spike is 2x the effective budget");
  const atLimit = summarizeFrames([...Array(99).fill(GOOD_MS), 60], FRAME_BUDGET_MS);
  assert(atLimit.spikes === 1, `expected 1 spike, got ${atLimit.spikes}`);
  assert(atLimit.spikeRatio <= MAX_SPIKE_RATIO, "exactly 1% must pass");
  assert(withinSpikeBudget(atLimit), "1% of frames may spike");

  const overLimit = summarizeFrames([...Array(98).fill(GOOD_MS), 60, 60], FRAME_BUDGET_MS);
  assert(overLimit.spikes === 2, `expected 2 spikes, got ${overLimit.spikes}`);
  assert(!withinSpikeBudget(overLimit), "2% of frames must fail");

  // The exact blind spot #APEX-44 names: a p95 inside budget with a 3% tail.
  const tail = summarizeFrames([...Array(97).fill(GOOD_MS), 60, 60, 60], FRAME_BUDGET_MS);
  assert(tail.ok, `p95 must still pass: ${tail.p95}`);
  assert(!withinSpikeBudget(tail), "the spike bound must catch a passing p95");
  return `spikes ${tail.spikes}/${tail.samples}; p95 ${tail.p95.toFixed(1)} ms inside budget, tail rejected`;
});

check("one runtime-quality writer, wired boot + adaptation", () => {
  const source = readFileSync(new URL("../src/engine/renderer.ts", import.meta.url), "utf8");
  const calls = source.match(/applyRuntimeQuality\(/g) ?? [];
  assert(calls.length === 3, `expected 1 definition + 2 calls, found ${calls.length}`);
  const boot = source.indexOf("applyRuntimeQuality(");
  const helper = source.indexOf("export function applyRuntimeQuality");
  assert(helper > -1 && boot > helper, "the boot path must call the helper");
  return "1 definition + boot call + setQuality call";
});

check("main.ts wiring", () => {
  const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
  const required: Array<[RegExp, string]> = [
    [/FRAME_BUDGET_MS/, "frame budget target"],
    [/new FrameMonitor\(/, "monitor construction"],
    [/mountFrameOverlay\(/, "overlay mount"],
    [/frameMonitor\.push\(/, "per-frame sampling"],
    [/renderer\.setQuality\?\.\(/, "degraded preset applied"],
    [/apexFrameBudget\s*=/, "evidence handle"],
    [/data-quality/, "observable preset"],
    [/params\.get\("perf"\)/, "?perf=1 boot flag"],
    [/event\.code !== "F3"/, "F3 toggle"],
    [/frameOverlay\.update\(window\.stats, window\.preset, rendererCounters\(\)\)/, "counters painted"],
    [/renderer\.info/, "renderer counters source"],
    [/get counters\(\)/, "counters on the evidence handle"],
  ];
  for (const [pattern, label] of required) {
    assert(pattern.test(main), `main.ts is missing ${label}`);
  }
  return `${required.length} wiring seams present`;
});

if (failed) {
  console.error(`\n#APEX-13 frame-budget probe FAILED (${checks.length} passed, see above).`);
  process.exit(1);
}

console.log(JSON.stringify({ ok: true, ticket: "APEX-13", checks: checks.length }, null, 2));
for (const { name, detail } of checks) console.log(`PASS ${name}: ${detail}`);
