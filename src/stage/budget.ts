/**
 * The combined nature budget (#APEX-41).
 *
 * #APEX-29 shipped foliage and terrain with separate ceilings and no combined
 * check, so `alpine-forest` dressed 18,330 foliage triangles on top of 6,664
 * terrain triangles — 24,994 in one stage, over the 16,000-triangle per-stage
 * frame budget — while `checkFoliageBudget` said "ok" because it only counted
 * instances. One predicate now measures both layers against the documented
 * budget, and `buildStageWorld` fails closed on it before allocating geometry.
 *
 * Geometry does not depend on the time of day, so the cost is invariant; the
 * report still carries the label because the epic measures at midday and dusk
 * and the two runs must agree.
 */
import { FOLIAGE_BUDGET, foliageStats } from "./foliage";
import { PROPS_BUDGET, checkPropsBudget, propsStats } from "./props";
import { TERRAIN_BUDGET, terrainStats } from "./terrain";
import type { SampledSpline } from "./spline";
import type { TimeOfDay } from "./sky";
import type { FoliageStats, PropStats, StageCircuit, TerrainStats } from "./types";

/**
 * The whole nature layer's ceilings: the documented per-stage frame budget. Read
 * from `TERRAIN_BUDGET` so a budget change moves both readers instead of leaving
 * a second copy behind (the #PLT-577 rule applied to content budgets).
 */
export const NATURE_BUDGET = {
  maxTriangles: TERRAIN_BUDGET.maxTriangles,
  maxDrawCalls: TERRAIN_BUDGET.maxDrawCalls,
} as const;

/** The result of checking a stage's foliage + terrain against both budgets. */
export interface NatureBudgetReport {
  ok: boolean;
  stageId: string;
  timeOfDay: TimeOfDay;
  foliage: FoliageStats;
  terrain: TerrainStats;
  /** #APEX-110: the instanced props layer (pure, "if enabled" cost). */
  props: PropStats;
  /** foliage + terrain only (the #APEX-41 nature budget). */
  combined: { triangles: number; drawCalls: number };
  /** foliage + terrain + props — the dressed stage draw/triangle cost. */
  stage: { triangles: number; drawCalls: number };
  limits: {
    maxTriangles: number;
    maxDrawCalls: number;
    foliageMaxTriangles: number;
    propsMaxTriangles: number;
    propsMaxDrawCalls: number;
  };
  violations: string[];
}

/**
 * Check a stage's foliage and terrain against the layer caps AND the combined
 * nature budget. Pure: it measures, it does not build. This is the ONE predicate
 * the builder, the tests and the QA probe call.
 */
export function checkNatureBudget(
  circuit: StageCircuit,
  spline: SampledSpline,
  timeOfDay: TimeOfDay = "midday",
): NatureBudgetReport {
  const foliage = foliageStats(circuit, spline);
  const terrain = terrainStats(circuit, spline);
  const props = propsStats(circuit, spline);
  const combined = {
    triangles: terrain.triangles + foliage.triangles,
    drawCalls: terrain.drawCalls + foliage.drawCalls,
  };
  const stage = {
    triangles: combined.triangles + props.triangles,
    drawCalls: combined.drawCalls + props.drawCalls,
  };

  const violations: string[] = [];
  if (foliage.instances > FOLIAGE_BUDGET.maxInstances) {
    violations.push(`foliage instances ${foliage.instances} > ${FOLIAGE_BUDGET.maxInstances}`);
  }
  if (foliage.drawCalls > FOLIAGE_BUDGET.maxDrawCalls) {
    violations.push(`foliage draw calls ${foliage.drawCalls} > ${FOLIAGE_BUDGET.maxDrawCalls}`);
  }
  if (foliage.triangles > FOLIAGE_BUDGET.maxTriangles) {
    violations.push(`foliage triangles ${foliage.triangles} > ${FOLIAGE_BUDGET.maxTriangles}`);
  }
  if (combined.triangles > NATURE_BUDGET.maxTriangles) {
    violations.push(
      `nature triangles ${combined.triangles} > ${NATURE_BUDGET.maxTriangles} ` +
        `(foliage ${foliage.triangles} + terrain ${terrain.triangles})`,
    );
  }
  if (combined.drawCalls > NATURE_BUDGET.maxDrawCalls) {
    violations.push(`nature draw calls ${combined.drawCalls} > ${NATURE_BUDGET.maxDrawCalls}`);
  }
  if (!checkPropsBudget(props)) {
    violations.push(
      `props budget exceeded (instances ${props.instances} / ${PROPS_BUDGET.maxInstances}, ` +
        `draw calls ${props.drawCalls} / ${PROPS_BUDGET.maxDrawCalls}, ` +
        `triangles ${props.triangles} / ${PROPS_BUDGET.maxTriangles})`,
    );
  }

  return {
    ok: violations.length === 0,
    stageId: circuit.id,
    timeOfDay,
    foliage,
    terrain,
    props,
    combined,
    stage,
    limits: {
      maxTriangles: NATURE_BUDGET.maxTriangles,
      maxDrawCalls: NATURE_BUDGET.maxDrawCalls,
      foliageMaxTriangles: FOLIAGE_BUDGET.maxTriangles,
      propsMaxTriangles: PROPS_BUDGET.maxTriangles,
      propsMaxDrawCalls: PROPS_BUDGET.maxDrawCalls,
    },
    violations,
  };
}
