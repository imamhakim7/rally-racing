# APEX-73 — Hero car and biome surfaces: real geometry, not a textured box

Epic: `2026-Q4-APEX-RALLY-APEX-04`.

Related: **#APEX-65** (the asset pack this rework replaces), **#APEX-6** (the glTF/KTX2
pipeline + budget it flows through), **#APEX-2/#APEX-45/#APEX-7** (the car scenes that are
skinned), **#APEX-28/#APEX-29/#APEX-41** (terrain, foliage and the nature budget).

## Problem

#APEX-65 delivered a real pipeline but still authored the hero car out of axis-aligned boxes
(a body box, a black spoiler slab that reads as a crate on the roof, four wheel boxes) and a
single livery-textured `paint` material whose box-face UVs smeared the livery into black
rings. The ground textures were a fine tiling pattern that washed into a flat colour at
racing distance. The shipped build therefore read as a textured programmer-art scene: the
player's car was a red box with a black lid.

## Goal

Within the existing deterministic asset pipeline and the agreed #APEX-6 budgets (no gameplay
/ budget / build-contract change):

- The hero car is a **lofted, tapered body** (nose and tail, not one box), a raised cabin
  with dark glass and a painted roof, a boot, flared arches, four round wheels (tyre +
  lighter rim) and front/rear lights, with a thin rear spoiler on two struts. CPU cars reuse
  the same mesh with a different paint tint.
- The livery is **geometry on its own non-tinted material** (twin stripes + door roundel +
  number bar), so a per-car paint tint recolours only the body while the livery stays white.
- The terrain reads as a **material at racing distance**: high-contrast two-scale ground
  noise, a generated tangent-space normal map per surface (bound at runtime), and scattered
  grass tufts / small rocks near the road — while keeping the biome palette and grey tarmac
  in every biome.

## Non-goals

- **Changing the budget** — `docs/assets/budgets.json` is unchanged; the pack still fits
  (≈85 KiB vs 512 KiB) and the cold-start load still passes.
- **Gameplay** — physics, AI, lap logic and HUD values are untouched.
- **Runtime LOD selection** — both hero LODs still load; the distance switch is a future
  ticket (same stance as #APEX-65).

## Architecture

### Hero car (`src/assets/hero.ts`)

`buildCarGlb` now builds a **single scene, multi-primitive, multi-material** GLB: one
primitive per named material (`paint`, `glass`, `tyre`, `rim`, `livery`, `trim`, `light`,
`tail`). The body is `loftBody(bodySections())` — a superellipse cross-section ring lofted
through 8 front-to-back, nose/tail-tapering sections with explicit outward normals and a
coherent automotive UV unwrap. `skinCarWithHero` tints only the `paint` material, so the
livery geometry keeps its authored white on every CPU car.

### Ground textures + normal maps (`src/assets/hero.ts`, `src/assets/apply.ts`)

`makeGroundTexture` is rewritten to **flat two-octave noise** (a broad 2-cell macro layer +
an 8-cell mid layer): large coherent tonal patches read as material at racing distance AND
compress far better in Basis/ETC1S than per-pixel grain. `makeGroundNormalTexture` derives a
tangent-space normal map from the same height field; `apply.ts` binds it via
`bindGroundNormalMap` (linear colour space, `RepeatWrapping`), respecting the tarmac clone
path so the road tiles independently of a tarmac terrain.

### Ground detail (`src/stage/foliage.ts`, `src/stage/types.ts`)

A fifth `FoliageKind` — `tuft` (a thin 4-segment cone, 8 triangles) — is added to the five
two-species biomes (alpine/coastal/valley/canyon/desert) so every shipped biome scatters
three species (`forest` already had three = `FOLIAGE_BUDGET.maxDrawCalls`). This supplies the
"grass tufts near the road" without exceeding the per-stage nature budget.

## Acceptance criteria (Given/When/Then)

- **AC1 — car silhouette.** Given the built hero GLB, Then the model contains the lofted
  tapered `paint` body + `glass` cabin + `tyre`/`rim` wheels + `light`/`tail` lamps + `livery`
  + `trim` primitives, and `bodySections()` tapers at both ends; LOD1 is a smaller version.
- **AC2 — livery as geometry.** Given the built hero GLB, Then `paint` carries no
  base-colour texture and the livery ships on its own non-tinted material.
- **AC3 — material terrain.** Given the built pack, Then every ground surface ships a
  `{surface}-normal.png` normal map, the ground textures are higher-contrast, and every
  shipped biome scatters a `tuft` species within the nature budget.
- **AC4 — evidence.** Given `bun scripts/evidence-apex73.mjs`, Then
  `docs/evidence/APEX-73-contact-{front34,rear34,side}-{1440,390}.png` and
  `APEX-73-race-<stage>.png` (6 biomes) are committed, with the car recognisable and moving.
- **AC5 — pipeline green.** `assets:build` + `assets:check` exit 0 (budget PASS, load PASS,
  manifest deterministic; regenerating reproduces the committed hashes byte-identically).
- **AC6 — no gameplay change.** typecheck, unit tests, build, `test:e2e:race`, `a11y:shell`,
  `perf:smoke` green, with the measured frame time reported before/after.

## How to test

- **Unit (`tests/hero-livery.test.ts`):** `HERO_MATERIALS` split, tapered `bodySections`,
  multi-primitive LOD0 with a texture-free `paint`, deterministic bytes, smaller LOD1.
- **Unit (`tests/pipeline.test.ts`):** 29 assets (5 model / 18 texture / 6 audio) incl.
  `{surface}-normal` textures, budget/load `ok`, reproducibility.
- **Unit (`tests/stage-foliage.test.ts`, `tests/stage-nature-budget.test.ts`):** the `tuft`
  kind is in `FOLIAGE_KINDS`, its 8-triangle primitive matches `FOLIAGE_TRIANGLES`, and every
  shipped stage stays inside the layer + combined nature budget.
- **Integration:** `bun scripts/evidence-apex73.mjs` renders the contact sheet + in-race
  frames headless-WebGL.
- **Check:** `bun run assets:check` gates budget + load.

## Evidence plan

- `docs/evidence/APEX-73-budget-report.json` — actually the pipeline still writes
  `APEX-65-budget-report.{json,txt}` (unchanged `cli.ts` prefix); the after budget report.
- `docs/evidence/APEX-73-contact-*.png` + `APEX-73-contact-sheet.png` — hero-car contact
  sheet (front 3/4, rear 3/4, side × 1440/390).
- `docs/evidence/APEX-73-race-<stage>.png` — in-race chase-camera frames across all six
  biomes.
- `docs/evidence/APEX-73-evidence.json` — the capture report (framing + per-biome speed).
