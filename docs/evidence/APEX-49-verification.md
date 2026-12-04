# APEX-49 evidence — drivable-car CI gate

Ticket: **#APEX-49** — Add a CI gate that fails any build shipping without a
drivable car.
Branch: `chore/APEX-49-add-a-ci-gate-that` (platform squashes to one PR; no push).
Run: local, `bun` 1.4.4 + Chromium 1255 under `xvfb-run` (CI parity with `e2e.yml`).

## What the gate asserts (built bundle, default route `/`)

`e2e/player-car-gate.mjs` — `bun run test:player-car`:

1. **Exposed** — `window.apexStage.player` is non-null, its `mesh` is a child of
   `window.apexStage.scene.scene`, and the car is on the road
   (`|lateral| <= halfWidth`).
2. **Throttle** — holding `W` through Playwright moves the running car's world
   position ≥ 3 m via the shipped fixed `Vehicle` step.
3. **Gate crossing** — the car is driven along the centreline (same `InputManager`
   and `scene.update(1/60)` fixed step) until `player.progress` reaches the first
   gate's arc-length fraction, still inside the corridor.
4. **Negative control** — `--stub-car` nulls the player handles and runs the same
   assertions; it must fail.

## Commands and results

```bash
bun install --frozen-lockfile
bun run typecheck                 # exit 0
bun run test                      # 69 files / 553 tests passed
bun run build                     # exit 0
xvfb-run -a bun run test:player-car                 # exit 0  -> APEX-49-gate.json
xvfb-run -a bun e2e/player-car-gate.mjs --stub-car  # exit 1  -> APEX-49-gate-stub.json
```

### Good build — PASS (`docs/evidence/APEX-49-gate.json`)

```json
{
  "ok": true,
  "mode": "good",
  "checks": { "exposed": true, "throttle": true, "gateCrossed": true, "noErrors": true },
  "observations": {
    "initial": { "player": true, "stage": "alpine-forest", "carInScene": true,
                 "meshChildren": 6, "lateral": 0, "halfWidth": 8.5 },
    "travelled": 3.55,
    "throttled": { "vLong": 6.89 },
    "gate": { "crossed": { "id": "cp-crest", "t": 0.2, "progress": 0.2017, "step": 293 },
              "onRoadAtCross": true, "travelled": 91.71 }
  },
  "problems": []
}
```

### Car boot stubbed — FAIL, as required (`docs/evidence/APEX-49-gate-stub.json`)

```json
{
  "ok": false,
  "mode": "stub-car",
  "checks": { "exposed": false, "throttle": false, "gateCrossed": false, "noErrors": false },
  "problems": [
    "player car not exposed on the road: {\"player\":false}",
    "car did not respond to throttle (moved=false, travelled=0.00m, vLong=0)",
    "no in-world gate crossed (first=undefined, maxProgress=undefined, steps=undefined)"
  ]
}
```

## CI / release-pipeline wiring

- `.github/workflows/e2e.yml` gains the required `player-car` job:
  `bun run build` → `xvfb-run -a bun run test:player-car`, uploading
  `docs/evidence/APEX-49-gate.json`.
- `package.json` exposes `test:player-car`.
- `docs/RELEASING.md` documents the gate and adds it to the release checklist;
  GitHub branch protection must list `player-car` beside `journey` (a repository
  setting, not a file).
- `tests/player-car-gate.test.ts` pins the npm script, the assertions and the
  workflow job by name, so a rebase cannot silently remove the gate.
- `docs/lessons.md` L7 records the rule (a playable path needs a gate that boots
  *it*, with a recorded negative control).

## Notes / open items

- The in-world crossing asserted here is the signal #APEX-46 consumes; feeding
  `RaceController.crossGate` and the default/menu run lifecycle (#APEX-48) are
  owned by those tickets. This gate does not depend on them to fail a car-less
  build.
- No CI run is linked because this worktree never pushes; the workflow job above
  is the CI gate, and the two JSON reports are the local-run evidence a CI run
  reproduces.

## Re-run after the gate loop (PR #54)

PR #54 was `mergeable_state: dirty`: `origin/main` advanced with #APEX-48
(`ee22b40`, default entry/menu boot a playable car), which added its own copy of
`docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md` (add/add conflict) and touched
`src/main.ts`, `e2e/core-journey.mjs` and `tests/boot-wiring.test.ts`. Resolution:

- Rebased this branch onto `origin/main` (`b2a2c4d`); kept #APEX-48's canonical
  epic architecture doc (it already names #APEX-49 and the CI gate) instead of the
  duplicate this branch had added — so the rebased commit no longer touches that
  file.
- Re-ran every gate on the rebased tree: `typecheck` 0, `test` 69 files / 558
  passed, `build` 0, `bun run test:player-car` 0 (car traversed 3.55 m, crossed
  `cp-crest` t=0.2 at step 293), `--stub-car` exit 1. The two JSON reports above
  are from this rebased run.
- `git merge-base HEAD origin/main == origin/main` and `git merge-tree` is clean.
- Board transition still withheld: `backlog -> in_development` returns
  `409 blocked by open blockers #APEX-46, #APEX-48`; the blocker edges were not
  removed (that would bypass the DoR gate). #APEX-48 is already merged to `main`
  and #APEX-46 is in `code_review`; the edge clears when they reach `done`.

