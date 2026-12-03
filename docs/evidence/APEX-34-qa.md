# APEX-34 — QA verification evidence

Gate: `to_qa -> qa_testing`. Independent QA pass (read-only on the shipped build;
commands run in this container, which **does** ship Playwright Chromium 1255 + xvfb,
so the production bundle could be exercised live as well as via CI).

**Verdict: PASS** — all five acceptance criteria met. One low-severity evidence-hygiene
defect filed as #APEX-40 (non-blocking, linked *related*).

Branch note: the PR is **merged**, not open — `fix/APEX-34-*` PR #32 was squashed to
`origin/main` @`6598045`, and this worktree sits on that commit (`HEAD == origin/main`).
Verification therefore targets the merged production build.

## Acceptance criteria

| AC | Requirement | Evidence | Result |
| --- | --- | --- | --- |
| AC1 | CI browser assertion boots the PRODUCTION build (`dist/`), unlocks, holds throttle: `createBufferSource/start > 0`, `activeVoices > 0`, no failed fetch/decode | Local `bun run build && xvfb-run -a bun run smoke:audio` over `dist/`: `createBufferSource=8`, `decodes=4`, `decodeErrors=[]`, `fetchErrors=[]`, `stats.activeVoices=4`, `updates=359`, `unlocked=true`. CI "Audio smoke" step = success (run 46998350624). | PASS |
| AC2 | Loops are the encoded pipeline assets (audio/mpeg or audio/ogg, one per engine/tyre/wind/rain bus), each ≤ `docs/assets/budgets.json` and the documented total | `dist/assets/manifest.json`: `engine`, `rain`, `tyres`, `wind` all `audio/mpeg`, **4597 B each** (per-asset cap 65536), audio total **18388 B**, manifest total **24301 B** (cap 524288). Files verified real MPEG ADTS layer III. | PASS |
| AC3 | Check fails if the port is constructed without assets, a bus has no asset, or the manifest advertises a `.wav` placeholder | Mutation-tested below: all three cases fail with `exit=1` and a precise problem string. | PASS |
| AC4 | Evidence is the green CI run URL + its artifact (JSON probe), not a local claim | Green CI: **main** smoke https://github.com/imamhakim7/rally-racing/actions/runs/46998350624 ; **PR** smoke https://github.com/imamhakim7/rally-racing/actions/runs/46997364381 — both `conclusion=success`, job `browsers` step *Audio smoke* success, artifact `apex-smoke-evidence` uploaded (281000 / 280998 B, contains `docs/evidence/APEX-34-audio-probe.json`). Caveat: the committed probe copy is a local-run claim → #APEX-40. | PASS (with #APEX-40) |
| AC5 | Wired into the existing smoke workflow on PR+main, documented next to the other browser gates | `.github/workflows/smoke.yml`: trigger `push: branches ["**"]` + `pull_request`; step *Audio smoke (encoded loops decoded and playing)* directly after *Browser smoke*; artifact path adds `docs/evidence/APEX-34-audio-probe.json`. Documented in `docs/openspecs/APEX-34.md`; README cross-engine-gate section (line 50) does not yet name `smoke:audio` (minor, covered by the openspec + workflow comments). | PASS |

## Mutation tests (AC3, independent)

| Mutation | Applied to | Observed | Result |
| --- | --- | --- | --- |
| A — `engine` advertised as `.wav` placeholder | dist manifest | `exit=1`, `manifest=False`, problem `manifest is missing encoded bus loops (have=engine:audio/wav,...)` | fails as required |
| B — `rain` bus removed from manifest | dist manifest | `exit=1`, `manifest=False`, problem `manifest is missing encoded bus loops (have=engine:audio/mpeg,tyres:audio/mpeg,wind:audio/mpeg)` | fails as required |
| C — port never fed buffers (`audio.setAssets(busAssets)` removed, rebuilt) | `src/main.ts` → prod build | `exit=1`, `playing=False`, `activeVoices=0`, `createBufferSource=0`, problem `audio port is not playing` | fails as required |

All mutations were reverted; working tree restored to `HEAD`.

## Suites

- `bunx vitest run tests/audio-assets.test.ts` → **7 passed** (encoded type, one loop per bus, budget, boot-wiring seam).
- `bunx vitest run` → **460 passed / 59 files**.
- `bun run build` → `tsc --noEmit` clean, `vite build` OK.

## Defect filed

- #APEX-40 (low, related): `docs/evidence/APEX-34-audio-probe.json` is committed with
  `origin: http://127.0.0.1:36029` (a local run) while `docs/openspecs/APEX-34.md`
  states the probe is *deliberately not committed*. Either untrack it (CI artifact is
  the sole evidence) or correct the openspec; `bun run smoke:audio` also rewrites the
  tracked file and dirties the tree.
