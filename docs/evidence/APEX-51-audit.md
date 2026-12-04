# APEX-51 — Audit: re-landing the cancelled integration and merge work

Ticket: **#APEX-51** — Re-land the cancelled integration and merge work
(#APEX-1, #APEX-22, #APEX-23).
Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Base under audit: `origin/main` @ `06d2899` (the branch
`chore/APEX-51-re-land-the-cancelled-integration` was rebased onto it and is ahead
of `origin/main`).
Verdict: **all three cancellations are covered on `main` — no code change required;
the playable-boot and drivable-car gates are green.**

## Why this note exists

`#APEX-1`, `#APEX-22` and `#APEX-23` were `cancelled`, not completed, yet the tickets
that depended on them (`#APEX-2`, `#APEX-3`) are `deployed_to_production`. This
audit decides, per cancelled ticket, whether the playable path still needs the delta:
either it is **re-landed** on `main` (with the commit) or **superseded** (its goal was
met by a different merged change). No delta is left as "unknown".

Method (read-only):

1. `git log --all --diff-filter=A` / `--grep` for each ticket's owned modules and its
   PR's merge commit.
2. Cross-check the board status of the dependent tickets.
3. Re-run the playable-boot regression gates against the audited tree, including the
   now-landed #APEX-49 drivable-car CI gate (`#54`).

## Mapping — cancelled ticket → how it is covered on `main`

| Cancelled ticket | What it owned | Classification | Re-landed by / evidence |
| --- | --- | --- | --- |
| **#APEX-1** three.js engine bootstrap + fixed-timestep loop | `src/engine/loop.ts`, `app.ts`, `scene.ts`, `renderer.ts`, `index.ts`; `src/main.ts` entry | **Re-landed** (absorbed into the merged vehicle PR) | Added by `02dc22d` *"feat: arcade rally vehicle handling with surface-dependent grip (#3)"* — the merged `#APEX-2` PR #3 shipped the engine bootstrap together with the vehicle. Present in the audited tree; pinned by `tests/loop.test.ts` (AC1–AC4, incl. dispose/stop-in-update), `tests/app.test.ts`, `tests/scene.test.ts`. `git log -1 --diff-filter=A -- src/engine/loop.ts` in `APEX-51-provenance.txt`. |
| **#APEX-22** `feat/APEX-3` does not merge onto `main` (conflicts with merged `#APEX-2`) | branch/merge reconciliation of the race-loop PR #2 | **Superseded** — the goal (a clean, mergeable race loop) is met | The race-loop delta is on `main`: `src/race/race.ts`/`session.ts` were added by `f47165c` *"feat: stage race loop: countdown, checkpoints, finish and results (#2)"*. PR #2 merged; `#APEX-3` is `deployed_to_production`. `git log --all --grep="#2)"` in `APEX-51-provenance.txt`. |
| **#APEX-23** rebase `feat/APEX-3`, keep `b775da0`/`3a8ce51`, merge PR #2 | the rebase/merge mechanics | **Superseded** — same goal as #APEX-22, met by the merge of PR #2 | Same commit `f47165c`. The named fix objects `b775da0`/`3a8ce51` are **absent** from the repository (never pushed — expected), and are no longer needed because PR #2 merged. See `APEX-51-provenance.txt` (`fatal: Not a valid object name …`). |

No re-open is required for any of the three: re-writing their deltas would duplicate
shipped, tested code and collide with the live epic tickets that own the same files
(epic principle 1, "compose, don't rebuild").

## Playable-path composition check (epic intent)

The cancelled work only matters if the playable path composes on top of it. It does:

- **Fixed-timestep loop is the one clock.** `src/engine/loop.ts` `FixedTimestepLoop`
  (accumulator, `maxDelta` clamp, `alpha` interpolation, idempotent dispose) is
  driven by `EngineApp`; the player run is an ordinary `StageSceneHandle`, so
  `scene.update(dt)` runs before `onUpdate(dt)` (epic invariant 5).
- **Boot chain composes with the player-car scene.** `src/main.ts` builds the
  default-route car via `createStageScene(..., { player: (c) => createPlayerCar(c,
  { input }) })` (#APEX-45) and auto-starts the first stage (#APEX-48);
  `tests/boot-wiring.test.ts` pins the seams and asserts no conflict markers.
- **Race loop is layered, not replaced.** `bootRace({ telemetry, stage, minimap,
  stageSelect:false })` composes with the same scene handle on the shared clock.
  (`#APEX-46`'s in-world gate detector is the remaining live epic ticket that will
  replace the interim keyboard crossing harness — owned by `#APEX-46`, not here.)
- **Regression gates now on `main`.** The #APEX-26 browser boot smoke
  (`scripts/smoke-browsers.mjs`) asserts `window.apexStage.player` on `/`;
  `e2e/core-journey.mjs` asserts the car is drivable and every gate crosses. And the
  standalone drivable-car CI gate this ticket's result-evidence names, **#APEX-49**,
  has landed as **#54**: `e2e/player-car-gate.mjs` (`bun run test:player-car`),
  pinned by `tests/player-car-gate.test.ts` and run as a required `player-car` job
  in `.github/workflows/e2e.yml`. This ticket **consumes** that gate as evidence; it
  does not re-implement it (`docs/openspecs/APEX-51.md`, non-goals).

## Gate results (this run, base `06d2899`)

| Command | Result | Evidence |
| --- | --- | --- |
| `bun run typecheck` | exit 0 | `APEX-51-typecheck.txt` |
| `bun run test` | 69 files, 558 passed, exit 0 | `APEX-51-tests.txt` |
| `bun run build` | `tsc` + `vite build` + headers OK | `APEX-51-build.txt` |
| `SMOKE_ENGINES=chromium xvfb-run -a bun run smoke:browsers` | `ok: true`, `wiring.ok: true`, `stage.player: true`, `problems: []` | `APEX-51-smoke.txt` |
| `xvfb-run -a bun run test:e2e` (core journey) | `ok: true`, `checks.boot/drivable/…/results: true`, `problems: []` | `APEX-51-e2e.txt` |
| `xvfb-run -a bun run test:player-car` (#APEX-49 gate, `#54`) | `ok: true`, `exposed/throttle/gateCrossed/noErrors: true`, `problems: []` | `APEX-51-player-car-gate.txt` |
| `xvfb-run -a bun run test:player-car -- --stub-car` (negative control) | `ok: false`, exit 1 — the gate fails when the car boot is dropped | `APEX-51-player-car-gate-stub.txt` |
| git provenance | mapping + branch/merge state | `APEX-51-provenance.txt` |

## Acceptance criteria → evidence

| AC | Evidence | Result |
| --- | --- | --- |
| AC1 each cancelled ticket maps to a commit or supersession | mapping table + `APEX-51-provenance.txt` | PASS |
| AC2 typecheck + tests green, no playable-path suite skipped | `APEX-51-typecheck.txt`, `APEX-51-tests.txt` | PASS |
| AC3 browser boot smoke: `/` exposes the player car, wiring `ok` | `APEX-51-smoke.txt` | PASS |
| AC4 core-journey e2e: default entry drivable + all gates cross | `APEX-51-e2e.txt` | PASS |
| AC5 no delta left "unknown" | mapping table (each row re-landed/superseded) | PASS |
| AC6 landed #APEX-49 drivable-car gate green + `--stub-car` control fails | `APEX-51-player-car-gate.txt`, `APEX-51-player-car-gate-stub.txt` | PASS |

## Notes / limitations

- Only Playwright Chromium is installed in this sandbox, so the browser smoke
  narrows to it (`SMOKE_ENGINES=chromium`); CI (`.github/workflows/smoke.yml`) runs
  the full chromium/firefox/webkit matrix.
- The audit is read-only: it changes no `src/` code. The only tree changes are the
  SDD artifact (`docs/openspecs/APEX-51.md`) and this evidence set.
- Board dependency (curated): the epic planner had linked `#APEX-49` *as a
  blocker of* `#APEX-51`. That direction is inverted — `#APEX-49` ("add a CI gate
  that fails a build shipping without a drivable car") is a **sibling,
  downstream guard** that protects the playable path this audit verifies; it is
  not a prerequisite for the audit. The live planner row was removed and kept as
  an informational `related` link instead. `#APEX-49` has since landed as `#54`
  (commit `06d2899`, the base under audit), and the audit consumes its
  `e2e/player-car-gate.mjs` gate green (with the `--stub-car` negative control) as
  the "playable-boot regression gate" this ticket's result-evidence names. This
  ticket does **not** re-implement `#APEX-49`.
