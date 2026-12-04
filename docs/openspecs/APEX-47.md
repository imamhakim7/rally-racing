# APEX-47 — Make the in-world vehicle the single telemetry source

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Depends on: **#APEX-45** (the visible, drivable in-world player car, `src/scenes/playerCar.ts`).
This branch stacks on the #APEX-45 change so the in-world vehicle actually exists to project.

## Problem

`src/race/telemetry.ts` composes a **keyboard-driven, headless `Vehicle` harness**
(`createTelemetryHarness`). The HUD speed, the minimap marker, the co-driver pace notes
(#APEX-18) and the audio mix (#APEX-17) all read that harness rather than the rendered
car, so every readout can disagree with what the player sees: the HUD/mix are driven by a
second, invisible vehicle that is stepped by the harness instead of the world.

The epic architecture is explicit (Principle 2, "One simulation, many views"): there is
exactly one authoritative simulation per run — the physics `Vehicle` stepped by the
fixed-timestep engine loop — and the HUD, minimap, pace notes and audio are **projections**
of it; none of them steppers or owns race state.

## Goal

The in-world `Vehicle` (#APEX-45) becomes the **single telemetry source**: one
`TelemetryFeed` port projects that vehicle's position, speed, slip and resolved surface to
every consumer, so the values the player sees drive the HUD, minimap, pace notes and
audio. The standalone keyboard harness is removed; the deterministic headless harness
(#APEX-9, `runHeadlessRace`) stays for tests.

## Design

### The port is a read-only projection, not a stepper

`TelemetryFeed` loses its `update(dt)` step — the world already steps the car through the
engine's fixed step (`StageSceneHandle.update` → `PlayerCar.update`). Keeping a second
`update` on the port is exactly the "second simulation" defect this ticket removes.

```ts
// src/race/telemetry.ts
export interface TelemetryFeed {
  /** Latest snapshot; must never throw. */
  read(): HudTelemetry;
  /** Release resources. Idempotent. */
  dispose(): void;
  /** World position in the x/z plane (pace notes arc-length, minimap). */
  position?(): { x: number; z: number } | null;
  /** Resolved physics surface under the car (audio bus). */
  surface?(): Surface;
  /** Tyre slip normalised 0..1 (audio tyre bus). */
  slip?(): number;
}

/** Structural view of the one in-world vehicle the feed projects. */
export interface VehicleTelemetrySource {
  telemetry(): VehicleTelemetry;         // speed/slip/yaw, from the physics Vehicle
  position(): { x: number; z: number };  // interpolated world position
  readonly surface: Surface;             // resolved physics surface
  readonly progress: number;             // arc-length fraction in [0,1]
}

/** Project the current in-world vehicle. `source()` is dynamic: a stage swap
 *  rebuilds the car and the feed follows it without a stale reference. */
export function createVehicleTelemetryFeed(
  source: () => VehicleTelemetrySource | null,
): TelemetryFeed;
```

`read()` returns `{ speedKmh, progressRatio? }`; `slip01` is exposed through the
`slip()` method and the surface through `surface()`, so the audio bus reads the car
directly. `HudTelemetry` gains an optional
`progressRatio` so `buildHudState` places the minimap dot from the car's own arc-length
fraction, falling back to the controller's gate-derived `progressRatio` when absent (so
existing callers and tests are unchanged).

### Composition (`src/main.ts`)

```ts
const telemetry = createVehicleTelemetryFeed(
  () => (stageScene?.player as PlayerCar | null) ?? null,
);
```

- HUD speed: `telemetry.read().speedKmh` (in-world car).
- Minimap: `read().progressRatio` from the car's containment projection.
- Pace notes: `telemetry.position()` → `nearestDistanceOnSpline`.
- Audio: `speed01` from the car speed; `surface` from `telemetry.surface()`; `slip01` from
  `telemetry.slip()`; listener from `telemetry.position()`.

The keyboard harness (`createTelemetryHarness`, `TelemetryHarnessOptions`) and its import
of `src/input/keyboard` are deleted. `runHeadlessRace` (#APEX-9) is untouched.

### Edge cases

- **No car** (static scene or headless): `read()` returns `{ speedKmh: 0 }`, `position()`
  returns `null`, `surface()` falls back to tarmac, `slip()` returns `0`; never throws.
- **Stage swap**: the source is pulled per read, so the rebuilt car is projected.
- **Slip units**: the audio model wants `0..1`; the projection normalises the physics
  `slipAngle` (and drifting flag) into that range, documented in the code.

## Acceptance criteria (Given/When/Then)

- **AC1** Given the in-world car is moving, When the HUD reads telemetry, Then the speed
  equals the in-world `Vehicle`'s `speedKmh` and no keyboard harness is composed.
- **AC2** Given the car's arc-length progress advances, When the HUD state is built, Then
  the minimap dot is placed at the car's `progressRatio` (continuous), not only the last
  gate fraction.
- **AC3** Given the car is on a surface, When the audio mix steps, Then the surface is the
  car's resolved physics surface and `slip01` is derived from the car's telemetry.
- **AC4** Given a stage swap rebuilds the car, When the feed reads, Then it projects the
  new car (the feed holds no stale car reference).
- **AC5** Given there is no car, When the feed reads, Then it returns neutral telemetry
  without throwing.
- **AC6** `createTelemetryHarness` is gone from the playable path; the deterministic
  headless harness (#APEX-9) still runs.

## How to test

- `bun run test` — new `tests/telemetry.test.ts` (AC1, AC3, AC4, AC5), `tests/hud-model.test.ts`
  (AC2), `tests/boot-wiring.test.ts` (AC1/AC6: main wires `createVehicleTelemetryFeed`,
  never `createTelemetryHarness`), and the #APEX-9 determinism suite (AC6).
- `bun run typecheck`, `bun run build`, `bun run test:e2e`.
- Evidence note in `docs/evidence/APEX-47-*.txt`.
