# APEX-45 — Render the player car in the live stage world with a chase camera

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Depends on: **#APEX-2** (`Vehicle.step(input, dt, surface)`), **#APEX-4** (`StageCircuit` +
`StageWorld` + `sampleSpline`), **#APEX-12** (`InputManager` → `VehicleInput`),
**#APEX-28** (`StageWorld.containment`, `physicsSurfaceAt`), **#APEX-29** (sky/weather).
Unblocks: **#APEX-46** (in-world gate crossings), **#APEX-47** (in-world telemetry source),
**#APEX-48** (default/menu playable boot).

## Problem

The default route (`/`) boots `createStageScene` — a **static inspection scene**: its
`interpolate` is literally empty with the comment *"Nothing to interpolate until the
vehicle (#APEX-2) drives the camera"*. The physics `Vehicle` is only stepped by the
headless harness (`src/race/telemetry.ts`) and the only car-bearing scene (`?race=`) is a
watch-only CPU race (#APEX-7) with **no player car**. There is a road, a sky and gates,
but nothing to drive: the product is not playable.

## Goal

The default stage route renders the player's rally car **on the road** and drives it with
the shared `InputManager` through the one fixed-timestep `Vehicle` step, followed by a
chase camera that never detaches. The car reads the stage's authored surface grip and is
contained by the road ribbon (`StageWorld.containment`). Every bundled stage is drivable,
and switching stages through the existing menu rebuilds the car on the new world.

## Non-goals

- **In-world gate crossings / checkpoints** — #APEX-46. The race HUD keeps its interim
  keyboard gate harness; this ticket does not feed `RaceController.crossGate`.
- **Single in-world telemetry source** (HUD/minimap/pace notes/audio) — #APEX-47. The car
  exposes telemetry for the next ticket; the HUD still reads the harness.
- **Default entry + menu Start Race booting a playable run** — #APEX-48. This ticket makes
  the car visible and drivable at `/`; #APEX-48 owns the run lifecycle wiring.
- **Car-car collision / damage**, new art, opponent cars — none.
- **A new physics model** — reuse `Vehicle` exactly; determinism is preserved.

## Architecture (epic binding)

The epic binds composition, not a rebuild: reuse `buildStageWorld` (#APEX-4),
`buildCarMesh` (#APEX-2/#APEX-7), `Vehicle` (#APEX-2), `InputManager` → `VehicleInput`
(#APEX-12), `physicsSurfaceAt` (#APEX-28/#APEX-42) and `StageWorld.containment` (#APEX-28).
The new work is one **player-car scene layer** composed over the resolved `StageWorld`, and
the dependency is inverted so the stage subsystem does not import the scene subsystem:

```
src/stage/scene.ts   exposes a StagePlayer port + StageSceneOptions.player factory
src/scenes/playerCar.ts   implements that port (car mesh + Vehicle + chase camera)
src/main.ts          is the composition root: wires InputManager into the player factory
```

### Modules & interfaces

`src/stage/scene.ts` (extends `StageSceneHandle`):

```ts
export interface StagePlayerContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  world: StageWorld;
  circuit: StageCircuit;
  spline: SampledSpline;          // sampled once for the world
  weather: () => WeatherPreset;   // live sky weather, so grip follows runtime changes
}
export interface StagePlayer {
  update(dt: number): void;
  interpolate(alpha: number): void;
  dispose(): void;
}
export interface StageSceneOptions {
  /** Build the drivable player car for a freshly built world (omitted ⇒ static scene). */
  player?: (context: StagePlayerContext) => StagePlayer | null;
}
// StageSceneHandle gains: readonly player: StagePlayer | null;
// createStageScene(library, initialId?, options?); load(id) rebuilds the player.
```

`src/scenes/playerCar.ts`:

```ts
export interface PlayerCar extends StagePlayer {
  readonly vehicle: Vehicle;
  readonly mesh: THREE.Group;
  readonly surface: Surface;              // physics surface under the car
  telemetry(): VehicleTelemetry;
  setInput(input: VehicleInput): void;    // deterministic override for tests
  position(): { x: number; z: number };
  reset(): void;
}
export interface PlayerCarOptions {
  input?: () => VehicleInput;  // e.g. () => inputManager.read()
  color?: number;
}
export function createPlayerCar(context: StagePlayerContext, options?: PlayerCarOptions): PlayerCar;
```

### Behaviour

- **Start pose.** `circuit.start.position` + `headingDeg`; ground `y` from the sampled
  spline at `t=0`. The car is placed (and the camera attached) at construction, so it is
  visible before the first fixed step.
- **Fixed step (`update(dt)`).** Resolve the car's arc-length fraction `t` via
  `world.containment.project(x, z)`, pick `physicsSurfaceAt(circuit, t, weather())`, then
  `vehicle.step(input, dt, surface)` and `world.containment.apply(vehicle)` — the same
  barrier the CPU field uses. No `dt` other than the engine's fixed step touches physics.
- **Grip/containment.** Zone-authored grip (weather-scaled) reaches the tyre forces; a car
  that runs wide is pulled back inside the corridor and damped.
- **Chase camera.** From the interpolated previous→current pose: camera at a local offset
  `(0, 4.5, -10)` behind/yaw, looking slightly ahead. Because it is derived from the
  interpolated pose it is frame-rate independent, smooth and always attached.
- **Stage swap.** `load(id)` disposes the previous world **and** the previous car, then
  builds a new car on the new spline (start pose, containment, surface, camera).

### Edge cases

- Zero/negative/non-finite `dt` → the vehicle itself no-ops; camera still tracks.
- Car at rest or reversing → chase camera stays behind the body heading.
- Rain/fog/dusk weather → `physicsSurfaceAt` scales the authored grip (world is unchanged).
- Mounting outside the corridor (start off-line / teleport) → `containment.apply` clamps on
  the first step; the camera follows the corrected pose.
- Dispose is idempotent; world swap must not leak the car's geometries/materials.

## Acceptance criteria (Given/When/Then)

1. **Car visible at `/` (no query params).** Given a supported browser at `/`, when the
   stage scene is created, then a car group exists on the road at the stage start pose and
   is inside the camera frustum.
2. **Controls drive the physics step.** Given `InputManager` defaults, when `W`/Up is held
   the car accelerates, `S`/Down brakes then reverses, `A`/`D` steer, `Space` handbrakes;
   and the motion is produced only by the fixed `Vehicle.step` (same inputs + steps ⇒ same
   pose).
3. **Chase camera trails and never detaches.** Given a run of fixed steps, when rendered,
   then the camera stays within a bounded distance of the car and keeps it in view.
4. **Surface grip + ribbon containment apply.** Given a car driven onto a low-grip zone,
   then its cornering/braking differ from tarmac; given a car steered off the road, then
   `containment` returns it inside the corridor with damped lateral speed.
5. **Every bundled stage is drivable.** For every stage in `src/stage/data/`, a player car
   builds at the start, steps forward, stays inside the corridor and keeps the camera on it.

## How to test

- `bun run test` — new `tests/playerCar.test.ts` (AC1–AC5) plus `tests/stage-scene.test.ts`
  (player port + rebuild on stage swap) and `tests/boot-wiring.test.ts` (default route wires
  the player).
- `bun run typecheck`.
- `bun run dev`, open `http://localhost:5173/`: a car sits on the road; hold `W` to move,
  `A`/`D` to steer, `Space` to drift; switch stages from the menu and repeat.
- Browser evidence: `scripts/evidence-apex45.mjs` screenshots the default route with the car
  and reports the physics-derived pose (car on road, coverage) to
  `docs/evidence/APEX-45-*.json/png`.
