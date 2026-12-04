# APEX-51 — Re-land the cancelled integration and merge work

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Binding design: `docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md`.

## Problem

Three integration tickets in the engine epic (`2026-Q4-APEX-RALLY-APEX-01`) were
`cancelled` rather than completed:

- **#APEX-1** — three.js engine bootstrap + fixed-timestep loop.
- **#APEX-22** — `feat/APEX-3` branch does not merge onto `main` (conflicts with
  the merged vehicle work, #APEX-2).
- **#APEX-23** — rebase `feat/APEX-3` and merge PR #2.

Dependent tickets nevertheless reported success (`#APEX-2`, `#APEX-3` are
`deployed_to_production`), so the epic cannot tell whether "done" rests on a
working integration or on a lost branch. The playable path
(`#APEX-45`/`#APEX-46`/`#APEX-47`/`#APEX-48`) composes the engine loop, the race
loop and the player car; an un-audited cancellation underneath them is a
release risk.

## Goal

Every cancelled integration ticket that the playable path still needs is either
re-landed on `main` or documented as already covered by a shipped commit, and the
playable-boot regression gate is green — so "done" tickets rest on a verified
integration rather than an assumption.

## Non-goals

- Re-opening #APEX-1/#APEX-22/#APEX-23 as new feature work: the audit decides
  whether their deltas are on `main`; if they are, no code is re-written (YAGNI —
  "compose, don't rebuild", epic principle 1).
- The in-world gate detector (#APEX-46) and the single-telemetry source
  (#APEX-47): those are live, separately-owned epic tickets, not cancelled work.
- The CI drivable-car gate itself (#APEX-49): this ticket consumes that gate as
  evidence, it does not re-implement it.

## Design

This is a verification/documentation slice, not a behaviour change. The artifact
is an audit note plus a re-run of the existing regression gates against the
playable path.

Audit method (read-only, per cancelled ticket):

1. **Locate the delta on `main`.** `git log --all --diff-filter=A` / `--grep` for
   the modules each cancelled ticket owned, and for the merge commit of its PR.
2. **Confirm the dependent ticket shipped.** Cross-check the board status of the
   tickets that were `blocks`-ed by the cancelled one (`#APEX-2`, `#APEX-3`).
3. **Classify** each row as `re-landed` (delta present, with the commit) or
   `superseded` (goal met by a different merged change), and name the evidence.
4. **Re-run the playable-boot gate** against the current tree: typecheck, unit
   suite, build, the browser boot smoke (`scripts/smoke-browsers.mjs`, which
   asserts `window.apexStage.player` on the default route), the core-journey e2e
   (which asserts the car is drivable and every gate crosses), and the landed
   #APEX-49 drivable-car CI gate (`e2e/player-car-gate.mjs`, `#54`) with its
   `--stub-car` negative control.

### Interfaces / invariants relied on

- The engine's fixed-timestep loop (`src/engine/loop.ts`, `EngineApp`) is the one
  clock: `scene.update(dt)` before `onUpdate(dt)` (epic invariant 5). The player
  car (#APEX-45) is an ordinary `StageSceneHandle`, so it is driven by that loop
  exactly like the static scene and the CPU race.
- The race loop's composition seam is `bootRace({ telemetry, stage, minimap,
  stageSelect:false })` in `src/main.ts`; #APEX-45/#APEX-48 extend it rather than
  replacing it (`tests/boot-wiring.test.ts`).
- The default route (`/`, no `?race=`) builds the #APEX-45 player car and
  auto-starts the first stage (#APEX-48).

### Edge cases

- A cancelled ticket whose fix commits were never pushed (e.g. #APEX-23's
  `b775da0`/`3a8ce51`): the object may be absent from the repo. The audit records
  the *goal* as met (PR merged) rather than chasing a dangling object.
- A cancelled ticket whose work was absorbed into a different PR: record the
  absorbing commit, not the ticket.

## Acceptance criteria (Given/When/Then)

- **AC1** Given the audit note, When each of #APEX-1, #APEX-22, #APEX-23 is read,
  Then it maps to a merged commit on `main` (or an explicit supersession) with
  the evidence path.
- **AC2** Given `main`, When `bun run typecheck` and `bun run test` run, Then both
  are green with no skipped playable-path suite.
- **AC3** Given a built bundle, When the browser boot smoke serves it and loads
  `/`, Then `window.apexStage.player` exposes the player car (#APEX-45) and the
  wiring block reports `ok`.
- **AC4** Given a built bundle, When the core-journey e2e runs, Then the default
  entry boots a drivable car (its position changes under throttle) and the run
  crosses every stage gate to results.
- **AC5** Given the audit, When read, Then no cancelled ticket's required delta is
  left unspecified — each is `re-landed` or `superseded`, never "unknown".
- **AC6** Given a built bundle, When the landed #APEX-49 drivable-car gate
  (`bun run test:player-car`) runs, Then it is green (`ok: true`) and its
  `--stub-car` control fails (`ok: false`), proving the gate the audit names is
  live on `main`.

## How to test

- `bun run typecheck` → `docs/evidence/APEX-51-typecheck.txt`
- `bun run test` → `docs/evidence/APEX-51-tests.txt`
- `bun run build` → `docs/evidence/APEX-51-build.txt`
- `SMOKE_ENGINES=chromium xvfb-run -a bun run smoke:browsers` →
  `docs/evidence/APEX-51-smoke.txt`
- `xvfb-run -a bun run test:e2e` (core journey) → `docs/evidence/APEX-51-e2e.txt`
- `bun run test:player-car` (the landed #APEX-49 gate, #54) →
  `docs/evidence/APEX-51-player-car-gate.txt`; its `-- --stub-car` negative
  control → `docs/evidence/APEX-51-player-car-gate-stub.txt` (must report
  `ok: false`).
- The mapping table → `docs/evidence/APEX-51-audit.md`.

## Evidence

See `docs/evidence/APEX-51-audit.md` (mapping + gate results) and the sibling
`APEX-51-*.txt` command outputs.
