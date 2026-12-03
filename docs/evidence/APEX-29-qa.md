# APEX-29 — QA verification (gate run)

Branch: `feat/APEX-29-foliage-dynamic-sky-and-weather` @ `20dcee1`.
Tree is **byte-identical to `origin/main` (`be09dca`)** — `git diff --quiet be09dca HEAD` is clean,
and `git diff --name-only origin/main HEAD` is empty, so this verifies the merged slice, not a stale head.
PR states: **#36 merged** to `main` at 2026-12-03T05:23:40Z; **#14 and #35 closed (not merged)**.

## Verdict

| # | Acceptance criterion | Verdict |
| - | -------------------- | ------- |
| R1 | `src/stage/foliage.ts` instanced, per-biome style, seeded stratified scatter, hard instance budget; `StageWorld.foliage` populated | **PASS** |
| R2 | Sky/weather rig applies each stage's weather preset; `validate.ts` defaults + rejects out-of-range (no missing-property tsc errors) | **PASS** (inspection scene; see F1 for the race scene) |
| R3 | New tests cover scatter determinism, budget cap, validator defaults/rejections, weather application; `tsc` + suite green | **PASS** |
| R4 | Slice merged to main as `be09dca`; #14's six files byte-identical; #14/#35 closed; `tsc` + stage suite green on that tree | **PASS** |
| F1 | Four biomes render instanced foliage with **no per-tree draw calls**, seeded deterministically per stage | **PASS** (6 biomes, 2–3 draws, deterministic) |
| F2 | Sky, sun and ambient follow a configurable time of day; dusk visibly different from midday | **PASS** |
| F3 | Weather presets change fog/visibility **and reduce grip in rain**, and can be toggled at runtime | **FAIL** → #APEX-42 |
| F4 | Foliage and weather stay within the **documented** draw-call/triangle budget | **FAIL** → #APEX-41 |
| F5 | Unit tests cover the time-of-day and weather-to-grip mapping | **PASS** for the pure mapping (see F3: not exercised where grip is used) |

**Gate result: FAIL.** #APEX-42 (high) and #APEX-41 (medium) block #APEX-29.

## Build & suite evidence

- `bun run typecheck` → exit 0 (`APEX-29-typecheck.txt`).
- `bun run test` → **63 files, 488 passed / 2 skipped** (`APEX-29-tests.txt`); the 7 stage files are
  50 passed.
- `bun run build` → vite build green, assets budget PASS (`APEX-29-build.txt`).

## Criterion evidence

### R1 / F1 — foliage (instanced, deterministic, off-road)

- `src/stage/foliage.ts` builds one `THREE.InstancedMesh` per species (`FOLIAGE_GEOMETRY`),
  a `FOLIAGE_STYLE` lookup per biome (no `biome` branch), a `mulberry32` scatter stratified along
  the spline (`t = (i + rand()) / capacity`), each instance grounded at `terrain.sampleHeight`.
- `FOLIAGE_BUDGET` hard-caps per-species (1200) and total instances (3000). `world.ts:140`
  `buildFoliage(...)` → `StageWorld.foliage` (`world.ts:155`).
- Probe over the six shipped stages (`APEX-29-nature.json`): biomes forest/canyon/coastal/desert/
  alpine/valley (6 ≥ 4); **draw calls 2–3, instances 230–715** — draw calls track species, never tree
  count. Rebuilding every shipped stage yields identical instance-matrix buffers (determinism probe).
- Tests: `tests/stage-foliage.test.ts` (same seed ⇒ identical matrices; different seed diverges;
  density scales count; cap respected; nothing on the road/off the corridor), `tests/stage-world.test.ts`
  (`StageWorld.foliage` carried + disposed).

### R2 / F2 — sky, time of day, weather defaults

- `skyState(timeOfDay, weather)` interpolates `SKY_KEYFRAMES` over a day fraction; `createSkyRig`
  owns the hemisphere + directional lights and `scene.background`/`fog`; `createStageScene` creates
  the rig and applies `world.circuit.weather` (`scene.ts:47,52,77`). A `rain` stage reaches the scene
  (`tests/stage-scene.test.ts`).
