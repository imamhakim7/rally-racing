# APEX-41 — QA verification

Verdict: **PASS** — all three acceptance criteria verified on the merged tree.

- Ticket: #APEX-41 (bug blocking #APEX-29)
- Tree verified: `a91c585` = `origin/main` (squash of PR #39,
  `fix/APEX-41-foliage-triangle-budget`), which is the tip of this worktree's
  branch `fix/APEX-41-apex-29-foliage-has-no`.
- PR state at verification: **merged** (`pr_state: merged`, `merged_at`
  2026-12-04T05:35Z). The lead's note said "open PR"; by the time this run
  started the platform had already merged #39. The fix under test is therefore
  exactly what shipped to `main`, and this is a post-merge gate run.
- Environment: local build of the merged tree served on `127.0.0.1`
  (headless Chromium / SwiftShader WebGL2) — staging-class, never production.

## Acceptance → evidence

| AC | Verdict | Evidence |
| --- | --- | --- |
| **AC1** one budget check covers instances, draw calls AND triangles, plus the combined nature budget; the stage builder invokes it | pass | `src/stage/budget.ts` `checkNatureBudget` checks foliage instances (`maxInstances` 3000) / draw calls (3) / triangles (16 000) and the combined `terrain+foliage` triangles/draw calls; `src/stage/world.ts:95` calls it fail-closed before any geometry. Mutation removed the call → `tests/stage-nature-budget.test.ts` 2 failures and the QA probe fixture started building (`APEX-41-teeth.txt`). |
| **AC2** no shipped stage exceeds the combined nature budget; `alpine-forest` inside the cap after the fix | pass | Probe `APEX-41-nature-budget.txt`: all 6 stages pass; `alpine-forest` combined **15 642 / 16 000** (foliage 8 978 + terrain 6 664), was 24 994 pre-fix. Browser measurement of the **actual scene geometry** agrees exactly at midday and dusk, no console/page errors (`APEX-41-browser-budget.json`). |
| **AC3** teeth: an over-budget fixture is rejected by the builder's own check, and removing the check makes it build | pass | Independent QA proving test + mutation in `APEX-41-teeth.txt`: density-1.6 fixture (foliage 14 366 under its own ceiling, combined 21 030) → `checkFoliageBudget` true, `checkNatureBudget` false, `buildStageWorld` throws; with the builder call removed the fixture builds. |

## Gate evidence

- `bun run typecheck` → clean (`APEX-41-typecheck.txt`)
- `bun run test` → **501 passed / 501** (`APEX-41-tests.txt`)
- `bun run build` → green (`APEX-41-build.txt`)
- `bun scripts/qa-apex29-nature-budget.ts` → exit 0, "all 6 stages within the
  nature budget (midday and dusk agree)" (`APEX-41-nature-budget.txt`)
- Independent browser probe `scripts/qa-apex41-browser.mjs` → exit 0
  (`APEX-41-browser-budget.json`)

## Per-stage combined cost (measured on the built scene)

| Stage | Foliage t | Terrain t | Combined t / 16 000 | Combined draws / 4 | midday == dusk |
| --- | ---: | ---: | ---: | ---: | --- |
| alpine-forest | 8 978 | 6 664 | **15 642** | 4 | yes |
| canyon-sprint | 4 444 | 4 368 | 8 812 | 3 | yes |
| coastal-cliffs | 4 616 | 6 076 | 10 692 | 3 | yes |
| desert-dunes | 6 440 | 3 976 | 10 416 | 3 | yes |
| mountain-pass | 5 860 | 5 684 | 11 544 | 3 | yes |
| valley-rally | 6 504 | 3 528 | 10 032 | 3 | yes |

The browser numbers are counted from the real `InstancedMesh` / `Mesh` geometry
(instance-aware), and equal the pure `foliageStats`/`terrainStats` for every
stage — so the pre-flight predicate cannot disagree with what is rendered.

## Regression / boundary notes

- Instance caps are retained (not replaced): `FOLIAGE_BUDGET.maxInstances`
  3000, `maxInstancesPerSpecies` 1200, `maxDrawCalls` 3. `planFoliage` enforces
  the total cap; `foliageStats` measures the same plan, so check and build
  cannot drift.
- Budgets are single-sourced: `NATURE_BUDGET.maxTriangles` and
  `FOLIAGE_BUDGET.maxTriangles` both read `TERRAIN_BUDGET.maxTriangles` (16 000).
- Boundary: `alpine-forest` sits exactly at the draw-call cap (4) and 358
  triangles under the triangle cap — legal (`>` not `>=`), verified by the probe.
- 2 tests are conditionally skipped in `tests/cache-headers.test.ts` when
  `dist/` is absent; after the build they run, giving 501/501. Deterministic,
  not flaky.

## Residual risk

- `checkNatureBudget` re-states the foliage layer caps inline instead of calling
  `checkFoliageBudget`; both read the same `FOLIAGE_BUDGET`, so they cannot drift
  today, but a future edit to one predicate alone would not be caught by the
  other. Non-blocking (DRY nit).
- The `?race=` browser path builds the world through `buildStageWorld`, so the
  fail-closed check is exercised live; no production/staging deploy was touched
  (per gate policy).
