# APEX-80 — verification evidence

Ticket: **APEX-80** — *Every ground surface is sampled at anisotropy 1*
Branch: `fix/APEX-80-every-ground-surface-is-sampled`
Epic: `2026-Q4-APEX-RALLY-APEX-04` (Best-in-Class UI/UX)

## Root cause

`src/engine/capabilities.ts` declared `anisotropy` per quality tier (high 8,
medium 4, low 1) but nothing ever assigned `texture.anisotropy`. Ground albedo +
normal maps were bound with `repeat.set(32, 32)` and left at three.js's default 1,
so a chase-camera's grazing-angle view footprint collapsed the sampler to the
coarsest mip and the terrain read as horizontal bands.

## Fix

One predicate owns the clamp — `resolveAnisotropy(max, cap)` in
`src/assets/apply.ts` returns `max(1, min(gpuMax, presetCap))` (the floor of 1
matters: `renderer.capabilities.getMaxAnisotropy()` reports `0`, not `1`, when
`EXT_texture_filter_anisotropic` is absent). `bindGroundTexture`,
`bindGroundNormalMap` and `createCloudLayer` run every ground/normal/sky texture
through it at bind time. `main.ts` feeds the live GPU max + the ACTIVE preset cap
(so an adaptive step-down is honoured on the next skin) instead of re-typing the
clamp at each call site.

## Verified

| Gate | Command | Result |
| --- | --- | --- |
| Types | `bun run typecheck` | exit 0 |
| Unit + tests | `bun run test` | **94 files, 727 tests pass** |
| Build | `bun run build` | exit 0 |
| Race e2e | `bun run test:e2e:race` | `ok: true`, no problems |
| Perf smoke | `bun run perf:smoke` | deterministic, all stages within budget |
| Assets | `bun run assets:check` | budget=PASS load=PASS |
| A11y shell | `bun run a11y:shell` | **fails on a pre-existing, unrelated axe violation** (see below) |

## Anisotropy evidence (`docs/evidence/APEX-80-evidence.json`)

Live probe on the built bundle (alpine-forest, Race vs CPU, SwiftShader WebGL2):

| Texture | Value |
| --- | --- |
| GPU max (`getMaxAnisotropy()`) | 16 |
| Preset cap (high) | 8 |
| terrain `map.anisotropy` | **8** |
| terrain `normalMap.anisotropy` | **8** |
| road `map.anisotropy` | **8** |
| road `normalMap.anisotropy` | **8** |

Before the fix every value was 1. Banding (row-to-row ÷ column-to-column gradient
energy over the terrain band, higher = more horizontal streaking):

| Viewport | Before (aniso 1) | After (aniso 8) |
| --- | --- | --- |
| 1440×900 | 1.676 | 1.469 |
| 390×844 | 1.675 | 1.443 |

Side-by-side frames: `APEX-80-hill-{1440,390}-{before,after,side-by-side}.png`.

## Pre-existing a11y failure (out of scope for APEX-80)

`bun run a11y:shell` reports one axe violation —
`768/settings: axe color-contrast (serious) on #apex-setting-motion` — the settings
panel's native `<select>`. APEX-80 touches no DOM or colour tokens (WebGL texture
sampling only), so this is a pre-existing regression on `origin/main`, not caused by
this change. The stale `docs/evidence/APEX-64-a11y.json` records `problems: []`,
confirming it post-dates APEX-64's evidence. Tracked as the linked bug for this
ticket's gate.
