# APEX-52 — security review (independent seat-security run)

**Verdict: PASS — no blocking findings, cleared for the security gate.**
Ticket: #APEX-52 · PR #55 · branch `feat/APEX-52-extend-circuit-length-and-make`
Raw audit: `docs/evidence/APEX-52-security-audit.txt`.

## Scope / trust boundaries

Client-side WebGL game change. The diff re-authors six **build-time, repo-committed
stage JSON** files (circuit geometry + foliage density), extends the **stage
validator** with closed-loop invariants, and adds a **lap state machine**
(`src/race/race.ts`) plus numeric AI difficulty/spacing tuning. It adds **no server
endpoint, no authN/authZ or identity path, no secret and no egress**. The only
externally-influenced inputs remain the pre-existing `?race=` / `?difficulty=` /
`?ghost=` query params (`src/main.ts`), which this ticket does **not** touch, and
the stage JSON, which is compiled into the bundle via a committed static index
(`src/stage/data.ts`) — not fetched at runtime. `validateStage` stays the trust
boundary and this ticket makes it stricter, not looser.

## STRIDE

| Threat | Assessment |
| --- | --- |
| Spoofing | N/A — no identity/session in the changed surface. |
| Tampering | Stage JSON is content-addressed build input; changed fields are numeric; the validator runs **before** any geometry is built and is fail-closed (semantic checks only run after a clean structural walk). No runtime mutation path. |
| Repudiation | N/A — no privileged action. |
| Information disclosure | No secrets/PII introduced; secret scan of the diff → **NONE**. |
| Denial of service | Bounded: `tension` 0..1, `sampleStep` ≥ 0.25 (no zero-step loop), `density` 0..2, `width` ≥ 1, `points` minItems 2 (+ semantic ≥ 3 when closed); spline sampling is O(n). Residual below. |
| Elevation of privilege | N/A. |

## OWASP Top 10 (web)

| Risk | Assessment |
| --- | --- |
| A01 Broken Access Control | N/A (no endpoints). |
| A02 Cryptographic Failures | N/A (no crypto/secrets). |
| A03 Injection | **Clean** — no `innerHTML` / `eval` / `new Function` / `document.write` / DOM sink added or present in the changed source; no new string field reaches any renderer (stage string fields are byte-identical to base). |
| A04 Insecure Design | N/A — no new privileged flow; the closed-loop checks harden the existing fail-closed validator. |
| A05 Misconfiguration | No config/secret change. |
| A06 Vulnerable Components | **No runtime dependency delta** (package/lock unchanged). `bun audit` → *No vulnerabilities found (145 packages)*. |
| A07 Identification/Auth Failures | N/A. |
| A08 Software/Data Integrity | Static bundle; no new fetch/import of remote code; build emits immutable `_headers` paths. |
| A09 Logging Failures | No new logging of user data. |
| A10 SSRF | No new server-side or client fetch; the pre-existing audio-manifest fetch (`document.baseURI`, best-effort) is unchanged. |

## LLM Top 10

N/A — the change contains no AI/LLM feature, prompt, tool or model call.

## Evidence

- Injection/exec/network/storage sink scan on added lines → **NONE**
- Secret/token scan on the diff → **NONE**
- New runtime imports / browser globals / network in changed source → **NONE**
- Dependency/runtime delta → **none**; `bun audit` clean
- Stage JSON key audit → only known schema keys, no extras; string fields unchanged
- Stages bundled via static index (`src/stage/data.ts`), not fetched
- Validator ordering confirmed fail-closed (`validateStage`, lines 393-402)

## Residual risk

**Low:** `spline.points` has no `maxItems`, so a very large array would increase
sampling cost. It is **not exploitable today** — every stage is bundled/static and
no runtime path feeds untrusted text to `parseStage`. If stage authoring ever
becomes user-supplied, add an explicit `maxItems` cap. Filed as a note only; no
blocking bug.

## Integration with `origin/main` (#APEX-47)

`origin/main` advanced to `f2269b5` (#APEX-47, the single telemetry source), which
made PR #55 unmergeable. The merge was taken on this branch; the **only conflict
was docs-only** (`docs/architecture/2026-Q4-APEX-RALLY-APEX-07.md`, an add/add on
the invariants list) and was resolved by keeping both #APEX-47's `TelemetryFeed`
invariant and #APEX-52's closed-loop/lap invariants (renumbered 9-10). Every source
file auto-merged cleanly because the two tickets touch disjoint files
(`src/main.ts`, `src/race/hud-model.ts`, `src/race/index.ts`, `src/race/telemetry.ts`
vs `src/race/race.ts`, `src/race/stage.ts`, `src/race/types.ts`, `src/stage/*`).
No source line changed by the resolution, so this security assessment carries over.

Re-verified on the integrated tree (`617ce63`): `bun run test` → **72 files / 587
passed**; `bun run typecheck` exit 0; `bun run build` exit 0.

## Decision

No Critical/High/Medium findings; one Low residual with no reachable path. Security
gate PASS (includes the #APEX-47 integration).
