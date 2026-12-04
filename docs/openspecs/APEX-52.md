# APEX-52 — Extend circuit length and make it a closed loop to support laps

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
See `docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md` (Principles 8–9).
Depends on: **#APEX-4** (`SplineDef.closed`, `sampleSpline`, `StageWorld`,
`containment.project`), **#APEX-3** (`RaceController`, `StageDefinition`,
`toStageDefinition`).
Unblocks: continuous-lap gameplay in the playable run (#APEX-46 gate events,
#APEX-48 entry) — neither of which is re-implemented here.

## Problem

Every bundled circuit is authored `"spline": { "closed": false }` and is short:
sampled arc lengths run **312 m – 568 m**, and the finish is an open end at
`t = 1`. A run therefore stops at the line: there is no loop to come back to and
no lap concept anywhere in the race model (`RaceController` finishes on the first
finish crossing). Players report the circuit is too short and cannot be lapped;
sessions end abruptly at the finish.

## Goal

Every playable circuit is a **closed loop** whose start and finish line coincide
at the spline seam, long enough for a meaningful lap (sampled arc length ≥ the
agreed target **1500 m**), with no gaps, teleports or dead ends; and
`RaceController` counts laps — crossing the line increments the lap counter and
resets per-lap progress, finishing the run only on the final lap.

## Non-goals

- **In-world gate detection** — #APEX-46 owns the swept-plane detector that emits
  the `finish` crossing. This ticket consumes `RaceController.crossGate("finish")`
  and does not touch the detector.
- **Where the car is rendered / chase camera** — #APEX-45.
- **Telemetry sourcing (HUD/minimap/pace/audio)** — #APEX-47. This ticket exposes
  `currentLap`/`totalLaps` for those views but does not change the HUD.
- **Entry/menu boot wiring** — #APEX-48.
- **Re-tuning surface grip, terrain, physics or the gate geometry.** Only the
  centreline control points, start pose, finish `t`, checkpoint `t`s, surface
  zone spans and the foliage `density` are edited — the budgets and grip model are
  unchanged.
- **A configurable lap count in the UI.** `StageDefinition.laps` is data; a menu
  control is out of scope.

## Architecture (epic binding)

This is a **data + race-state** ticket. The closed-loop maths already exists:
`sampleSpline` wraps `segmentControls` for `closed`, so the centreline is one
continuous curve whose last sample equals the first and whose tangents are
computed one-sided at the seam (both point forward, so the seam has no kink).
`StageWorld` resolves the finish gate at `circuit.finish.t`, so `t = 1` places it
exactly on the start line. `containment.project` already wraps (nearest sample),
so a car crossing the seam projects back to the low end of the loop and its
`progress` resets.

The new work is:

1. **Data** — author the six bundled circuits as closed loops ≥ the target,
   place `start` on the loop and the finish at the seam, re-spread checkpoints and
   surfaces, and lower foliage `density` so the nature budget (#APEX-41) still
   holds on the longer tracks.
2. **Validation** — make closed-loop invariants explicit and cheap to check:
   a closed spline needs ≥ 3 control points, `start.position` must lie on the
   centreline, and `finish.t` must be the seam (`0` or `1`).
3. **Race state** — `StageDefinition.laps` (default `1`) and lap fields on
   `RaceController`; `toStageDefinition` defaults a closed circuit to a multi-lap
   count.

```
stage JSON (closed loop, length ≥ CIRCUIT_TARGET_LENGTH_M)
   │  validateStage  ── closed-loop semantic checks
   ▼
StageCircuit ──sampleSpline──▶ loop seam (start ≡ finish)
   │
   └─ toStageDefinition(circuit, lengthM) ──▶ StageDefinition { laps: 3, … }
                                                   │
   car crosses finish (#APEX-46) ──▶ RaceController.crossGate("finish")
                                                   │
                    completedLaps + 1 < laps ? ── yes ─▶ lap++, progress = 0
                                                   │
                                                   no  ─▶ phase = finished
```

### Modules

| Module | Responsibility |
| --- | --- |
| `src/stage/spline.ts` | Export `CIRCUIT_TARGET_LENGTH_M` (the agreed target, metres). No maths change — the closed path already works. |
| `src/stage/validate.ts` | Closed-loop semantic checks: ≥ 3 points; `start` on the centreline; `finish.t` at the seam. |
| `src/stage/data/*.json` | Six circuits re-authored as closed loops ≥ target, with retuned density. |
| `src/race/types.ts` | `StageDefinition.laps?`; `Split.lap?`; `RaceResult.laps?` / `lapTimes?`. |
| `src/race/race.ts` | Lap counter & per-lap reset on the finish crossing; final lap finishes. |
| `src/race/stage.ts` | `defineStage` validates `laps` (a positive integer when present). |
| `src/stage/race-adapter.ts` | `toStageDefinition` sets `laps` (default `3` for closed circuits, `1` otherwise). |

### Interfaces

```ts
// src/stage/spline.ts
/** Agreed target centreline length for a lappable circuit (metres). */
export const CIRCUIT_TARGET_LENGTH_M = 1500;

// src/race/types.ts
interface StageDefinition {
  // …existing…
  /** Total laps; default 1 (a single pass that ends at the finish). */
  laps?: number;
}
interface Split {
  // …existing…
  /** 1-based lap the split was recorded on. */
  lap?: number;
}
interface RaceResult {
  // …existing…
  laps?: number;
  lapTimes?: number[];
}

// src/race/race.ts (RaceController additions)
readonly totalLaps: number;   // stage.laps ?? 1
readonly currentLap: number;  // 1-based; increments at the line
readonly completedLaps: number;
readonly lapTimes: number[];  // seconds per completed lap
```

### Behaviour

- **Lap crossing.** `crossGate(finishId)` while `completedLaps + 1 < totalLaps`
  applies the missed-gate penalties for the lap, records the lap split, pushes the
  lap time, increments `currentLap`/`completedLaps`, and resets `nextCheckpoint`
  to the first gate. `progressRatio` then reads the *current* lap's splits, so it
  drops back to ~0 at the line.
- **Final lap.** On the last crossing the existing `_finishRun` runs: phase
  `finished`, result built, final lap time recorded; `currentLap === totalLaps`.
- **Single lap.** `laps` absent/`1` reproduces today's behaviour exactly — the
  first finish crossing ends the run — so #APEX-3/#APEX-46 tests are unchanged.
- **Misses.** Penalty/invalidations are per crossing, as before; a lap that
  exceeds `maxPenalties` invalidates instead of completing. `_resetRunState`
  clears lap fields on restart/quit.
- **Restart.** `restart()` returns to lap 1 with a clean lap tape.

### Edge cases

- Finish crossed before any checkpoint → the missing checkpoints are penalised on
  that lap (same rule as the single-lap finish), then the lap advances if valid.
- `laps = 1` and `laps` undefined are identical.
- A non-integer/`< 1` `laps` is rejected by `defineStage`.
- `progressRatio` on lap 2 before its first split is `0`, never a stale `1`.

## Acceptance criteria (Given/When/Then)

1. **Closed loop with a seamless seam.** Given a bundled circuit, When it is
   sampled, Then `spline.closed` is true, `sampleAtT(0).position` equals
   `sampleAtT(1).position` within 1 cm, and the finish gate is at the same world
   x/z as the start line.
2. **Target length.** Given every bundled circuit, When the centreline is
   sampled, Then its arc length is ≥ `CIRCUIT_TARGET_LENGTH_M` (1500 m).
3. **Lap counter increments and progress resets.** Given a racing stage with
   `laps = 3`, When the finish is crossed, Then `currentLap` increments to 2,
   `completedLaps` is 1, the next checkpoint is the first gate again and
   `progressRatio` is back near 0; a second crossing reaches lap 3 and only the
   third finishes the run.
4. **No gaps, teleports or dead ends.** Given the loop's samples, When consecutive
   samples are measured, Then no step exceeds `sampleStep × 2` (no gap), the
   centreline length is monotonic, and there is exactly one seam sample shared by
   the end and the start (the loop closes on itself).
5. **Single-lap stages are unchanged.** Given a stage with no `laps` (e.g.
   `createDemoStage()`), When the finish is crossed, Then the run finishes on that
   crossing and `currentLap === 1`.

## How to test

- `bun run test` — new `tests/circuit-loop.test.ts` (AC1/2/4: every bundled stage
  is a closed loop ≥ target, seam shared, no gaps) and `tests/race-laps.test.ts`
  (AC3/5: lap counter, per-lap progress reset, final-lap finish, single-lap
  unchanged), plus closed-loop cases added to `tests/stage-validate.test.ts`.
- `bun run typecheck`, `bun run build`.
- Headless: drive the `RaceController` through three laps (fixed steps) and assert
  the lap tape, then confirm `tests/stage-nature-budget.test.ts` still holds at the
  longer lengths.

## Evidence plan

- `docs/evidence/APEX-52-tests.txt` — `bun run test` output.
- `docs/evidence/APEX-52-typecheck.txt` — `tsc --noEmit`.
- `docs/evidence/APEX-52-build.txt` — `vite build`.
- `docs/evidence/APEX-52-lengths.txt` — per-stage sampled length / seam / budget
  report (the measured target evidence).
- `docs/evidence/APEX-52-verification.md` — AC-by-AC mapping.
- Code-review, security and QA verdict notes on the ticket.

## Cross-ticket regressions (resolved here)

Taking every circuit to ≥1500 m changes gameplay/content that other suites pinned
to the old short sprints. Per review feedback the dependency direction was
inverted, so #APEX-52 resolves them here rather than deferring to icebox tickets
(see `docs/evidence/APEX-52-verification.md`):

- **#APEX-8 balance** — the `hard` tier is re-tuned (`skill` 1.02 → 1.05,
  `skillCap` 1.05 → 1.07) so the CPU pack stays competitive over long races
  (`tests/difficulty.test.ts` AC5: `hard` 0.94 → 0.14 ≤ 0.6).
- **#APEX-7 spacing** — `CpuDriver` separation strengthened
  (`minGap`/`separationAim`/`aimLateral`/`emergencyLateral`) so min separation
  stays > 2 m on the longer circuits (difficulty AC4, `ai-race`, `ai-race-edge`).
- **#APEX-7 scene budget** — the `aiRaceScene` test's step cap covers a 1744 m
  circuit.
- **#APEX-41 budget fixture** — the over-budget example density is re-baselined
  to the new circuit length.

This ticket's own ACs, typecheck, build and length/budget targets all pass
(see `docs/evidence/APEX-52-verification.md`).
