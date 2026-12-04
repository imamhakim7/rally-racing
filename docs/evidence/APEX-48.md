# APEX-48 — Evidence

Ticket: **#APEX-48** — Default entry and menu Start Race both boot an immediately
playable car run.
Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Branch: `feat/APEX-48-default-entry-and-menu-start`.

## What changed (post-review reduction)

The reviewer's **R1** rejected the first cut, which added
`src/scenes/playerRaceScene.ts` — a second copy of #APEX-45's car + chase camera and
#APEX-46's in-world gate sweep. This revision **reduces the ticket to the entry /
lifecycle layer only** and reuses #APEX-45's landed composition.

- `src/main.ts` — the default route (`/`, no query parameter) now boots the player
  run and **auto-starts the first stage** (`session.startWith(raceDefinitionFor(
  stageScene.current.id))`); **Menu → Race** starts the same stage in the same scene;
  every (re)start respawns #APEX-45's car on the start line (`countdown` ⇒
  `stageScene.player.reset()`); **Quit** returns to the menu without a reload. The car
  and chase camera are #APEX-45's `createPlayerCar` built through `createStageScene`'s
  `player` hook — unchanged. The `?race=` CPU scene is unchanged.
- `tests/boot-wiring.test.ts` — pins the entry seams by name (auto-start, respawn,
  quit-to-menu, Menu → Race) and asserts **no private player scene** exists
  (#APEX-26/#APEX-50).
- `e2e/core-journey.mjs` — the journey now asserts the default entry is a playable,
  **drivable** car run, then quit → menu → stage select → race.
- `scripts/screenshot-race.mjs` — quits past the auto-started run before capturing the
  menu.
- `scripts/smoke-browsers.mjs` — the wiring gate now asserts `window.apexStage.player`.
- `docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md`, `docs/openspecs/APEX-48.md`.

**Deleted vs. the rejected cut:** `src/scenes/playerRaceScene.ts` and
`tests/player-race-scene.test.ts` (duplications of #APEX-45/#APEX-46).

## Verification (commands + result)

| Command | Result | Evidence |
| --- | --- | --- |
| `bun run typecheck` | clean | `APEX-48-tests.txt` |
| `bun run test` | 68 files, 555 tests passed | `APEX-48-tests.txt` |
| `bun run build` | `tsc` + `vite build` OK | `APEX-48-build.txt` |
| `xvfb-run -a bun run test:e2e` | `ok: true`, `problems: []` | `APEX-48-e2e.json` |
| `SMOKE_ENGINES=chromium xvfb-run -a bun run smoke:browsers` | `wiring.ok: true`, `stage.player: true`; forced-unsupported fallback rendered | `APEX-48-wiring.json`, `APEX-48-fallback.png` |

Base: `origin/main` @ `1b645c3` (includes #APEX-45, PR #51). All runs on that base.

## Acceptance criteria → evidence

- **AC1 — default entry is a playable car run.** e2e `checks.boot` (`player: true`,
  phase `countdown`/`racing` with no query parameter) and `checks.drivable` (the car
  moves under throttle) both `true`; `APEX-48-wiring.json` `stage.player: true`;
  `tests/boot-wiring.test.ts` "auto-starts the default stage's countdown on boot".
- **AC2 — menu Start Race loads the chosen stage with the player car and starts the
  countdown.** e2e `checks.stageSelect` (`current.id === card id`, phase `countdown`);
  `tests/boot-wiring.test.ts` "feeds Menu → Race into the same player scene".
- **AC3 — Quit returns to the menu; a fresh run needs no reload.** e2e `checks.quit`
  (menu visible, home screen) and `checks.retry` (R resets to countdown);
  `tests/boot-wiring.test.ts` "quits back to the menu" + "respawns the car on every
  (re)start".
- **AC4 — unsupported browsers still get the actionable screen.** Smoke
  `forcedUnsupported` profile renders the support screen (`APEX-48-fallback.png`);
  the capability gate is asserted in `tests/boot-wiring.test.ts`.

## Note on dependencies

- **#APEX-45** (player car + chase camera) has landed on `main`; this ticket consumes
  it and adds no competing car/camera code (reviewer C1 resolved).
- **#APEX-46** (in-world gate crossings) is `in_development` and owns the gate
  detector. This ticket neither implements nor pre-empts it — the reviewer's C1
  duplication is removed. The race gate control remains the existing HUD harness
  until #APEX-46 lands.
