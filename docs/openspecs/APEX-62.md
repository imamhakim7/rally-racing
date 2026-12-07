# APEX-62 — Default entry hides the menu, so a player cannot choose a stage (#APEX-48 regression)

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Regression of **#APEX-48** (the default-entry auto-start). Fixes the defect; it does
**not** change the player-car composition (#APEX-45), the in-world gate detector
(#APEX-46) or the single telemetry source (#APEX-47).

## Problem

`src/main.ts` calls `race.session.startWith(raceDefinitionFor(stageScene!.current.id))`
on boot (#APEX-48), and the session subscription hides the menu for every phase
except `stage_select`. The default entry therefore boots straight into the first
stage's countdown and hides the menu, so the `home → Play → stage select → Race`
flow (#APEX-11) is unreachable: the "Play" button is not visible and no stage card
can be clicked; only pressing `Q` (quit) reveals the menu.

Reproduced on production (gh-pages, main `5f2a2b358d`) under headless Chromium:
`support=full`, `window.apexStage.menu.screen="home"`, 6 stage cards in the DOM,
`cardsVisible=0`, menu hidden, HUD `data-phase="racing"` — the first stage is already
racing before any player action.

## Goal

Open `/` (no `?race=`) and the player sees the **home menu** with the world and the
#APEX-45 player car already rendered behind it (no reload, no loading screen), and a
single action — **Play → select a stage → Race** — starts the chosen stage with that
stage's scene, race definition and gates. #APEX-48's "immediately playable" intent is
preserved by the world/car being *ready*, not by hiding the menu.

## Non-goals

- No change to `createPlayerCar` (#APEX-45), `GateCrossingDetector` (#APEX-46) or the
  `TelemetryFeed` (#APEX-47).
- No change to the `?race=<stageId>` CPU scene (#APEX-7) or its determinism gate.
- No new car/camera/gate composition.

## Architecture (epic binding)

See `docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md`. The session is left at its
initial `stage_select` phase on boot; the existing `session.subscribe` handler already
shows the menu in `stage_select` and hides it while counting down / racing / finished.
The only production change is removing the boot-time `startWith(...)` call.

### Modules

| Module | Responsibility |
| --- | --- |
| `src/main.ts` | Default entry shows the home menu (no auto-start); the world/car are built behind it. Menu → Race → chosen stage unchanged. |
| `tests/boot-wiring.test.ts` | Pins by name that the default entry does **not** `session.startWith(...)` on boot, and keeps the Menu → Race / Quit-to-menu seams. |
| `e2e/core-journey.mjs` | Browser journey: boot → home menu (world/car ready) → **Play** → pick card → **Race** → drive → quit → re-race → finish → retry. Drives the real default with no `menu.showScreen("stage_select")` workaround. |
| `scripts/smoke-audio.mjs` | Starts a stage through the real menu before driving (the default no longer auto-runs). |
| `scripts/screenshot-race.mjs`, `scripts/screenshot-hud.mjs`, `scripts/screenshot-pace-notes.mjs` | Drive the real menu flow instead of force-showing `stage_select`. |

### Invariants

1. On `/` (no `?race=`) the session phase is `stage_select`, the menu element is
   visible with `screen === "home"` and `selectedId === null`, and
   `window.apexStage.player.vehicle` exists over the rendered world.
2. **Play → select a stage → Race** loads that stage into the player scene
   (`scene.current.id`) and starts a run whose `controller.stage.id` equals the
   chosen card's id.
3. **Quit** reaches `stage_select`, shows the home menu and clears the selection;
   the next run respawns the car — no page reload.
4. The `?race=<stageId>` CPU scene path is unchanged.

## Acceptance criteria (Given/When/Then)

- **AC1 — default entry shows the home menu.** Given the built app opened at `/`,
  When boot completes, Then the menu is visible on `home`, the session is
  `stage_select` (not counting down/racing), and the world + player car are rendered.
- **AC2 — Play → stage select → card → Race starts the chosen stage.** Given the home
  menu, When the player presses Play, then a stage card, then Race, Then the race
  starts (countdown → racing) for that card's stage id, with its scene, race
  definition and gates.
- **AC3 — Quit returns to stage select with no stale selection.** Given a
  running/finished run, When Quit is triggered, Then the phase is `stage_select`, the
  home menu is visible and the selection is cleared.
- **AC4 — `?race=<stageId>` is unchanged.**
- **AC5 — the e2e gate drives the real default (no forced `showScreen`) and fails on
  the pre-fix boot.**
- **AC6 — the player car is spawned and drivable on Race, with no page reload.**

## How to test

- **Static seam test:** `tests/boot-wiring.test.ts` — the default entry must not
  `session.startWith(raceDefinitionFor(stageScene!.current.id))`; the Menu → Race /
  Quit-to-menu / respawn seams stay intact.
- **Browser journey:** `bun run build && bun run test:e2e` — boots `/`, asserts the
  home menu is visible at boot, drives Play → card → Race, asserts the chosen card's
  id drives the race (scene + controller stage), drives every gate, finishes, retries,
  and quits with no stale selection.
- **Audio smoke:** `bun run build && bun run smoke:audio` — starts a stage through the
  menu before driving.
- **Regression:** the same journey on the pre-fix boot (`main`) fails `checks.boot`
  (phase `countdown`/`racing`, menu hidden) — proving the gate catches the defect.

## Evidence plan

- `bun run typecheck`, `bun run test`, `bun run build` — green.
- `xvfb-run -a bun run test:e2e` — `docs/evidence/APEX-16-e2e.json` (`checks.boot`,
  `checks.stageSelect`, `checks.quit`, `checks.cleanReselect` all `true`).
- `xvfb-run -a bun run smoke:browsers` — `docs/evidence/APEX-26-wiring.json` wiring OK.
