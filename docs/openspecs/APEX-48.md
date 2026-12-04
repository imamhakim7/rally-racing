# APEX-48 — Default entry and menu Start Race boot a playable car run

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Depends on: **#APEX-45** (player car + chase camera in the live stage world). This
ticket is the *entry* slice: it wires the already-composed player run to the default
route and the menu. It deliberately does **not** compose a car, camera or gate
detector of its own (see Non-goals).

> **Revision (post-review).** The reviewer's R1 rejected the first cut, which added
> `src/scenes/playerRaceScene.ts` — a second copy of #APEX-45's car + chase camera and
> #APEX-46's in-world gate sweep. This revision drops that module entirely and reuses
> #APEX-45's `createStageScene(..., { player })` hook / `src/scenes/playerCar.ts`
> verbatim. In-world gate crossings are owned by **#APEX-46**; this ticket neither
> implements nor pre-empts them.

## Problem

The default route renders the static inspection scene (`src/stage/scene.ts`): there
is no car in the world. Only the undocumented `?race=<stageId>` parameter loads a
car scene, and that scene is a watch-only CPU race (#APEX-7) with no player car. The
menu's **Race** action starts a race timer (`RaceController`) with no player car. The
result: the operator opens the game and cannot play.

## Goal

Opening the app and choosing **Start Race** each produce a playable run: the player
car is in the live stage world with a chase camera, the countdown runs and then the
timer, and **Quit** returns to the menu without a page reload. Unsupported browsers
still receive the actionable screen (#APEX-14).

## Non-goals

- **No second car/camera/gate implementation.** The player car is #APEX-45's
  `src/scenes/playerCar.ts`, built by the stage scene's `player` factory. Gate
  detection is #APEX-46's `src/race/gate-crossing.ts` and is untouched here.
- CPU opponents in the player run (the `?race=` watch-only scene stays as-is).
- Detailed car art / asset pipeline; the shared boxy `buildCarMesh` stands in.
- The CI "drivable car" gate itself (#APEX-49).
- Making the in-world vehicle the single source for *every* derived surface beyond
  what a playable run needs (the wider audit is #APEX-47).

## Architecture (epic binding)

See `docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md`. **#APEX-45** already made the
default route playable: `createStageScene(library, undefined, { player })` builds
#APEX-45's `createPlayerCar` on the resolved `StageWorld`, with the chase camera.
**#APEX-48** only owns the *entry and lifecycle* seams in `src/main.ts`:

1. on boot (default route, no `?race=`), start the first stage's countdown so the
   car is immediately playable (no menu interaction);
2. route **Menu → pick stage → Race** into the same player scene
   (`stageScene.load(id)` then `session.startWith(raceDefinitionFor(id))`);
3. respawn the car on every (re)start (`countdown` ⇒ `stageScene.player.reset()`);
4. keep **Quit** returning to `stage_select` and showing/resetting the menu.

### Modules

| Module | Responsibility |
| --- | --- |
| `src/main.ts` | Composition root: default-entry auto-start, Menu → Race, respawn-on-start, Quit-to-menu. Reuses #APEX-45's `createStageScene` player hook. |
| `tests/boot-wiring.test.ts` | Pins the entry seams by name and asserts no private player scene (#APEX-26/#APEX-50). |
| `e2e/core-journey.mjs` | Browser journey: default entry is a drivable car run, quit → menu → stage select → race. |
| `scripts/screenshot-race.mjs`, `scripts/smoke-browsers.mjs` | Quit past the auto-started run; assert `window.apexStage.player`. |

### Interfaces (consumed, not defined here)

```ts
// #APEX-45 — the car is built by the stage scene, not by this ticket.
createStageScene(library, id?, { player: (ctx) => createPlayerCar(ctx, { input }) });
stageScene.current.id;            // the booted/selected stage
stageScene.player?.reset();       // respawn on the start line (#APEX-45 PlayerCar)
race.session.startWith(definition);   // #APEX-3 countdown
race.session.subscribe((controller) => controller.phase);
```

### Invariants

1. On the default route (`/` with no `?race=`), `window.apexStage.player.vehicle`
   exists and the phase is `countdown` then `racing` — with no query parameter.
2. **Menu → pick stage → Race** loads that stage into the same player scene and
   starts the countdown for the same stage id.
3. **Quit** reaches `stage_select`, shows the menu and clears selection; the next
   run respawns the car on the start line — no page reload.
4. The `?race=` CPU scene path is unchanged.
5. `?forceUnsupported=1` (and a failed WebGL2 probe) still mounts the support
   screen before any scene is built (#APEX-14).
6. No private player/camera/gate composition is introduced (#APEX-45/#APEX-46 keep
   sole ownership; reviewer C1/R1).

## Acceptance criteria (Given/When/Then)

- **AC1 — default entry is a playable car run.** Given the built app opened at `/`
  with no query parameter, When boot completes, Then `window.apexStage.player.vehicle`
  is present in the live stage world and the run has started (phase `countdown`
  then `racing`), and driving input advances the car.
- **AC2 — menu Start Race loads the chosen stage with the player car and starts the
  countdown.** Given the menu on the stage-select screen, When the player picks a
  stage and presses **Race**, Then the player scene's current stage is that stage
  and the phase is `countdown`.
- **AC3 — Quit returns to the menu; a fresh run needs no page reload.** Given a
  running/finished run, When Quit is triggered, Then the phase is `stage_select`,
  the menu is visible and reset, and starting again respawns the car on the start
  line without reloading the page.
- **AC4 — unsupported browsers still get the actionable screen.** Given
  `?forceUnsupported=1`, When the app boots, Then the support screen is mounted and
  no scene is constructed (#APEX-14).

> In-world gate crossings (the first cut's AC3) are **#APEX-46**'s deliverable and
> are not asserted here. Until #APEX-46 lands, the race gate control remains the
> existing HUD harness; this ticket adds no gate code.

## How to test

- **Static seam test:** `tests/boot-wiring.test.ts` — pins the default-entry
  auto-start, the respawn-on-countdown, Quit-to-menu and Menu → Race seams by name,
  and asserts no private `playerRaceScene` exists.
- **Browser journey:** `bun run build && bun run test:e2e` — boots `/`, asserts a
  playable drivable car run, quits to the menu, selects a stage, races and finishes.
- **Screenshots (when a WebGL display is available):** `bun scripts/screenshot-race.mjs`.
- **Gates:** `bun run typecheck`, `bun run test`, `bun run build` must be green;
  evidence attached to the ticket.

## Evidence plan

- `docs/evidence/APEX-48-tests.txt` — `bun run typecheck` + `bun run test` output.
- `docs/evidence/APEX-48-build.txt` — `bun run build` output.
- `docs/evidence/APEX-48-e2e.json` — `e2e/core-journey.mjs` report.
- `docs/evidence/APEX-48-wiring.json` — browser smoke wiring report.
