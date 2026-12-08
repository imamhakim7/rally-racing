# APEX-70 — Race vs CPU: the Settings pill covers the standings, and a touch player cannot pause

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.

Consumes: **#APEX-63** (Race vs CPU), **#APEX-64** (shell pause overlay + tokens),
**#APEX-12** (the floating Settings pill / input abstraction), **#APEX-66/#APEX-67**
(the `gameplayChromeVisible` predicate that shows the pill only over a live run).

## Problem

During a **Race vs CPU** run:

1. **The shell Settings pill overlaps the standings.** The persistent
   `.apex-settings__toggle` is `position: fixed; left: 50%; top: 8px` (top-centre).
   The vs-CPU standings card is `.apex-vscpu .standings { left: 14px; top: 14px;
   min-width: 200px }` (top-left). On a 360–520 px phone the two hit-boxes
   intersect, so the pill paints over the live standings (two bubbles collide).
2. **Race vs CPU has no pause on any device.** The shell pause key
   (`src/main.ts` `onPauseKey`) only fires when the **solo** race is
   `session.phase === 'racing'`; during a vs-CPU run that session is idle, so
   Escape/P do nothing and the standings keep ticking. The pause overlay
   (`#APEX-64`) is never reachable.
3. **There is no touch pause/quit.** The pill is the only on-screen affordance a
   touch player has; tapping it opens the settings sheet **without pausing**, so a
   phone player cannot pause or quit mid-race and the car keeps running while they
   change bindings.

## Goal

Race vs CPU can be paused from the keyboard (Escape/P) and from a reachable touch
control. Pausing freezes the vs-CPU clock and standings; resume works. Settings
opened from a race **pauses first**; the control never overlaps the standings and
desktop Escape/P is unchanged.

## Non-goals

- No new pause action in the input vocabulary (`#APEX-12` keeps its five driving
  actions); pause stays a shell-level concern exactly as `#APEX-64` scoped it.
- No redesign of the vs-CPU standings content, countdown or results layout.
- No change to the `?race=` attract mode (it already has no pill/pause).

## Design

Three minimal, orthogonal changes, all behind `#APEX-64`'s existing shell pause:

### 1. Pause gates the vs-CPU clock and is reachable (keyboard)

- The scene proxy that steps the active scene
  (`src/main.ts` `sceneHandle.update`) gains `if (paused && vsCpu) return;`, so a
  paused shell stops the `RaceVsCpuController` (clock, standings, car physics)
  exactly as `#APEX-64` stops the solo race loop.
- `onPauseKey` checks the vs-CPU controller's phase too: Escape/P during
  `racing` pauses a vs-CPU run (the solo session check is unchanged).
- The pause overlay handlers dispatch on the active run: Resume is shared;
  Restart/Quit route to `vsCpu.scene.controller.restart()` / `quitVsCpu()` when a
  vs-CPU run is active, else the solo `restartRace()` / `quitRace()`.

### 2. Settings opened from a race pauses first (the pill is the touch control)

- `mountSettingsPanel` gains an optional `onBeforeOpen(): boolean` hook invoked
  only when the toggle would *open* the sheet. `src/main.ts` supplies one: if a
  run is `racing` (solo or vs-CPU) and not already paused, it calls
  `setPaused(true)` and returns `true` (defer the sheet — `#APEX-64`'s pause
  overlay opens instead). This is the reachable touch control: tap the pill during
  a race → pause → Resume / Restart / Settings / Quit are touch-reachable there.
  With no race (menu/results screens) the hook returns `false` and the sheet opens
  as before.
- The pause overlay's **Settings** button no longer resumes first: it opens the
  sheet while the race stays paused, so the car never runs while bindings change.
  `.apex-settings-root` z-index moves 30 → 38 so the sheet renders above the
  pause scrim (35) and below the loading scrim (40).
- `src/main.ts` exposes the pause gate for evidence via the existing
  `window.apexStage.shell` surface (unchanged shape).

### 3. The pill never overlaps the standings (responsive)

