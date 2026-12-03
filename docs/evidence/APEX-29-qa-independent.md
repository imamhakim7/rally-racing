# APEX-29 — independent QA re-gate (seat `qa`, run by `seat-qa`)

- Ticket: **#APEX-29** — *Foliage, dynamic sky and weather layers on the terrain foundation*
- Branch: `feat/APEX-29-foliage-dynamic-sky-and-weather`
- Verified tree: `654f9e2` — **byte-identical to `origin/main`** (`git diff --quiet origin/main HEAD` is
  clean before this evidence commit), i.e. the merged slice, not a stale head.
- PR: **imamhakim7/rally-racing#37 — `closed` / `merged`** to `main` as `654f9e2`
  (`gh` unauth; verified via `GET /api/v2/tickets/APEX-29/pr` → `status: merged`, and the GitHub API
  for PR #37 → `merged: true`, `merge_commit_sha: 654f9e2`). There is **no open PR** for this ticket:
  `pulls?state=open` is empty, so the "if the PR is still open" branch does not apply.
- Epic: `2026-Q4-APEX-RALLY-APEX-02` — six data-driven circuits across themed nature biomes,
  dynamic sky/weather, streamed within the frame budget.
- Environment: **local built bundle** (`bun run build` → `dist/`, served on an ephemeral loopback
  port by the repo's own `e2e/serve-dist.mjs`). No production host was touched.

## Verdict — every acceptance criterion PASS

| # | Acceptance criterion | Verdict | Evidence |
| - | -------------------- | ------- | -------- |
| AC1 | Four biomes render instanced foliage, **no per-tree draw calls**, seeded deterministically per stage | **PASS** | `APEX-29-qa-independent.txt` |
| AC2 | Sky, sun and ambient light follow a configurable time of day; **dusk visibly different from midday** | **PASS** | `APEX-29-qa-independent.txt`, `APEX-29-qa-live.txt`, `APEX-29-qa-live-{midday,dusk}.png` |
| AC3 | Weather presets change fog/visibility and **reduce grip in rain**; runtime-toggleable | **PASS** | `APEX-29-qa-weather-grip.txt`, `APEX-29-qa-live.txt`, `APEX-29-qa-live-rain.png` |
| AC4 | Foliage and weather stay within the **documented** draw-call/triangle budget | **PASS** | `APEX-29-qa-nature-budget.json` |
| AC5 | Unit tests cover the time-of-day and weather-to-grip mapping | **PASS** | `APEX-29-qa-tests.txt` (64 files / 499 passed, 2 skipped) |
| R1 | `src/stage/foliage.ts` instanced, per-biome style, seeded stratified scatter, hard instance budget; `StageWorld.foliage` populated | **PASS** | `APEX-29-qa-independent.txt` |
| R2 | Sky/weather rig applies each stage's preset; `validate.ts` defaults + rejects out-of-range (no missing-property tsc errors) | **PASS** | `APEX-29-qa-validate.txt`, `APEX-29-qa-typecheck.txt` |
| R3 | New tests cover scatter determinism, budget cap, validator defaults/rejections, weather application; `tsc` + suite green | **PASS** | `APEX-29-qa-tests.txt` |
| R4 | Slice merged to `main`; #14's six files byte-identical; #14/#35 closed superseded; suite green | **PASS** | see "Merge history" below |

**Gate result: PASS.** No defect reproduced, so **no bug ticket opened**.

## Build & suite gates (this tree)

| gate | result | evidence |
| ---- | ------ | -------- |
| `bun run typecheck` | exit 0 | `APEX-29-qa-typecheck.txt` |
| `bun run test` | **64 files, 499 passed / 2 skipped** | `APEX-29-qa-tests.txt` |
| `bun run build` | exit 0, vite build green, asset budget PASS | `APEX-29-qa-build.txt` |
| `bun run test:e2e` (core journey, regression) | `ok: true`, all six checks | run log in the QA transcript |
| `scripts/qa-apex29-weather-grip.ts` | exit 0 | `APEX-29-qa-weather-grip.txt` |
| `scripts/qa-apex29-nature-budget.ts` | exit 0 | `APEX-29-qa-nature-budget.json` |

## Independent evidence (not the ticket's own probes)

The probe below deliberately rebuilds the real `THREE` world for **every shipped stage** and inspects
the scene graph instead of trusting `FOLIAGE_BUDGET`:

- **6** shipped stages cover **6** distinct biomes (`forest, alpine, coastal, valley, canyon, desert`
  — AC's "four" is exceeded); each foliage group contains **only** `InstancedMesh` children
  (`plainMeshes=0`), **draw calls == species** (2–3, never the 230–715 tree count), and a rebuild
  produces **byte-identical instance matrices**. Combined nature cost at midday **and** dusk is
  ≤ 16,000 triangles / ≤ 4 draws for all six stages (worst `alpine-forest` 15,642 / 4).
- **Live browser run** (`window.apexRace`): `?time=midday` bg `#8fc4ff` vs `setTimeOfDay("dusk")`
  `#6b4a6e`, sun `2.0 → 1.35`; `setWeather("rain")` shortens `scene.fog` `360 → 180`, `fog` `→ 110`;
  `?time=dusk&weather=rain` boots with `rain/dusk`. Zero page/console errors; midday and dusk
  screenshots differ. See `APEX-29-qa-live.txt` / `.json` and the three PNGs.
- **Grip where gameplay reads it**: `physicsSurfaceAt(circuit, t, "clear").grip 0.72` →
  `"rain"` `0.468` (ratio exactly `weatherGripMultiplier("rain") = 0.65`), and `rig.weather` drives
  the same resolver.
- **Validator**: rejects unknown `weather` (names the field), `foliage.density > 2`, negative
  `foliage.seed`; supplies `foliage {seed, density}` and `weather: clear` defaults when absent, so
  `foliage`/`weather` are never missing (`APEX-29-qa-validate.txt`).

## Merge history (R4)

- `origin/main` HEAD is `654f9e2`; `be09dca` (#36) and `a91c585` (#39) / `6128baa` (#38) are ancestors.
- PR #37: `closed`/`merged` → `654f9e2`. PR #14 and #35: `closed`, `merged: false` (superseded).
- PR #14 head `6938834`: its six files — `docs/architecture/2026-Q4-APEX-RALLY-APEX-02.md`,
  `docs/openspecs/APEX-29.md`, `src/stage/sky.ts`, `src/stage/terrain.ts`, `src/stage/types.ts`,
  `src/stage/weather.ts` — are **commit-tree-identical** at `be09dca`; the three product files are
  still identical at `654f9e2` (the two docs were later nitted by #37, documentation only).

## Documentation budget

`TERRAIN_BUDGET = { maxTriangles: 16_000, maxDrawCalls: 4 }` (`src/stage/terrain.ts`), re-used by
`NATURE_BUDGET` / `FOLIAGE_BUDGET`, and documented in `README.md` and `docs/openspecs/APEX-29.md`
("triangles ≤ `maxTriangles`, draw calls ≤ `maxDrawCalls`, weather adds 0 draw calls/triangles, both
times agree"). Measured combined cost never exceeds it.

## Notes / non-blocking

- The PR #37 preview directory survives in `gh-pages` but the URL currently 404s; the PR is merged,
  so the preview lifecycle is expected to remove it. Not a product defect and outside the ticket's
  acceptance criteria — recorded only as an observation.
- `dist/assets/index-*.js` is 686 kB (gzip 187 kB); Vite warns about the 500 kB chunk. Pre-existing,
  not introduced by this slice, and no AC covers bundle size.
