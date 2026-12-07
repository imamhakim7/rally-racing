# ADR 0004 — `?race=<id>` stays an attract / deep-link mode

- **Status:** Accepted
- **Ticket:** #APEX-63
- **Epic:** `2026-Q4-APEX-RALLY-APEX-03`
- **Date:** 2026-12-07

## Context

`?race=<stageId>` (with `?difficulty=<tier>`, `?ghost=<seed>`, `?time=`, `?weather=`)
boots `AiRaceScene`, the watch-only CPU race used for evidence screenshots, playtests
and the #APEX-7/#APEX-9 verification path. The ticket's description calls it "attract /
evidence mode" and the acceptance explicitly states it must **not regress** while the new
menu "Race vs CPU" mode becomes the playable path.

## Decision

`?race=<id>` **remains** a deep link to the spectator `AiRaceScene`, unchanged. The
playable CPU race is reached only from the menu (mode choice → stage → difficulty) and
renders through the new vs-CPU composition (ADR 0001), not through `AiRaceScene`.

Concretely:

- `AiRaceScene` keeps `createAiRaceScene` untouched and stays the only thing `?race=*`
  boots. It gains no player car, HUD, input or results.
- The menu gains a "Race vs CPU" entry that is **not** `?race=`. It is an in-app
  transition through the same composition root that already owns the solo race
  (`main.ts`), so no URL rewrite or reload is needed.
- The boot seam asserts both entries: `?race=` → `AiRaceScene`, menu Race vs CPU →
  `RaceVsCpuController` (see ADR 0001's regression seam). This is the regression guard
  the acceptance's "fails if … remains watch-only or unreachable" clause names.

## Alternatives considered

1. **Route the menu's "Race vs CPU" through `?race=<id>&player=1`.** Rejected. It
   overloads the attract mode with a playable variant and makes the mode the URL's
   problem; a menu flow should not depend on history.pushState or reload semantics.
2. **Delete `?race=` and make the menu mode the only CPU race.** Rejected. It removes
   the evidence/playtest/ghost deep links (#APEX-7/#APEX-9) and breaks existing scripts
   (`scripts/screenshot-ai-race.mjs`, the browser smoke).

## Consequences

- **Positive.** No user-visible or tooling regression; the playable mode is a clean
  addition.
- **Negative.** Two screens render CPU cars (attract and playable), so both are
  exercised in CI (no-console-error requirement applies to the new path; `?race=` keeps
  its existing smoke).
- **Rollback.** Removing the menu entry restores exactly the pre-change behaviour.
