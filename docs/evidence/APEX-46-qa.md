# APEX-46 — Pre-QA verification notes (orchestrator seat)

> **Provenance.** Orchestrator-run checks handed to the QA gate — **not** the authoritative
> QA verdict. The board records a QA pass only from a real `persona='qa'` run. Every row
> below is reproducible from this branch; the commands and captured outputs are the
> evidence the QA seat re-runs.
>
> Tree verified: feature branch tip after the reviewer changes-requested rework (C1 + R1),
> based on `origin/main` (includes #APEX-50 and #APEX-48), 2026-12-04. The car is the one
> telemetry and detection source — the shadow `Vehicle` is gone.

## How verified

| Gate | Command | Result |
| --- | --- | --- |
| Typecheck | `bun run typecheck` | clean (`docs/evidence/APEX-46-typecheck.txt`) |
| Unit + integration | `bun run test` | 72 files, 583 tests passed (`docs/evidence/APEX-46-tests.txt`) |
| Build | `bun run build` | vite build ok (`docs/evidence/APEX-46-build.txt`) |
| Browser e2e | `bun run test:e2e` | ok, all checks true (`docs/evidence/APEX-46-e2e.json`) |

The browser e2e (`e2e/core-journey.mjs`) boots the built bundle, starts a stage from the
menu, and **genuinely drives the player car through the first in-world gate** from the
start line; the remaining gates place the same player car just short of the aperture and
drive it through. The detector turns each crossing into a split — it then asserts the
results total equals the sum of splits, and that a retry resets. No keyboard gate key is
used and no crossing is a teleport (`checks.droveGates`).

## Acceptance criteria

- **AC1 — passing the next gate records a split, advances HUD position/progress.**
  Pass. `tests/gate-crossing.test.ts` drives the car through `StageWorld.gates` in order
  and asserts a split per gate and `nextCheckpoint` advance; the e2e reaches the results
  screen with a valid `P1` result.
- **AC2 — missing a gate applies the penalty; exceeding the limit invalidates.**
  Pass. Integration tests cross a later gate after skipping one (missedCount +1,
  +5 s) and cross only the finish (4 skips > maxPenalties 3 → `invalidated`,
  `valid === false`).
- **AC3 — crossing the finish ends the race with a results screen.**
  Pass. e2e ends in `finished`, results panel visible; integration test shows the run
  stays `racing` until the finish aperture is actually crossed.
- **AC4 — the HUD keyboard harness is removed from the playable path.**
  Pass. No `onCrossGate`, no `1..9`/`F` branches (`tests/gate-wiring.test.ts`); pressing
  `1` during the countdown has no effect (e2e `countdownGatesInput`).
- **AC5 — detection is car-driven, not timer-driven.** Pass: a parked car crosses
  nothing (integration test records no gate without movement); only car-position changes
  feed `crossGate`.

## Manual test (from the ticket)

1. Start a stage from the menu and drive forward (W/↑).
2. Drive through each gate in order → splits flash and the HUD progress dot advances.
3. Drive around a gate (outside the posts) and through the next → the missed-gate
   penalty (`+0:05.000 (1 missed)`) appears; miss more than three → run invalidated.
4. Cross the finish → results screen with position and total time.

Note: the car is drawn in the stage scene (#APEX-45, landed), so steps 1–4 are verified
against the visible player car. The gate detector and the HUD telemetry both read that
car (`createPlayerTelemetryFeed`), so the results and HUD a QA run sees are exactly what
a player sees.
