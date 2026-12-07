# ADR 0001 — Race vs CPU is a composition over `createRaceField`, not a change to the deterministic core

- **Status:** Accepted
- **Ticket:** #APEX-63 (`Race vs CPU: a playable opponent race from the menu`)
- **Epic:** `2026-Q4-APEX-RALLY-APEX-03`
- **Date:** 2026-12-07

## Context

The game has two race systems and neither is a playable bout against the CPU:

- `src/race/*` — the **player time trial**. `RaceController` + `StageSession` own the
  countdown, ordered checkpoints, laps, penalties and a results table ranked against a
  fixed `OpponentDef[]` of authored times. It is input-driven and rendered through
  `createStageScene` + `createPlayerCar` (#APEX-45/#APEX-46/#APEX-47).
- `src/ai/*` — the **CPU field**. `createRaceField` / `CpuDriver` / `simulateRace`
  (#APEX-7) race N seeded cars on the racing line, deterministically, headless. The
  only visible surface is `src/scenes/aiRaceScene.ts`, reachable only via
  `?race=<stageId>` — an attract/evidence scene with **no player car, no HUD, no
  input, no menu entry, and no results screen**.

`simulateRace` is the epic's authoritative, determinism-hashed race (principle 3,
#APEX-9). Merging a live input-driven player into *that* loop would break its pure,
seeded, bit-identical contract; it is also where the CI harness, replay and ghost
features read from.

## Decision

Introduce a **new, playable composition controller** that reuses the existing
pieces without touching the deterministic core:

- A new module `src/race/raceVsCpu.ts` (pure, headless-testable) exposes a
  `RaceVsCpuController` that:
  - builds the CPU field with the **same** `createRaceField(circuit, { seed, tier })`
    used by `simulateRace` and `AiRaceScene`, so the CPU cars are identical for a seed;
  - owns a player run by reusing `RaceController` (countdown, gates, laps, penalties,
    the player's own result);
  - steps every car (player `Vehicle` + N `CpuDriver`s) once per fixed `dt` under the
    engine's one clock, so the player and CPU advance in lockstep.
- The `simulateRace` pipeline and `AiRaceScene` stay **byte-for-byte unchanged**. No
  new behaviour is added to `src/ai/race.ts`, `src/ai/driver.ts` or `src/ai/types.ts`
  beyond the structural interface in ADR 0002.

## Alternatives considered

1. **Extend `simulateRace` to accept live player input.** Rejected. `simulateRace` is
   the deterministic harness: a wall-clock or live input path inside it destroys the
   reproducibility contract (#APEX-9) and would carry a human's timing into CI and
   replays.
2. **Make `AiRaceScene` drivable (add a player car + HUD to it).** Rejected. It owns
   the CPU stepping on its own internal clock, uses a spectator camera (not a chase
   camera), and has no results model. Bolting a player + HUD + standings onto it makes
   a second, divergent renderer of the race and entangles the attract mode with the
   playable one (see ADR 0004).
3. **A third, standalone re-implementation.** Rejected. It would duplicate
   `createRaceField`/`CpuDriver`/`GateCrossingDetector` and drift from them.

## Consequences

- **Positive.** The determinism contract (#APEX-7/#APEX-9) is untouched; the
  `?race=` attract scene cannot regress; the CPU field, racing line, gate detector and
  input manager are reused, not rewritten.
- **Negative.** Two code paths now compose the CPU field (headless `simulateRace`,
  visible `AiRaceScene`, and the new `RaceVsCpuController`). They must be pinned to the
  same `createRaceField` construction so a seed means the same field everywhere — add a
  boot/unit seam that asserts the three paths call `createRaceField` (mirrors the
  #APEX-26 boot-wiring approach).
- **Migration/rollback.** Additive: a new module + menu entry + scene wiring. Rollback
  is removing the menu entry and the composition call; `?race=`, the solo race and the
  harness are independent. No data migration; no persisted schema change (the chosen
  difficulty/seed can be held in-memory or in the existing settings store).