- `VsCpuHud`'s `STYLE` adds `@media (max-width: 520px) { .apex-vscpu .standings
  { top: 56px; } }` so on a phone the standings card sits below the top-centre
  pill (pill bottom ≈ 48px) and the two never intersect. Desktop is unchanged.

### Invariants

1. A paused shell freezes the vs-CPU controller: `clock`/`standings`/car states
   are byte-identical before and after 1.5 s of pause.
2. `.apex-vscpu .standings` and `.apex-settings__toggle` rects never intersect at
   390×844 or 360×640; `elementFromPoint` at the standings' four corners + centre
   is never the pill.
3. The pill is not opened directly while a run is `racing`; it pauses first. With
   no race it still opens the sheet (menu/results screens unchanged).
4. Desktop Escape/P is unchanged (solo session path untouched); `a11y:shell` and
   the vs-CPU e2e stay green.

## Architecture (epic binding)

- **View projection, not state** (epic principle 2): the pause gate and pill
  behaviour live in the composition root and the DOM shell; `RaceVsCpuController`
  itself is untouched.
- **Safe zones** (epic principle 5): the standings is kept clear of the floating
  pill by corner anchoring + a phone breakpoint; non-occlusion is asserted in a
  browser (mirrors `#APEX-10`/`#APEX-66`).
- **Design tokens** (epic principle 3): no new colour/type; the standings breakpoint
  uses the existing offsets.

## Acceptance criteria (Given/When/Then)

- **AC1 — no overlap.** Given a vs-CPU run at 390×844 and 360×640, Then
  `.apex-vscpu .standings` and `.apex-settings__toggle` rects never intersect and
  `elementFromPoint` at the standings' four corners + centre is not the pill.
- **AC2 — touch pause/quit freeze.** Given a running vs-CPU race, When a touch
  player taps the pill, Then the pause overlay opens, the standings and race clock
  are unchanged 1.5 s later, Quit returns to the menu, and Resume keeps racing.
- **AC3 — pause-first, desktop unchanged.** Given a running race, When the pill is
  tapped, Then it pauses first (no sheet); with no race it still opens Settings;
  desktop Escape/P is unchanged.
- **AC4 — evidence.** Browser probe at 390×844 and 1440×900 (rects,
  elementFromPoint, paused clock, resume); `bun run test`, `bun run typecheck`,
  `bun run build`, `bun run test:e2e:race` and `bun run a11y:shell` stay green.

## How to test

- **Static seam (no browser).** `tests/apex70-race-pause.test.ts` pins:
  - `sceneHandle` gates the step with `paused && vsCpu`;
  - `onPauseKey` reads the vs-CPU controller phase;
  - `mountSettingsPanel` receives an `onBeforeOpen` hook that pauses-first;
  - `VsCpuHud` `STYLE` moves `.standings` below the pill on `max-width: 520px`;
  - `.apex-settings-root` z-index is above the pause scrim.
- **Browser evidence.** `scripts/qa-apex70-race-pause.mjs` serves the built
  bundle and, at 390×844 and 1440×900, drives Menu → Race vs CPU → racing, asserts
  non-intersection + elementFromPoint, taps the pill → pause, samples the standings
  twice 1.5 s apart (unchanged), taps Quit → menu, then tests Escape/P resume on the
  1440 desktop viewport. Writes `docs/evidence/APEX-70-pause.json`.
- `bun run test:e2e:race` (vs-CPU journey) and `bun run a11y:shell` stay green.

## Evidence plan

- `docs/evidence/APEX-70-tests.txt` / `APEX-70-typecheck.txt` / `APEX-70-build.txt`.
- `docs/evidence/APEX-70-pause.json` (rects, elementFromPoint, frozen clock, resume).
- `docs/evidence/APEX-63-e2e.json` (vs-CPU journey) and `docs/evidence/APEX-64-a11y.json`
  still `ok: true`.

## Rollback

Reverting the three edits (scene gate + pill hook, z-index, standards breakpoint)
restores the prior behaviour; no state, persistence or asset change.
