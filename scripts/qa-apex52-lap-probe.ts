/**
 * #APEX-52 QA — end-to-end lap-crossing probe.
 *
 * Verifies whether a car that drives three laps can actually complete a multi-lap
 * run. It uses:
 *   - the real bundled circuit + StageWorld gates (this branch),
 *   - the real RaceController lap state machine (this branch),
 *   - the real in-world GateCrossingDetector (#APEX-46), extracted from its
 *     commit so the probe stays self-contained without vendoring the module.
 *
 * Run: bun scripts/qa-apex52-lap-probe.ts
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { StageLibrary } from "../src/stage/library";
import { sampleSpline } from "../src/stage/spline";
import { buildStageWorld } from "../src/stage/world";
import { toStageDefinition } from "../src/stage/race-adapter";
import { RaceController } from "../src/race/race";

const APEX46_COMMIT = "80ec9c9";
const tmpDir = "/tmp/opencode/apex52-probe";
mkdirSync(tmpDir, { recursive: true });
const detectorPath = join(tmpDir, "gate-crossing.ts");
writeFileSync(detectorPath, execFileSync("git", ["show", `${APEX46_COMMIT}:src/race/gate-crossing.ts`], { encoding: "utf8" }));
interface ProbeRaceGate {
  id: string;
  x: number;
  z: number;
  heading: number;
  width: number;
}
const { GateCrossingDetector } = (await import(detectorPath)) as {
  GateCrossingDetector: new (gates: readonly ProbeRaceGate[]) => {
    update(position: { x: number; z: number } | null): string[];
  };
};

const library = new StageLibrary();
const circuit = library.load("alpine-forest");
const world = buildStageWorld(circuit);
const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
const stage = toStageDefinition(circuit, spline.length);

console.log(`circuit=${circuit.id} length=${spline.length.toFixed(0)}m laps=${stage.laps}`);
console.log("gates:", world.gates.map((g) => `${g.id}@t${g.t.toFixed(2)}`).join(" "));

const detector = new GateCrossingDetector(
  world.gates.map((g) => ({ id: g.id, x: g.position.x, z: g.position.z, heading: g.heading, width: g.width })),
);
const controller = new RaceController();
controller.startStage(stage);
for (let i = 0; i < 200; i += 1) controller.update(1 / 60); // skip countdown

const finishCrossings: number[] = [];
const stepsPerLap = Math.round(spline.count / 4);
const totalSteps = stepsPerLap * 3;
for (let step = 0; step <= totalSteps; step += 1) {
  const t = (step / stepsPerLap) % 1;
  const p = spline.sampleAtT(t).position;
  for (const id of detector.update({ x: p.x, z: p.z })) {
    if (id === stage.finishId) finishCrossings.push(step);
    controller.crossGate(id);
  }
}
console.log(`steps simulated: ${totalSteps} (~3 laps)`);
console.log("finish-crossing steps:", JSON.stringify(finishCrossings));
console.log(`controller phase=${controller.phase} currentLap=${controller.currentLap}/${controller.totalLaps} completedLaps=${controller.completedLaps}`);
console.log(`controller result=${controller.result ? JSON.stringify({ laps: controller.result.laps, lapTimes: controller.result.lapTimes?.length }) : "null"}`);

if (finishCrossings.length < stage.laps) {
  console.log(`\nFAIL: a car driving ${stage.laps} laps crossed the finish ${finishCrossings.length}x; the run can never finish.`);
  process.exitCode = 1;
} else {
  console.log("\nPASS: the finish re-fires each lap and the run finishes.");
}
