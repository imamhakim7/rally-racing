# APEX-52 — regression fix evidence (orchestrator/dev follow-up)

**Ticket:** #APEX-52 — Extend circuit length and make it a closed loop to support laps
**Epic:** `2026-Q4-APEX-RALLY-APEX-07`
**Branch:** `feat/APEX-52-extend-circuit-length-and-make`

This follow-up resolves the two required-browser-CI regressions QA raised in
`docs/evidence/APEX-52-qa.md` (Q1/Q2 → #APEX-56, #APEX-57). The third defect
(Q3, multi-lap in-world re-arm) stays with #APEX-58 / #APEX-46 — its detector
lives on that ticket's branch and is out of this ticket's change surface.

## Fixes

### #APEX-56 — journey e2e (`e2e/core-journey.mjs`)
The default route's circuit is closed, so the stage now runs `controller.totalLaps`
laps. Every finish crossing but the last only advances the lap counter and re-arms
the gate order; the harness crossed each checkpoint once and pressed `f` once, so
the first crossing advanced to lap 2 and the run timed out at `core-journey.mjs:181`.

Fix: read `totalLaps` from the controller and repeat the checkpoint tour once per
lap, ending the run on the final `f`. Crossings of later gates are still penalised,
so the results/penalty assertions are unchanged.

### #APEX-57 — player-car e2e (`e2e/player-car-gate.mjs`)
The first gate moved from ~92 m to ~349 m on the new ~1744 m loop. The autopilot
steered to the centreline tangent at the *nearest* sample; a small heading error
drove the car wide into the soft barrier, where low speed + saturated steer left it
permanently pinned (observed stalled at lateral 8.5 m, `vLong` 0.8 m/s). Raising
`MAX_STEPS` does not help — the car never recovers.

Fix: pure-pursuit steering — aim a speed-scaled look-ahead point along the
centreline, so the steering is self-correcting. The car crosses the first gate at
step ~1113 (well inside `MAX_STEPS = 12000`).

## Verification (this commit)

| Gate | Command | Result |
| --- | --- | --- |
| unit | `bun run test` | 72 files / **587 passed** (`APEX-52-fix-tests.txt`) |
| types | `bun run typecheck` | exit 0 (`APEX-52-fix-typecheck.txt`) |
| build | `bun run build` | exit 0 (`APEX-52-fix-build.txt`) |
| perf | `bun run perf:smoke` | PASS (`APEX-52-fix-perf.txt`) |
| journey e2e | `xvfb-run -a bun run test:e2e` | **exit 0**, `ok:true` (`APEX-52-fix-journey.{txt,json}`) |
| player-car e2e | `xvfb-run -a bun run test:player-car` | **exit 0**, `ok:true` (`APEX-52-fix-player-car.{txt,json}`) |
| independent AC harness | `bun scripts/qa-apex52-independent.ts` | ALL PASS (`APEX-52-fix-independent.txt`) |
| lap probe (#APEX-46 detector) | `bun scripts/qa-apex52-lap-probe.ts` | still **FAIL** — owned by #APEX-58 (`APEX-52-fix-lap-probe.txt`) |

The lap probe intentionally remains red: `src/race/gate-crossing.ts` is #APEX-46's
deliverable (PR #50, not on this branch) and re-arms only per run. Tracked by
#APEX-58, which blocks #APEX-46.
