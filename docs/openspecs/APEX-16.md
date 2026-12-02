# APEX-16 — End-to-end and performance smoke tests in CI

Epic: `2026-Q4-APEX-RALLY-APEX-05` — Performance, Compatibility & Delivery (see the
binding [epic architecture](../architecture/2026-Q4-APEX-RALLY-APEX-05.md)).

Depends on: **#APEX-15** (CI/CD + release pipeline, deployed) for the built, cache-correct
bundle the journey boots; **#APEX-3** (stage race loop, deployed) for the core journey's
phases and results; **#APEX-11** (menus/stage select, merged) for the stage cards the
journey drives. Builds on **#APEX-26** (browser smoke) — that gate asserts the *wiring*;
this ticket asserts the *journey* and the *budget*.

## Problem

The unit suite and the browser smoke check seams, but nothing walks **the core player
journey** end to end in a real browser: boot → select a stage → race → finish → results →
retry. A regression in any of those transitions (a broken stage card, a countdown that
never ends, a results table that never renders, a restart that keeps the old clock) ships
green. On top of that, nothing gates the **frame budget**: the epic's "60 fps at 1080p"
goal is aspirational until CI fails when the deterministic per-frame simulation cost
regresses. Both classes of failure are exactly what the epic calls out as "easy to miss
and expensive to debug".

## Goal

A deterministic, browser-level **core-journey** gate plus a deterministic
**performance-smoke** gate, both wired into CI with attached evidence:

1. **Core journey.** Boot the built bundle in headless Chromium and drive the whole
   journey through real DOM/keyboard interaction: `stage_select` → pick a card → Race →
   `countdown` → `racing` → cross the gates → `finished` → results table → **retry** back
   to `countdown`. Fail on any uncaught page/console error or a missing state.
