import { StageLibrary } from "../src/stage/library";
import { simulateRace } from "../src/ai/race";
import { createRaceVsCpuController } from "../src/race/raceVsCpu";

const library = new StageLibrary();
let pass = 0;
let fail = 0;
for (const entry of library.list()) {
  const circuit = library.load(entry.id);
  for (const tier of ["easy", "normal", "hard", "rally-legend"] as const) {
    for (const seed of [1, 7, 42, 1003]) {
      const oracle = simulateRace(circuit, { seed, tier });
      const controller = createRaceVsCpuController({
        circuit,
        tier,
        seed,
        gates: [],
        autopilot: { skill: 1.1, headStart: 30 },
      });
      controller.start();
      const dt = 1 / 60;
      for (let i = 0; i < Math.ceil(240 / dt); i += 1) {
        controller.update(dt);
        if (controller.drivers.every((d) => d.finished)) break;
      }
      const got = [...controller.drivers]
        .sort((a, b) => (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity))
        .map((d) => d.id);
      const want = oracle.finishOrder;
      const allFinish = controller.drivers.every((d) => d.finished);
      const same = JSON.stringify(got) === JSON.stringify(want);
      if (!same || !allFinish) fail += 1;
      else pass += 1;
      if (!same || !allFinish) {
        process.stdout.write(
          `FAIL ${entry.id} ${tier} s=${seed} all=${allFinish} got=[${got.join(" ")}] want=[${want.join(" ")}]\n`,
        );
      }
    }
  }
}
process.stdout.write(`\npass=${pass} fail=${fail}\n`);
