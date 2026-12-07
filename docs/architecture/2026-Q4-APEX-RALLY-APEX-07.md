# Epic architecture — `2026-Q4-APEX-RALLY-APEX-07` Playable Rally: Player Car in the World

Binding design for every ticket under this epic. If a ticket needs to diverge, it
updates this document first, then the code (SDD rule: **spec → change → test →
validate**). This is the single canonical copy for the epic.

> Revision `r2` (APEX-52): the epic's circuits become **closed loops** and the race
> gains **laps**. See *Principle 8* and the `#APEX-52` ticket below. Everything else
> is unchanged from `r1`.

## Why

The shipped Apex Rally build is not playable. The default route boots
`src/stage/scene.ts` — a *static inspection scene* whose own comment says
"Nothing to interpolate until the vehicle (#APEX-2) drives the camera". The
physics `Vehicle` (#APEX-2) is stepped only by the headless harness in
`src/race/telemetry.ts`, and the only car-bearing scene (`?race=`) is a
watch-only CPU race (#APEX-7) with no player car. Operator report: *"the game is
still not playable, no car to play."*

## Goal

Make Apex Rally a playable rally game: a visible, drivable **player car** in the
live stage world with a **chase camera** and **in-world checkpoint detection**,
reachable from the **default entry point** and the **menu**, on **closed-loop
circuits the player can lap**, and guarded against regression in CI.

## Principles

1. **Compose, don't rebuild.** Reuse the existing stack: the physics `Vehicle`
   (#APEX-2), `buildStageWorld` (#APEX-4/#APEX-28/#APEX-29), the car mesh
   (`src/scenes/carMesh.ts`), `CpuDriver` (#APEX-7), the shared `InputManager`
   (#APEX-12), stage `containment` / `physicsSurfaceAt`, and `RaceController`
   (#APEX-3). The new work is *composition*.
2. **One car implementation.** The player car lives in exactly one module
   (`src/scenes/playerCar.ts`, #APEX-45). Every entry point — the default route,
   Menu → Race, and stage swaps — builds it through the stage scene's
   `StagePlayer` factory (`createStageScene(..., { player })`). No ticket
   re-composes a car or chase camera of its own.
3. **One authority per concern.** `RaceController` owns race state; the car owns
   its pose; `StageSession` binds them. The in-world gate detector (#APEX-46)
   reports gate *events* — it never decides race phase. `src/main.ts` feeds
   `RaceController` from those events, never from a keyboard simulation.
4. **One scene contract.** The player run is the ordinary `StageSceneHandle`
   (`src/engine/scene.ts` + `src/stage/scene.ts`), so `EngineApp`'s fixed-timestep
   loop drives it exactly like the static scene and the CPU race. It is steppable
   headlessly (no GL/DOM) and therefore unit-testable.
5. **The world is the source of truth for the car.** Surface comes from the
   circuit's zones (`physicsSurfaceAt(circuit, t)`), the corridor constraint from
   `world.containment`, and gate crossings from the car's own swept position —
   never a keyboard simulation of them.
6. **Deterministic.** No `Math.random`, no wall clock in the simulation path: the
   same `(dt, input)` sequence reproduces the same trajectory, matching the
   determinism contract of `src/physics` and `src/ai`.
7. **Fail closed at boot.** The WebGL2 capability gate runs *first*; an
   unsupported browser still receives the actionable screen (#APEX-14) and never
   a black canvas.
8. **A circuit is a closed loop; a run is a number of laps.** The centreline of
   every playable circuit is a loop: its start and finish line coincide at the
   spline seam, so a car crosses the line and continues. `RaceController` owns
   the lap count (`StageDefinition.laps`), increments the lap counter at the line
   and resets per-lap gate progress until the final lap ends the run. The stage
   data, not the scene or the HUD, decides which circuits loop and how long they
   are (#APEX-52). Single-lap behaviour is the `laps = 1` case and stays the
   default for hand-built stages, so existing runs are unchanged.
9. **Ports, not concrete coupling.** Detection consumes a small structural
   `RaceGate` shape and a car-position source; it does not import `three.js` or
   the scene. This keeps the detector headless-testable and lets the player-car
   ticket (#APEX-45) land the visible car without a second rewrite.
10. **The deterministic harness stays.** The headless `runHeadlessRace` (#APEX-9)
    remains the CI gate for CPU-race determinism; it is not replaced by the
    browser play path.

## System shape

```
 StageLibrary ──load(id)──▶ StageCircuit (closed centreline)
                                 │
                          buildStageWorld ──▶ StageWorld (road, gates, containment, minimap, sky)
                                 │
 InputManager ──VehicleInput──▶ createStageScene(library, id, { player })   StageHandle
                                 │   └─ player(context) ─▶ createPlayerCar (#APEX-45)
                                 │                          • Vehicle.step()
                                 │                          • containment.apply()
                                 │                          • physicsSurfaceAt()
                                 │                          • chase camera
                                 │
                                 └─ gate crossing sweep (#APEX-46) ──▶ onGateCrossed(id)
                                          │ car pose              │ gate events
                                          ▼                       ▼
                                     rendering        StageSession.crossGate(id) ──▶ RaceController
                                          │                                          • lap counter (#APEX-52)
                                          ▼
                                     RaceHud (speed / time / next gate / minimap)
```

`src/scenes/playerCar.ts` (#APEX-45) is the car + chase camera. The stage scene
owns the world and drives the car on its fixed step. The in-world gate detector
(#APEX-46) turns the car's swept position into gate events. `src/main.ts` is the
composition root: it selects the scene (`?race=` CPU scene vs. player run), wires
`StageSession`, the HUD, pace notes and audio, owns the menu transitions, and
routes Menu → Race into the chosen stage; the default entry shows the home menu
over the rendered world/car and starts a stage only via Play → stage select →
Race (#APEX-48, corrected by #APEX-62). Quit returns to the menu.

For #APEX-47 the composition root reads the car exactly once: a read-only
`TelemetryFeed` is created over `stageScene.player` and its values are *projected*
into the HUD, minimap dot, pace notes and audio mix. None of those views step the
car, own race state, or fall back to a keyboard simulation — the keyboard
telemetry harness (`createTelemetryHarness`) is removed from the playable path.

## Interfaces owned by this epic

```ts
// src/stage/scene.ts — the stage scene builds one player car per built world.
interface StagePlayerContext { scene; camera; world; circuit; spline; weather }
interface StagePlayer {
  update(dt: number): void;
  interpolate(alpha: number): void;
  dispose(): void;
}
interface StageSceneHandle extends SceneHandle {
  readonly current: StageCircuit;
  readonly player: StagePlayer | null;   // the drivable car (#APEX-45)
  load(id: string): StageCircuit;         // swap stage without a page reload
  reset(): void;
}

// src/scenes/playerCar.ts (#APEX-45) — the one player car.
interface PlayerCar extends StagePlayer {
  readonly vehicle: Vehicle;
  readonly mesh: THREE.Group;
  readonly surface: Surface;
  readonly progress: number;
  telemetry(): VehicleTelemetry;
  setInput(input: VehicleInput): void;
  position(): { x: number; z: number };
  reset(): void;                          // respawn on the start line
}

// A resolved gate crossing emitted by the in-world swept-plane check (#APEX-46).
interface GateCrossing { gateId: string }

// src/race/telemetry.ts (#APEX-47) — the one telemetry projection of the car.
interface TelemetryFeed {
  read(): HudTelemetry;                   // { speedKmh, progressRatio? }
  position?(): { x: number; z: number } | null;
  surface?(): Surface;
  slip?(): number;
  dispose(): void;
}
function createVehicleTelemetryFeed(
  source: () => VehicleTelemetrySource | null,  // pulled per read: stage swaps
): TelemetryFeed

// src/race/gate-crossing.ts (owned by #APEX-46) — the structural detector port.
interface RaceGate {                 // structural view of StageWorld.gates
  id: string;
  x: number; z: number;              // gate centre in world space
  heading: number;                   // yaw: local +z runs along the centreline
  width: number;                     // gate aperture
}
class GateCrossingDetector {
  constructor(gates: readonly RaceGate[])
  setGates(gates: readonly RaceGate[]): void   // reset for a new stage
  reset(): void                                 // reset for a new run
  update(position: { x: number; z: number } | null): string[]  // ids crossed since last call
}

// src/race/index.ts (extended by #APEX-46)
interface RaceBootOptions {
  gates?: readonly RaceGate[]
  carPosition?: () => { x: number; z: number } | null
}
interface RaceBoot {
  setGates(gates: readonly RaceGate[]): void
  // ...
}
```

## Invariants

1. The car is placed on the road corridor at `circuit.start` (position + heading)
   and is contained by `world.containment` every step.
2. A gate fires **at most once per run** until the car leaves and re-enters behind
   it (armed/disarmed sweep): crossing is a forward `signedDistance` sign change
   within `±width/2` (#APEX-46).
3. `dt` is the only time source; non-finite/non-positive `dt` is ignored.
4. `load(id)` swaps the world, camera and car pose in place — **no page reload**.
5. The engine's fixed-step loop calls `scene.update(dt)` **before** `onUpdate(dt)`
   (the race clock), so a gate crossed during a step is applied to the same step.
6. On boot the default route (`/`, no `?race=`) shows the **home menu** over the
   already rendered world and player car (the session stays at `stage_select`, no
   auto-start). **Play → stage select → Race** starts the chosen stage's countdown
   and exposes the player car; **Quit** returns to `stage_select`, shows the menu
   and respawns the car on the next start — no reload (#APEX-48/#APEX-62).
7. The unsupported-browser path is checked before any scene is constructed.
8. HUD, minimap, pace notes and audio read the car through one read-only
   `TelemetryFeed` (`#APEX-47`); a missing car reads neutral, never throws, and
   the feed is re-pulled after a stage swap rather than captured once.
9. **Closed-loop circuits.** For a bundled circuit `spline.closed === true`, the
   start pose lies on the centreline and the finish line sits at the spline seam
   (same world position as the start), so crossing it continues the loop with no
   gap, teleport or dead end; sampled arc length meets the agreed target
   `CIRCUIT_TARGET_LENGTH_M` (#APEX-52).
10. **Lap counting.** `RaceController` exposes `currentLap` / `totalLaps`; a finish
   crossing on a `laps > 1` stage increments the lap counter and resets checkpoint
   progress, and only the final lap transitions to `finished` (#APEX-52).

## Acceptance (epic level)

- Opening `/` (no query parameter) shows the **home menu** (world and car rendered
  behind); **Play → stage select → Race** produces a playable run: a visible,
  drivable car in a live stage, a chase camera, a countdown then timer, in-world
  gate detection, and results.
- Staying on the road lets the player complete continuous laps of a closed
  circuit; the lap counter advances at the line.
- **Quit** returns to the menu; a fresh run needs no page reload.
- Unsupported browsers still receive the actionable fallback screen (#APEX-14).
- CI fails a build that ships without a drivable car (#APEX-49).

## Ticket map

- **#APEX-45** Player car + chase camera in the live stage world
- **#APEX-46** Checkpoints driven by in-world gate crossings
- **#APEX-47** The in-world vehicle is the single telemetry source (HUD/minimap/pace/audio)
- **#APEX-48** Default entry and menu Start Race both boot a playable run
- **#APEX-49** CI gate that fails a build shipping without a drivable car
- **#APEX-50** Restore `src/main.ts` boot wiring lost in the PR #7 rebase
- **#APEX-51** Re-land the cancelled integration and merge work
- **#APEX-52** Extend circuit length and make it a closed loop to support laps
- **#APEX-62** Default entry shows the menu (home); Play → stage select → Race (fixes #APEX-48 regression)

## Epic acceptance (inherited by tickets)

- The default entry point (`index.html` → `src/main.ts`) shows the **home menu**
  over a rendered, drivable car in the live stage world, and **Play → stage
  select → Race** reaches that car with no page reload.
- The car is visible with a chase camera and moves under player input.
- Passing gates (in order) records splits and advances HUD progress; missing gates
  applies the documented penalty and the miss limit invalidates the run; the finish
  shows a results screen — all **driven by the car**, not a keyboard harness.
- CI fails any build that ships without a drivable car.

## Dependency note

`#APEX-45` (visible car + chase camera) is a hard blocker for the *visible* play path.
`#APEX-46` is deliberately designed so detection is decoupled from rendering: it
consumes a car-position port and a structural gate list, so it can be implemented and
unit-tested against the physics `Vehicle` position before the rendered car lands, and
then composed with #APEX-45 without rework.
