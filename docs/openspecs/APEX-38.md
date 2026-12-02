# APEX-38 — cache policy marks unhashed hyphenated /assets files immutable for a year

Epic: `2026-Q4-APEX-RALLY-APEX-05` — Performance, Compatibility & Delivery.

Related: **#APEX-15** (introduced `src/deploy/cache-policy.ts` and the `_headers`
contract this ticket hardens; the defect is a QA finding on its merged main
`6d921ba`), **#APEX-6** (asset pipeline emits content-addressed bundles and the
`dist/assets/manifest.json` this ticket reads), **#APEX-17** (added
`/assets/manifest.json` → revalidate; this supersedes it by reading the manifest).

## Problem

`src/deploy/cache-policy.ts` inferred immutability from a loose name regex,
`VITE_HASH = /-[A-Za-z0-9_-]{8,}(?:\.[a-z0-9]+)+$/i`. Any hyphen-separated
multi-word name under `/assets/` matched, so an **unhashed** file was served
`public, max-age=31536000, immutable` for a year, contradicting the policy's own
contract ("an unhashed file inside `/assets/` is not safe to cache forever") and
its own test contrast case. Latent while Vite happens to emit hashed names, but a
`public/assets/<multi-word>.png`, a rollup `assetFileNames` change, or a manual
asset would be cached stale on any host that honours `_headers`. The emitted
`dist/_headers` compounded it with a blanket `/assets/*` immutable rule keyed on
the same false assumption.

Reproducer on merged main:

```bash
bun -e 'import {cacheControlFor} from "./src/deploy/cache-policy.ts";
        console.log(cacheControlFor("/assets/chunk-vendor-shared.js"))'
# -> public, max-age=31536000, immutable   (wrong)
```

## Goal

Immutability must be a **fact read from the build**, never a guess from a name:

1. **Build-derived immutable set.** `src/deploy/build-manifest.ts` reads
   `dist/.vite/manifest.json` (every entry's `file`, recursively through `imports`,
   plus `css`, plus emitted `.map` siblings) and `dist/assets/manifest.json`
   (`assets[].url`) and returns the exact set of content-addressed URL paths.
   Missing/invalid manifests → empty set (fail safe: revalidate).
2. **Set-authoritative policy.** `cacheControlFor(path, immutable?)` returns
   `immutable` **only** when the set is given and contains the path; an unhashed or
   unknown path revalidates. `/assets/manifest.json` always revalidates.
3. **Narrow fallback matcher.** With no set, `isHashedAsset` accepts only a
   hash-shaped final segment (8+ chars AND contains a digit/underscore, or mixed
   case) so descriptive hyphenated names revalidate while real Vite names
   (`index-BFCQbMoA.js`) stay immutable.
4. **No blanket rule.** `renderHeadersFile(immutable?)` emits `/*` revalidate, `/`
   and `/index.html` no-store, `/assets/manifest.json` revalidate, then one
   exact-path immutable rule per set member. `public/_headers` stays the
   conservative no-set version (a host serving `public/` alone revalidates all).
5. **Post-build emission.** `scripts/gen-headers.mjs --dist` writes
   `dist/_headers` from the manifests after `vite build` (`postbuild`); the
   `prebuild` step keeps writing `public/_headers`.

## Non-goals

- Changing Vite hashing or introducing manual asset hashing. The build already
  content-addresses; this ticket only stops the policy from lying about it.
- A CDN migration. The `_headers` format and the local server stay the contract.
- New runtime/application behaviour. No `src/engine` change.

## Design

```
 dist/.vite/manifest.json ─┐
                           ├─▶ src/deploy/build-manifest.ts ─▶ ReadonlySet<url>
 dist/assets/manifest.json ┘                │
                                            ▼
                            cacheControlFor(path, set?)   ──▶ static-server.ts
                            renderHeadersFile(set?)        ──▶ public/_headers (no set)
                                                               dist/_headers  (set, postbuild)
```

### Invariants

1. `cacheControlFor("/") === cacheControlFor("/index.html") === "no-store"`.
2. With a set, `immutable` ⟺ membership; a hash-looking name absent from the set
   revalidates.
3. Without a set, only a genuinely hash-shaped final segment is immutable;
   `chunk-vendor-shared.js`, `hero-banner-image.png`, `vendor-react-dom.js`,
   `my-component-library.js` all revalidate.
4. `public/_headers` contains no `/assets/*` rule and no `immutable` line.
5. `/assets/manifest.json` is `revalidate` in every branch, even if a broken set
   contains it.
6. Missing/malformed manifests never yield a non-empty or blanket immutable set.

## Test strategy

- `tests/cache-headers.test.ts`: policy truth table, the QA reproducer, the narrow
  matcher, set-membership precedence, `renderHeadersFile(no set)` conservative
  contract, `renderHeadersFile(set)` exact-path rules (no `/assets/*`), build
  manifest parsing + fail-safe, live HTTP over the static server for both the
  no-manifest and manifest-backed roots, and the committed `public/_headers`
  lockstep.
- `scripts/verify-cache-headers.mjs` (CI, after `bun run build`): the real
  production `dist/` — index no-store, every emitted asset (including `.map`)
  immutable, `_headers` revalidate.
- `bunx tsc --noEmit`, `bunx vitest run`, `bun test tests/cache-headers.test.ts`.

## Acceptance (evidence)

- [ ] `docs/evidence/APEX-38-cache.md` records the before/after reproducer and the
      command output for typecheck, vitest, bun test and `verify:headers`.
- [ ] `public/_headers` and a post-build `dist/_headers` are attached verbatim.
- [ ] A merged bug fix commit on `fix/APEX-38-…` (never `main`), `Refs: APEX-38`.
- [ ] `docs/RELEASING.md` explains manifest-derived immutability and the removed
      blanket rule.
