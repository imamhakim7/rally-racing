# APEX-15 — code review

Ticket: CI/CD, static hosting and release pipeline (`2026-Q4-APEX-RALLY-APEX-05`)
Reviewer seat: reviewer · Commit under review: working tree on
`chore/APEX-15-ci-cd-static-hosting-and`

## Scope reviewed

| File | Verdict |
| --- | --- |
| `src/deploy/cache-policy.ts` | approve |
| `src/deploy/static-server.ts` | approve |
| `scripts/gen-headers.mjs`, `scripts/serve-static.mjs`, `scripts/verify-cache-headers.mjs`, `scripts/verify-preview.mjs` | approve |
| `tests/cache-headers.test.ts` | approve |
| `.github/workflows/preview.yml`, `.github/workflows/assets-budget.yml` | approve |
| `vite.config.ts`, `package.json`, `public/_headers` | approve |
| `docs/RELEASING.md`, `docs/openspecs/APEX-15.md`, epic architecture `…APEX-05.md` | approve |

## What the review checked

1. **One policy, one source.** `cacheControlFor` is the only place the header for a
   path is decided. `_headers` and the static server both derive from it; the test
   asserts `public/_headers` is byte-identical to `renderHeadersFile()` so the
   committed contract cannot drift from the code.
2. **Correct cache semantics.** Entry documents (`/`, `*.html`) are `no-store`;
   content-hashed files are `immutable`; everything else revalidates. The hashing
   matcher covers both Vite (`name-<hash>.ext`) and the asset pipeline
   (`name.<sha8>.ext`) naming, and only under `/assets/`.
3. **Evidence over inspection.** The test makes real HTTP requests to the server and
   `verify-cache-headers.mjs` asserts the contract against the **real** `dist/`,
   enumerating every emitted hashed file. The production-build block additionally
   fails if any file under `dist/assets` is *not* content-hashed.
4. **CI is required, not advisory.** The cache gate is a step in
   `assets-budget.yml`; the preview workflow re-runs the cheap gates before
   publishing so a red PR cannot produce a misleading preview.
5. **No runtime risk.** Nothing in `src/` changes app behaviour; `src/deploy/*` is
   only imported by scripts/tests. `base: "./"` is preserved so the same artifact
   serves production, a Pages project path and a preview subpath.
6. **No new secrets.** `preview.yml` uses only the default `GITHUB_TOKEN`.

## Findings

- **[non-blocking] Pages ignores `_headers`.** GitHub Pages cannot set custom cache
  headers; the `no-store`/`immutable` contract takes effect on a CDN that honours
  `_headers` (Cloudflare Pages / Netlify). This is documented in `docs/RELEASING.md`
  (Hosting caveat) and is the epic's stated release target. Production hosting is
  left untouched per the lead's scope note.
- **[non-blocking] Preview requires the Pages source to be `gh-pages`.** Documented
  as a one-time repository setting in the runbook; no code change can substitute for
  a repo setting, and it is not a rebuild of the production pipeline.
- **[nit] `.vite/manifest.json` is deployed.** Harmless; it is the build manifest the
  cache gate reads. Could be excluded from the CDN upload later if desired.

## Verdict

**Approved.** The change is small, well-scoped, tested and evidence-backed; the two
caveats are hosting settings, documented rather than hidden.

Commands run:
`bun run typecheck` (0), `bun run test` (347 passed), `bun run build` (0),
`bun run verify:headers` (0), Playwright smoke Chromium (0).
