# APEX-106 — Color grading: a filmic grade pass over the post chain, per-biome presets

Epic: `2027-Q1-APEX-RALLY-APEX-01` — AAA Rendering Pipeline Wave 2 — materials, light
and surface realism. Step 1 of 6 (color grading → selective emissive bloom →
volumetric light → PBR texture sets → procedural prop instancing → planar road
reflections).

Related: **#APEX-87** (the post chain this grades: ACES + UnrealBloom + SMAA + AO/DOF/
grain in `src/engine/postfx.ts` and the budget table `src/engine/aaa-config.ts`),
**#APEX-83** (the post-FX config surface), **#APEX-13/#APEX-16** (adaptive quality +
frame budget).

## Problem

`postfx.ts` has ACES tone mapping but no creative grade. Every biome renders through
the same neutral look, and the bright desert sand and sky fight the car for contrast.
There is no per-biome filmic looks, no lift/gamma/gain control, and no budget-aware
place for a grade in the aaa-config tier table.

## Goal

Add a final linear-space grade pass — lift/gamma/gain + saturation + a soft roll-off
curve — driven by **per-biome presets** declared in aaa-config. The existing ACES tone
mapping stays ahead of it (grade is applied to tone-mapped colour), and the grade is
screenshot-deterministic (grades are static per look + tier; the only time-varying
state is the race clock).

## Non-goals

- **No tone-mapping change.** ACES stays the display transform in front of the grade.
  This ticket replaces *where* the tail of the chain does tone mapping + sRGB only to
  slot the grade between them on the graded path; the neutral path keeps today's
  `OutputPass` byte-for-byte.
- **No vignette pass.** The acceptance positions the grade "before grain/vignette";
  this build has no vignette pass, so "grain" (the existing `FilmPass`) is the only
  finisher the grade must precede. Adding vignette is out of scope.
- **No novel biome vocabulary.** The shipped terrain biomes are unchanged
  (`forest/alpine/coastal/valley/canyon/desert/tundra`). This ticket adds the four
  *grade looks* the epic names (dawn/desert/forest/night) as the grading dimension.
- **No LUT-authoring tooling.** The 3D LUT is baked on the CPU from the declared
  lift/gamma/gain/saturation, deterministically; no external film-LUT files.

## Design

### Grade looks — `src/engine/grade.ts` (new, pure + GLSL)

Four grade looks, keyed by `GradeLook = "dawn" | "desert" | "forest" | "night"`:

- `GradeParams = { lift: RGB, gamma: RGB, gain: RGB, saturation: number }` — ASC-CDL
  shape. `applyGrade(input, params, rolloff)` is the pure, headless reference for the
  "curve": `mix(reference, max(reference, 0) * luma-coarse, saturation)` then
  `gain * pow(clamp(color + lift, 0, …), 1/gamma)` then a soft shoulder roll-off
  `x/(x+rolloffK)` that keeps the whites from clipping while leaving mid/shadows.
- `buildGradeLut(size, params, rolloff)` bakes the same grade into an
  `THREE.Data3DTexture` lattice `size³ × RGB`. It is the "LUT-style 3D texture" the low
  tier foregoes, and is unit-tested to equal `applyGrade` at every lattice point.
- `GradePass` is a `ShaderPass` whose fragment runs **tone mapping → grade → sRGB**,
  reusing three's own `tonemapping_pars_fragment` / `colorspace_pars_fragment` chunks
  with the `ACES_FILMIC_TONE_MAPPING` define (the identical tone-mapping the renderer
  already ships), with the grade either sampling the 3D LUT (`lutSize > 0`) or computing
  the curve (`lutSize === 0`). It is the tail pass on the graded path.

### Budget block — `src/engine/aaa-config.ts`

`AaaConfig` gains a **`gradeEnabled`** master flag (the off-switch the pixel-match test
toggles) and a **`grade`** block per tier:

```ts
grade: {
  lutSize: 0 | 17 | 33;   // 3D LUT texture size; 0 = the analytical curve only
  rolloff: number;         // soft roll-off strength 0..1
  looks: Record<GradeLook, GradeParams>;
};
```

- `high.grade = { lutSize: 33, rolloff: 1, looks }`, `medium.grade = { lutSize: 17,
  rolloff: 1, looks }`, `low.grade = { lutSize: 0, rolloff: 1, looks }` +
  `gradeEnabled: false` (composer is skipped at low — the same "null entry for low"
  convention as every other feature). **Low tier is the curve only: `lutSize === 0`,
  no 3D LUT texture.**
