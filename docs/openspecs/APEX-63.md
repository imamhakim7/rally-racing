# APEX-63 — Race vs CPU: a playable opponent race from the menu

Epic: `2026-Q4-APEX-RALLY-APEX-03` — CPU Opponents & Racing Balance.

Consumes: **#APEX-45/#APEX-46/#APEX-47** (the in-world drivable player car, gate
detection, single telemetry source), **#APEX-7** (`createRaceField`/`CpuDriver`/
`simulateRace`), **#APEX-8** (`DifficultyTier`), **#APEX-11** (menus), **#APEX-52**
(laps).
Unblocks: difficulty/balance tuning against a *playable* field, and the eventual
multi-lap CPU field.

Related ADRs: [0001](../adr/0001-race-vs-cpu-is-a-composition-not-a-core-change.md),
[0002](../adr/0002-player-enters-cpu-field-as-a-driver-body.md),
[0003](../adr/0003-live-standings-and-result-order-contract.md),
[0004](../adr/0004-race-query-param-stays-an-attract-mode.md).

## Problem

The only CPU race today is `?race=<stageId>` (`AiRaceScene`): it drives four seeded CPU
cars but has **no player car, no HUD, no input, no menu entry and no results screen** —
it is an attract/evidence scene. The menu's "Race" starts a **solo time trial** whose
opponents are fixed authored times (`OpponentDef[]`), not cars. There is therefore no
way a player can reach a real "play against the CPU" race: two systems exist, neither is
a playable bout.

## Goal

