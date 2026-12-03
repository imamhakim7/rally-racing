/**
 * QA budget probe for #APEX-29 AC4: per shipped stage, report foliage draw
 * calls / instances / triangles, terrain cost and the COMBINED nature cost, and
 * exit non-zero if any stage exceeds the documented budget.
 *
 * #APEX-41: the first version of this probe (on the failed #APEX-29 gate) showed
 * `alpine-forest` at 24,994 combined triangles against a 16,000 stage budget while
 * `checkFoliageBudget` returned true — the layer only counted instances. The fix
 * adds the triangle ceiling and the one combined predicate this probe now calls.
 */
import { StageLibrary } from "../src/stage/library";
import { sampleSpline } from "../src/stage/spline";
import { TERRAIN_BUDGET } from "../src/stage/terrain";
import { FOLIAGE_BUDGET, checkFoliageBudget } from "../src/stage/foliage";
import { NATURE_BUDGET, checkNatureBudget } from "../src/stage/budget";
import { skyState } from "../src/stage/sky";

const library = new StageLibrary();
let ok = true;

const rows = library.list().map((entry) => {
  const c = library.load(entry.id);
  const spline = sampleSpline(c.spline, c.road.sampleStep);
  const midday = checkNatureBudget(c, spline, "midday");
  const dusk = checkNatureBudget(c, spline, "dusk");
  const sameAtDusk = JSON.stringify(midday.combined) === JSON.stringify(dusk.combined);
  const stageOk = midday.ok && dusk.ok && sameAtDusk;
  if (!stageOk) ok = false;
  return {
    id: c.id,
    biome: c.biome,
    weather: c.weather,
    foliage: { ...midday.foliage, budgetOk: checkFoliageBudget(midday.foliage) },
    terrain: midday.terrain,
    combined: midday.combined,
    budgets: midday.limits,
    middayOk: midday.ok,
    duskOk: dusk.ok,
    sameAtDusk,
    violations: [...midday.violations, ...dusk.violations],
  };
});

const sky = {
  midday: skyState("midday", "clear"),
  dusk: skyState("dusk", "clear"),
  rain: skyState("midday", "rain"),
  fog: skyState("midday", "fog"),
};

console.log(
  JSON.stringify(
    {
      budgets: { terrain: TERRAIN_BUDGET, foliage: FOLIAGE_BUDGET, nature: NATURE_BUDGET },
      stages: rows,
      sky,
    },
    null,
    2,
  ),
);

const worst = rows.reduce((a, b) =>
  a.combined.triangles >= b.combined.triangles ? a : b,
);
console.log(
  `worst combined: ${worst.id} ${worst.combined.triangles}/${NATURE_BUDGET.maxTriangles} triangles, ` +
    `${worst.combined.drawCalls}/${NATURE_BUDGET.maxDrawCalls} draw calls`,
);

if (!ok) {
  console.error(`OVER BUDGET: ${rows.filter((r) => !r.middayOk || !r.duskOk || !r.sameAtDusk).map((r) => r.id).join(", ")}`);
  process.exit(1);
}
console.log(`RESULT: all ${rows.length} stages within the nature budget (midday and dusk agree)`);
