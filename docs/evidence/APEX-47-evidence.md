# APEX-47 — evidence: the in-world vehicle is the single telemetry source

Ticket: `#APEX-47` (epic `2026-Q4-APEX-RALLY-APEX-07`).
Branch: `chore/APEX-47-make-the-in-world-vehicle`, rebased on `main` after `#APEX-45`
(the visible, drivable in-world player car) merged; the in-world `Vehicle` this ticket
projects is therefore `main`'s own player car, not a stacked copy.

## What changed

- `src/race/telemetry.ts` — `TelemetryFeed` is now a **read-only projection** of the one
  in-world car: it lost its `update(dt)` (the engine's fixed step already drives the
  vehicle) and gained `position()`, `surface()` and `slip()`. New
  `createVehicleTelemetryFeed(source)` pulls the current car lazily (a stage swap
  rebuilds it) and `slip01FromTelemetry()` normalises physics slip into the audio `0..1`
  unit. The keyboard harness `createTelemetryHarness` is deleted.
- `src/race/hud-model.ts` — `HudTelemetry` gained optional `progressRatio`; the minimap
  dot uses the car's own arc-length fraction, falling back to the controller's
  gate-derived ratio.
- `src/race/index.ts` — exports the new feed; `bootRace` no longer steps the feed.
- `src/main.ts` — composes `createVehicleTelemetryFeed(() => stageScene?.player)` and feeds
  the HUD speed, minimap progress, pace-note position and the audio bus (speed, resolved
  surface, slip, listener) from it.
- `tests/telemetry.test.ts` (new), `tests/hud-model.test.ts`, `tests/boot-wiring.test.ts` —
  AC coverage, including a regression pin that `createTelemetryHarness` never returns.
- `docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md` — the epic architecture doc; adds the
  `#APEX-47` `TelemetryFeed` projection and its invariant to the canonical copy on `main`.
- `scripts/evidence-apex47.mjs` — the browser evidence probe below.

## Acceptance evidence

| AC | Evidence |
| --- | --- |
| AC1 HUD speed is the in-world car's speed | `after.hudSpeedText = "73"` vs `after.speedKmh = 72.94` (rounded); `tests/telemetry.test.ts`; `tests/boot-wiring.test.ts`. |
| AC2 minimap dot tracks the car | `after.dot = {x:0.0749, y:0.5153}` equals the dot mapped from the car's `progress = 0.0882`, and moved from the start-line dot `{x:0, y:0.6337}` while driving; `tests/hud-model.test.ts`. |
| AC3 audio bus follows the car's surface/slip | Probe on the live mixer: `audioSurface === carSurface` (`tarmac`, then `gravel` after a stage swap), `audioSlip` is the car's slip; `tests/telemetry.test.ts`. |
| AC4 stage swap re-points the feed | `swapped.stage = "canyon-sprint"`, `swapped.carSurface = swapped.audioSurface = "gravel"` after `scene.load(...)`; `tests/telemetry.test.ts`. |
| AC5 no car ⇒ neutral, never throws | `tests/telemetry.test.ts` (null source). |
| AC6 keyboard harness removed, #APEX-9 kept | `tests/boot-wiring.test.ts` asserts `createTelemetryHarness` is absent; `bun run test:e2e` exercises `deterministicHarness: true`. |

## Suites (all green)

- `bun run typecheck` → `docs/evidence/APEX-47-typecheck.txt` (exit 0).
- `bun run test` → `docs/evidence/APEX-47-tests.txt` (69 files, 561 passed).
- `bun run build` → `docs/evidence/APEX-47-build.txt` (exit 0).
- `bun run test:e2e` → `docs/evidence/APEX-47-e2e.txt` (`ok: true`, `deterministicHarness: true`).
- `bun scripts/evidence-apex47.mjs` → `docs/evidence/APEX-47-evidence.json`
  (`ok: true`; checks `drove`, `hudTracksCar`, `dotTracksCar`, `audioFollowsSurface`,
  `feedFollowsSwap` all true).

## Verify steps

```sh
bun install
bun run typecheck && bun run test          # unit + regression pin
bun run build && bun run test:e2e          # built-bundle core journey
bun scripts/evidence-apex47.mjs            # live: HUD/minimap/audio vs the in-world car
```
