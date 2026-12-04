# APEX-52 — QA verification

**Ticket:** #APEX-52 — Extend circuit length and make it a closed loop to support laps
**Epic:** `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World
**Branch / PR:** `feat/APEX-52-extend-circuit-length-and-make` → PR #55 (merged)
**Build verified:** `f4c6b45` (HEAD), base comparison `2e64a0b` (pre-#APEX-52)
**Environment:** bun 1.4.4, Chromium 1255 via Playwright, headless under `xvfb-run` (CI parity)

## Verdict: **REJECT**

The circuit *data* and the `RaceController` *lap state machine* are correct and
independently verified. The change still fails QA because it **regresses two
required CI jobs** and because the feature it enables — continuous laps — **cannot
complete end-to-end** even once the in-world detector lands.

| # | Acceptance criterion | Verdict | Evidence |
| --- | --- | --- | --- |
| 1 | Closed loop, start ≡ finish seam | **PASS** | `APEX-52-qa-independent.txt` — all 6 circuits: `closed=true`, seam gap 0.00000 m, start-on-centreline 0.0000 m, built `finish` gate x/z == start line 0.00000 m |
| 2 | Length ≥ agreed target | **PASS** | `APEX-52-qa-independent.txt` — 1586–1751 m at 2 m **and** at 4× finer sampling (length stable, delta 0.00 m) |
| 3 | Crossing finish increments lap counter / resets progress | **PASS (unit) / FAIL (end-to-end)** | Unit: `APEX-52-qa-independent.txt` — real circuit definition: line → lap 2, progress back to 0, second → lap 3, third → `finished`, 3 lap times. End-to-end: `APEX-52-qa-lap-probe.txt` — a car driving 3 laps hits the finish **once**; run stuck at lap 2/3, `result=null` |
| 4 | No gaps, teleports or dead ends | **PASS** | `APEX-52-qa-independent.txt` — distances monotonic/no NaN, max step ≤ 2×sampleStep, seam tangent continuous (dot≈1.0, no cusp) |
| 5 | Single-lap stages unchanged | **PASS** | `APEX-52-qa-independent.txt` — `createDemoStage()` still finishes on the first crossing, `currentLap=1` |

Quality gates: `bun run test` **72 files / 585 passed / 2 skipped**, `bun run typecheck` exit 0, `bun run build` exit 0, `bun run perf:smoke` PASS
(`APEX-52-qa-tests.txt`, `APEX-52-qa-independent.txt`).

## Defects

### Q1 — required `journey` CI job red (High)
The default stage (`alpine-forest`) is now `closed:true` and therefore defaults to
**3 laps**. `e2e/core-journey.mjs` still crosses every checkpoint once and presses
`f` once, expecting `finished`; with 3 laps the first crossing only advances to lap
2, so the journey times out at `core-journey.mjs:181`.

- HEAD `f4c6b45`: `xvfb-run -a bun run test:e2e` → **exit 1**, `"ok": false`,
  `fatal: waitForFunction: Timeout 5000ms exceeded … core-journey.mjs:181`.
- base `2e64a0b`: same command → **exit 0**, `"ok": true`, `problems: []`.
- Evidence: `docs/evidence/APEX-52-qa-journey.txt`.

### Q2 — required `player-car` CI job red (High)
`e2e/player-car-gate.mjs` drives the deterministic autopilot with `MAX_STEPS = 12000`
(200 s). On the new 1744 m loop the first gate moved from ~92 m to ~349 m and the
autopilot only reaches `maxProgress = 0.143` before the budget expires (it travels
233.8 m). #APEX-52 raised the `aiRaceScene` step cap but left this sibling gate
budget unchanged.

- HEAD `f4c6b45`: `xvfb-run -a bun run test:player-car` → **exit 1**,
  `checks.gateCrossed=false`, `maxProgress=0.1433`, `steps=12000`.
- base `2e64a0b`: same command → **exit 0**, crossed `cp-crest` at step 297.
- Evidence: `docs/evidence/APEX-52-qa-player-car.txt` + `.json`.

### Q3 — multi-lap runs cannot complete in-world (High, integration; owner #APEX-46)
`src/race/gate-crossing.ts` (#APEX-46) reports **each gate at most once per run**
and re-arms only on `reset()`/`setGates()`. On a `laps=3` stage the finish fires
once, so `RaceController` advances to lap 2 and can never finish. This ticket's
verification note defers the per-lap re-arm to #APEX-46, but #APEX-46's detector
does not implement it and is **not merged to `main`** (PR #50 open), so the epic's
"continuous laps" is not reachable either way.

- Probe (real circuit + real `RaceController` + real #APEX-46 detector): 3 laps
  simulated, `finish-crossing steps: [218]`, `phase=racing currentLap=2/3`,
  `result=null` → **FAIL** (`docs/evidence/APEX-52-qa-lap-probe.txt`).

## Commands

```bash
bun install --frozen-lockfile
bun run test && bun run typecheck && bun run build       # green (unit/type/build)
bun run perf:smoke                                       # PASS
bun scripts/qa-apex52-independent.ts                     # independent AC1/2/4/5 harness
bun scripts/qa-apex52-lap-probe.ts                       # Q3 end-to-end lap proof (red)
xvfb-run -a bun run test:e2e                             # Q1 (red on HEAD, green on base)
xvfb-run -a bun run test:player-car                      # Q2 (red on HEAD, green on base)
```

## Cross-ticket regressions

#APEX-52's `APEX-52-verification.md` claims the cross-ticket regressions were
"resolved within #APEX-52". That is true for the unit suites it lists
(`difficulty`, `ai-race`, `aiRaceScene`, `stage-nature-budget`) but **two required
browser CI jobs were missed**: #APEX-16 `journey` (Q1) and #APEX-49 `player-car`
(Q2). The classic failure mode of "green typecheck + unit + build proves nothing
about the entry point" (software-engineering-standards, boot-smoke rule).
