# APEX-29 — security review (pre-merge)

- Seat: `security` · branch `feat/APEX-29-foliage-dynamic-sky-and-weather`
- PR: #37 (head `5945489`)
- Change set reviewed: full APEX-29 slice `b53d3ff..5945489`
  (product code is in `main` via #36/#38/#39; PR #37 carries the feature's
  final docs + nit commit on top).
- Verdict: **PASS — no blocking findings. Residual risk: low.**

## Scope / trust boundary

Static, client-side browser game (Vite build, no server component added by this
ticket). The only untrusted input crossing a trust boundary in the change set is
the **URL query string** (`?time=`, `?weather=`) at boot; stage documents are
authored assets passed through `validateStage`. No network calls, storage, DOM
sinks, secrets or PII are introduced.

## STRIDE

| Threat | Surface | Result |
| --- | --- | --- |
| Spoofing | URL params | N/A — no identity/auth surface |
| Tampering | `?time=`/`?weather=`, stage docs | Validated: `time` accepts only `midday`/`dusk` or a finite number (then clamped to `[0,1]`); `weather` via `isWeatherPreset` (closed enum); stage docs pass the schema walk + semantic checks before use |
| Repudiation | — | N/A |
| Information disclosure | — | No secrets/PII read or logged; `bun audit` and a diff scan found no credentials |
| Denial of service | foliage scatter / sky | Bounded: `foliageDensity` clamps to `[0,2]`; per-species ≤1200 and total ≤3000 instances; `timeOfDayFraction` clamps; no unbounded loops |
| Elevation of privilege | — | N/A |

## OWASP Top 10 (2021) — relevant items

- **A03 Injection** — no `innerHTML`/`eval`/`new Function`/`document.write`, no
  SQL/command sink; URL params are strictly typed and numeric-clamped. Clean.
- **A06 Vulnerable components** — no `package.json`/lockfile change in the slice;
  `bun audit` reports **0 vulnerabilities across 145 packages**.
- **A08 Software & data integrity** — stage documents are structurally validated
  (`validateStage`) and the world builder fails closed over the nature budget.
- **A04 Insecure design** — the #APEX-41 fix adds fail-closed budget enforcement
  (`buildStageWorld` throws over budget), a hardening improvement.
- A01/A02/A05/A07/A09/A10 — not applicable (no auth, crypto, config, network).

## Secrets & dependencies

- Diff scan for `api[_-]?key|secret|password|token|bearer|PRIVATE KEY|aws_|ghp_|sk-`
  over `b53d3ff..5945489`: **none**.
- No new runtime/dev dependencies; `bun audit` clean.
- The PR-seeded PRNG (`mulberry32`) is used only for vegetation placement — not a
  cryptographic context, so a non-crypto PRNG is correct here.

## Build / test health on the reviewed tree

- `bun run typecheck` → exit 0
- `bun run test` → 64 files / 501 passed
- `bun run build` → exit 0
- `bun scripts/qa-apex29-weather-grip.ts` → exit 0 (rain grip 0.72 → 0.468 = ×0.65)
- `bun scripts/qa-apex29-nature-budget.ts` → exit 0 (worst stage 15,642/16,000 tris, 4/4 draws)

## Findings

- **Critical / High / Medium:** none.
- **Low / informational:** `window.apexRace` exposes a debug handle
  (`{ library, scene, app, audio }`); it is pre-existing, same-origin only, and
  unavoidable to any script that could already run on the page — accepted.
- **Nit:** none.

Decision: **do not block the merge.**