- Midday vs dusk probe: bg `#8fc4ff` vs `#6b4a6e`, sun `#fff0d0` vs `#ff9d5c`, sun intensity
  `2.00` vs `1.35`, ambient `0.85` vs `0.50` — visibly distinct.
- `validate.ts` `normaliseFoliage`/`normaliseWeather` supply defaults; `schema.ts:145-153` enforces
  `foliage.seed`/`density` ranges and the closed `WEATHER_PRESETS` enum. `tsc` clean.

### R3 / F5 — tests

`tests/stage-foliage.test.ts`, `stage-sky.test.ts`, `stage-weather.test.ts`, `stage-validate.test.ts`,
`stage-world.test.ts`, `stage-scene.test.ts` cover scatter determinism, the cap, validator
defaults/rejections, and the time-of-day + weather-to-grip mapping. All green.

### R4 — merge

`be09dca` (#36) is the top of `origin/main`. All **six** files from PR #14's head (`6938834`) are
**sha256-identical** in `be09dca`:

| file | sha256 |
| ---- | ------ |
| `docs/architecture/2026-Q4-APEX-RALLY-APEX-02.md` | `5e9fb7cb…` |
| `docs/openspecs/APEX-29.md` | `7784ca7e…` |
| `src/stage/sky.ts` | `c62f2409…` |
| `src/stage/terrain.ts` | `c948f62a…` |
| `src/stage/types.ts` | `4332147e…` |
| `src/stage/weather.ts` | `33de41a8…` |

PR #14 `closed`, PR #35 `closed`, PR #36 `merged`.

## Defects

### F3 — weather never reaches road grip (#APEX-42)

`src/ai/surface.ts::physicsSurfaceAt(circuit, t)` has **no weather parameter**. Reproduce:

```
$ bun scripts/qa-apex29-weather-grip.ts        # exit 1
pure applyWeatherToGrip(authored, rain)  = 0.65
physicsSurfaceAt(t, <no weather>)  grip = 0.72 Gravel (gravel)
physicsSurfaceAt(t, 'rain')        grip = 0.72 Gravel (gravel)
RESULT: gameplay grip drops in rain? NO — weather is not wired to the road
```

`applyWeatherToGrip` / `weatherGripMultiplier` are referenced only inside `src/stage/` and tests —
never by `src/ai/race.ts`, `src/ai/racing-line.ts`, `src/scenes/aiRaceScene.ts` or `src/main.ts`.
The binding architecture invariant 8 ("weather scales the authored zone grip through
`physicsSurfaceAt`") and the openspec's own AC3 are therefore unmet. Runtime toggle is also not on the
documented path: `AiRaceScene` has no `setWeather`/sky rig and `?time=`/`?weather=` do not exist
(`window.apexRace.scene` is the AI race scene; only `window.apexStage.scene.sky.setWeather` works).

### F4 — no foliage triangle/combined budget (#APEX-41)

`FOLIAGE_BUDGET` has no triangle ceiling and `checkFoliageBudget(stats)` ignores triangles, takes no
`(circuit, spline, timeOfDay)`, returns no report, and there is no combined nature budget — unlike the
binding architecture signature `checkFoliageBudget(circuit, spline, timeOfDay?): FoliageBudgetReport`.
Measured per stage (`APEX-29-nature.json`): alpine-forest foliage is **18,330** triangles on its own
(> `TERRAIN_BUDGET.maxTriangles` 16,000), combined nature up to **24,994 triangles / 4 draw calls**.
The openspec's "combined nature budget ... at midday and dusk" check does not exist.

### Documentation drift (recorded on #APEX-41)

`docs/openspecs/APEX-29.md` / architecture reference code and evidence that were never shipped:
`BIOME_FOLIAGE` (implemented as `FOLIAGE_STYLE`), `physicsSurfaceAt(circuit,t,weather?)`,
`aiRaceScene` weather, `src/main.ts` `?time=`/`?weather=`, `window.apexRace.scene.setWeather`,
`scripts/screenshot-nature.mjs`, `docs/evidence/APEX-29-*`. No APEX-29 browser evidence exists.

## Reproduce

```
bun install
bun run typecheck && bun run test && bun run build
bun scripts/qa-apex29-weather-grip.ts        # exit 1 (F3)
bun scripts/qa-apex29-nature-budget.ts       # per-stage foliage/terrain/sky numbers
```
