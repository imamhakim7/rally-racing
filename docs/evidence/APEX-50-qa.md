# APEX-50 QA verdict — `src/main.ts` boot wiring

Ticket: **#APEX-50** · Epic: `2026-Q4-APEX-RALLY-APEX-07` · Seat: `qa`
Branch under test: `fix/APEX-50-restore-src-main-ts-boot` @ `169c697` (PR #49, merged)
Base: `278d663` (`origin/main`)

> The ticket's `acceptance` field is empty, so QA verified against the ACs the
> SDD artifact `docs/openspecs/APEX-50.md` states (AC1–AC5) plus the ticket's
> `expectation` field. This is stated explicitly so the verdict is auditable.

## Method (independent — committed evidence was NOT trusted)

`bun install --frozen-lockfile`, then QA re-ran every gate on its own machine
against a freshly built bundle, including a **mutation (negative) check** the
author did not run: drop one wiring seam and confirm the fast-lane guard fails.

## Per-criterion verdict

| AC | Criterion | Independent evidence | Verdict |
|----|-----------|----------------------|---------|
| AC1 | WebGL2 capability fallback: `?forceUnsupported=1` → actionable screen, no throw, loop not started | `APEX-50-qa-smoke.json` `forcedUnsupported`: `outcome="fallback"`, `bodySupport="unsupported"`, `fallbackMissing="WebGL2"`, `appRunning=false`, `problems=[]`; `APEX-50-qa-fallback.png` | **PASS** |
| AC2 | HUD wired: built bundle exposes scene/app/race + minimap-backed HUD; a frame calls `race.render()` + `race.hud.setMinimap(...)` | `APEX-50-qa-wiring.json` `stage`: `support="full"`, `scene=true`, `app=true`, `race=true`, `hud=true`, `minimap=true`, `menu=true`, `audio=true`, `stageCards=6`; `problems=[]`; `APEX-50-qa-stage.png` | **PASS** |
| AC3 | CPU scene wired under `?race=<stageId>`: `window.apexRace` present, stage scene absent, shared clock | `APEX-50-qa-wiring.json` `race`: `race=true`, `scene=true`, `app=true`, `audio=true`, `stageScene=false`; audio driven (`unlocked=true`, `updates=15`) | **PASS** |
| AC4 | No regression can ship: fast unit lane pins every seam; browser smoke fails a dropped seam; no conflict markers | `APEX-50-qa-boot-wiring-test.txt` 9/9 pass; **mutation**: removing `assessSupport(` → guard **exits 1** (`APEX-50-qa-mutation.txt`), restored clean; `grep -E '^(<<<<<<<|=======|>>>>>>>)'` → none; `smoke.yml` runs `bun run smoke:browsers` on every push/PR | **PASS** |
| AC5 | Composes with the player-car scene (#APEX-45) | #APEX-45 is not on this branch (not yet landed) — cannot be exercised in this build. The binding contract (`bootRace({ telemetry, minimap, stageSelect:false })`) is unchanged and the #APEX-26 gate is the enforcement point when #APEX-45 lands. | **NOT VERIFIABLE / DESIGN-GATED** (not a failure of this ticket) |

## Supporting gates (all green, independently reproduced)

| Gate | Command | Result | Evidence |
|------|---------|--------|----------|
| Typecheck | `bun run typecheck` | exit 0 | `APEX-50-qa-typecheck.txt` |
| Full unit suite | `bun run test` | 67 files, **539 passed** | `APEX-50-qa-tests.txt` |
| Fast boot-wiring lane | `bun run test -- tests/boot-wiring.test.ts` | **9 passed** | `APEX-50-qa-boot-wiring-test.txt` |
| Production build | `bun run build` | exit 0 | `APEX-50-qa-build.txt` |
| Browser smoke (built bundle) | `SMOKE_ENGINES=chromium xvfb-run -a bun run smoke:browsers` | **wiring.ok=true**, no console/page errors | `APEX-50-qa-smoke.txt`, `APEX-50-qa-smoke.json`, `APEX-50-qa-wiring.json` |
| Player-journey e2e (built bundle) | `xvfb-run -a bun run test:e2e` | **ok=true** (boot→select→race→gates→finish→retry) | `APEX-50-qa-e2e.txt`, `APEX-50-qa-e2e.json`, `APEX-50-qa-results.png` |
| Mutation / negative check | drop `assessSupport(` then run fast lane | **exit 1** (guard is not vacuous) | `APEX-50-qa-mutation.txt` |

## Finding

The ticket premise — "`src/main.ts` on `main` is missing the HUD (#APEX-10) and
WebGL2 capability-fallback (#APEX-14) wiring" — is **not reproducible**.
`git diff 278d663 169c697 -- src/main.ts` is empty and the live bundle wires every
seam. The author's "no code change required" claim is **confirmed**. The branch
lands only the SDD artifact + evidence, which is consistent with the ticket's
non-goals (the player-car scene itself is #APEX-45).

No defect ticket raised: no criterion failed.

## Limitations

- Only Playwright **Chromium** is installed locally; CI (`smoke.yml`) also runs
  Firefox + WebKit. QA's local smoke is therefore a Chromium run, matching the
  author's limitation.
- The canonical `docs/evidence/APEX-14-smoke.json` / `APEX-26-wiring.json` were
  left untouched (QA did not overwrite CI-owned artifacts); QA copies are the
  `APEX-50-qa-*` files.

## Handoff

- **status:** verification complete, all in-scope criteria PASS; AC5 design-gated on #APEX-45.
- **artifacts:** this file + `docs/evidence/APEX-50-qa-*`.
- **open questions:** none blocking. AC5 is re-checked by the #APEX-26 gate when #APEX-45 lands.
- **next owner:** orchestrator → `ready_to_production` / release.
