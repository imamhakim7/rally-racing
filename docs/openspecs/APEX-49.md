# APEX-49 — Add a CI gate that fails any build shipping without a drivable car

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Depends on: **#APEX-45** (player car + chase camera on the default route),
**#APEX-2** (`Vehicle.step`), **#APEX-4** (`StageWorld` + gates), **#APEX-16**
(`e2e.yml` / `serve-dist.mjs` / `wait.ts` — the browser gate harness).
Related: **#APEX-46** (checkpoints from in-world gate crossings), **#APEX-48**
(default entry boots a playable run), **#APEX-15** (cache-contract release gate).

## Problem

Several integration tickets were *cancelled* rather than completed (#APEX-1
bootstrap, #APEX-20 rAF leak, #APEX-22/#APEX-23 merge conflicts, #APEX-25
`src/main.ts` boot rewrites). The default route therefore booted a **static
inspection scene** with no car, and a build that was not playable reached
`deployed_to_production` undetected. `#APEX-45` has since made the default route
render and drive a player car, but nothing in CI asserts it: no gate names the
player-car seam, so the exact regression that shipped — a rebase/merge dropping
the car boot while every unit test, the build and the core journey stayed green —
can happen again.

## Goal

A required browser gate boots the **built bundle** at the default route and fails
when the running game does not expose a player-car scene, does not move the car's
world position under throttle input, or cannot drive the car across an in-world
gate. The gate is a required check in the release pipeline, and its own negative
control (car boot stubbed) is recorded as evidence so we know the gate can fail.

## Non-goals

- Feeding the crossed gate into `RaceController.crossGate` — #APEX-46. This gate
  observes the **in-world** crossing (`player.progress` past a gate's `t`), which
  is the signal #APEX-46 consumes; it does not assert race scoring.
- The default/menu run lifecycle — #APEX-48.
- A new physics or scene layer — none. The gate drives the shipped `PlayerCar`
  through the shipped `InputManager` and `StageSceneHandle.update` fixed step.
- Setting repository branch-protection (a GitHub setting, like the Pages source);
  this ticket lands the job and documents it in `docs/RELEASING.md`.

## Design

One headless-Chromium probe, `e2e/player-car-gate.mjs`, reusing the #APEX-16
harness (`startDistServer`, `launchChromium`, `waitForFunction`):

1. **Boot.** Serve `dist/`, open `/`, wait for `window.apexStage.app`.
2. **Expose.** Read `window.apexStage.player`; require the handle, that its
   `mesh` is a child of `window.apexStage.scene.scene`, and that the car is on
   the road (`containment.project(x,z).lateral <= containment.halfWidth`).
3. **Throttle (real loop).** Hold `KeyW` through Playwright and poll the running
   engine until the simulation pose moves ≥ 3 m (the #APEX-45 evidence pattern).
   This exercises the real rAF-driven fixed step and the shared `InputManager`.
4. **Gate crossing (deterministic).** Hold `KeyW` and advance
   `window.apexStage.scene.update(1/60)` in a bounded loop while steering toward
   the centreline tangent (dispatching real `KeyA`/`KeyD` events into the same
   `InputManager`). Fail unless `player.progress` reaches the nearest gate's `t`
   with the car still inside the corridor.
5. **Negative control (`--stub-car`).** Boot the same bundle but replace the
   `player` handles with `null`, then run the *same* assertions. The report must
   be `ok: false`; this proves the gate fails when the car boot is dropped.

The probe writes `docs/evidence/APEX-49-gate.json` (and a `-stub.json` when
`--stub-car` is set), exits non-zero when the run is not `ok`, and is wired into
`.github/workflows/e2e.yml` as the `player-car` job and `bun run test:player-car`.

## Acceptance criteria (Given/When/Then)

1. **Player-car scene is exposed on the default route.** Given the built bundle
   at `/`, when it boots, then `window.apexStage.player` is non-null, its `mesh`
   is parented to the stage scene, and the car sits on the road corridor.
2. **The car moves under throttle input.** Given the booted game, when `W` is
   held, then the car's world position changes by at least 3 m and `vLong` grows
   — produced by the shipped fixed `Vehicle` step, not a mock.
3. **At least one in-world gate can be crossed.** Given the booted game, when the
   car is driven along the centreline with throttle, then `player.progress`
   reaches the first gate's arc-length fraction while the car stays inside the
   corridor.
4. **The gate fails when the car boot is stubbed.** Given the same bundle with the
   player handle stubbed to `null`, when the probe runs, then the report is
   `ok: false` and the process exits non-zero.
5. **The gate is required and cannot be silently removed.** `.github/workflows/e2e.yml`
   runs it as the `player-car` job, `package.json` exposes `test:player-car`, and a
   fast static test (`tests/player-car-gate.test.ts`) pins those seams by name.

## How to test

- `bun run build && bun run test:player-car` — passes on a good build; writes
  `docs/evidence/APEX-49-gate.json`.
- `bun run build && bun run test:player-car -- --stub-car` — *fails* (negative
  control); writes `docs/evidence/APEX-49-gate-stub.json`.
- `bun run test` — the static `tests/player-car-gate.test.ts` pins the wiring and
  `tests/boot-wiring.test.ts` keeps the `createPlayerCar` seam.
- `bun run typecheck`.