- The four `looks` carry the creative values (tier-independent content); the *tier*
  decides `lutSize` (and `gradeEnabled`).

### Compose — `src/engine/postfx.ts` + `renderer.ts`

`computePostFxConfig` grows `gradeEnabled`, `gradeLook`, `gradeLutSize`, `gradeRolloff`,
`gradeLift/Gamma/Gain/Saturation`. The chain is:

- **grade off (≡ today, pixel-identical):** `RenderPass → SSAO → Bloom → Bokeh →
  Afterimage → Film → SMAA → OutputPass`. Unchanged `OutputPass` is the only final pass.
- **grade on:** `RenderPass → SSAO → Bloom → Bokeh → Afterimage → Grade(tone→grade)
  → Film(grain) → SMAA → sRGB`. The `Grade` pass does tone mapping *then* grade (tone
  mapping "ahead", still linear), the grain/`SMAA` finish after it, and the sRGB encode
  (`SRGBOutputShader`, the split-out `sRGBTransferOETF`) stays the very last step. The
  structural difference (grade pass in/out) is part of the composer `signature`, so a
  runtime step-down rebuilds the chain exactly as SSAO/DOF already do.
- `passNames()` records `GradePass` so evidence gates can tell a configured grade from
  a constructed one.

### Selection — `src/stage/grade.ts` (new) + `src/main.ts`

`gradeLookFor(biome, timeOfDay)` resolves the active look: the golden-hour band
(`fraction < 0.28 || fraction >= 0.72`, including `dusk`) → `dawn`; the night band
(`fraction <= 0.08 || fraction >= 0.92`) → `night`; sunlit biomes map
`desert/canyon → desert`, `forest/valley/alpine → forest` (fallback `forest`). An
evidence-only `?grade=dawn|desert|forest|night` pin (same shape-predicate guard as
`?quality=`) overrides it for the screenshot e2e. `window.apexStage`/`renderer.postFx`
expose the active grade for evidence.

## Acceptance criteria (Given/When/Then)

- **AC1 — aaa-config grade block.** Given `AAA_CONFIG`, Then every tier has a
  `grade.looks` block covering all four `GRADE_LOOKS` with `lift/gamma/gain/saturation`,
  and `low.grade.lutSize === 0` while `high/medium` are `> 0` and `low.gradeEnabled ===
  false` (curve only, no 3D LUT texture).
- **AC2 — grade composed after tone mapping, before grain; off ≡ today.** Given the
  shipped composer, When `gradeEnabled` is false Then the chain is byte-identical to
  today's (`OutputPass` final, no `GradePass` in `passNames()`); When true Then
  `passNames()` contains `GradePass` and the grade sits between tone mapping and the
  grain film pass.
- **AC3 — deterministic graded screenshots.** Given the fixed seed, Then the e2e renders
  one graded shot per biome preset (`dawn/desert/forest/night`) and the off-state
  pixel-matches today's path.
- **AC4 — frame budget.** Given mid tier, Then the frame-monitor reports the grade pass
  within budget (evidence captured).

## How to test

- `bun test` — `tests/grade.test.ts` (applyGrade identity/curve, LUT lattice equality,
  gradeLookFor mapping), `tests/aaa-config.test.ts` (grade block present per tier,
  lutSize monotone, low = 0), `tests/postfx.test.ts` (grade in/out structure, `GradePass`
  naming).
- `bun run typecheck`, `bun run build`.
- `bun run test:aaa` — the AAA composer gate, now asserting the grade split
  (`GradePass` + `SRGBOutputPass` on the graded path).
- `bun run test:grade` — one graded shot per look + the off-state pixel-match.
- `bun run frame:e2e` — frame-budget raised to `?quality=medium` with the grade on.

## Evidence plan

- `docs/evidence/APEX-106-verification.md` — per-AC verdict with the deterministic
  commands and their results inline.
- `docs/evidence/APEX-106-grade.json` + `APEX-106-grade-{dawn,desert,forest,night}.png`
  — one graded shot per look (`bun run test:grade`; gitignored CI artifacts).
- `docs/evidence/APEX-13-frame-budget.json` — `frame:e2e` with `gradePassAtMedium` true
  (mid-tier budget with the grade on).
