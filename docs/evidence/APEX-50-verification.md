# APEX-50 verification — `src/main.ts` boot wiring

Ticket: **#APEX-50** (epic `2026-Q4-APEX-RALLY-APEX-07`).
Base under test: `278d663` (`origin/main`), branch `fix/APEX-50-restore-src-main-ts-boot`.

## Outcome

**No code change required.** The defect described by the ticket — `src/main.ts` on
`main` missing the HUD (#APEX-10) and WebGL2 capability-fallback (#APEX-14) wiring —
is **not reproducible**. The wiring is present in the composition root and is already
pinned by the #APEX-26 regression gate (fast unit + browser smoke). Re-writing it
would duplicate shipped work and collide with the parallel epic tickets that own
`src/main.ts`. This ticket therefore lands the missing SDD artifact (openspec) and the
verification evidence, and leaves `src/main.ts` untouched.

## Acceptance criteria → evidence

| AC | What is checked | Evidence | Result |
|----|-----------------|----------|--------|
| AC1 capability fallback | `getWebGL2Context`, `assessSupport`, `resolveQualityPreset`, `mountSupportScreen` wired; `?forceUnsupported=1` → actionable screen, no throw, loop not started | `APEX-50-grep.txt`; `APEX-50-smoke.txt` (`forcedUnsupported.ok=true`, `bodySupport="unsupported"`, `fallbackMissing="WebGL2"`) | PASS |
| AC2 HUD wired | `createTelemetryHarness` → `bootRace({ … })`; `race.hud.setMinimap(...)` on render | `APEX-50-grep.txt`; `APEX-50-smoke.txt` / `APEX-50-boot-wiring.json` (`stage.hud=true`, `stage.minimap=true`, `stage.race=true`) | PASS |
| AC3 CPU scene wired | `createAiRaceScene` + `window.apexRace`; stage scene absent under `?race=` | `APEX-50-boot-wiring.json` (`race.race=true`, `race.stageScene=false`) | PASS |
| AC4 no regression can ship | `tests/boot-wiring.test.ts` pins every seam + no conflict markers | `APEX-50-boot-wiring-test.txt` (9 passed); full lane `APEX-50-tests.txt` (67 files, 539 tests) | PASS |
| AC5 composes with player-car path | Same `bootRace({ telemetry, minimap, stageSelect:false })` contract is the seam #APEX-45 extends | openspec design section; enforced by the #APEX-26 gate when #APEX-45 lands | DESIGN-GATED |

## Commands run

```
bun install --frozen-lockfile
bun run test -- tests/boot-wiring.test.ts     # 9 passed
bun run test                                  # 539 passed (67 files)
bun run typecheck                             # exit 0
bun run build                                 # exit 0
SMOKE_ENGINES=chromium xvfb-run -a bun run smoke:browsers   # exit 0, wiring.ok=true
```

## Notes / limitations

- Only Playwright **Chromium** is installed in this sandbox, so the local smoke run
  narrows to it (`SMOKE_ENGINES=chromium`). CI (`.github/workflows/smoke.yml`) runs
  Chromium + Firefox + WebKit; the canonical committed artifacts are
  `docs/evidence/APEX-26-wiring.json` and `docs/evidence/APEX-14-smoke.json`, which CI
  regenerates. This ticket does not re-commit locally-regenerated copies (lesson from
  #APEX-40: keep the probe an artifact, not a committed claim).
- Composition with the player-car scene (#APEX-45) cannot be exercised until that
  ticket lands; the binding contract is recorded in the openspec.
