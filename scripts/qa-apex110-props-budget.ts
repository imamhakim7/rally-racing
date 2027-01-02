/**
 * QA budget probe for #APEX-110 AC2: per shipped stage, report the props
 * scatter's instance count, the instanced draw-call count and the draw-call
 * REDUCTION versus a naive one-mesh-per-prop baseline. Exits non-zero if any
 * stage's reduction drops below 70% (AC2) or the props layer exceeds its budget.
 */
import { StageLibrary } from "../src/stage/library";
import { sampleSpline } from "../src/stage/spline";
import { PROPS_BUDGET, checkPropsBudget, propsStats } from "../src/stage/props";
import { checkNatureBudget } from "../src/stage/budget";

const MIN_REDUCTION_PCT = 70;
const library = new StageLibrary();
let ok = true;

const rows = library.list().map((entry) => {
  const c = library.load(entry.id);
  const spline = sampleSpline(c.spline, c.road.sampleStep);
  const props = propsStats(c, spline);
  const budgetOk = checkPropsBudget(props);
  const nature = checkNatureBudget(c, spline, "midday");
  if (props.reductionPct < MIN_REDUCTION_PCT || !budgetOk || !nature.ok) ok = false;
  return {
    id: c.id,
    biome: c.biome,
    instances: props.instances,
    naiveDrawCalls: props.naiveDrawCalls,
    instancedDrawCalls: props.drawCalls,
    triangles: props.triangles,
    reductionPct: Number(props.reductionPct.toFixed(1)),
    budgetOk,
    natureOk: nature.ok,
  };
});

console.log(
  JSON.stringify(
    {
      budget: PROPS_BUDGET,
      minReductionPct: MIN_REDUCTION_PCT,
      stages: rows,
    },
    null,
    2,
  ),
);

const failing = rows.filter((r) => r.reductionPct < MIN_REDUCTION_PCT || !r.budgetOk || !r.natureOk);
if (failing.length > 0) {
  console.error(
    `BELOW ${MIN_REDUCTION_PCT}% OR OVER PROPS BUDGET: ${failing.map((r) => `${r.id} (${r.reductionPct}%)`).join(", ")}`,
  );
  process.exit(1);
}
console.log(
  `RESULT: all ${rows.length} stages reduce prop draw calls by ≥ ${MIN_REDUCTION_PCT}% and stay within the props budget`,
);
