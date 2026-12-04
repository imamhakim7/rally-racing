# APEX-50 — Restore `src/main.ts` boot wiring lost in the PR #7 rebase

Epic: `2026-Q4-APEX-RALLY-APEX-07` — Playable Rally: Player Car in the World.
Origin: re-raise of the cancelled **#APEX-25** ("src/main.ts reverts #8 HUD +
#9/#APEX-14 capability fallback"), whose regression class is already guarded by
**#APEX-26** (browser smoke + `tests/boot-wiring.test.ts`).

## Problem

During the **PR #7** rebase a `src/main.ts` conflict resolution could take the branch
side and silently revert merged entry-point wiring: the race HUD telemetry/minimap
from **#8** and the WebGL2 capability/fallback boot path from **#9 / #APEX-14**.
`tsc`, `vitest` and the Vite build all stay green because nothing imports the entry
point, so a dropped seam is only observable by booting the built bundle. This ticket
was raised after **#APEX-25** was cancelled, on the claim that `src/main.ts` **on
`main`** is still missing that wiring.

## Goal

`src/main.ts` wires the race HUD (**#APEX-10**) and the WebGL2 capability fallback
(**#APEX-14**) exactly as specified, and composes cleanly with the player-car scene
path (**#APEX-45**), with a regression gate that fails CI when a seam disappears.

## Finding (verified before writing any code — SDD step 1)

The claimed defect is **not reproducible on `main`** (`278d663`):

- The WebGL2 capability gate is present: `getWebGL2Context`, `detectCapabilities`,
  `assessSupport`, `resolveQualityPreset` and `mountSupportScreen` are all called from
  the boot path, with `?forceUnsupported=1` producing the actionable screen.
- The HUD/race loop is present: `createTelemetryHarness`, `bootRace({ … })` and
  `race.hud.setMinimap(...)` are wired, and the `?race=<stageId>` CPU scene
  (`createAiRaceScene` / `window.apexRace`) shares the one engine clock.
- The regression class is already gated by **#APEX-26**: `tests/boot-wiring.test.ts`
  pins every seam and `scripts/smoke-browsers.mjs` asserts `wiring.ok` on the built
  bundle (`docs/evidence/APEX-26-wiring.json`, `.github/workflows/smoke.yml`).

Therefore **no `src/main.ts` change is made**: re-writing existing wiring would
duplicate shipped work and collide with the parallel epic tickets that own that
shared surface (`src/main.ts`, `.github/workflows/*` — see the epic architecture
"one owner per shared surface" rule). The correct exit is to prove the wiring holds
and record the evidence.

## Non-goals

- Building the player-car scene / chase camera itself (**#APEX-45**), in-world gate
  detection (**#APEX-46**), the single in-world telemetry source (**#APEX-47**),
  default-entry playability (**#APEX-48**) or the CI playability gate (**#APEX-49**).
- Re-tuning or refactoring the composition root; `src/main.ts` is owned by the
  player-car tickets while the epic runs in parallel.

## Design (where the required seams live)

```
main.ts boot
  ├─ resolveAssessment() ── getWebGL2Context / assessSupport ── unsupported ─► showUnsupported()
  │                                                            (mountSupportScreen, data-support="unsupported")
  └─ bootGame(assessment)
        ├─ resolveQualityPreset → createEngine(canvas, { renderer: { quality } })
        ├─ createTelemetryHarness({ input }) ─► bootRace({ telemetry, minimap, stageSelect:false })
        │        └─ onRender → race.render(); race.hud.setMinimap(stageScene.world.minimap)
        └─ ?race=<id> → createAiRaceScene(...) ; window.apexRace = { … }
```

The player-car path (#APEX-45) is expected to replace the interim keyboard
`createTelemetryHarness` with an in-world vehicle while keeping the same
`bootRace({ telemetry, minimap, stageSelect:false })` contract; when it lands it
must keep every seam above intact (enforced by the #APEX-26 gate).

## Acceptance criteria (Given/When/Then)

- **AC1 — capability fallback.** Given a profile with no WebGL2 (`?forceUnsupported=1`
  or a real unsupported browser), When the page loads, Then boot does **not** throw,
  the loop does **not** start, and an actionable unsupported screen is mounted
  (`data-support="unsupported"`, missing requirement named).
- **AC2 — HUD wired.** Given a supported browser, When the built bundle boots, Then
  `window.apexStage` exposes `scene`, `app`, `race` and a minimap-backed HUD, and a
  rendered frame calls `race.render()` + `race.hud.setMinimap(...)`.
- **AC3 — CPU scene wired.** Given `?race=<stageId>`, When the bundle boots, Then
  `window.apexRace` is present, the stage scene is absent, and the CPU scene shares
  the engine clock.
- **AC4 — no regression can ship.** Given any future rebase drops one of these seams,
  Then `tests/boot-wiring.test.ts` (fast lane) and the browser smoke (slow lane) both
  fail, and no conflict markers are present.
- **AC5 — composes with the player-car scene.** Given the player-car scene (#APEX-45)
  replaces the interim telemetry harness, When it lands, Then the HUD/fallback seams
  in this spec remain wired (checked by the same gate).

## How to test

- **Fast lane:** `bun run test -- tests/boot-wiring.test.ts` — pins every seam by name
  plus "no conflict markers" (this is #APEX-26's guard).
- **Full unit:** `bun run test` — 539 tests green.
- **Types/build:** `bun run typecheck`; `bun run build`.
- **Bundle evidence:** `xvfb-run -a bun run smoke:browsers` — asserts the built bundle
  reports `wiring.ok: true` for the stage path and the `?race=` path, and that a
  forced-unsupported profile mounts the fallback screen.

## Evidence plan

- `docs/evidence/APEX-50-verification.md` — AC-by-AC mapping + finding.
- `docs/evidence/APEX-50-boot-wiring.json` — the `wiring` block from the smoke run.
- `docs/evidence/APEX-50-tests.txt`, `APEX-50-typecheck.txt`, `APEX-50-build.txt`,
  `APEX-50-smoke.txt`.
- The canonical, committed gate artifacts remain `APEX-26-wiring.json` and
  `APEX-14-smoke.json` (regenerated by CI, not by a local run).
