# APEX-46 — Pre-review technical analysis (orchestrator seat)

> **Provenance.** This is the orchestrator's analysis handed to the reviewer gate — it is
> **not** the authoritative review verdict. The board records gate evidence only from a
> real `persona='reviewer'` run (started at `code_review`), and the reviewer seat posts
> the verdict through `POST /tickets/APEX-46/review`. Treat this document as reusable
> context for that run.
>
> Tree under review: the feature branch tip after the reviewer changes-requested rework
> (C1 + R1), based on `origin/main` (includes #APEX-50 and #APEX-48), 2026-12-04.
> Orchestrator finding: no blocking issues; the detector and the HUD telemetry are now
> both sourced from the in-world player car.

Scope analysed: `src/race/gate-crossing.ts` (new), `src/race/index.ts`, `src/race/hud.ts`,
`src/stage/race-adapter.ts`, `src/stage/index.ts`, `src/main.ts`,
`e2e/core-journey.mjs`, `scripts/screenshot-race.mjs`, `scripts/screenshot-hud.mjs`,
`tests/gate-crossing.test.ts`, `tests/gate-wiring.test.ts`, specs.

## What was checked

1. **Geometry matches the world.** `buildStageWorld` builds a gate with local +z along
   the centreline tangent and local +x across the aperture; `headingFromTangent` is
   `atan2(tangent.x, tangent.z)`. The detector's plane normal `(sin h, cos h)` and width
   axis `(cos h, -sin h)` therefore agree with both the gate mesh and the vehicle's
   body-forward convention `(sin yaw, cos yaw)`. Verified against two axes in
   `tests/gate-crossing.test.ts` (heading 0 and π/2).
2. **No tunnelling / no corner clip.** The crossing point is linearly interpolated and
   the aperture test runs on that point; unit tests cover a ±200 m step and a diagonal
   crossing.
3. **`crossGate` stays the only race input.** `RaceController` is untouched; the
   detector replaces the harness as its source. Skipped-gate penalties and invalidation
   are delegated to the existing `_applyMissesUpTo` (covered by integration tests).
4. **Per-run state is correct.** Gates are once-per-run; `bootRace` re-arms on every
   countdown and only feeds the detector while `inputEnabled` (racing), so a pre-race
   roll cannot consume a gate and `restart` can be finished. Covered by
   `re-arms on restart...`.
5. **Harness removed.** `RaceHudHandlers.onCrossGate`, the `1..9`/`F` branches and
   `currentStageGateIds`/`finishId` fields are gone; `tests/gate-wiring.test.ts` pins the
   removal and `tests/boot-wiring.test.ts` still passes.
6. **Right-sized, no runtime coupling.** Detection imports no `three.js`/DOM; the
   `stage → race` adapter import is type-only, consistent with the existing module note.
   The barrel keeps a single entry point.
7. **Evidence scripts updated** so the car drives the gates (`placeCar`), not keys.

## Residual risk / follow-ups

- **C1 (resolved).** The first cut built a second `Vehicle` in `src/main.ts` and fed the
  detector + HUD from it, so a split could be scored against a car the player neither saw
  nor drove. The rework removes that shadow vehicle: `src/main.ts` now reads the in-world
  car (`stageScene.player`, #APEX-45) for `carPosition` and the HUD feed
  (`createPlayerTelemetryFeed`); `tests/gate-wiring.test.ts` / `tests/boot-wiring.test.ts`
  assert no `new Vehicle(` ships in `main.ts`.
- **R1 (resolved).** `e2e/core-journey.mjs` now genuinely drives the player car through the
  first in-world gate from the start line (`checks.droveGates`) instead of teleporting a
  shadow car; the remaining gates place the *player* car just short and drive it through.
- #APEX-45 has landed (visible player car + chase camera), so the detector reads the car
  the player sees, not a headless stand-in.
- `placeCar` is a debug/evidence hook on `window.apexStage` (already a debug surface); it
  teleports the real player car to a pose with zero velocity, and a gate still only counts
  on a real forward aperture crossing.
