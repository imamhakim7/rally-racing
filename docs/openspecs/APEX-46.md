# APEX-46 — Drive race checkpoints from the car's in-world gate crossings

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.

Depends on: **#APEX-45** (visible player car + chase camera) — the detector is
decoupled from rendering (see Architecture) so it can be built and tested against the
physics `Vehicle` position before #APEX-45 lands.
Consumes: **#APEX-3** `RaceController.crossGate(id)`; **#APEX-4** `StageWorld.gates`
(`ResolvedGate[]`); **#APEX-2** `Vehicle` position.

## Problem

Race checkpoints currently arrive through a **keyboard harness hosted by the HUD**
(documented as a `#APEX-3` non-goal): digits `1..9` cross checkpoint N and `F` crosses
the finish. Gate crossings are therefore not driven by the car, so the timer, splits
and results are unrelated to driving. A "run" cannot be earned — it is typed.

## Goal

Detect checkpoint and finish crossings from the **player car** against the stage gate
transforms and call `RaceController.crossGate(id)`, making the race loop driven by the
car. Remove the HUD keyboard harness from the playable path.

## Non-goals

- Rendering the car or the chase camera (#APEX-45).
- Re-sourcing HUD/minimap/pace-note/audio telemetry from the in-world car (#APEX-47).
- Changing the `RaceController` state machine, penalty rules or results format (#APEX-3).
- Default entry/menu boot wiring (#APEX-48) or the CI drivable-car gate (#APEX-49).

## Architecture (epic binding)

Per the epic architecture, `src/race/gate-crossing.ts` is **pure logic**: it consumes a
structural `RaceGate` (id, world x/z, yaw heading, aperture width) and a car position in
the x/z plane, and emits the ids of gates the car crossed forward through the aperture
since the previous update. It does **not** import `three.js`, the scene, or the renderer,
so it is fully headless-testable and survives the #APEX-45 rendering work unchanged.

`RaceController.crossGate` remains the only race-state input (unchanged). The detector
merely replaces the keyboard harness as its source. Out-of-order and skipped gates need
no special handling here: crossing a later gate hands that gate id to `crossGate`, which
already penalises the ones in between (`_applyMissesUpTo`) and invalidates past the miss
limit — those rules stay owned by #APEX-3.

### Modules

| Module | Responsibility |
| --- | --- |
| `src/race/gate-crossing.ts` | `RaceGate`, `GateCrossingDetector`: directed plane-crossing test with a half-width aperture, per-gate once semantics. |
| `src/race/index.ts` | `bootRace` accepts `gates` + `carPosition`, owns the detector, and feeds `session.crossGate`; `setGates` for stage swaps. |
| `src/stage/race-adapter.ts` | `toRaceGates(world)`: map `ResolvedGate[]` → `RaceGate[]` (type-only race import, no runtime coupling). |
| `src/race/hud.ts` | **Removed** gate-simulation key branches (`1..9`, `F`) and the `onCrossGate` handler. |
| `src/main.ts` | Builds `RaceGate[]` from `stageScene.world.gates`, wires the detector (`carPosition`) **and the HUD telemetry** to the in-world player car (`stageScene.player`, #APEX-45), re-syncs gates on stage change, exposes the evidence hook. |

### Interfaces

```ts
interface RaceGate {
  id: string;
  x: number; z: number;
  heading: number;   // yaw; gate plane normal = (sin h, cos h), width axis = (cos h, -sin h)
  width: number;
}

class GateCrossingDetector {
  constructor(gates: readonly RaceGate[]);
  setGates(gates: readonly RaceGate[]): void; // reset detector for a new stage
  reset(): void;                              // reset for a new run
  update(position: { x: number; z: number } | null): string[]; // ids crossed since last call
}
```

### Invariants

1. A gate counts **once per run**: after a crossing, it is never emitted again until
   `reset()`/`setGates()`.
2. Only **forward** crossings count: signed plane distance goes from behind the plane
   to `>= 0` along the gate normal, with a sub-millimetre margin behind the plane so
   float error at a closed loop's start/finish seam (#APEX-52) is not a crossing.
   Driving backwards through a gate, or starting already past it, is not a crossing.
3. The crossing point (linearly interpolated between the previous and current sample)
   must lie within the aperture: `|lateral| <= width / 2`. Passing beside a post on the
   gate's plane does not count.
4. A wider-than-aperture per-frame step is handled by interpolation (no tunnelling).
5. `update(null)` is a no-op that returns `[]` and does **not** clear the previous
   position (a missing telemetry sample must not create a phantom crossing).
6. Detection is deterministic and pure in `(gates, position sequence)`; no clock, no
   `Math.random`, no DOM.
7. `bootRace` only feeds the detector while `RaceController.inputEnabled` (racing), so
   a pre-race roll during the countdown cannot consume a gate; and it re-arms the
   detector whenever a run re-enters the countdown (so `restart` can be finished) and
   whenever the finish line advances the lap (#APEX-52), so a closed loop's later laps
   can cross the same gates again.

## Integration with closed-loop, multi-lap circuits (#APEX-52)

#APEX-52 makes bundled circuits closed loops whose finish line sits at the spline seam
(same world position as the start) and whose default run is several laps. Two
consequences are handled here rather than by widening the detector's remit:

- **Per-lap re-arm.** `RaceController` resets its per-lap gate order at the line
  (`_completeLap`), so `bootRace` re-arms the in-world detector on the same lap change;
  without it the car could never cross a gate on laps 2..N.
- **Start/finish seam.** A car resting on the start line reads a hair behind the finish
  plane from the authored-pose vs seam-sample mismatch; the crossing margin (invariant
  2) keeps that from becoming a phantom lap. The car still starts on the line and the
  race is driven by driving.

### Edge cases

- Car crosses two gates in one step (fast travel / teleport): both are emitted, in gate
  array order; `crossGate` applies the misses for any skipped ones.
- Car crosses a gate, then rests exactly on its plane: no repeat.
- Diagonal crossings: both the plane sign change and the aperture test use the same
  interpolated sample, so a corner clip outside the width is rejected.
- Stage swap mid-run: `setGates` rebuilds the detector with fresh per-gate state.

## Acceptance criteria (Given/When/Then)

- **AC1 — Passing the next gate records a split and advances HUD position/progress.**
  Given racing with the car behind checkpoint 1, When the car drives forward through the
  checkpoint 1 aperture, Then the detector emits `cp-1` once, `RaceController` records a
  split and `nextCheckpoint` advances (HUD position/progress follows #APEX-3).
- **AC2 — Missing a gate applies the documented penalty; the miss limit invalidates.**
  Given racing, When the car drives around checkpoint 1 and crosses checkpoint 2, Then
  `crossGate` penalises the skipped checkpoint (`penaltySeconds`, `missedCount` +1);
  When misses exceed `maxPenalties`, Then the run is `invalidated`.
- **AC3 — Crossing the finish ends the race with a results screen.** Given every
  checkpoint and the finish crossed on the final lap (a closed circuit's earlier finish
  crossings advance the lap, #APEX-52), When the car passes the finish aperture, Then
  `phase === "finished"` and the results panel renders.
- **AC4 — The HUD keyboard harness is removed from the playable path.** Given the
  running game, When `1..9` or `F` is pressed, Then no gate is crossed (the race state
  is unchanged); crossings only come from the car.
- **AC5 — Detection is car-driven, not timer-driven.** Given the car parked behind a
  gate, When time advances without the car moving, Then no gate is crossed.

## How to test

- **Unit (Vitest, headless):** `tests/gate-crossing.test.ts` — one `describe` per
  invariant/AC: forward vs backward vs beside-the-post, aperture and interpolation
  (fast step), once-per-run, `null` sample, multi-gate step, stage swap; plus the
  `bootRace` integration (frozen position crosses nothing, driving through `gates`
  finishes a valid run, a skipped gate applies the penalty, restart re-arms).
- **Wiring guards (Vitest):** `tests/gate-wiring.test.ts` and `tests/boot-wiring.test.ts`
  pin that `src/main.ts` sources the detector and HUD from the player car and ships no
  shadow `Vehicle`; `tests/telemetry-feed.test.ts` pins the player-backed feed is
  read-only (never steps a second vehicle).
- **E2E (Playwright, built bundle):** `e2e/core-journey.mjs` — the car moves under
  player input from the start line, then the journey places the same car just short of
  each in-world aperture and drives it through on every lap of the closed circuit, and
  asserts splits, results total and retry; no keyboard gate keys are used.
- **Gates:** `bun run typecheck`, `bun run test`, `bun run build`, `bun run test:e2e`.

## Evidence plan

- `bun run test` output (`docs/evidence/APEX-46-tests.txt`), `tsc --noEmit`
  (`docs/evidence/APEX-46-typecheck.txt`), `vite build`
  (`docs/evidence/APEX-46-build.txt`).
- `docs/evidence/APEX-46-e2e.json` + results screenshot from the car-driven journey.
- Code-review, security and QA verdict notes on the ticket.
