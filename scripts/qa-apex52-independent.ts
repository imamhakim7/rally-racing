/**
 * #APEX-52 QA — independent verification harness (does not reuse the committed
 * tests). Loads every bundled circuit, re-samples it independently, builds the
 * real StageWorld (three.js) and drives the real RaceController.
 *
 * Run: bun scripts/qa-apex52-independent.ts
 */
import { StageLibrary } from "../src/stage/library";
import { sampleSpline } from "../src/stage/spline";
import { buildStageWorld } from "../src/stage/world";
import { toStageDefinition } from "../src/stage/race-adapter";
import { RaceController } from "../src/race/race";
import { createDemoStage } from "../src/race/stage";

const TARGET = 1500;
let failures = 0;
const check = (ok: boolean, label: string, detail = ""): void => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? " — " + detail : ""}`);
};

const library = new StageLibrary();
const stages = library.list().map((e) => library.load(e.id));
check(stages.length >= 6, "at least 6 bundled circuits", String(stages.length));

console.log("\n=== AC1/AC2/AC4: closed loop, target length, no gaps ===");
for (const circuit of stages) {
  const coarse = sampleSpline(circuit.spline, circuit.road.sampleStep);
  const fine = sampleSpline(circuit.spline, Math.max(0.5, circuit.road.sampleStep / 4));

  // AC2: length at the authored sample step AND at a 4x finer step must both
  // meet target (proves the length is geometry, not a sampling artefact).
  check(circuit.spline.closed === true, `${circuit.id}: spline.closed`, String(circuit.spline.closed));
  check(coarse.length >= TARGET, `${circuit.id}: length @${circuit.road.sampleStep}m >= ${TARGET}`, coarse.length.toFixed(1));
  check(fine.length >= TARGET, `${circuit.id}: length @fine >= ${TARGET}`, fine.length.toFixed(1));
  check(
    Math.abs(fine.length - coarse.length) <= 5,
    `${circuit.id}: length stable across sample rates (<5m delta)`,
    `delta=${Math.abs(fine.length - coarse.length).toFixed(2)}`,
  );

  // AC1: seam closes.
  const s0 = fine.sampleAtT(0).position;
  const s1 = fine.sampleAtT(1).position;
  const seamGap = Math.hypot(s1.x - s0.x, s1.y - s0.y, s1.z - s0.z);
  check(seamGap <= 0.01, `${circuit.id}: seam gap <= 1cm`, `${seamGap.toFixed(5)}m`);

  // AC1: authored start lies on the loop (within the validator's 1.5m tolerance).
  const startGap = Math.hypot(circuit.start.position[0] - s0.x, circuit.start.position[2] - s0.z);
  check(startGap <= 1.5, `${circuit.id}: start on centreline`, `${startGap.toFixed(4)}m`);

  // AC4: monotonic distance, no step > 2*sampleStep, no NaN.
  let monotonic = true;
  let maxStep = 0;
  let nan = false;
  for (let i = 0; i < coarse.count; i += 1) {
    const d = coarse.distances[i]!;
    if (!Number.isFinite(d)) nan = true;
    if (i > 0) {
      const delta = d - coarse.distances[i - 1]!;
      if (delta <= 0) monotonic = false;
      maxStep = Math.max(maxStep, delta);
    }
  }
  check(monotonic && !nan, `${circuit.id}: distances monotonic, no NaN`);
  check(maxStep <= circuit.road.sampleStep * 2 + 1e-3, `${circuit.id}: max step <= 2x sampleStep`, maxStep.toFixed(3));

  // AC4: no dead end / teleport — heading is continuous at the seam (the
  // one-sided seam tangents must not be ~opposite, which would be a cusp).
  const tBefore = fine.sampleAtT(1 - 1e-4).tangent;
  const tAt = fine.sampleAtT(0).tangent;
  const dot = tBefore.x * tAt.x + tBefore.y * tAt.y + tBefore.z * tAt.z;
  check(dot > 0.5, `${circuit.id}: seam tangent continuous (no cusp)`, `dot=${dot.toFixed(4)}`);
}

console.log("\n=== AC1: real built world — finish gate coincides with the start line ===");
for (const circuit of stages) {
  const world = buildStageWorld(circuit);
  const finish = world.gates.find((g) => g.kind === "finish")!;
  const startFrame = sampleSpline(circuit.spline, circuit.road.sampleStep).sampleAtT(0);
  const gap = Math.hypot(finish.position.x - startFrame.position.x, finish.position.z - startFrame.position.z);
  check(gap <= 0.01, `${circuit.id}: finish gate == start line world x/z`, `${gap.toFixed(5)}m`);
  check(finish.t === 0 || finish.t === 1, `${circuit.id}: finish.t is the seam`, `t=${finish.t}`);
}

console.log("\n=== AC3/AC5: RaceController lap semantics (real circuit definition) ===");
function advance(c: RaceController, seconds: number): void {
  let remaining = seconds;
  while (remaining > 1e-9) {
    const dt = Math.min(1 / 60, remaining);
    c.update(dt);
    remaining -= dt;
  }
}
function raceLap(c: RaceController, per = 1): void {
  for (const cp of c.stage!.checkpoints) {
    advance(c, per);
    c.crossGate(cp.id);
  }
  advance(c, per);
  c.crossGate(c.stage!.finishId);
}
{
  const circuit = stages[0]!;
  const stage = toStageDefinition(circuit, 1700);
  check(stage.laps === 3, "closed circuit defaults to 3 laps", String(stage.laps));
  const c = new RaceController();
  c.startStage(stage);
  advance(c, stage.countdownSeconds);
  check(c.currentLap === 1 && c.completedLaps === 0, "starts on lap 1 / 0 completed");

  raceLap(c);
  check(c.phase === "racing" && c.currentLap === 2 && c.completedLaps === 1, "first line crossing -> lap 2, 1 completed", `phase=${c.phase} lap=${c.currentLap}`);
  check(c.nextCheckpoint?.id === stage.checkpoints[0]!.id, "next checkpoint reset to first gate", String(c.nextCheckpoint?.id));
  check(c.progressRatio === 0, "progress reset to 0 after the line", String(c.progressRatio));

  raceLap(c);
  check(c.phase === "racing" && c.currentLap === 3, "second crossing -> lap 3 (run continues)");

  raceLap(c);
  check(c.phase === "finished", "third crossing finishes the run", c.phase);
  check(c.result?.laps === 3 && c.result?.lapTimes?.length === 3, "result records 3 laps + 3 lap times");

  // AC5: single-lap stage finishes on the first crossing.
  const single = new RaceController();
  const singleStage = createDemoStage();
  single.startStage(singleStage);
  advance(single, singleStage.countdownSeconds);
  raceLap(single);
  check(
    single.totalLaps === 1 && single.phase === "finished" && single.currentLap === 1,
    "single-lap stage still finishes on first crossing",
    `laps=${single.totalLaps} phase=${single.phase}`,
  );
}

console.log(`\n${failures === 0 ? "ALL INDEPENDENT CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
process.exitCode = failures === 0 ? 0 : 1;
