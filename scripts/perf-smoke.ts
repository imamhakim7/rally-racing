// Deterministic performance smoke (#APEX-16).
//
//   bun scripts/perf-smoke.ts [--seed=7] [--stage=<id>] [--steps=0]
//
// Measures the **per-frame simulation cost** through the seeded headless harness
// (#APEX-9): for every shipped stage it steps the CPU race at the fixed 1/60 s
// cadence and times each step. Because the simulation is a pure function of
// (stage, seed, dt), the *work* is deterministic — only wall-clock timing varies,
// so the gate carries margin and does not chase noise.
//
// It fails closed when a stage's p95 step cost exceeds the frame budget (half of
// the 60 fps frame, reserved for simulation in `src/engine/frame-budget.ts`), when
// more than 1% of steps cost over twice the budget (the #APEX-44 tail rule, which
// a p95 inside budget does not bound), or when two seeded runs disagree. Writes docs/evidence/APEX-16-perf-smoke.{json,txt}.
//
// No GPU, no network, no wall clock in the simulation — this is the CI budget gate.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { StageLibrary } from "../src/stage/library";
import { simulateRace } from "../src/ai/race";
import {
  FRAME_BUDGET_MS,
  summarizeFrames,
  withinSpikeBudget,
  type FrameStats,
} from "../src/engine/frame-budget";

function arg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const hit = process.argv.slice(2).find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
}

const seed = Number.parseInt(arg("seed") ?? "7", 10);
const onlyStage = arg("stage");
const maxSteps = Number.parseInt(arg("steps") ?? "0", 10);
const outPrefix = resolve(process.cwd(), "docs/evidence/APEX-16-perf-smoke");

/**
 * Half of the 60 fps frame, reserved for the simulation step. Everything else in
 * a frame (scene update, render, HUD) has the other half; a simulation that blows
 * this budget cannot hold 60 fps. The linear-margin below absorbs CI noise.
 */
const SIMULATION_BUDGET_MS = FRAME_BUDGET_MS / 2; // ~8.33 ms

const library = new StageLibrary();
const stages = library.list().filter((s) => !onlyStage || s.id === onlyStage);
if (stages.length === 0) {
  console.error(`no stages match --stage=${onlyStage}`);
  process.exit(1);
}

interface StagePerf {
  stage: string;
  steps: number;
  finishOrder: string[];
  stats: FrameStats;
  ok: boolean;
}

/** Time every fixed step of one seeded race; returns the step durations (ms). */
function timeRace(stageId: string): { samples: number[]; steps: number; finishOrder: string[] } {
  const circuit = library.load(stageId);
  const samples: number[] = [];
  let steps = 0;
  let last = performance.now();
  const result = simulateRace(circuit, {
    seed,
    sampleEvery: 1,
    // `maxSteps` (if set) caps the run; 0/NaN means "race to the finish".
    maxSeconds: maxSteps > 0 ? maxSteps / 60 : undefined,
    onStep: () => {
      const now = performance.now();
      samples.push(now - last);
      last = now;
      steps += 1;
    },
  });
  return { samples, steps, finishOrder: result.finishOrder };
}

const report: StagePerf[] = [];
let allOk = true;
let deterministic = true;

for (const stage of stages) {
  const a = timeRace(stage.id);
  const b = timeRace(stage.id);
  const runMatches = a.finishOrder.join(">") === b.finishOrder.join(">");
  deterministic = deterministic && runMatches;

  // The measured samples come from the first run; the second only proves the
  // seeded sim (the *work*) is deterministic.
  const stats = summarizeFrames(a.samples, SIMULATION_BUDGET_MS);
  // Both bounds: the representative frame (p95) and the tail (#APEX-44).
  const ok = stats.ok && withinSpikeBudget(stats) && runMatches;
  allOk = allOk && ok;
  report.push({
    stage: stage.id,
    steps: a.steps,
    finishOrder: a.finishOrder,
    stats,
    ok,
  });
}

const totalSamples = report.reduce((n, r) => n + r.stats.samples, 0);
const worst = report.reduce(
  (bad, r) => (r.stats.p95 > (bad?.stats.p95 ?? -Infinity) ? r : bad),
  report[0],
);
const ok = allOk && deterministic;

const summary = {
  ok,
  generatedAt: new Date().toISOString(),
  seed,
  budgetMs: SIMULATION_BUDGET_MS,
  frameBudgetMs: FRAME_BUDGET_MS,
  deterministic,
  totalSteps: report.reduce((n, r) => n + r.steps, 0),
  totalSamples,
  worstStage: worst?.stage ?? null,
  worstP95Ms: worst ? Number(worst.stats.p95.toFixed(4)) : null,
  maxSpikeRatio: report.reduce((bad, r) => Math.max(bad, r.stats.spikeRatio), 0),
  stages: report,
};

const lines: string[] = [];
lines.push(`performance smoke (#APEX-16) — seed ${seed}`);
lines.push(`frame budget ${FRAME_BUDGET_MS.toFixed(3)}ms, simulation budget ${SIMULATION_BUDGET_MS.toFixed(3)}ms (p95)`);
lines.push(`deterministic: ${deterministic}`);
lines.push("");
lines.push("stage                 steps    p50ms     p95ms     maxms   over  spikes  verdict");
for (const r of report) {
  const s = r.stats;
  lines.push(
    `${r.stage.padEnd(20)} ${String(r.steps).padStart(7)}  ${s.p50.toFixed(4).padStart(8)}  ${s.p95.toFixed(4).padStart(8)}  ${s.max.toFixed(4).padStart(8)}  ${String(s.overBudget).padStart(4)}  ${(s.spikeRatio * 100).toFixed(2).padStart(6)}%  ${r.ok ? "ok" : "FAIL"}`,
  );
}
lines.push("");
lines.push(
  `worst p95 ${summary.worstP95Ms ?? "n/a"}ms on ${summary.worstStage ?? "n/a"} across ${totalSamples} steps; max spikes ${(summary.maxSpikeRatio * 100).toFixed(2)}% (limit 1%)`,
);
lines.push(ok ? "PASS" : "FAIL");

mkdirSync(resolve(process.cwd(), "docs/evidence"), { recursive: true });
writeFileSync(`${outPrefix}.json`, `${JSON.stringify(summary, null, 2)}\n`);
writeFileSync(`${outPrefix}.txt`, `${lines.join("\n")}\n`);
console.log(lines.join("\n"));
if (!ok) process.exitCode = 1;
