# ADR 0003 — Live standings and the result-order contract for Race vs CPU

- **Status:** Accepted
- **Ticket:** #APEX-63
- **Epic:** `2026-Q4-APEX-RALLY-APEX-03`
- **Date:** 2026-12-07

## Context

The ticket requires live positions/standings/gaps during the race and a finish-result
screen listing the player **and every CPU car**, with the acceptance "CPU field
completes the race; results order matches the simulation". Two facts shape the design:

1. The player and the CPU cars measure progress differently. The player is scored by
   `RaceController` over **gates and laps** (`GateCrossingDetector` → `crossGate`), with
   penalties for missed gates and a `laps`-aware clock (#APEX-52). The CPU cars measure
   **arc-length progress** on the racing line (`CpuDriver.distance`), and finish at
   `line.length` (one lap of the closed loop).
2. The stage definitions default to **3 laps** on a closed circuit
   (`DEFAULT_CLOSED_LOOP_LAPS` in `src/stage/race-adapter.ts`), while `simulateRace`'s
   `finishOrder` is defined for **one lap** of the racing line.

## Decision

**For #APEX-63 v1 the vs-CPU race runs a single lap** (the CPU field's natural race
distance), so the "results order matches the simulation" gate is exact:

- The player's `RaceController` is built with `laps: 1`. The CPU field races its one lap
  of the line exactly as `simulateRace` does.
- **Live standings** rank by `(lap desc, distance desc)` across a unified row: the
  player's `distance` and each CPU's `distance` are **arc distance along the racing
  line** (the player is projected onto `controller.line`; a CPU uses its driver's arc
  distance). `gap` is seconds behind the leader (negative = leading), **derived from
  distance and the reference pace** (`line.length / line.referenceTime`) and clamped to
  `±line.referenceTime`. A not-started row (no arc distance) shows `gap: null` (`-`).
  (#APEX-69 corrects the original `elapsed / progress` projection, which compared the
  player's gate progress against CPU metres and exploded for a car with tiny progress.)
- **Finish result** is a merge: each CPU records its actual `finishTime` from the live
  step (the time it crossed `line.length`), the player records the `RaceController`'s
  total (splits + penalties); standings order is the actual crossing order. A CPU that
  has not finished when the race window closes is ranked by progress behind all
  finishers, exactly as `simulateRace` orders unfinished cars.

**The result-order contract** — the falsifiable claim the CI/e2e gate asserts:

> A **non-interactive** vs-CPU run (the player driven by a recorded deterministic input
> trace, or by a seeded `CpuDriver` "autopilot" placeholder with `skill` equal to the
> tier's reference human) produces a CPU finish order equal to
> `simulateRace(circuit, { cars, seed, tier }).finishOrder` filtered to the same car ids.

Because the player joins the pack, an *interactive* run may legitimately perturb the
CPU order (they avoid/overtake the player). The gate therefore asserts the CPU field
completes with no parked/off-road cars in **every** run, and that the order matches the
simulation in the deterministic non-interactive run.

## Alternatives considered

1. **Race 3 laps to match the solo trial.** Rejected for v1. `simulateRace.fieldOrder`
   is single-lap; multi-lap CPU progress would need lap-wrapping in the deterministic
   core (risky) or a second, divergent race (drift). Documented as a follow-up.
2. **Rank live only by arc progress, ignoring gates.** Rejected. The player's splits,
   penalties and lap semantics already live in `RaceController`; ignoring them makes the
   HUD disagree with the results screen.
3. **Show CPU finish times from a pre-run `simulateRace`, not from the live step.**
   Rejected. The acceptance requires "every car" to appear with a correct order; live
   CPU times can differ from a shadow run once the player is present, and a cached table
   would read as fake.

## Consequences

- **Positive.** `simulateRace.finishOrder` remains a directly assertable oracle; no
  change to the deterministic core; the player keeps `RaceController`'s tested
  countdown/gate/penalty/lap semantics.
- **Negative.** A one-lap vs-CPU race is shorter than the three-lap solo trial; this is
  a known, accepted inconsistency recorded here. CPU **multi-lap** support is a follow-up
  that wraps lap progress outside `simulateRace` (in the vs-CPU step), never inside it.
- **Migration.** None (in-memory). A future multi-lap vs-CPU keeps the oracle by
  comparing the *per-lap* CPU order or by extending the oracle to a lap-aware
  `simulateRace` under a new option, at which point this ADR is updated first.
