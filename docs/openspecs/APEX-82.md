# APEX-82 — a11y:shell gate is timing-flaky: it races the shell entry animations

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.
Found by: the **#APEX-80** QA gate (8/9 green, 1 red). Pre-existing on `origin/main`;
makes every “a11y:shell green” acceptance criterion non-deterministic.

## Problem

`scripts/check-a11y-shell.mjs` measures each shell screen with a fixed
`await page.waitForTimeout(360)` after entering it, then runs axe-core. The entry
animations are CSS animations — the menu screen begins `apex-menu-in` at
`--dur-slow` (320ms) and the HUD panels fade `apex-hud-fade` at `--dur` (180ms) —
with the pause and loading panels close behind. Under load the 360ms clock races
the animation, so axe runs while an ancestor still has `opacity < 1`, composites
the text against a mid-fade background, and reports a spurious `color-contrast
(serious)` violation on a **different node every failing run** (observed:
`360/race_hud .apex-notes-voice`, `1440/results .apex-results > .apex-btn:nth-child(4/5)`,
`768/settings #apex-setting-motion`). The gate is therefore non-deterministic: it
passed 8/9 runs and failed 1/9. This is a **gate-harness** bug, not a persistent
WCAG AA defect — after the animation settles, contrast passes and axe is clean.

## Goal

`bun run a11y:shell` is green **deterministically**: it waits for the entry
animations to actually finish before measuring (poll `document.getAnimations()`
until every finite animation/transition is `finished`/`idle`), instead of a fixed
clock, so no run ever measures a mid-animation frame.

## Non-goals

- No product colour/DOM/CSS change: leaving `apex-menu-in`/`apex-hud-fade` as-is
  is correct — after settling, contrast passes.
- No change to axe, the screens, the viewports or the report shape.

## Design

One module (`e2e/settle.ts`) owns the settle predicate; the gate calls it through
the repo's single browser-wait helper (`e2e/wait.ts`), replacing the `waitForTimeout`:

```ts
export function shellAnimationsSettled(): boolean {
  if (typeof document === "undefined" || typeof document.getAnimations !== "function") return true;
  for (const animation of document.getAnimations()) {
    let iterations;
    try {
      const timing = animation.effect?.getTiming?.();
      if (timing && typeof timing.iterations === "number") iterations = timing.iterations;
    } catch {}
    if (iterations !== Infinity && animation.playState !== "finished" && animation.playState !== "idle") return false;
  }
  return true;
}
```

### Invariants

1. A finite CSS animation/transition whose `playState` is `running`/`paused`
   blocks the measure; `finished`/`idle` does not.
2. An `infinite` animation (the loading sweep `apex-loading-sweep`) never blocks:
   it is decorative and never changes the panels axe measures.
3. The predicate is a self-contained function literal referencing only the page
   global `document`, so Playwright serialises it verbatim into the page.
4. The gate must not call `page.waitForTimeout` (a reintroduced fixed clock
   silently re-opens the race). Pinned by a static scan in `tests/settle.test.ts`.
5. The settle wait bound must not be silently swallowed: a timeout is recorded as
   a visible harness failure (`report.problems`) and that screen is skipped, never
   axe'd mid-animation. Headroom is `e2e/wait.ts` `DEFAULT_WAIT_MS`.

## Acceptance criteria (Given/When/Then)

- **AC1 — deterministic green.** Given the built bundle, When `bun run a11y:shell`
  is run repeatedly (~9 times) on an idle box, Then every run exits 0 with
  `problems: []` and zero `FAIL` lines.
- **AC2 — waits for the animation, not a clock.** Given a screen entry, When the
  gate readies axe, Then no `document.getAnimations()` entry in the measured scope
  is a finite animation still `running`/`paused`; the fixed `360`ms timeout is gone.
- **AC3 — negative control.** Given a copy where the settle is collapsed to 30ms,
  When it runs, Then it fails (a mid-fade axe colour-contrast violation), so the
  gate can still fail if the race is reintroduced.
- **AC4 — no regressions.** `typecheck`, the unit suite, `build` and `a11y:shell`
  are green.
- **AC5 — evidence.** `docs/evidence/APEX-82-*` records the runs, the unit test
  output and the negative control.

## How to test

- **Unit.** `tests/settle.test.ts` exercises `shellAnimationsSettled` against a
  mocked `document` (running/paused/finished/idle/infinite/transition cases) and
  statically pins the gate to the predicate (no `waitForTimeout`, uses
  `shellAnimationsSettled`).
- **Browser.** `bun run build && bun run a11y:shell` repeatedly; the negative
  control runs a 30ms-settle copy of the gate and expects a failure.

## Rollback

Reverting to `await page.waitForTimeout(360)` restores the flaky behaviour; the
predicate and its test are additive and self-contained.