2. **Performance smoke.** Measure the deterministic per-frame simulation cost through the
   seeded headless harness (#APEX-9) and fail when the frame budget is exceeded.
3. **Evidence.** A recorded Playwright trace + screenshot of the finishing results screen,
   and a performance-smoke report, uploaded as CI artifacts.

## Non-goals

- The frame-budget **overlay/instrumentation** and the optimisations that spend the budget
  (#APEX-13) — this ticket consumes the epic's `FrameBudget`/`FrameStats` contract and
  measures, it does not optimise.
- The increment **fix** itself (that is #APEX-13's "optimisation" half).
- Cross-engine compatibility (chromium/firefox/webkit) — that is #APEX-14/#APEX-26. This
  journey runs on Chromium (SwiftShader WebGL2) so it is a functional gate, not a matrix.
- A real-GPU 60 fps measurement. CI renders with software WebGL; the *product* frame target
  is measured on hardware. The CI gate covers the deterministic simulation budget.
- New application features. No `src/` runtime behaviour changes.

## Design

```
                     e2e/serve-dist.mjs        one dependency-free static server + Chromium launch
                          │
        ┌─────────────────┴──────────────────┐
        ▼                                    ▼
 e2e/core-journey.mjs                 scripts/perf-smoke.ts        src/engine/frame-budget.ts
 (Playwright library, DOM+keys)       (seeded headless harness)    (pure FrameStats/budget)
        │                                    │                            │
   trace + screenshot                  perf report                 tests/frame-budget.test.ts
   APEX-16-results.png                 APEX-16-perf-smoke.{json,txt}
        └───────────────┬────────────────────┘
                        ▼
              .github/workflows/e2e.yml  (journey job + perf job, evidence uploaded)
```

### Modules

| Module | Responsibility |
| --- | --- |
| `src/engine/frame-budget.ts` | Pure `summarizeFrames(samplesMs, budgetMs)` → `FrameStats` (`p50`, `p95`, `max`, `mean`, `overBudget`, `ok`) and a `percentile` helper. Realises the epic's `FrameBudget`/`FrameStats` interface (#APEX-13) for the CI gate. |
| `tests/frame-budget.test.ts` | Unit truth table for the percentile/summary/budget logic (Vitest, headless). |
| `e2e/serve-dist.mjs` | The shared harness: serves `dist/` with correct MIME, exposes Chromium launch args (SwiftShader WebGL2) and a `newPage` helper. |
| `e2e/core-journey.mjs` | The Playwright core-journey gate. Drives the journey with the same DOM/keys a player uses, records a trace, screenshots the results screen, writes `docs/evidence/APEX-16-e2e.json`, exits non-zero on any failure. |
| `scripts/perf-smoke.ts` | The seeded performance smoke. Times every fixed simulation step of the #APEX-9 harness on each shipped stage, summarises with `summarizeFrames`, writes `docs/evidence/APEX-16-perf-smoke.{json,txt}`, exits non-zero when p95 exceeds the budget. |
| `.github/workflows/e2e.yml` | Wires both gates into CI on push/PR and uploads the evidence artifacts. |

### Interfaces

```ts
// src/engine/frame-budget.ts — consumed by the CI perf gate (epic #APEX-13 contract)
export interface FrameBudget { targetMs: number; toleranceMs: number } // e.g. 16.667 + margin
export interface FrameStats {
  samples: number; mean: number; p50: number; p95: number; max: number;
  overBudget: number; budgetMs: number; ok: boolean;
}
export function percentile(sortedAscending: readonly number[], p: number): number;
export function summarizeFrames(samplesMs: readonly number[], budgetMs: number): FrameStats;
```

### Invariants

1. **The journey is the player's path, not a back door.** Every transition is driven by a
   real DOM click or key (`click(".apex-card")`, `getByRole("button", { name: "Race" })`,
   `1..n` gates, `f`, `r`), so a UI regression fails the gate.
2. **No uncaught error passes.** Any `pageerror` or `console.error` fails the journey.
3. **The results screen is asserted, not assumed.** The finish must paint
   `.apex-results` with a `P<n>` position, per-gate split rows and a `Total` row.
4. **Retry resets the clock.** After restart the phase returns to `countdown` and the live
   elapsed time is reset (no stale time from the finished run).
5. **The perf gate is deterministic.** It runs the seeded headless harness (fixed stage +
   seed + `dt`), so the measured work is a pure function of its inputs — only wall-clock
   timing varies, and the budget carries margin so the gate is not flaky.
6. **Frame budget = per-frame simulation cost.** If the deterministic simulation alone
   exceeds the 60 fps frame budget (16.667 ms), the game cannot hit 60 fps; the gate fails
   closed, as the epic requires (#APEX-13's overlay measures the same quantity).
7. **One CI owner.** This ticket adds `.github/workflows/e2e.yml` and does not edit
   `smoke.yml` / `assets-budget.yml` / `pages.yml` / `preview.yml`.

## Test strategy

- `tests/frame-budget.test.ts` — pure unit tests for the summary/budget math (runs in the
  existing `bun run test` job).
- `e2e/core-journey.mjs` — the browser journey gate (`bun run test:e2e`), evidence to
  `docs/evidence/APEX-16-*`.
- `scripts/perf-smoke.ts` — the deterministic budget gate (`bun run perf:smoke`), report to
  `docs/evidence/APEX-16-perf-smoke.*`.
- `.github/workflows/e2e.yml` — `journey` (Xvfb + Chromium) and `perf` jobs, both required
  on push/PR, both uploading evidence.

## Acceptance (Given/When/Then)

- **AC1 — Boot.** *Given* the built bundle served over HTTP, *when* Chromium loads `/`,
  *then* the app reaches `stage_select`, the WebGL2 scene is running
  (`window.apexStage.app`/`scene`) and there are no uncaught page/console errors.
- **AC2 — Stage select.** *Given* the stage-select screen, *when* the player selects a
  stage card and activates **Race**, *then* the HUD enters `countdown`.
- **AC3 — Race to finish.** *Given* the countdown completes, *when* the scripted input
  crosses every stage gate and the finish, *then* the HUD enters `finished` and the results
  table renders a `P<n>` position and a `Total` row whose value equals splits + penalties.
- **AC4 — Retry.** *Given* the finished results screen, *when* the player presses restart
  (`R` / the Restart button), *then* the HUD returns to `countdown` with the elapsed clock
  reset.
- **AC5 — Performance smoke.** *Given* the seeded headless harness on every shipped stage,
  *when* every fixed simulation step is timed, *then* the p95 step cost is within the frame
  budget and the report is attached to the build; a breach exits non-zero.
- **AC6 — CI.** *Given* a push or pull request, *when* CI runs, *then* both gates run and
  their evidence (trace, results screenshot, journey JSON, perf report) is uploaded.
- **AC7 — Determinism.** *Given* the same stage + seed + `dt`, *when* the harness runs
  twice, *then* the simulated work (and its budget verdict) is identical.

## Acceptance evidence (maps to the ticket's `result_evidence`)

- The Playwright suite green in CI — `docs/evidence/APEX-16-e2e.json` (+ CI `e2e` workflow).
- A recorded trace/screenshot of the finishing results screen —
  `docs/evidence/APEX-16-results.png` and `docs/evidence/APEX-16-trace.zip`.
- A performance-smoke report attached to the build —
  `docs/evidence/APEX-16-perf-smoke.json` / `APEX-16-perf-smoke.txt`.
