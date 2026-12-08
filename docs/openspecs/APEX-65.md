# APEX-65 — Real asset pack: hero car, biome surfaces/sky, UI art, audio

Epic: `2026-Q4-APEX-RALLY-APEX-02` — Stage Circuits & Nature Environments.

Related: **#APEX-6** (the glTF/KTX2 pipeline this pack flows through), **#APEX-5**
(nature biomes/terrain), **#APEX-2/#APEX-45/#APEX-7** (the placeholder car scenes that are
skinned), **#APEX-17** (audio loops the pack extends), **#APEX-29** (sky/time-of-day),
**#APEX-64** (the shell the UI art lives in).

## Problem

The game ships procedural/placeholder visuals: a boxy `buildCarMesh` car, flat per-biome
vertex-colour terrain/sky and a text-only wordmark. #APEX-6 built the pipeline and a tiny
sample (a gantry + one ground texture + four audio loops) but nothing replaces the
in-scene art with real assets, and the load budgets were never exercised against a real
pack. There is no hero car, no per-surface ground textures, no sky treatment beyond a flat
colour, no UI art file and no impact/opponent audio loops.

## Goal

A deterministic **real asset pack** flows through the existing `src/assets` pipeline
(glTF + meshopt geometry, KTX2/Basis textures, SVG passthrough, MP3 audio, content hashes,
`assets:check`) and is **applied at runtime**: the hero car is cloned over every car in the
field, each authored surface binds its own ground texture, the sky gains a cloud layer, the
shell wordmark becomes the raster-free SVG logo, and the impact/opponent loops extend the
audio mix. Budgets stay inside the agreed #APEX-6 limits, and it all ships with
before/after evidence and a green CI gate.

## Non-goals

- **Changing the agreed budget** — `docs/assets/budgets.json` is unchanged; the pack is
  engineered to fit (≈85 KiB total vs 512 KiB).
- **LOD selection at runtime** — both hero LODs ship and load; choosing between them by
  distance is a future ticket.
- **New audio buses** — `impact`/`opponent` map onto the existing mix buses (#APEX-17).

## Architecture

### Asset pack (`src/assets/hero.ts`)

`buildHeroAssets()` deterministically generates the new `assets/source/` files (same seed ⇒
same bytes ⇒ same hashes, the #APEX-6 invariant):

| Files | Kind | Purpose |
| --- | --- | --- |
| `car-hero.glb`, `car-hero-lod1.glb` | model | hero rally car (tintable `paint` material + livery texture) and its LOD1. |
| `boulder.glb`, `pine.glb` | model | biome props (a faceted boulder, a tiled conifer). |
| `gravel/mud/grass/sand/snow/dirt/water.png` | texture | tileable ground — one per authored `SurfaceType` (tarmac ships from #APEX-6). |
| `clouds.png` | texture | soft cloud billows for the sky layer. |
| `apex-logo.svg` | texture | the raster-free UI wordmark (SVG passthrough, no KTX2). |
| `impact.wav`, `opponent.wav` | audio | thud + distant engine loops encoded to MP3. |

### SVG passthrough (`src/assets/formats.ts`, `pipeline.ts`, `vite.config.ts`)

`.svg` maps to `image/svg+xml` / kind `texture` but bypasses the KTX2/Basis encoder — it is
vector UI art, not a GPU texture. Everything else flows through the normal #APEX-6
optimize → hash → manifest path, so one manifest covers models, textures **and** the logo.

### Runtime loader (`src/assets/loader.ts`)

`createAssetLoader` fetches `assets/manifest.json` (same origin), resolves logical names to
content-addressed URLs, and lazily loads GLB (meshopt + KTX2 via `GLTFLoader`) and KTX2
ground/sky textures (`KTX2Loader`). Every failure degrades to `null`, so the procedural art
stays and the race always runs. The Basis transcoder is fetched from three.js's own
`new URL(..., import.meta.url)` reference (Vite hashes it into `dist/assets/`, immutable).

### Scene skinning (`src/assets/apply.ts`, `src/scenes/heroCar.ts`)

- `skinCarWithHero` clones the hero GLB over each `buildCarMesh` group in place, tinting its
  `paint` material to the car's colour — position/yaw are untouched (#APEX-2/#APEX-45).
- `skinWorldGround` binds the terrain + road surface textures onto the existing materials,
  preserving the per-surface vertex-colour tints and ridge gradient.
- `createCloudLayer` adds a fog-immune unlit cloud plane; `injectLogoImage` swaps the shell
  wordmark for the SVG logo over the menu + loading screens.
- `main.ts` wires it behind `window.apexAssetUsage` so evidence scripts can assert what
  applied.

## Acceptance criteria (Given/When/Then)

- **AC1 — hero car + surfaces load through the pipeline.** Given the pack, When
  `assets:build` runs, Then `car-hero`/`car-hero-lod1`/ground/sky assets appear in the
  manifest as `model`/`texture` with content-hashed URLs; ground PNGs compress to KTX2, the
  car textures carry meshopt + KTX2, and the SVG stays SVG.
- **AC2 — UI art + engine/tyre audio are wired and used.** Given a built bundle, Then the
  SVG logo is injected over the menu + loading screens and the `impact`/`opponent` loops sit
  on the existing audio buses beside `engine`/`tyres`.
- **AC3 — budget + check pass with a before/after report.** Given the pack manifest, Then
  `assets:check` exits 0 (budget PASS, load PASS ≤ 512 KiB / p95 ≤ 2500 ms) and
  `docs/evidence/APEX-65-budget-report.{json,txt}` is committed (the #APEX-6 report is the
  before baseline).
- **AC4 — before/after evidence per biome.** Given `?race=<stageId>`, Then
  `docs/evidence/APEX-65-{before,after}.json` show `terrainMap` + `heroCar`/`groundTextures`
  applied across all six stages with no page errors.

## How to test

- **Unit (`tests/asset-runtime.test.ts`):** URL resolution + loader construction with an
  injected fetch (manifest parse, null-on-failure), ground-material binding, world skinning,
  cloud layer and the `GROUND_SURFACES` contract.
- **Unit (`tests/pipeline.test.ts`):** 21 assets (5 model / 10 texture / 6 audio), SVG
  passthrough, meshopt + KTX2 output, budget/load `ok`, reproducibility, fail-closed.
- **Integration:** `bun run build && bun scripts/screenshot-assets.mjs --label=after` runs
  the real bundle headless-webgl and captures per-biome evidence.
- **Check:** `bun run assets:check` gates budget + load.

## Evidence plan

- `docs/evidence/APEX-65-budget-report.{json,txt}` — the after budget report.
- `docs/evidence/APEX-65-before-*.png` + `APEX-65-after-*.png` + `.json` — per-biome
  before/after captures and the `window.apexAssetUsage` snapshot.
- `docs/evidence/APEX-6-budget-report.{json,txt}` — the committed before baseline.