A menu-selectable **Race vs CPU** mode: the player drives the in-world car
(#APEX-45/#APEX-46/#APEX-47) on the chosen circuit against N seeded CPU cars from the
same deterministic field, with a selectable difficulty tier (#APEX-8), live
position/standings/gaps, and a finish-results screen listing the player and every CPU
car in a correct order — proven end-to-end in a real browser.

## Non-goals

- **CPU multi-lap field.** v1 races one lap (ADR 0003); multi-lap CPU progress is a
  follow-up that never touches `simulateRace`.
- **New collision/damage physics.** The player enters the CPU separation/overtake rules
  as a body (ADR 0002); no contact resolution is added.
- **Difficulty *balance* tuning.** We reuse #APEX-8's tiers; we do not re-tune them here.
- **Replacing `?race=`.** The attract/deep-link mode is preserved (ADR 0004).

## Architecture (epic binding)

Epic principle 1: *simulation is separate from rendering*. The playable mode is a new
**composition controller** (`src/race/raceVsCpu.ts`) that threads the existing pieces
together under the engine's fixed-timestep loop — it changes **neither** `simulateRace`
nor `AiRaceScene` (ADR 0001):

```
                 StageCircuit (#APEX-4)   +  InputManager (#APEX-12)
                           │                       │  input.read() → VehicleInput
   createRaceField ──▶ N × CpuDriver ──┐           ▼
   (seed, tier)                        │      PlayerCar Vehicle (#APEX-45)
                                       │           │
      ┌────────────────────────────────┼───────────┴─────────────┐
      │            RaceVsCpuController (pure, headless)           │
      │  · steps player Vehicle + N CpuDriver once per fixed dt    │
      │  · player as DriverBody in every CPU's opponents (ADR 0002)│
      │  · per-car GateCrossingDetector → laps/live standings      │
      │  · RaceController for the player's countdown/gates/result  │
      └───────────────────────────────────────────────────────────┘
                           │
        ┌──────────────────┼───────────────────────┐
        ▼                  ▼                       ▼
  stage scene +       RaceVsCpuHUD             RaceVsCpuResult
  player + CPU meshes (position, gap)          (player + CPU rows)
```

### Modules (`src/race/`, `src/scenes/`, `src/ui/`)

| Module | Responsibility |
| --- | --- |
| `src/race/raceVsCpu.ts` | `RaceVsCpuController`: fields the race, steps player + CPU in lockstep, counts laps, ranks live standings, merges the finish result. Pure TS, headless-testable. |
| `src/ai/types.ts` | Add `DriverBody` (ADR 0002). `CpuDriver.control` widens its `opponents` parameter to `readonly DriverBody[]`. |
| `src/race/vsCpu-results.ts` | Result merge: actual crossing order, competition ranking, `gapToLeaderSeconds`, the `finishOrder` structural contract. |
| `src/scenes/raceVsCpuScene.ts` | Renders the stage + player car (reusing `createStageScene`'s player factory) + N CPU car meshes driven by the controllers' states; chase camera stays on the player. |
| `src/ui/menu.ts` + `src/ui/menu-model.ts` | Mode choice ("Time Trial" / "Race vs CPU") + stage + difficulty tier; pure view models for labels. |
| `src/main.ts` | Composition root: add a `startVsCpu`/`quitVsCpu` branch alongside the existing solo race and the `?race=` branch, swapping the active scene through a thin `SceneHandle` proxy (`createRaceVsCpuScene` owns the `RaceVsCpuController`). |

### Interfaces & data contracts

```ts
// src/ai/types.ts — ADR 0002 (signature widening, no behaviour change)
export interface DriverBody {
  readonly id: string;
  readonly finished: boolean;
  position(): { x: number; z: number };
  speed(): number;
}

// src/race/raceVsCpu.ts — the playable controller (pure)
export interface VsCpuOptions {
  circuit: StageCircuit;               // validated #APEX-4 circuit
  tier: DifficultyTier;                // #APEX-8
  seed?: number;                       // determinism for the CPU field (default per stage)
  opponentCount?: number;              // N CPU cars (default 4)
  playerName?: string;                 // results label (default "You")
  gates: RaceGate[];                   // resolved #APEX-46 gates, for per-car detectors
}

/** One unified row in live standings and the finish result (player + CPU). */
export interface CarStanding {
  id: string;
  name: string;
  isPlayer: boolean;
  lap: number;                 // 1-based
  progress: number;            // 0..1 within the current lap
  gap: number | null;          // seconds behind the leader; null while not running
  finishTime: number | null;   // actual live crossing time, null until finished
  finished: boolean;
}

export interface VsCpuResult {
  valid: boolean;              // false only if the player is invalidated (misses)
  standings: CarStanding[];    // ordered (lap desc, progress desc), then finishTime
  player: { position: number | null; totalTime: number; penaltySeconds: number };
  finishOrder: string[];       // actual crossing order, every car id
}

export interface RaceVsCpuController {
  readonly phase: RacePhase;   // stage_select | countdown | racing | finished | invalidated
  readonly standings: CarStanding[];
  readonly result: VsCpuResult | null;
  update(dt: number): void;    // one fixed step (player + CPU)
  crossGate(gateId: string): void; // player gate crossings (from the player detector)
  restart(): void;
  quit(): void;
}
```

- **Clock.** One fixed `dt`, driven by the engine (`sceneHandle.update` + the
  `onUpdate` hook), exactly as the solo race does. Both player and CPU step in that same
  tick, so live positions are lockstep and camera/HUD/audio read one world.
- **Countdown.** Reuses `RaceController`'s `stage_select → countdown → racing` gate:
  `inputEnabled` is true only while `racing`, so the player is frozen during countdown,
  and the CPU cars hold throttle until the same phase (`driver` emits neutral while not
  `racing`). Restart/quit reuse `RaceController.restart()/quit()` plus a CPU-field reset.
- **Player position source.** The single in-world `PlayerCar` (#APEX-47); its
  `position()` feeds the player's `GateCrossingDetector`, and a `PlayerBody` adapter over
  its `Vehicle` feeds the CPU avoidance rules.
- **CPU finish.** As in `AiRaceScene`: a `CpuDriver` crossing `line.length − 0.5 m` is
  marked finished and parked off the line (`parkOffLineCar`).
- **Result order contract (ADR 0003).** In a non-interactive run (recorded input or a
  seeded autopilot player), the CPU finish order equals
  `simulateRace(circuit, { cars, seed, tier }).finishOrder` restricted to the same ids;
  in every run the CPU field must finish with no parked-on-line/off-road cars.

### Invariants

1. **One world, one clock.** Player and CPU cars advance in the same fixed step; the HUD,
   minimap, pace notes and audio all read the one in-world player car, never a second
   hidden `Vehicle`.
2. **CPU determinism preserved.** `createRaceField(circuit, { seed, tier })` is the only
   construction; the same seed ⇒ the same field as `simulateRace`/`AiRaceScene`.
3. **Every car appears in standings and results.** Live standings list player + N CPU;
   the finish result has N+1 rows, no dropped car, no duplicate.
4. **Order matches crossing reality.** Standings rank by actual live crossing
   (lap, progress), not by a cached simulation; the simulation `finishOrder` is the
   oracle only for the non-interactive parity gate.
5. **No console errors in the e2e real-browser run**; the CPU mode is reachable from the
   menu (a test fails if it is watch-only or unreachable).
6. **Countdown gates input** for the player *and* holds the CPU cars on the grid.

### Edge cases

- Player invalidated (misses > `maxPenalties`): result `valid: false`, CPU cars still
  finish and their rows remain; standings show the player as invalidated, not ranked as
  finished.
- Player parks on the line: CPU cars overtake/avoid it via the `DriverBody` rules; a
  finished player is ignored like a finished CPU.
- `opponentCount` 0 or a tier that fails `isDifficultyTier`: coerce to the #APEX-8
  default (`normal`) and clamp count ≥ 1; never crash the menu.
- Restart mid-race: player resets to the start pose, CPU field re-placed from the same
  seed, detectors re-armed, clock zeroed.
- Seed/tier persist across restart (same field) unless the player changes them in the
  menu.

## Acceptance criteria (Given/When/Then)

- **AC1 — reachable from the menu.** Given the home menu, When the player chooses "Race
  vs CPU" and a stage + difficulty, Then the race starts on that stage with the player
  car on the grid and N CPU cars beside it.
- **AC2 — player + CPU race the circuit.** Given a vs-CPU run, When the race runs, Then
  the player car is driven by input and the CPU cars drive the circuit (visible, not
  parked/off-road), and live standings show every car with position and gap.
- **AC3 — results order matches the simulation.** Given a non-interactive vs-CPU run,
  When every car finishes, Then the CPU finish order equals
  `simulateRace(...,{ seed, tier }).finishOrder`, and the results screen lists the player
  and every CPU in the actual crossing order.
- **AC4 — countdown gates input, restart/quit work.** Given a started vs-CPU run, When
  the countdown is live, Then player input and CPU cars are frozen; Restart replays the
  same seeded field; Quit returns to the menu.
- **AC5 — input parity.** Given keyboard, gamepad and touch, Then each drives the player
  car in the vs-CPU race through the shared `InputManager`.
- **AC6 — `?race=` preserved.** Given `?race=<stageId>`, Then the watch-only
  `AiRaceScene` still boots (attract mode) with no player carc/HUD/input, and the e2e
  and smoke pass with no console errors.

## How to test

- **Unit (Vitest, headless).**
  - `tests/race-vs-cpu.test.ts` — field construction = `simulateRace`'s for a seed;
    countdown gates player + CPU; standings list N+1; non-interactive parity of CPU
    `finishOrder` vs `simulateRace`; restart/quit reset.
  - `tests/vsCpu-results.test.ts` — ranking, ties, gaps, invalidated player, no dropped
    rows.
  - `tests/driver-body.test.ts` — `PlayerBody` accepted by `CpuDriver.control`; a
    finished player ignored like a finished CPU.
  - `tests/menu-model.test.ts` — mode choice + difficulty view models.
  - `tests/gate-wiring.test.ts` — per-car detectors re-arm on restart and stage swap.
- **e2e (real browser).** Extend `e2e/` (or a new `e2e/race-vs-cpu.mjs`): menu → Race
  vs CPU → countdown → player crosses gates → finish → standings list player + every CPU
  in order, and assert **zero console errors**. A run that leaves the mode watch-only or
  menu-unreachable fails.
- **Static seam (no browser).** `tests/boot-wiring.test.ts` pin: `?race=` → `AiRaceScene`
  and the menu vs-CPU entry (`onRaceVsCpu`) → `createRaceVsCpuScene` (which owns the
  `RaceVsCpuController`), so a regression is caught in milliseconds (mirrors #APEX-26).
- `bun run typecheck` — clean. `bun run build` — clean.

## Evidence plan

- `docs/evidence/APEX-63-tests.txt` / `APEX-63-typecheck.txt` / `APEX-63-build.txt` —
  green suite, clean tsc, clean production build.
- `docs/evidence/APEX-63-parity.txt` — non-interactive CPU `finishOrder` vs
  `simulateRace.finishOrder` for the shipped stage × tier × seed sweep (`scripts/controller-parity.ts`).
- `docs/evidence/APEX-63-e2e.json` + `APEX-63-e2e-results.png` — real-browser run:
  menu → Race vs CPU → countdown → player drives the gates → finish → standings/results;
  `ok: true`, no console errors.
- `?race=` preservation (AC6) is pinned statically by `tests/boot-wiring.test.ts` (no browser needed).

## Risks & open questions

- **Player perturbs the pack** — an interactive run may reorder the CPU field (they
  avoid/overtake the player). The order parity gate therefore uses a *non-interactive*
  oracle (ADR 0003); the interactive expectation is "completes, no parked/off-road cars".
- **One-lap v1** is shorter than the solo 3-lap trial (accepted, ADR 0003); the multi-lap
  CPU field is the explicit follow-up.
- **Perf** — N+1 cars under the fixed step on low hardware; covered by the existing
  frame-budget governor (#APEX-13) and treated as a regression target, not a blocker.

## Rollback

Removing the menu entry and the `startVsCpu`/`quitVsCpu` wiring returns the game to the solo
trial + `?race=` attract mode. No schema, persistence or asset change.
