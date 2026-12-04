# APEX-40 — security review (seat-security, pre-merge gate)

Verdict: **PASS — no blocking findings. Merge approved at the security gate.**
Ticket: `#APEX-40` · PR #42 · branch `fix/APEX-40-audio-probe-artifact` @ `226fa93`
Diff reviewed: `origin/main...HEAD` (merge-base `9fb74fe`).
Raw audit: `docs/evidence/APEX-40-security-audit.txt`.

## Scope

A repo-hygiene / evidence-integrity change. The effective PR diff is:

- `docs/evidence/APEX-34-audio-probe.json` — **deleted from the index** (the
  committed probe carried a local `origin: http://127.0.0.1:36029`);
- `.gitignore` — one root-anchored rule refusing that artifact path;
- `docs/openspecs/APEX-34.md` — wording made consistent with the rule;
- `scripts/smoke-audio.mjs` — **comment-only** edit (verified: no code lines change);
- `tests/audio-assets.test.ts` — a regression test asserting the probe is
  gitignored, untracked, and that producer path + CI upload stay in sync.

No product/runtime code, server endpoint, authN/authZ, identity, secrets or egress
is introduced. No dependency manifest changes.

## Trust boundaries

1. **Local `bun run smoke:audio` → artifact path → CI upload.**
   The probe is written by whichever machine runs the script. Previously a copy
   of that local-run file was committed and read as CI evidence. After this
   change git refuses the file (`.gitignore` + `git ls-files --error-unmatch`
   test) and the `smoke` workflow still uploads it from the path. The commit
   boundary is now consistent with the openspec.
2. **Worker test → `git` subprocess.**
   `execFileSync("git", ["ls-files","--error-unmatch", PROBE], { cwd: ROOT })`
   with a module-constant `PROBE`. No shell, no interpolation, no untrusted
   input — not an injection surface.

## STRIDE

| Threat | Assessment |
| --- | --- |
| Spoofing | The change *removes* a spoofing vector: a localhost run can no longer be committed to masquerade as CI evidence; the artifact is produced by the run that uploads it. |
| Tampering | Evidence tampering surface reduced. The regression test fails closed if the file is force-added (`git add -f` reproduced a failing test). |
| Repudiation | N/A — no privileged action or identity in the changed surface. |
| Information disclosure | Positive: deletes a committed artifact exposing a local ephemeral port and machine-specific URLs. The generated probe holds only loopback URLs, asset hashes and mixer gain/voice counts — no secrets/PII — and is CI-artifact scoped. |
| Denial of service | Negligible. The added test spawns one short-lived `git` process. No unbounded loop/allocation. |
| Elevation of privilege | N/A — no auth/permission surface touched. |

## OWASP Top 10 (2021)

| Risk | Assessment |
| --- | --- |
| A01 Broken Access Control | N/A — no endpoints or roles touched. CI artifact access stays governed by the workflow run's repo permissions. |
| A02 Cryptographic Failures | N/A — no crypto, keys or secrets. |
| A03 Injection | **Clean.** Only new sink is `execFileSync` in a test with a fixed binary, fixed argv and a constant path; no shell, no interpolation, no untrusted input. No `eval`/`new Function`/`innerHTML`/`document.write` in the diff. |
| A04 Insecure Design | Positive — fixes a design contradiction where a "deliberately not committed" artifact was committed. |
| A05 Security Misconfiguration | The `.gitignore` addition is additive and root-anchored; `git check-ignore` confirms it matches exactly one path and does not over-match other evidence. |
| A06 Vulnerable & Outdated Components | **No dependency change** — `package.json`/`bun.lock` identical. `bun audit`: *No vulnerabilities found (145 packages)*. |
| A07 Identification/Auth | N/A. |
| A08 Software & Data Integrity | **Directly relevant, improved.** The change restores the integrity rule for audio evidence: the report is a per-run CI artifact, not a committed claim, and a regression test enforces it. |
| A09 Logging/Monitoring Failures | No secrets/PII logged; no new logging. |
| A10 SSRF | N/A — no outbound request from product code; the probe fetches loopback `dist/` only. |

## LLM Top 10

N/A — the change adds no LLM/AI feature.

## Secrets handling

No secrets read, written, logged or committed. Scans of the diff and every
changed file for secret patterns returned nothing. The deleted JSON contained no
credentials or PII (only loopback URLs, asset content hashes and mix values).
The only credential in the run environment is platform-managed and redacted; the
diff never references it.

## Findings

| # | Severity | Finding | Decision |
| --- | --- | --- | --- |
| 1 | Info | The generated probe is uploaded to the CI `apex-smoke-evidence` artifact and contains a loopback origin/asset URLs. Intended and scoped to repo readers; no secret/PII. | Note, not blocking |
| 2 | Info | The regression test shells out to `git`; in an environment without `git` the assertion would throw and pass (false negative). No security consequence and not reachable in this repo/CI. | Note, not blocking |

No Critical/High/Medium findings. No linked bug ticket opened (no exploitable
issue). Nothing blocks the merge.

## Residual risk

- Pre-existing repo/browser and supply-chain attack surface, unchanged by this PR
  (`bun audit` clean at review time).
- CI artifact provenance remains GitHub Actions-based; this change removes the
  committed-copy confusion but does not add cryptographic signing of the probe
  (not required by the ticket or epic).

## Verification

- `git diff origin/main...HEAD` reviewed in full; `scripts/smoke-audio.mjs` is
  comment-only.
- `git check-ignore -v docs/evidence/APEX-34-audio-probe.json` → `.gitignore:24`;
  neighbouring evidence paths not ignored.
- Regression test with teeth: force-adding the probe (`git add -f`) makes
  `tests/audio-assets.test.ts > #APEX-40` fail; untracked it passes (9/9).
- `bun audit` → no vulnerabilities (145 packages).
