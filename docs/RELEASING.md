# Release runbook — Apex Rally

How Apex Rally is built, gated, previewed and shipped. Keep this in lockstep with
`.github/workflows/*` and `src/deploy/cache-policy.ts` (#APEX-15); if the pipeline
changes, change this document in the same pull request.

## TL;DR

```bash
bun install --frozen-lockfile
bun run typecheck        # required gate
bun run test             # required gate (Vitest, headless)
bun run build            # prebuild runs gen:stages + gen:headers, then tsc + vite build
bun run verify:headers   # required gate: asserts the cache contract on dist/
bun run serve:dist       # preview the built bundle locally with the cache policy applied
```

A merge to `main` **is** the release event: `pages.yml` builds and deploys the game
to <https://imamhakim7.github.io/rally-racing/> (#APEX-24). Every pull request gets a
throwaway preview at `<pages-url>/pr-preview/pr-<number>/` (`preview.yml`).

## Pipeline

| Workflow | Trigger | Gate |
| --- | --- | --- |
| `assets-budget.yml` | every push + PR | `typecheck`, unit tests, asset budget (`assets:check`), `build`, and the **cache contract** (`verify:headers`) |
| `smoke.yml` | every push + PR | Playwright boot/WebGL smoke (Chromium/Firefox/WebKit) + entry-point wiring (#APEX-14, #APEX-26) |
| `preview.yml` | PR opened/synced/reopened/closed | per-PR preview build + URL comment, removed when the PR closes |
| `pages.yml` | push to `main` / manual | production build → GitHub Pages |

A red gate blocks the merge. Only the merge gate can reach production; previews are
disposable and are never promoted.

## Build artifacts & hashing

`bun run build` emits, into `dist/`:

| Path | Cached? | Why |
| --- | --- | --- |
| `index.html` | **never** (`no-store`) | names the current bundle; a stale copy would pin a player to an old build |
| `assets/<name>-<hash>.js` (+ `.map`) | **immutable** (1 year) | content-addressed: a changed byte changes the URL |
| `_headers` | n/a | the header contract for a CDN that honours it |
| `.vite/manifest.json` | n/a | build manifest; lets the cache gate enumerate the real emitted names |

The asset pipeline (#APEX-6) emits its runtime bundles the same way
(`name.<sha256[:8]>.<ext>`), which is why one policy covers both.

## Cache contract

Single source of truth: **`src/deploy/cache-policy.ts`**. It is applied by:

- the generated **`public/_headers`** (copied to `dist/_headers`) — the Cloudflare
  Pages / Netlify format; and
- **`scripts/serve-static.mjs`**, the local preview server, which is also what the
  cache test and `verify:headers` boot.

| Path | `Cache-Control` |
| --- | --- |
| `/`, `/index.html`, any `*.html` | `no-store` |
| `/assets/**` with a content hash | `public, max-age=31536000, immutable` |
| everything else | `public, max-age=0, must-revalidate` |

Verify it (also runs in CI):

```bash
bun run build && bun run verify:headers
# -> docs/evidence/APEX-15-cache-headers.txt
```

The unit test `tests/cache-headers.test.ts` additionally asserts the policy truth
table and makes real HTTP requests to the static server.

### Hosting caveat

GitHub Pages serves its own HTML cache TTL and **ignores `_headers`**. That is fine
for the current interim host (#APEX-24), but the epic's cache-correct release target
is a CDN that honours `_headers` (Cloudflare Pages / Netlify). To move: point the
host at `dist/` (the `_headers` file is already emitted) and the table above takes
effect with no further change. The app is provider-neutral (relative `base`), so the
same artifact serves under any path.

## Pull-request previews

`preview.yml` builds the PR head, runs the cheap gates, and publishes `dist/` to
`gh-pages` under `pr-preview/pr-<n>/` via `rossjrw/pr-preview-action`, commenting the
URL on the PR. It closes by removing the preview directory.

- Requires the one-time repo setting **Settings → Pages → Deploy from a branch:
  `gh-pages` /(root)**. Without it the preview URLs are not served (Pages is instead
  fed by the Actions artifact in `pages.yml`). This is a repository setting, not a
  code change; record it when enabling previews.
- No new secrets: it uses the default `GITHUB_TOKEN`.

Local equivalent:

```bash
bun run build && bun run serve:dist   # http://127.0.0.1:4174
```

## Production release

1. Merge to `main` (squash). This is the release.
2. `pages.yml` runs `bun install --frozen-lockfile && bun run build` and deploys
   `dist/` to GitHub Pages.
3. Confirm the run is green and the site boots:
   <https://imamhakim7.github.io/rally-racing/>.

Manual (break-glass) dispatch: **Actions → pages → Run workflow** on `main`.

## Rollback

Static hosting has no migration to reverse:

1. **Revert the offending commit on `main`** and let `pages.yml` redeploy, or
2. re-run `pages.yml` on the last green `main` SHA (Actions → pages → Run workflow),
   or
3. for an urgent hotfix, `git revert <sha> && git push origin main`.

Because the index is `no-store` and assets are content-addressed, a redeploy takes
effect immediately: clients re-fetch the new index and request the new hashed bundle;
the old bundle URL is simply no longer referenced. No cache purge is required on a
CDN that honours the contract.

## Release checklist

- [ ] Required checks green on the PR (assets-budget, smoke, preview).
- [ ] `bun run verify:headers` green; `docs/evidence/APEX-15-cache-headers.txt` attached.
- [ ] Preview URL booted and looks correct.
- [ ] `pages.yml` green after merge; production URL serves the new bundle.
- [ ] Evidence attached to the ticket; board moved with a note.
