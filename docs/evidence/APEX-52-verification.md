# APEX-52 — verification

**Ticket:** #APEX-52 — Extend circuit length and make it a closed loop to support laps
**Epic:** `2026-Q4-APEX-RALLY-APEX-07`
**Branch / PR:** `feat/APEX-52-extend-circuit-length-and-make` → PR #55
**Target length:** `CIRCUIT_TARGET_LENGTH_M = 1500` m (closed loop)

## What changed

- **Data** — all six bundled circuits (`src/stage/data/*.json`) re-authored as
  closed loops (lobed centreline), start pose on the loop, finish at the seam
  (`t = 1`), foliage `density` retuned so the #APEX-41 nature budget still holds.
- **Validation** — `src/stage/validate.ts` enforces closed-loop invariants:
  ≥ 3 control points, start on the centreline, finish at the seam (`t = 0|1`).
- **Race state** — `StageDefinition.laps` (default `1`) plus `currentLap` /
  `totalLaps` / `completedLaps` / `lapTimes` on `RaceController`; the finish
  crossing advances the lap and resets per-lap progress; only the final lap ends
  the run (`src/race/race.ts`, `src/race/types.ts`, `src/race/stage.ts`).
  `projectedPosition` is lap-aware: it extrapolates this lap's pace across the
  laps still to run (a single-lap stage reduces exactly to the old
  `elapsed / progressRatio`).
- **Adapter** — `toStageDefinition` defaults a closed circuit to 3 laps
  (`DEFAULT_CLOSED_LOOP_LAPS`); open stages stay single-lap.
- **Target constant** — `CIRCUIT_TARGET_LENGTH_M` exported from
  `src/stage/spline.ts`.

## Acceptance criteria

| AC | Where | Evidence | Result |
| --- | --- | --- | --- |
| 1. Closed loop, start ≡ finish | `tests/circuit-loop.test.ts` ("shares one seam sample", "places the start pose"); `tests/stage-validate.test.ts` (closed-loop block) | `APEX-52-lengths.txt` (seam gap 0.0000 m) | PASS |
| 2. Length ≥ target | `tests/circuit-loop.test.ts` ("meets the agreed target length") | `APEX-52-lengths.txt` (1586–1751 m) | PASS |
| 3. Lap counter increments, progress resets | `tests/race-laps.test.ts` ("increments the lap counter…", "only the final lap finishes…", "projects the finish across the laps still to run…") | `APEX-52-tests.txt` | PASS |
| 4. No gaps / teleports / dead ends | `tests/circuit-loop.test.ts` ("advances monotonically with no gaps…") | `APEX-52-lengths.txt` (max step ≤ 2× sampleStep) | PASS |
| 5. Single-lap stages unchanged | `tests/race-laps.test.ts` ("keeps a single-lap stage unchanged") | `APEX-52-tests.txt` | PASS |

## Cross-ticket regressions — resolved within #APEX-52

The 1500 m target changes gameplay/content behaviour that other suites pinned to
the old ~300–570 m sprints. Per review feedback (dependency direction inverted),
#APEX-52 now resolves them rather than pushing them to icebox tickets:

| Regression | Previous | Fix in this change |
| --- | --- | --- |
| `tests/difficulty.test.ts` AC5 (`hard` win-rate must be ≤0.6) | 0.94 — the CPU pack slowed itself over long races, so a competent human always won `hard` | Re-tuned the `hard` tier in `src/ai/difficulty.ts` (`skill` 1.02 → 1.05, `skillCap` 1.05 → 1.07) so the pack stays competitive; `hard` win-rate now 0.14, `legend` 0.08, `easy` 1.00, corner speeds still strictly ordered |
| `tests/difficulty.test.ts` AC4 + `tests/ai-race.test.ts` + `tests/ai-race-edge.test.ts` (min separation > 2.0 m) | 1.58–1.65 m on the longer circuits | Made the #APEX-7 `CpuDriver` separation more robust (`src/ai/driver.ts`: `minGap` 8→9.5, `separationAim` 1.6→2.0, `aimLateral` 3.5→4.0, `emergencyLateral` 2.52→2.9, `emergencyBrake` 0.5→0.4) |
| `tests/aiRaceScene.test.ts` (all cars finish) | fixed 60 s cap too short for a 1744 m circuit | Raised the test's step cap to 240 s (loop still breaks on finish); the scene itself has no cap |
| `tests/stage-nature-budget.test.ts` ("rejects an over-budget stage") | hardcoded `density: 1.6` precondition no longer holds at 1744 m | Re-baselined the fixture literal to `0.42` (still ≤2, still layer-under-ceiling but combined-over) |

No product threshold was weakened: the difficulty `hard ≤ 0.6` gate, the
`>2.0 m` spacing contract and the nature budget are all still enforced.

## Review fix — code_review loop 1

The reviewer recorded **REQUEST CHANGES** for one Required finding (PR #55):
`progressRatio` became per-lap, but `projectedPosition` still divided the
**total** `_elapsed` by that per-lap ratio, so on closed circuits (3 laps on the
default playable path via `src/main.ts` → `bootRace`) the live position readout
was inflated from lap 2 on (e.g. lap 3 / cp-1: `18 s / 0.27 ≈ 66 s` → P4 for a
leading player).

Fix: `projectedPosition` now estimates the current lap's time
(`lapElapsed / ratio`) and adds the laps still to run before ranking — preserving
the exact historical single-lap result. Regression test added:
`tests/race-laps.test.ts` ("projects the finish across the laps still to run…"),
which returns **P4 on the old code and P1 on the fix** (verified by stashing the
source change). No other code changed.

## Verification commands

- `bun run test` → **71 files, 576 passed** (`APEX-52-tests.txt`)
- `bun run test tests/circuit-loop.test.ts tests/race-laps.test.ts tests/stage-validate.test.ts tests/race.test.ts` → 62 passed
- `bun run typecheck` → `APEX-52-typecheck.txt` (exit 0)
- `bun run build` → `APEX-52-build.txt` (exit 0)
- length/seam/budget report → `APEX-52-lengths.txt` (all circuits OK)

## Integration note — gate detector re-arm (#APEX-46)

#APEX-46's swept-plane detector fires each gate **at most once per run** and
re-arms only when the car leaves and re-enters behind it (epic invariant 2). For
continuous laps the finish detector must re-arm after each lap crossing; the lap
state machine here (`crossGate("finish")` advancing the lap) is ready for it, but
wiring the per-lap re-arm belongs to #APEX-46 and is not changed here.
