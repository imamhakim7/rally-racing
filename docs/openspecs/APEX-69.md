# APEX-69 — Race vs CPU live standings tell the truth (one measure, bounded gaps)

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.

Consumes: **#APEX-63** (`RaceVsCpuController`, `rankStandings`, `RacingLine`).
Fixes: the #APEX-63 live standings projection.

Related: [ADR 0003](../adr/0003-live-standings-and-result-order-contract.md) (reset here).

## Problem

The live standings are not a race. `rankStandings` ranks every car by `progress
desc`, but the player's progress is `race.progressRatio` (GATE-based, `0.00000`
until the first split) while each CPU's progress is **arc distance** along the
racing line (`driver.distance / line.length`). Metres are compared to gates, and
the gap projection `elapsed / progress` explodes for a car with tiny progress.

Measured on production `2a229fe` (coastal-cliffs, throttle held): the player
speed passed the field (5 → 11.5 → 17.1 m/s) while the HUD read *You 5th of 5,
gap `-`, progress 0*; `cpu-4` at progress `0.00027` rendered `+2:35:41`; another
run rendered `+31:18.882` at 18 s elapsed; one row equalled `2,392,500 s`; gaps
were non-monotonic (`cpu-2: 0 → 6 → 14 → 46 → 42 s`) while relative distance only
grew.

## Goal

Every car is ranked by **one measure — arc distance along the racing line** — so a
player who is physically ahead is not last; a non-null gap is a **bounded time
derived from distance and a reference pace** (never `elapsed/progress`), no larger
than the stage's reference lap time; a car that has not started shows `-`.

## Design

### One measure (`CarStanding.distance`)

Replace the ambiguous `CarStanding.progress` (arc for CPU, gates for the player)
with `CarStanding.distance: number` — arc distance along the racing line, in
metres:

- CPU: `driver.distance` (already arc distance; unchanged).
- Player: project the player `Vehicle` onto `controller.line` and take the arc
  distance at the nearest line point (`p.distance + along·tangent`), latched
  monotonic per step so the measure can only grow while racing.

The solo HUD keeps `RaceController.progressRatio` (gate/reference pace) for its
minimap dot and projected split position — **that is untouched**; the vs-CPU
standings stop consuming it.

### Bounded gap

`rankStandings(cards, pace)` gains a `StandingsPace` (`referencePace` m/s,
`maxGapSeconds`) and derives gaps from distance, never `elapsed/progress`:

- not started (`distance <= 0`, non-finite): `gap = null` (renders `-`).
- both finished with times: `gap = finishTime − leaderFinishTime`.
- otherwise (the live case): `gap = (leaderDistance − distance) / referencePace`,
  clamped to `[−maxGapSeconds, +maxGapSeconds]`.

`referencePace = line.length / line.referenceTime`; `maxGapSeconds =
line.referenceTime`, so a gap can never exceed the stage's reference lap time.

### Invariants

1. Every car's ordering and gap is a function of arc distance (and, once
   finished, actual finish time) — never of gate progress or `elapsed/progress`.
2. A leading car has a non-positive gap; the leader's gap is `0` (or `-` when it
   has not started).
3. Gaps and order respond monotonically to increasing relative distance.

## Acceptance criteria (Given/When/Then)

- **AC1 — one measure.** Given a vs-CPU run, When standings are read, Then the
  player's and each CPU's row uses arc distance along the racing line, and the
  player's row moves when the car physically moves (arc distance `> 0` before any
  gate crossing).
- **AC2 — bounded gap.** Given racing, When a row has a non-null gap, Then it is
  `(Δdistance)/referencePace` clamped to `±` the reference lap time — never
  `elapsed/progress` — and a car with no distance shows `-`.
- **AC3 — monotonic.** Given cards with monotonically increasing distance, Then
  order and gap move monotonically, including a `distance 0` car and a near-zero
  leader.
- **AC4 — tested.** Unit tests cover the pure ranking/gap function and the
  controller's player projection; existing vs-CPU tests stay green.
- **AC5 — browser probe.** At 390×844 and 1440×900, at 5/10/20/30 s every non-null
  gap `<` reference lap time, and after driving 30 m the player's position/gap
  responds.

## How to test

- **Unit (Vitest).** `tests/vsCpu-results.test.ts` — ranking, bounded gaps, `-`
  for a no-progress car, near-zero leader, monotonic order/gap, finish-time gaps;
  `tests/race-vs-cpu.test.ts` + projection — the player's arc distance grows under
  input before any gate split, and the controller exposes `nearestDistanceAlongLine`
  projections that match a car placed at a known line distance.
- **Browser probe.** `scripts/qa-apex69-standings.mjs` — build, serve, drive the
  vs-CPU run at both viewports, sample `window.apexStage.vsCpu.controller.standings`
  at 5/10/20/30 s, assert `|gap| < line.referenceTime` for every non-null gap and
  that the player's position/gap responds after 30 m.
- `bun run typecheck` clean; `bun run build` clean; `bun run test` green.

## Evidence plan

- `docs/evidence/APEX-69-tests.txt` / `APEX-69-typecheck.txt` / `APEX-69-build.txt`.
- `docs/evidence/APEX-69-standings.json` — the browser probe result at both
  viewports (max `|gap|` at 5/10/20/30 s, player position/gap before vs after 30 m).

## Rollback

Revert to `rankStandings(cards, elapsed)` + `CarStanding.progress`; the vs-CPU HUD
and `RaceController.progressRatio` (solo) are unchanged by this ticket.
