# APEX-110 — Procedural instancing for stage props (rocks, fence posts, debris) — with impostor LOD

## Problem

`src/stage/foliage.ts` (#APEX-29) proved the deterministic `InstancedMesh` scatter
pattern: one `InstancedMesh` per species, seeded placement raycast onto the built
terrain, so a dressed stage costs 1–3 draw calls instead of one per tree. Stage
props — rocks/boulders, fence posts, tyre stacks, roadside barriers and road debris —
have no equivalent layer: a dressed stage would pay a draw call *per prop*. This
ticket generalises the foliage pattern into a reusable scatter system, puts the five
prop classes behind it (one `InstancedMesh` per class), and adds distance impostors
(a baked billboard swap) so far props stop paying their full triangle cost.

## Goal

- Generalise the deterministic scatter core out of `foliage.ts` into a shared module
  (`src/stage/scatter.ts`), reused unchanged by both foliage and props.
- One `InstancedMesh` per prop class (5 classes → 5 draw calls) regardless of count.
- Seeded, pure placement on the built terrain with **guaranteed racing-line
  clearance** (nothing ever on the road).
- Distance impostors beyond an aaa-config distance knob; no pop-in in the fixed-camera
  screenshot set.
- Land behind an aaa-config tier flag with a **low-tier fallback** (props off = today's
  main, pixel-identical).

## Design

### Data model (`types.ts`, `schema.ts`, `validate.ts`)

- `PROP_CLASSES = ["rock", "fencePost", "tyreStack", "barrier", "debris"]`.
- `PropsDef { seed: number; density: number }` — optional in the stage document,
  defaulted from the terrain seed (like `foliage`), so a stage that omits it still
  scatters the same props on every load. Density clamped to `[0, 2]` so a bare stage
  can set `0`.
- `StageCircuit.props` added (always present after validation).

### Scatter system (`scatter.ts`, `props.ts`, `foliage.ts`)

- `scatter.ts` owns the deterministic PRNG (`mulberry32`), the unit-primitive
  normalisation (`unitPrimitive`) and the terrain ground sampler (single reused
  raycaster dropping an instance onto the **rendered** terrain mesh). `foliage.ts`
  imports these same functions — the PRNG/geometry byte-for-byte unchanged — so the
  deterministic screenshot contract is preserved.
- `props.ts` mirrors the foliage plan/stats split: `planProps`, `propsStats` (pure,
  allocates nothing), `buildProps` (allocates), `checkPropsBudget` — one capacity plan
  so the pre-flight budget check and the built layer cannot disagree (#APEX-41 rule).
- `PROPS_STYLE` is a lookup table (never a code branch) with per-class `clearance`
  (metres of shoulder beyond the road edge) and `per100m` density.

### Clearance rule (racing line)

Every instance is placed at a lateral offset
`≥ roadHalf + class.clearance` and `≤ terrain.corridorWidth`, raycast onto the terrain,
so the racing line (the centreline/road) is guaranteed clear. `barrier`/`fencePost`
sit at the roadside; `rock`/`debris`/`tyreStack` further out.

### Impostor LOD

- aaa-config knobs: `propInstancing` (`boolean`) and `propImpostorDistance`
  (`number`, metres; `0` = no impostor).
  - `low`: `propInstancing: false`, distance `0` → **off-state = today's main**.
  - `medium`: `propInstancing: true`, distance `0` → one `InstancedMesh` per class.
  - `high`: `propInstancing: true`, distance `140` → adds a baked billboard mesh per
    class for instances further than the distance.
- The billboard is a camera-facing unit quad (2 triangles, the class's diffuse
  colour). `buildProps` materialises one full-geometry `InstancedMesh` per class and
  (at `high`) one billboard `InstancedMesh` per class; `updateLOD(camera)` partitions
  instances deterministically. `setTier` re-materialises in place so a runtime
  quality change (raise or step-down) does not reset the sim (drive-carry contract).

### Budget report

- `PROPS_BUDGET`: `maxInstancesPerClass`, `maxInstances`, `maxDrawCalls` (classes),
  `maxTriangles`.
- `propsStats` reports `instances` (naive per-prop draw calls), `classes`/`drawCalls`
  (instanced) and `reductionPct = (instances − classes) / instances × 100`.
- `checkNatureBudget` gains a `props` field + a `stage` roll-up (foliage + terrain +
  props) and `props` budget violations; `buildStageWorld` fails closed on a prop-budget
  breach before allocating. The draw-call reduction is asserted against the shipped
  stages in the QA probe.

## Acceptance criteria

- **AC1** seeded+pure: same seed ⇒ identical instance matrices (unit test); the racing
  line has guaranteed clearance (no prop on the road).
- **AC2** draw-call count for props drops ≥ 70% on mid tier, shown in the budget
  report (`propsStats.reductionPct ≥ 70` on every shipped stage).
- **AC3** impostor swap distance is an aaa-config knob; no pop-in regression in the
  fixed-seed/fixed-camera screenshot set (deterministic near/far partition).
- **AC4** AAA wave-2 standard: tier flags, frame-budget evidence (props QA probe +
  existing frame e2e), deterministic screenshot coverage (off-state = today's main).

## How to test

- `bun test tests/stage-props.test.ts tests/stage-nature-budget.test.ts tests/aaa-config.test.ts`
- `bun scripts/qa-apex110-props-budget.ts` — per-stage props draw-call reduction report,
  exits non-zero on any stage `< 70%` or over budget.
- `bun run build && bun run test:aaa` and `?quality=low` must stay pixel-identical to
  today's main (props off at low).

## Out of scope

- Real render-to-texture impostor baking (offscreen GL) — the billboard is a flat,
  camera-facing quad with the class colour; a true baked sprite is a later art pass.
- Authoring per-stage prop placement in JSON — placement is procedural from one seed.
