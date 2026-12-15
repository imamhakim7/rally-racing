# Architecture Decision Records

Records for the `rally-racing` repo. Decisions here are binding for tickets under the
epics in `docs/architecture/`; a ticket that needs to diverge updates the ADR first,
then the code (SDD rule: spec → change → test → validate).

| ADR | Title | Status | Links |
| --- | --- | --- | --- |
| 0001 | [Race vs CPU is a composition over `createRaceField`, not a change to the deterministic core](0001-race-vs-cpu-is-a-composition-not-a-core-change.md) | Accepted | #APEX-63 |
| 0002 | [The player enters the CPU field as a structural `DriverBody`, not a `CpuDriver`](0002-player-enters-cpu-field-as-a-driver-body.md) | Accepted | #APEX-63 |
| 0003 | [Live standings and the result-order contract for Race vs CPU](0003-live-standings-and-result-order-contract.md) | Accepted | #APEX-63 |
| 0004 | [`?race=<id>` stays an attract / deep-link mode](0004-race-query-param-stays-an-attract-mode.md) | Accepted | #APEX-63 |
| 0005 | [Retain Three.js (WebGL2) for the playable renderer; budget a renderer abstraction for a future WebGPU/native swap](0005-renderer-choice-three-webgl.md) | Accepted | #APEX-83 |

See `docs/openspecs/APEX-63.md` for the ticket-level design that consumes these
decisions, and `docs/architecture/2026-Q4-APEX-RALLY-APEX-03.md` for the epic binding.
