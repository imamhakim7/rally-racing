# APEX-66 — Phone stage select: floating Settings pill overlaps and clips the 'Choose a stage' title

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.

Consumes: **#APEX-64** (the game shell whose `apex-menu`/`apex-settings-root`
overlay this fixes), **#APEX-11** (menus/stage select), **#APEX-12** (the persistent
Settings panel with its fixed launcher).

## Problem

On a 390×844 phone viewport the stage-select screen ships two defects:

1. **The "Choose a stage" title is clipped at the top edge.** `.apex-menu` is
   `display: grid; place-items: center` over the full viewport. When the
   stage-select screen is taller than the viewport (six cards + race mode +
   difficulty stacked on a phone) a centred grid item overflows *both* top and
   bottom, and the top overflow is unreachable by scroll — so the header is pushed
   above the viewport. The home screen only escapes the bug because its card is
   short enough to fit.
2. **The persistent Settings launcher overlaps the header.** `.apex-settings-root`
   (the #APEX-12 remapping/a11y pill) is `position: fixed; top: …; z-index: 30`,
   above the menu (`z-index: 20`), so its top-centre pill sits on the stage-select
   header once that header is at the top of the screen.
3. **The touch-control layer occludes the Race button (folded #APEX-67).** The
   on-screen touch controls (`src/ui/touchControls.ts`) mount as
   `position: fixed; inset: 0; z-index: 20` — the same stacking context as the shell
   menu — and were shown unconditionally at boot. On a phone the steering pad's
   hit area (`pointer-events: auto`) covers the stage-select Race button, so a tap
   on Race is swallowed before it reaches the button. Together, defects 2 and 3 are
   one behaviour: *gameplay chrome paints over menu screens*.

## Goal

The stage-select header sits fully below the safe area with its normal padding on a
phone, and no persistent affordance overlaps it. Desktop stage select is unchanged.
Both defects are fixed without touching #APEX-64's token architecture: the same
tokens drive the layout, and the non-occlusion is asserted in a browser (epic
principle 5).

## Non-goals

- Re-layouting the home screen (its vertically-centred card is already correct).
- Adding a safe-area polyfill beyond the existing `--safe-t/--safe-b` tokens.
- Removing the persistent Settings pill itself — it is still the #APEX-12
  remapping/colour-vision/text-scale surface during a race (the pause menu's
  "Settings" action clicks it). It is only hidden while the full-screen shell menu
  already covers it.

## Design

Two minimal, orthogonal changes:

1. **Safe centring (clip fix).** Replace the clip-prone `place-items: center` with an
   `margin: auto` on `.apex-menu__screen`. An auto-margin grid item centres exactly
   as before when it fits (desktop unchanged) but, when taller than the container,
   the block-axis auto margin collapses to zero and the item stacks from the top of
   the padded content box — so the header sits at
   `calc(var(--gutter) + var(--safe-t))` and the remainder scrolls. This is the
   standard "centre until overflow" pattern, with no media query and no new token.
2. **Hide gameplay chrome while the shell menu is open (overlap fix).** The shell
   menu is the full-screen surface and already carries its own Settings entry on
   home. Persistent gameplay chrome — the floating Settings pill *and* the
   on-screen touch controls — is only shown when the menu is hidden (the live run).
   One predicate, `gameplayChromeVisible(menuHidden)` in `src/ui/gameplayChrome.ts`,
   is the single place both surfaces ask "may I show?"; it is keyed on the menu's
   `hidden` attribute, which the session subscribe toggles to `true` exactly for
   countdown/racing/finished. `src/main.ts` applies the predicate to both surfaces
   through one `MutationObserver` on `menu.element`'s `hidden` attribute — a single
   source of truth that follows every menu show/hide path (session subscribe,
   tutorial, vs-CPU start/quit) without touching each call site.

### Invariants

1. A `.apex-menu__screen` never overflows above the viewport: when its height
   exceeds the viewport it aligns to the top of the padded box and scrolls.
2. While the shell menu is visible, `.apex-settings-root` is `hidden` (the toggle is
   neither painted nor their hit area overlapping menu content) and `.apex-touch`
   is `hidden` (a tap on the Race button is never swallowed by the steering pad).
3. While the menu is hidden (racing), both surfaces are visible again — the touch
   controls steer the car and the #APEX-12 pill stays reachable via pause → Settings.
4. Both surfaces read the SAME `gameplayChromeVisible` predicate, so they cannot
   drift apart.
5. Desktop stage select renders as before (content shorter than the viewport stays
   vertically centred) and has no touch layer; `a11y:shell` and `screenshot:shell`
   stay green.

## Acceptance criteria (Given/When/Then)

- **AC1 — title below the safe area, no overlap.** Given the stage-select screen at
  390×844, When Play is pressed, Then the "Choose a stage" heading is fully visible
  (its top edge at or below the safe-area + gutter padding, its bottom within the
  viewport) and no `.apex-settings__toggle` from the persistent panel paints over
  (or is visible above) it, and `document.elementFromPoint(centre of Race)` is the
  Race button with no visible `.apex-touch` control.
- **AC2 — desktop unchanged, gates green.** Given the stage-select screen on desktop
  (1440×900), Then the header is positioned as before (no clipping), the keyboard
  path is unchanged, and `bun run a11y:shell` and `bun run screenshot:shell` pass.
- **AC3 — touch still drives the race.** Given a touch viewport in the racing phase,
  Then `.apex-touch` is visible and a synthetic throttle hold moves the car.

## How to test

- **Unit/static (Vitest, headless).** `tests/menu-shell.test.ts` asserts
  `MENU_STYLE` uses the safe-centring pattern (`margin: auto` on
  `.apex-menu__screen`, no `place-items: center` on `.apex-menu`) and keeps the
  safe-area top padding; it also pins the `src/main.ts` seam that applies the shared
  `gameplayChromeVisible` predicate to BOTH the settings pill and the touch layer.
  `tests/gameplay-chrome.test.ts` unit-tests the predicate itself.
- **Browser evidence.** `scripts/qa-apex66-stage-select.mjs` serves the built
  bundle and, at 390×844 and 1440×900, drives Play → stage select and asserts the
  header rect is below the safe area with no persistent-pill overlap, the Race button
  is hit-test-clean, `.apex-touch` is hidden over the menu and visible + driving over
  the race, and both chrome surfaces follow the same predicate — then fails on any
  regression.
- `bun run typecheck` and `bun run build` clean.

## Evidence plan

- `docs/evidence/APEX-66-tests.txt` / `APEX-66-typecheck.txt` / `APEX-66-build.txt`.
- `docs/evidence/APEX-66-stage-select.json` + `APEX-66-stage-select-390.png` / `…-1440.png`.
- `a11y:shell` → `docs/evidence/APEX-64-a11y.json` and `screenshot:shell` →
  `docs/evidence/APEX-64-shell.json` still `ok: true`.

## Rollback

Reverting the two edits (`menu.ts` centring, `main.ts` pill hide) restores the prior
look; neither touches state, persistence or assets.
