# APEX-64 — verification evidence

Ticket: **APEX-64** — *Best-in-class game shell: real UI/UX identity for menu, HUD, results and loading*
Branch: `feat/APEX-64-best-in-class-game-shell`
Epic: `2026-Q4-APEX-RALLY-APEX-04` (Best-in-Class UI/UX)

## What was verified

| Gate | Command | Result |
| --- | --- | --- |
| Types | `bun run typecheck` | exit 0 |
| Unit + component tests | `bun run test` | **75 files, 620 tests pass** (incl. `tests/shell.test.ts`) |
| Build | `bun run build` | exit 0 (prebuild assets + headers) |
| Core journey e2e | `bun run test:e2e` | `ok: true`, no problems (`docs/evidence/APEX-16-e2e.json`) |
| Shell axe audit | `bun run a11y:shell` | `ok: true`, **0 axe violations** on all 7 screens × 4 widths (`APEX-64-a11y.json`) |
| Responsive screenshots | `bun run screenshot:shell` | `ok: true`, 19 shots, no console errors (`APEX-64-shell.json`) |

Raw logs: `docs/evidence/APEX-64-tests.txt`.

## Accessibility audit (axe-core, WCAG 2.0/2.1/2.2 A + AA)

`scripts/check-a11y-shell.mjs` runs axe-core over **home, stage select, settings,
race HUD, results, pause, loading** at **360 / 768 / 1440 / 3840 px** and adds the
checks axe cannot fully see. Every combination passed:

- **axe violations:** `0` (all screens, all widths).
- **Horizontal overflow:** `0 px` at every width (responsive 360 → 4K).
- **Focus ring:** a keyboard-reached control reports `:focus-visible` with a
  non-`none` outline (3 px, from `--focus-color`).
- **Live regions:** each driven screen exposes a `role="status" aria-live="polite"`
  region.
- **Headings:** exactly one *visible* `h1` per menu screen.
- **Console/page errors:** none while driving every screen and transition.
- **Reduced motion:** the menu entry animation is `none` under
  `prefers-reduced-motion: reduce`, and `html[data-motion="reduced"]` zeroes
  `--dur-*` for every overlay (`tokens.ts`).

Colour contrast is asserted in `tests/a11y.test.ts` (every foreground token against
the panel background, for all four colour-vision palettes ≥ 4.5:1) and re-checked by
axe's `color-contrast` rule.

## Responsive screenshots (`docs/evidence/`)

Captured at 360 / 768 / 1440 / 4K (3840):

- `APEX-64-home-{360,768,1440,4k}.png`
- `APEX-64-stage_select-{360,768,1440,4k}.png`
- `APEX-64-race_hud-{360,768,1440,4k}.png`
- `APEX-64-results-{360,768,1440,4k}.png`
- `APEX-64-settings-1440.png`, `APEX-64-pause-1440.png`, `APEX-64-loading-1440.png`

Structural probes in `APEX-64-shell.json` confirm the composed screens:

- race HUD: speed + gear + progress + minimap visible at every width;
- results: 20 table rows (per-gate splits, penalties, total, standings);
- stage select: 6 stage cards;
- home: the backdrop tint is translucent (`worldVisibleBehind: true`) — the live
  world/car reads through, no black screen.

## Transitions covered

The audit/screenshot drivers walk the real DOM: `boot → (loading) → home → Play →
stage select → pick card → Race → countdown → racing → HUD → finish → results →
pause/resume → quit → home`, plus `Next stage` loading. Gate crossings come from the
live controller (`session.crossGate`) across every lap, so multi-lap results render
validly.

## Out of scope / follow-ups

- The **default boot entry** still starts a race run (#APEX-48) rather than the
  menu; #APEX-62 owns that change. The shell evidence reveals the menu
  deterministically (`session.quit()`), so it is correct both before and after
  #APEX-62 merges.
- Gear is a **speed-derived display gear** (`gearForSpeed` in `hud-model.ts`) until
  the physics model exposes real transmission telemetry; it is pure and unit-tested
  and swaps without touching the HUD.
