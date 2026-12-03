# APEX-29 — re-gate after #APEX-41 / #APEX-42

The first gate (`docs/evidence/APEX-29-qa.md`, run on `be09dca`) passed R1–R4/F1/F2/F5 and failed
**F3** (weather never reduced the grip the race physics read → #APEX-42) and **F4** (no foliage
triangle ceiling and no combined nature-budget check; `alpine-forest` measured 24,994 triangles
against the documented 16,000 stage budget → #APEX-41).

Both bugs are fixed, reviewed, security-approved and merged to `main`:

| fix | PR | squash commit | what it changed |
| --- | --- | --- | --- |
| #APEX-42 | [#38](https://github.com/imamhakim7/rally-racing/pull/38) | `6128baa` | `physicsSurfaceAt(circuit, t, weather)` scales the authored grip through the one `applyWeatherToGrip` mapping; the visible AI race owns a `SkyRig`, boots from the circuit preset and passes `sky.weather` into both physics steps; `AiRaceScene` exposes `sky`/`weather`/`setWeather`; `?time=`/`?weather=` boot the environment. |
| #APEX-41 | [#39](https://github.com/imamhakim7/rally-racing/pull/39) | `a91c585` | `FOLIAGE_BUDGET.maxTriangles` + triangle count in `checkFoliageBudget`; the one `checkNatureBudget(circuit, spline, timeOfDay)` predicate (both layers + combined, midday/dusk) enforced fail-closed by `buildStageWorld`; `FOLIAGE_TRIANGLES` pins primitive cost and the shrub costs 8 triangles instead of 36. |

This branch is `origin/main` (`a91c585`) plus the gate-1 evidence and this note; the implementation
is the merged main tree, not a stale head. `git diff origin/main HEAD` lists only `docs/evidence/`.

## Verdict on `a91c585`

| # | Acceptance criterion | Verdict |
| - | -------------------- | ------- |
| F1 | Instanced per-biome foliage, no per-tree draw calls, seeded/deterministic | **PASS** (gate 1; unchanged by the fixes) |
| F2 | Sky/sun/ambient follow time of day; dusk visibly differs from midday | **PASS** (gate 1; unchanged) |
| F3 | Weather changes fog **and reduces grip in rain**, runtime-switchable | **PASS** — `scripts/qa-apex29-weather-grip.ts` exit 0: clear 0.72 vs rain 0.468 (= ×0.65); two identical seeded races differ (dry 0.3366 / 26.67 m/s vs rain 0.2517 / 22.88 m/s after 8 s); `setWeather` changes the grip the step reads |
| F4 | Foliage + weather inside the **documented** draw-call/triangle budget | **PASS** — `scripts/qa-apex29-nature-budget.ts` exit 0: all six stages ≤ 16,000 combined triangles and ≤ 4 draw calls; worst `alpine-forest` 15,642 (was 24,994); midday == dusk |
| F5 | Unit tests cover time-of-day and weather-to-grip where grip is used | **PASS** — resolver ratio per shipped zone × preset, source scan for a caller outside `src/stage`, and a two-race gameplay test that fails when `aiRaceScene` drops `sky.weather` |

## Gates on `a91c585`

- `bun run typecheck` → exit 0.
- `bun run test` → **64 files, 501 passed**.
- `bun run build` → vite build green (`dist/_headers` regenerated).
- `bun scripts/qa-apex29-weather-grip.ts` → exit 0 (`RESULT: gameplay grip drops in rain? YES`).
- `bun scripts/qa-apex29-nature-budget.ts` → exit 0 (`RESULT: all 6 stages within the nature budget`).

Per-stage nature cost on `a91c585` (from the probe):

| stage | foliage t | terrain t | combined t | draw calls |
| --- | --- | --- | --- | --- |
| alpine-forest | 8,978 | 6,664 | 15,642 | 4 |
| canyon-sprint | 4,444 | 4,368 | 8,812 | 3 |
| coastal-cliffs | 4,616 | 6,076 | 10,692 | 3 |
| desert-dunes | 6,440 | 3,976 | 10,416 | 3 |
| mountain-pass | 5,860 | 5,684 | 11,544 | 3 |
| valley-rally | 6,504 | 3,528 | 10,032 | 3 |
