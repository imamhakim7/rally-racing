# APEX-72 — vs-CPU standings label LEAD by position, not gap magnitude

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.

Consumes: **#APEX-63** (`RaceVsCpuController`, `VsCpuHud`), **#APEX-69**
(`rankStandings` + bounded gaps).

## Problem

`gapText` in `src/race/vsCpuHud.ts` labels a car **LEAD** whenever its gap to the
leader is under 5 ms (`if (Math.abs(g) < 0.005) return "LEAD"`), with no regard
for its position. At the start line every car sits within a few milliseconds, so
P2 and P3 also read `LEAD` while the player sits behind them — the panel claims two
or three cars lead the same race.

## Goal

Only rank 1 reads `LEAD`. Every other rank reads its signed gap (a tie reads
`+0:00.000`), so the column is unambiguous. The rule is **one predicate** used by
both the live panel and the results table.

## Design

A single shared readout in `src/race/vsCpuHud.ts`, and a `rank` argument threaded
from both render loops (each already knows the row's 1-based rank as `index + 1`):

```ts
/** The only position the standings label "LEAD": rank 1. */
export function isLeader(rank: number): boolean { return rank === 1; }

export function gapText(standing: CarStanding, rank: number): string {
  if (standing.gap === null) return "—"; // not started
  if (isLeader(rank)) return "LEAD";     // position, never gap magnitude
  const g = standing.gap;
  return `${g < 0 ? "-" : "+"}${formatTime(Math.abs(g))}`; // a tie reads "+0:00.000"
}
```

- LEAD is now a pure **position** predicate (`isLeader`), never `Math.abs(gap) <
  0.005`. The `0.005` threshold is deleted.
- The sign default for a non-leader is `+` (a zero gap — a tie — reads `+0:00.000`,
  matching the expectation); `Math.abs(g)` remains only as the formatting magnitude.
- The live standings loop and the results-table loop both call the very same
  `gapText(standing, index + 1)` — no second copy of the rule.

### Invariants

1. Exactly one row renders `LEAD` per standings/results list: rank 1, and only rank 1.
2. A non-leader's label is a function of its gap only (signed), never of "is the gap
   near zero".
3. `gapText` is exported and unit-tested headlessly (no DOM at import time; vitest
   runs with `environment: "node"`).

## Acceptance criteria (Given/When/Then)

- **AC1 — position, not magnitude.** Given rank 1, Then `gapText` reads `LEAD`
  regardless of gap; Given rank 2 with gap `0.001`, Then it reads `+0:00.001`.
- **AC2 — one predicate.** Given a live standings list and a finish results table,
  Then both render `LEAD` via the same `isLeader`/`gapText` (no second copy of the
  rule in the codebase).
- **AC3 — start-line fixture.** Given three cars within 5 ms at the start line, Then
  exactly one row reads `LEAD`.
- **AC4 — no gameplay change.** `bun run typecheck`, `bun run test`, `bun run build`,
  `bun run test:e2e:race` and the vs-CPU HUD tests stay green.

## How to test

- **Unit (Vitest).** `tests/vsCpu-hud.test.ts` — `isLeader(rank)` is true for rank 1
  only; `gapText` rank 1 → `LEAD`, rank 2 gap 0.001 → `+0:00.001`, a tie → `+0:00.000`,
  a not-started car → `—`; and a `rankStandings` fixture of three cars within 5 ms
  yields exactly one `LEAD`.
- `bun run typecheck` clean; `bun run test` green; `bun run build` clean;
  `bun run test:e2e:race` `ok: true`.

## Evidence plan

- `docs/evidence/APEX-72-typecheck.txt` / `APEX-72-tests.txt` / `APEX-72-build.txt`.
- `docs/evidence/APEX-72-hud-tests.txt` — the vs-CPU HUD unit suite.
- `docs/evidence/APEX-72-e2e-race.json` — the vs-CPU e2e journey `ok: true`.

## Rollback

Restore `gapText(standing)` (gap-magnitude threshold) and drop the `rank` argument
at both call sites; no state, persistence or asset change.
