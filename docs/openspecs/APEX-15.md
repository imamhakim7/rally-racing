# APEX-15 — CI/CD, static hosting and release pipeline

Epic: `2026-Q4-APEX-RALLY-APEX-05` — Performance, Compatibility & Delivery.

Related: **#APEX-24** (already publishes the game to GitHub Pages on every merge —
this ticket builds on it, it does not rebuild it), **#APEX-6** (asset pipeline already
emits content-addressed bundles + immutable headers), **#APEX-16** (e2e + performance
smoke in CI — this ticket unblocks it and owns the shared workflow surface first),
**#APEX-13/#APEX-14** (frame budget / capability gates the CI consumes).

## Problem

The bundle ships, but delivery is not yet **cache-correct or reviewable before merge**:

- The Vite build emits a content-hashed bundle, but nothing **asserts** the cache
  contract end to end. The epic requires "an index that is never cached and assets
  that cache immutably", and the asset pipeline (#APEX-6) already promises
  `Cache-Control: public, max-age=31536000, immutable` — yet the app shell's own
  hosting has no equivalent policy, and no test guards it. A revert to an unhashed
  entry, or a cached `index.html`, would silently pin players to a stale game.
- There is **no preview per pull request**. A reviewer can only see `main` after it
  ships; layout/boot/cache regressions are found in production.
- The release steps (build, gates, deploy, cache semantics, rollback) live in
  workflow YAML and are not written down as a runbook.

## Goal

Make the delivery pipeline **repeatable, gated and cache-correct**:

1. **CI gates.** Typecheck, unit suite, browser smoke and asset budget run on every
   push/PR and are required. (The browser smoke landed with #APEX-26; this ticket
   adds the cache-contract gate and the release/verify wiring.)
2. **Hashed static build.** The production bundle is content-addressed by Vite; no
   unhashed entry asset is emitted.
3. **Cache policy as code.** One function decides `Cache-Control` for any path: the
   entry document is `no-store`, hashed assets are `immutable`, everything else
   revalidates. It emits a CDN `_headers` file and drives the local static server.
4. **Per-PR preview URL.** Every pull request publishes a preview build and posts the
   URL on the PR, so a human can review the real bundle before merge.
5. **Release runbook.** `docs/RELEASING.md` documents build → verify → deploy →
   rollback and the cache/header contract.

## Non-goals

- Rebuilding production hosting. #APEX-24 already ships Pages on every merge; this
  ticket adds the header contract, the preview channel and the verification, not a
  second production site.
- The e2e journey + performance smoke themselves (#APEX-16 owns those).
- A CDN provider migration or paid hosting. The header contract is written in the
  provider-neutral `_headers` format so it applies wherever the site is served.
- Application features. No `src/` runtime behaviour changes here.

## Architecture (epic binding)

```
                     src/deploy/cache-policy.ts   (one policy, pure + tested)
                        │                    │
        renderHeadersFile()            cacheControlFor(path)
                        ▼                    ▼
            public/_headers        scripts/serve-static.mjs ──▶ tests/cache-headers.test.ts
             (CDN contract)          (local preview + test)          (asserts + evidence)

 .github/workflows/assets-budget.yml  quality gates (typecheck, unit, budgets, cache)
 .github/workflows/smoke.yml          browser smoke (#APEX-26)
 .github/workflows/pages.yml          production, push to main (#APEX-24)
 .github/workflows/preview.yml        per-PR preview URL (this ticket)
```

### Modules

| Module | Responsibility |
| --- | --- |
| `src/deploy/cache-policy.ts` | `isHashedAsset(path)`, `cacheControlFor(path)`, `renderHeadersFile()` and the header constants (`NO_STORE`, `IMMUTABLE`, `REVALIDATE`). Pure, no I/O, no DOM. Reuses `CACHE_CONTROL_IMMUTABLE` from the asset pipeline (#APEX-6) so the shell and the assets share one immutable string. |
| `scripts/gen-headers.mjs` | Writes `public/_headers` from the policy at prebuild (Vite copies `public/` into `dist/`), so the CDN contract and the code cannot drift. |
| `scripts/serve-static.mjs` | A dependency-free static server that applies `cacheControlFor` — the local preview server and the harness the cache test boots. |
| `scripts/verify-cache-headers.mjs` | Builds nothing; serves `dist/` with the policy, fetches `/`, `index.html` and a hashed asset, and writes `docs/evidence/APEX-15-cache-headers.txt`. |
| `tests/cache-headers.test.ts` | Unit assertions on the policy **and** a live HTTP assertion against the server (index `no-store`, hashed asset `immutable`). |
| `.github/workflows/preview.yml` | Builds the PR and publishes it to a per-PR preview path via `rossjrw/pr-preview-action`, commenting the URL. Uses only `GITHUB_TOKEN` (no new secrets). |
| `docs/RELEASING.md` | The release runbook. |

### Invariants

1. `cacheControlFor("/") === cacheControlFor("/index.html") === "no-store"`.
2. Every content-hashed file within `/assets/` is `immutable`; Vite names and the
   asset pipeline names are both recognised.
3. Every other path (e.g. `manifest.json`, `robots.txt`) revalidates.
4. `public/_headers` is generated, never hand-edited; `gen:headers` runs in `prebuild`.
5. The preview workflow uses no secret beyond the default `GITHUB_TOKEN`; a missing
   preview is a failed job, not a silent skip.

## Test strategy

- `tests/cache-headers.test.ts` (headless Vitest): policy truth table + `_headers`
  render + a real `http` request to the static server over a fixture `dist/`.
- `scripts/verify-cache-headers.mjs` (CI, after `bun run build`): asserts the header
  contract against the **real** production `dist/` and archives the response headers.
- The existing typecheck / unit / browser-smoke / asset-budget gates remain required.

## Acceptance (maps to the ticket's `result_evidence`)

- [x] Green CI on a sample change (typecheck + unit + browser smoke + budget + cache)
      — `docs/evidence/APEX-15-{typecheck,tests,build}.txt`.
- [x] A live preview URL on a pull request — `.github/workflows/preview.yml`; the same
      artifact boot verified in `docs/evidence/APEX-15-preview.{txt,png}`.
- [x] A release runbook (`docs/RELEASING.md`).
- [x] A cache-header test asserting the index is `no-store` and hashed assets are
      `immutable` (`docs/evidence/APEX-15-cache-headers.txt`,
      `tests/cache-headers.test.ts`).
