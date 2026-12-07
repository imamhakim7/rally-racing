# ADR 0002 — The player enters the CPU field as a structural `DriverBody`, not a `CpuDriver`

- **Status:** Accepted
- **Ticket:** #APEX-63
- **Epic:** `2026-Q4-APEX-RALLY-APEX-03`
- **Date:** 2026-12-07

## Context

`CpuDriver.control(line, surface, opponents)` drives separation/overtake and emergency
braking against `opponents: readonly CpuDriver[]`. The CPU pack must see the **player**
as a body to avoid and overtake, otherwise they drive through the in-world car.

But the player is an input-driven `Vehicle` (#APEX-2), not a `CpuDriver`: it has no
`control()` (it has no `control` at all — the input manager writes its `VehicleInput`),
no `placeOnLine` semantics that matter here, and no `skill`. Forcing the player to be a
`CpuDriver` breaks its model; excluding it from `opponents` breaks the race.

The only members `CpuDriver.control` actually reads off an opponent are structural:
`id`, `finished`, `position()`, `speed()` (see `src/ai/driver.ts`, the separation and
overtake loops).

## Decision

Introduce a **minimal structural interface** in `src/ai/types.ts` (or a small
co-located module) that both `CpuDriver` and a thin player adapter satisfy:

```ts
/** A body another driver must see and avoid — the least the CPU needs to know. */
export interface DriverBody {
  readonly id: string;
  readonly finished: boolean;
  /** Position on the ground plane (m). */
  position(): { x: number; z: number };
  /** Speed magnitude (m/s). */
  speed(): number;
}
```

- `CpuDriver` already satisfies this (it has all four). Its `control` signature widens
  from `readonly CpuDriver[]` to `readonly DriverBody[]` — a **supertype**, so every
  existing caller (`simulateRace`, `AiRaceScene`, tests) compiles unchanged.
- The vs-CPU controller wraps the player `Vehicle` in a `PlayerBody` adapter exposing
  `id: "player"`, `finished` (from its run phase), `position()`, `speed()`.
- The player body is appended to the opponents list passed to every CPU driver, so the
  pack separates from and overtakes the player under the exact existing rules and
  tunings.

## Alternatives considered

1. **Make the player a `CpuDriver` with overridden input.** Rejected. A `CpuDriver`
   owns target-speed/skill semantics that don't apply to a human, and shoehorning the
   input manager into `control()` confuses "who commands this car".
2. **Exclude the player from avoidance; only add visual placement.** Rejected. CPU cars
   would overlap the player; the epic's "no two cars occupy the same point" invariant
   (separation floor) fails the moment the player parks on the line.
3. **Keep `opponents: CpuDriver[]` and subclass.** Rejected. Subclassing a `CpuDriver`
   for the player is heavier than a structural type and still ties the player to the
   `CpuDriver` constructor and defaults.

## Consequences

- **Positive.** `simulateRace` and `AiRaceScene` keep passing `CpuDriver[]` unchanged;
  the change is a signature widening plus a ~10-line `PlayerBody` adapter. The player
  reuses the *same* separation, overtake and emergency-brake logic it already trusts for
  the CPU pack — no new collision behaviour to tune.
- **Negative.** `DriverBody` is now the contract the avoidance path depends on; a future
  caller that adds an opponent-shaped object must implement `finished` honestly or a CPU
  will chase a finished car. Cover this with a unit test that a `PlayerBody` is accepted
  by `CpuDriver.control` and that a finished player is ignored like a finished CPU.
- **Boundary.** `DriverBody` stays in `src/ai/types.ts` (pure, no DOM/three.js), so the
  adapter is headless-testable and the epic's "simulation is separate from rendering"
  principle holds.
