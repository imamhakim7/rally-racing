# APEX-75 — Solo HUD minimap draws no route: 0.03 px non-scaling stroke makes the circuit invisible

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.

Consumes: **#APEX-8** (the HUD's first build that introduced the minimap),
**#APEX-47** (the in-world car feeds the minimap dot), **#APEX-64** (shell design tokens).

## Problem

The solo/time-trial HUD's top-right minimap draws nothing but a single 13 px dot:
an empty glass square with no circuit outline. The circuit path IS computed and set on
the SVG (`viewBox="0 0 1 1"`, full-bleed `d`), but `.apex-map-path` is styled
`stroke-width: .03` **and** carries `vector-effect: non-scaling-stroke`. With
`non-scaling-stroke` the stroke width is interpreted in CSS pixels — not the 0..1 user
space — so the route is painted 0.03 px wide, below one physical pixel at every DPR,
i.e. invisible. The companion `.apex-map-dot` outline (`stroke-width: .02`) has the
same failure mode. Present since commit `f030e2c` (#APEX-8), so every shipped build has
shipped a blank minimap.

## Goal

During racing the minimap shows a legible circuit outline (≥ 1.5 CSS px, adequate
contrast against the glass panel), the player dot sitting clearly ON that line with a
contrasting outline, and enough padding that neither touches the panel edge at
1440×900, 390×844 and 360×640. The styling rule is one predicate so the path and the
dot cannot drift apart.

## Non-goals

- No rethink of the minimap projection or the path geometry (`StageWorld.minimap`, the
  0..1 normalisation and the `d` string are untouched — the data was never the defect).
- No change to the dot's placement logic (`minimapDot`) or the in-world telemetry feed.
- No gameplay change: physics, AI, laps, timing untouched.

## Design

One change in the HUD stylesheet (`src/race/hud.ts`), plus a viewBox padding band:

1. **One stroke token, in CSS pixels.** `.apex-minimap` declares
   `--apex-minimap-stroke: 2px`. Both `.apex-map-path` and `.apex-map-dot` set
   `vector-effect: non-scaling-stroke` and `stroke-width: var(--apex-minimap-stroke, 2px)`
   in a single shared rule. Because non-scaling-stroke reads the width in CSS px, the
   2px route line (≥ 1.5 px, AC1) and the 2px dot outline (≥ 1 px, AC2) resolve to
   physical legible strokes at every DPR; the one token means they can never drift apart.

2. **Padding band around the 0..1 drawing.** The SVG viewBox widens from `0 0 1 1` to
   `-0.1 -0.1 1.2 1.2`, so the full-bleed circuit (bbox 0..1) and the dot (r 0.045) sit
   inside the panel with margin at all three viewports instead of clipping at the
   start/finish line.

### Invariants

1. `getComputedStyle(path).strokeWidth` resolves to ≥ 1.5 CSS px in a solo race.
2. `getComputedStyle(dot).strokeWidth` resolves to ≥ 1 CSS px; the fill is visible and
   the outline colour contrasts the route line; the dot rect sits inside the panel rect.
3. The path and dot widths are authored once — a single `--apex-minimap-stroke` token in
   the HUD stylesheet; no second copy of the widths anywhere in `src/`.
4. No gameplay change; `typecheck`, unit tests, `build`, `test:e2e:race`, `a11y:shell`
   and `perf:smoke` stay green.

## Architecture (epic binding)

- **Design tokens** (epic principle 3): a single CSS custom property carries the stroke
  unit, keeping the two treatments in lock-step — the "one predicate" the acceptance
  asks for.
- **Responsive** (epic architecture): non-scaling strokes stay constant in CSS px from
  320 px phones to 4K, and the viewBox padding keeps the route/dot clear of the panel
  edge everywhere.
- **WCAG AA** (epic principle 6): the fix is colour-neutral (it only makes the existing
  light-on-dark route actually visible); the panel remains `aria-hidden` decorative.
- **View projection, not state** (epic principle 2): only CSS and the viewBox attribute
  change; the path data and dot projection are untouched.

## Acceptance criteria (Given/When/Then)

- **AC1 — the route is visibly drawn.** Given a solo race at 1440×900, 390×844 and
  360×640, Then the probe asserts the computed path stroke-width resolves to ≥ 1.5 CSS px
  AND samples rasterised pixels along the path (non-transparent ink ≥ threshold); the
  negative-control raster of the pre-fix 0.03 px + non-scaling-stroke comes out empty, so
  restoring the defect fails the probe.
- **AC2 — the dot reads on the route.** The dot has a visible fill and a contrasting
  outline ≥ 1 CSS px, positioned inside the panel with padding at all three viewports.
- **AC3 — one predicate.** Both rules authored once in the HUD stylesheet with a
  unit/probe test pinning them; no second copy of the widths elsewhere.
- **AC4 — no regressions.** typecheck, unit tests, build, test:e2e:race, a11y:shell and
  perf:smoke green.
- **AC5 — evidence.** `docs/evidence/APEX-75-race-minimap-{1440,390}.png` +
  `APEX-75-probe.json` (rects, computed stroke-width, pixel-contrast result).

## How to test

- **Static.** `tests/hud-minimap.test.ts` pins the token (2px, ≥ 1.5 px), the shared
  `vector-effect: non-scaling-stroke` rule, the single authorship and rejects a
  reintroduced unitless sub-pixel `stroke-width`.
- **Browser.** `bun run build && bun scripts/evidence-apex75.mjs` walks Play → stage
  select → Race (Time Trial default) → racing at the three viewports and probes the
  rendered minimap + a pre-fix negative control, writing the evidence artifacts.

## Evidence plan

- `docs/evidence/APEX-75-race-minimap-1440.png`, `APEX-75-race-minimap-390.png`,
  `APEX-75-probe.json`.
- `docs/evidence/APEX-75-{typecheck,tests,build,e2e-race,a11y-shell,perf-smoke}.txt`.

## Rollback

Reverting the CSS token/shared rule and the viewBox change restores the prior (blank)
minimap; no state, persistence or pipeline change.
