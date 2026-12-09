# APEX-82 — verification evidence

Ticket: **APEX-82** — *a11y:shell gate is timing-flaky: it races the shell entry animations*
Branch: `fix/APEX-82-a11y-shell-gate-is-timing`
Epic: `2026-Q4-APEX-RALLY-APEX-04` (Best-in-Class UI/UX)

## Root cause

`scripts/check-a11y-shell.mjs` waited a fixed `page.waitForTimeout(360)` after
entering each screen, then ran axe-core. The entry animations are CSS animations —
menu `apex-menu-in` at `--dur-slow` (320 ms), HUD `apex-hud-fade` at `--dur`
(180 ms), pause `apex-pause-in` and loading `apex-shell-rise` — so under load the
360 ms clock raced the animation and axe composited a mid-fade (`opacity < 1`)
frame, reporting a spurious `color-contrast (serious)` violation on a different
node every failing run.

## Fix

`e2e/settle.ts` exports `shellAnimationsSettled()` — a self-contained predicate
that polls `document.getAnimations()` and returns true only when every *finite*
animation/transition is `finished`/`idle`; the one infinite decoration (the
loading sweep) is ignored. The gate calls it through `e2e/wait.ts` (the repo's
single browser-wait helper) instead of the fixed clock. No product DOM/CSS/colour
change — after settling, contrast passes.

The settle wait uses the helper's `DEFAULT_WAIT_MS` (15 000 ms) headroom and is
*not* silently swallowed: a timeout is recorded as a visible harness failure
(`record.problems`) and that screen is skipped rather than axe-ing a mid-animation
frame (review R1).

## Verified

| Gate | Command | Result |
| --- | --- | --- |
| Unit | `bun run test` | **95 files, 738 tests pass** (11 new in `tests/settle.test.ts`) |
| Types | `bun run typecheck` | exit 0 |
| Build | `bun run build` | exit 0 |
| A11y shell | `bun run a11y:shell` | **9/9 green** (exit 0, `problems: []`) |

## AC mapping

- **AC1 deterministic green** — 9 independent runs, exit 0, `problems: []`
  (`docs/evidence/APEX-82-a11y-shell.txt`; green report
  `docs/evidence/APEX-64-a11y.json`).
- **AC2 waits for the animation, not a clock** — the `waitForTimeout(360)` is gone
  (`scripts/check-a11y-shell.mjs`), replaced by `waitForFunction(…,
  shellAnimationsSettled, DEFAULT_WAIT_MS)`; predicate pinned by `tests/settle.test.ts`
  (running/paused finite gate the measure, infinite ignored, transition waited out)
  and a static scan rejecting both `waitForTimeout` and a silent `.catch(() => {})`
  on the settle wait (`docs/evidence/APEX-82-timeout-surfaces.txt`).
- **AC3 negative control** — a 30 ms fixed-clock copy fails deterministically
  (`docs/evidence/APEX-82-negative-control.txt`), so the gate can still fail if the
  race is reintroduced.
- **AC4 no regressions** — typecheck / unit / build / a11y:shell green.
- **AC5 evidence** — files in `docs/evidence/APEX-82-*`.

## Knowledge feedback

`docs/lessons.md` L9 records the class rule: a browser gate must wait for the
state it measures (CSS animation settle), never a fixed `page.waitForTimeout`, and
its wait bound may never be silently swallowed — a discarded timeout reintroduces
the same race with no signal.

## Review response (R1)

First review requested one change: the settle wait carried a silent
`.catch(() => {})`, so a timeout would run axe on a mid-animation frame anyway and
hid the cause. Fixed: the catch now routes the failure to `record.problems`
(distinguishing a settle timeout from a settle-wait crash), clears the console-error
buffer, and skips the screen. `docs/evidence/APEX-82-timeout-surfaces.txt` proves a
never-settling finite animation throws and is surfaced (`surfaced=true,
swallowedNoOp=false`) instead of no-op.
