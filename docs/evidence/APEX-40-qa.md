# APEX-40 — QA independent verification (seat-qa)

Ticket: **#APEX-40** (bug · epic `2026-Q4-APEX-RALLY-APEX-06` "Audio & Co-driver")
· PR #42 · branch `fix/APEX-40-apex-34-evidence-committed-audio`
· verified commit `5fccb3d` (`HEAD == origin/main`; the PR #42 squash commit).

Raw transcript: `docs/evidence/APEX-40-qa-independent.txt`.

## Verdict

**PASS — all acceptance criteria met, no defect found, no bug ticket opened.**

The ticket has an empty `acceptance[]` list, so criteria are derived from the
recorded expectation: *"One consistent rule: report generated-only (untracked,
CI artifact sole evidence) OR committed deliberately with corrected openspec
wording."* The fix chose **generated-only**, and every surface now agrees.

## Per-criterion verdicts

| # | Criterion (derived) | Verdict | Evidence |
| --- | --- | --- | --- |
| AC1 | `docs/evidence/APEX-34-audio-probe.json` is not tracked and is absent from the HEAD tree | **PASS** | `git ls-files --error-unmatch …` → exit 1 ("NOT TRACKED"); `git cat-file -e HEAD:…` → `ABSENT from HEAD tree` |
| AC2 | The path is gitignored so a local run cannot re-add it | **PASS** | `git check-ignore -v …` → `.gitignore:24:/docs/evidence/APEX-34-audio-probe.json`; rule is root-anchored and does not over-match neighbouring evidence files |
| AC3 | Running `bun run smoke:audio` rewrites the probe but does not dirty the tree | **PASS** | `bun run smoke:audio` exit 0, all `checks` true, `problems: []`; `git status --porcelain -- docs/evidence/APEX-34-audio-probe.json` empty after the run |
| AC4 | The committed local-run claim (`origin` `http://127.0.0.1:36029`) is gone from the index/tree | **PASS** | `git cat-file -e HEAD:…` absent; `git grep 36029` returns only explanatory comments in `.gitignore`, the security doc/audit and the test — no committed probe JSON |
| AC5 | The openspec and the code tell one consistent story | **PASS** | `docs/openspecs/APEX-34.md` L22–25: "deliberately **not** committed … `.gitignore` keeps the artifact path but refuses the file, and `tests/audio-assets.test.ts` fails if a copy is ever tracked (#APEX-40)" |
| AC6 | The CI `apex-smoke-evidence` artifact still carries the JSON (no evidence lost) | **PASS** | `.github/workflows/smoke.yml` `upload-artifact` path still lists `docs/evidence/APEX-34-audio-probe.json`; the producer (`scripts/smoke-audio.mjs`) writes that path |
| AC7 | A regression guard enforces the rule with teeth | **PASS** | `tests/audio-assets.test.ts` `#APEX-40` block: passes untracked (9/9); **fails** when the probe is force-added (`git add -f` → `1 failed`) |
| AC8 | The change builds and the suite is green on a real build | **PASS** | `bun run typecheck` OK; `bun run build` OK (assets `budget=PASS load=PASS`, vite built); `bun run test` → 64 files, **503 passed**, 0 failed (the run before the first build had 2 conditionally-skipped dist-dependent tests; both pass once `dist/` exists) |

## Edge cases exercised

- **Negative (regression proving the guard):** force-tracking the artifact
  (`git add -f`) makes `#APEX-40 > gitignores the artifact path but refuses the
  file itself` fail; cleanup restored a clean tree.
- **Over-match boundary:** `.gitignore` does not ignore `APEX-40-security.md`,
  `APEX-14-smoke.json`, `APEX-34-fix.md` or `APEX-40-qa.md`.
- **Generated-origin boundary:** the freshly generated probe carries
  `"origin": "http://127.0.0.1:<ephemeral>"` — exactly the local-run claim that
  must never be committed — and the tree stays clean, proving the rule holds at
  the moment of generation.
- **Consumer boundary:** the workflow uploads the file from disk (not from git),
  so ignoring it does not remove it from CI evidence.

## PR / deployment state

- PR **#42 is already merged** (`status: merged`, `merged_at` set); `HEAD` equals
  `origin/main` at the squash commit `5fccb3d`. The "open PR" premise is stale:
  the branch is verified at the merged revision. Merge is the platform's job.
- The `gh-pages` PR-preview (`…/pr-preview/pr-42/`) returns **404** (removed
  post-merge); production returns **200**. This ticket is a repo-hygiene change,
  so the authoritative real-build verification is the local
  `bun run build && bun run smoke:audio` run above.

## Notes (non-blocking, informational)

1. The amended regression test shells out to `git`; in an environment without
   `git` the assertion would throw and the guard would silently pass. Not
   reachable in this repo/CI (also noted by seat-security). No action required.
2. `scripts/smoke-audio.mjs` changed comment-only; independently confirmed by
   the PR diff (`git show 5fccb3d -- scripts/smoke-audio.mjs` changes only `//`
   lines).
