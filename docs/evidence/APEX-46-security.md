# APEX-46 security review — security gate (authoritative)

Ticket:        #APEX-46 Drive race checkpoints from the car's in-world gate crossings
Epic:          2026-Q4-APEX-RALLY-APEX-07 Playable Rally: Player Car in the World
Seat:          security (agent seat-security, persona `security`)
Branch:        feat/APEX-46-drive-race-checkpoints-from-the (PR #50, open)
Reviewed HEAD: 8133e9c4e4aa9776b14de9b3e8be106c2e71692f
Merge-base:    06d2899a337a2507dd75e8392173f26be5911421 (origin/main at review; three-dot diff)
PR:            #50 (open) — not merged/pushed by this seat
Decision:      **NO BLOCK — security gate PASSES.** Residual risk stated below.

> This file replaces the earlier orchestrator pre-analysis (which was explicitly
> not a verdict). A security pass is recorded by the `persona='security'` run and
> this note; the board advances `security_testing` only from that run.

## Scope of the change

`git diff --name-status origin/main...HEAD`:

```
M docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md
M docs/evidence/APEX-16-*                       (e2e.json + 2 png; stale, see L2)
A docs/evidence/APEX-46-*                        (build/e2e/qa/review/security/tests/typecheck)
A docs/openspecs/APEX-46.md
M e2e/core-journey.mjs
M scripts/screenshot-hud.mjs
M scripts/screenshot-race.mjs
M src/main.ts
A src/race/gate-crossing.ts
M src/race/hud.ts
M src/race/index.ts
M src/race/telemetry.ts
M src/scenes/playerCar.ts
M src/stage/index.ts
M src/stage/race-adapter.ts
M src/stage/scene.ts
M tests/boot-wiring.test.ts
A tests/gate-crossing.test.ts
A tests/gate-wiring.test.ts
A tests/telemetry-feed.test.ts
```

No dependency manifest/lockfile change (`package.json` / `bun.lock` untouched by this diff).

## Trust boundaries (STRIDE)

The change is client-side browser game logic with **no new network, storage, IPC,
server, auth, identity or secret surface**. The only external boundary remains the
pre-existing same-origin asset fetch and `localStorage` settings store, both untouched.

| STRIDE | Assessment |
| --- | --- |
| **S**poofing | None — no identity/auth surface. Car pose is in-process, not attacker-supplied. |
| **T**ampering | Detector is pure geometry over the in-process vehicle; only world input is `{x,z}`, and `Number.isFinite` rejects `NaN`/`Infinity` so a bad frame cannot corrupt race state (`tests/gate-crossing.test.ts` "ignores non-finite samples"). `window.apexStage.placeCar` lets a player teleport **their own** car locally, but there is no server score/leaderboard, so no integrity boundary is crossed (L1). |
| **R**epudiation | None — no audit/transaction surface. |
| **I**nformation disclosure | None — in-memory game state only; no PII, secrets, or new egress. Detector reads no identity. |
| **D**enial of service | Detector is O(gates)/frame over a fixed small gate list, no unbounded loop, malformed samples rejected. |
| **E**levation of privilege | None — no authN/authZ; `placeCar` is same-origin and grants no privilege. |

## OWASP Top 10 (2021)

- **A01 Broken Access Control** — N/A (no authz). `placeCar` is the player's own same-origin game hook; no privilege boundary.
- **A02 Cryptographic Failures** — none touched.
- **A03 Injection** — Pass. No `eval`/`new Function`/`innerHTML`/`outerHTML`/`document.write`/`insertAdjacentHTML`/`child_process`/`exec` in any changed source, e2e or script (scan below). The HUD renders via `textContent` (`src/race/hud.ts`), not HTML.
- **A04 Insecure Design** — N/A.
- **A05 Security Misconfiguration** — N/A.
- **A06 Vulnerable & Outdated Components** — Pass. No dependency change; `bun audit` → **No vulnerabilities found (checked 145 packages)**.
- **A07 Identification & Auth Failures** — N/A.
- **A08 Software & Data Integrity Failures** — no new deserialization; no new deps.
- **A09 Security Logging & Monitoring Failures** — no new logging; no PII/secrets logged.
- **A10 SSRF** — no new network calls; the pre-existing `fetch(resolveAudioUrl("assets/manifest.json", document.baseURI))` is same-origin and **not modified by this diff**.

**OWASP LLM Top 10** — N/A: no AI/LLM feature in this change.

## Findings

### Critical / High / Medium
None.

### Low / Informational (non-blocking)
- **L1 — `window.apexStage.placeCar` (informational, accepted).** Same-origin evidence/tooling hook that sets the local car's pose with zero velocity. It grants no privilege, is absent from the `?race=` CPU path, and cannot fabricate a crossing: the detector still requires a forward sign-change of the plane distance through the aperture. Abuse requires same-origin script execution, for which there is no injection sink. Accept for a client-only game with no server authority.
- **L2 — stale `docs/evidence/APEX-16-*` churn.** Not a vulnerability; evidence-hygiene. The PR carries modified `APEX-16-e2e.json` + two PNGs from a scratch run lacking the current `drivable`/`droveGates` checks. Recommend dropping from PR #50's diff (belongs to #APEX-16).
- **L3 — build path disclosure (informational).** `docs/evidence/APEX-46-tests.txt` embeds the absolute worktree path `/root/sarawedi-worktrees/wt/APEX-46` in vitest output. Discloses only the CI directory layout, no secret; matches the existing repo convention. Optional: sanitize in future evidence.

## Verification (independently run for this gate)

- `git diff --stat origin/main...HEAD -- package.json bun.lock` → **empty** (no dependency delta).
- `bun audit` → **No vulnerabilities found (checked 145 packages)**.
- Injection/secret scan over every changed `.ts/.mjs/.js`: no `eval`/`new Function`/`innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`/`child_process`/`exec`/`dangerouslySetInnerHTML`; no new `fetch`/`XMLHttpRequest`/`WebSocket`/`localStorage`/`process.env`/`Authorization`/`Bearer`.
- `bun run test tests/gate-crossing.test.ts tests/telemetry-feed.test.ts` → **2 files, 20 passed** (covers forward-only crossings, aperture rejection, interpolation no-tunnel, `null`/non-finite rejection, reset/`setGates`, and the read-only player feed that never steps a second `Vehicle`).
- DOM sink review: `src/race/hud.ts` uses `textContent` for all dynamic text.

## Residual risk (explicit)

1. **Rebase precondition.** This verdict is for tip `8133e9c`, diffed against merge-base `06d2899`. `origin/main` has since advanced to `f2269b5` (#APEX-47), which rewrites `src/main.ts`, `src/race/index.ts` and `src/race/telemetry.ts` — the same files. If the platform's rebase/merge changes those files materially, this review is invalidated for the merged result and a fresh security glance is required. The security-evidence commit itself is docs-only and does not change reviewed code.
2. **`placeCar` debug hook** remains in the shipped bundle (see L1); accepted for a client-only game with no server-side score authority.
3. **No dependency CVEs at audit time**; the lockfile is unchanged by this ticket, so that status is inherited from main.

## Decision

**NO BLOCK — security gate PASSES.** No exploitable issue found; no finding meets the bar for a linked bug ticket. Residual risks above are stated and accepted for this client-only, no-authority change.
