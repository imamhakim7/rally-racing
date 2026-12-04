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
bun run perf:smoke       # required gate: deterministic simulation frame budget (#APEX-16)
bun run frame:check      # required gate: in-game frame-budget policy + adaptive quality (#APEX-13)
bun run test:e2e         # required gate: core journey in Chromium; needs `bun run build` first
bun run test:player-car  # required gate: default route exposes a drivable car (#APEX-49); needs `bun run build` first
bun run frame:e2e        # required gate: overlay + adaptive step-down on the built bundle (#APEX-13)
bun run serve:dist       # preview the built bundle locally with the cache policy applied
```

A merge to `main` **is** the release event: `pages.yml` builds the game and
publishes `dist/` to the **root of the `gh-pages` branch**, which is the one GitHub
Pages source, so <https://imamhakim7.github.io/rally-racing/> always serves what
`main` contains (#APEX-24). Every pull request gets a throwaway preview at
`<pages-url>/pr-preview/pr-<number>/`, published to the **same branch** under
`pr-preview/` (`preview.yml`). One branch, two writers, disjoint paths: the root
publish preserves `pr-preview/`, and closing a PR removes only its own directory.

## Pipeline

| Workflow | Trigger | Gate |
| --- | --- | --- |
| `assets-budget.yml` | every push + PR | `typecheck`, unit tests, asset budget (`assets:check`), `build`, and the **cache contract** (`verify:headers`) |
| `smoke.yml` | every push + PR | Playwright boot/WebGL smoke (Chromium/Firefox/WebKit) + entry-point wiring (#APEX-14, #APEX-26) |
| `e2e.yml` | every push + PR | core player journey (`test:e2e`) + drivable-car gate (`test:player-car`) (#APEX-16, #APEX-49) + deterministic frame-budget performance smoke (`perf:smoke`) (#APEX-16) + in-game frame-budget policy/overlay (`frame:check`, `frame:e2e`) (#APEX-13) |
| `preview.yml` | PR opened/synced/reopened/closed | per-PR preview build + URL comment, removed when the PR closes |
| `pages.yml` | push to `main` / manual | production build → `gh-pages` root (the Pages source) |

A red gate blocks the merge. Only the merge gate can reach production; previews are
disposable and are never promoted.

## Build artifacts & hashing

`bun run build` emits, into `dist/`:

| Path | Cached? | Why |
| --- | --- | --- |
| `index.html` | **never** (`no-store`) | names the current bundle; a stale copy would pin a player to an old build |
| `assets/<name>-<hash>.js` (+ `.map`) | **immutable** (1 year) | recorded content-addressed in the build manifest: a changed byte changes the URL |
| `assets/manifest.json` | **revalidate** (`max-age=0`) | the mutable index of the current hashed names; caching it forever would pin a player to an old bundle |
| `_headers` | n/a | the header contract for a CDN that honours it |
| `.vite/manifest.json` | n/a | build manifest; the immutable set is read from it, not guessed from names |

The asset pipeline (#APEX-6) emits its runtime bundles the same way
(`name.<sha256[:8]>.<ext>`, listed in `assets/manifest.json`), which is why one
policy covers both.

## Cache contract

Single source of truth: **`src/deploy/cache-policy.ts`**. It is applied by:

- the generated **`public/_headers`** (copied to `dist/_headers`) — the Cloudflare
  Pages / Netlify format; and
- **`scripts/serve-static.mjs`**, the local preview server, which is also what the
  cache test and `verify:headers` boot.

Immutability is **read from the build, never inferred from a name** (#APEX-38).
`src/deploy/build-manifest.ts` reads `dist/.vite/manifest.json` (every entry's
file, recursively through imports, plus CSS, plus emitted `.map` siblings) and
`dist/assets/manifest.json` (`assets[].url`) and returns the exact set of
content-addressed URL paths. Only those paths are immutable; everything else
revalidates. A missing or malformed manifest yields an empty set, so the failure
mode is "revalidate", never "cache stale for a year".

| Path | `Cache-Control` |
| --- | --- |
| `/`, `/index.html`, any `*.html` | `no-store` |
| a path listed in the build manifest | `public, max-age=31536000, immutable` |
| `/assets/manifest.json` | `public, max-age=0, must-revalidate` |
| everything else | `public, max-age=0, must-revalidate` |

`renderHeadersFile()` deliberately emits **no blanket `/assets/*` rule**: keying a
whole directory on the assumption that everything in it is content-addressed is
exactly the bug #APEX-38 fixed. After a build, `gen:headers --dist` emits one
exact-path immutable rule per manifest member into `dist/_headers`. The committed
`public/_headers` is the **conservative** no-manifest version — a host that serves
`public/` alone revalidates every asset rather than risk caching one stale.

`public/_headers` is generated, never hand-edited. `gen:headers` runs in
`prebuild`; `gen:headers --dist` runs in `postbuild` (both via `bun run build`).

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

## End-to-end & performance smoke (#APEX-16)

Two required gates in `e2e.yml` protect the epic's core journey and frame budget:

- **Core journey** (`bun run test:e2e`, `e2e/core-journey.mjs`): boots the built
  bundle in headless Chromium and drives boot → stage select → race → finish →
  results → retry with real DOM clicks and keyboard input. It fails on any uncaught
  page/console error or missing transition and records a Playwright trace + the
  results screenshot. Run it after `bun run build`.
- **Performance smoke** (`bun run perf:smoke`, `scripts/perf-smoke.ts`): times every
  fixed simulation step of the seeded #APEX-9 harness on each stage and fails when the
  p95 step cost exceeds the frame budget (`src/engine/frame-budget.ts`, half of the
  60 fps frame). It is deterministic — no GPU, network or wall clock in the
  simulation — so the gate does not chase noise.

```bash
bun run build && bun run test:e2e   # -> docs/evidence/APEX-16-{e2e.json,results.png,trace.zip}
bun run perf:smoke                  # -> docs/evidence/APEX-16-perf-smoke.{json,txt}
```

The journey runs on Chromium/software WebGL only; the cross-engine compatibility
matrix stays with `smoke.yml` (#APEX-14/#APEX-26). The 60 fps *product* target is
measured on real hardware; the CI gate covers the deterministic simulation budget.

### Drivable-car gate (#APEX-49)

The core journey crosses gates with the interim keyboard harness, so it can stay
green while the default route boots **no car at all** — which is exactly what
reached production when several integration tickets were cancelled (#APEX-1/
#APEX-20/#APEX-22/#APEX-23/#APEX-25). `e2e/player-car-gate.mjs` (`bun run
test:player-car`, the `player-car` job in `e2e.yml`) closes that hole on the built
bundle:

- `window.apexStage.player` exists, its `mesh` is in the stage scene, and the car
  is on the road;
- holding `W` moves the car's world position ≥ 3 m through the shipped fixed
  `Vehicle` step;
- the car is driven across at least one in-world gate (`player.progress` past the
  gate's `t`, still inside the corridor).

```bash
bun run build && bun run test:player-car            # -> docs/evidence/APEX-49-gate.json
bun run build && bun run test:player-car -- --stub-car  # negative control: must FAIL -> APEX-49-gate-stub.json
```

The `--stub-car` run replaces the player handles with `null` and must exit
non-zero — the recorded proof that the gate fails when the car boot is dropped.
The job is required, so branch-protection must list `player-car` beside `journey`
(GitHub → Settings → Branches); that list is a repository setting, not a file.

### In-game frame budget and adaptive quality (#APEX-13)

The shipped game reports the same `FrameStats` the CI gate asserts and spends the
budget when the hardware cannot hold it:

- **Overlay** (`?perf=1` or `F3`, `src/ui/frameOverlay.ts`): p50/p95 frame time,
  the effective 60 fps budget (target + 1 ms vsync tolerance), over-budget and
  spike counts (over 2× budget, max 1% of frames), the active preset, and the
  renderer's draw calls, triangles and geometry/texture counts. Hidden by default.
- **Governor** (`src/engine/frame-monitor.ts`): two consecutive over-budget
  windows step `high → medium → low` and apply the renderer's mutable preset
  fields (pixel-ratio cap + shadow mode). It never steps back up automatically;
  stalls/invalid samples carry no evidence.
- **Gates:** `frame:check` is the deterministic policy probe; `frame:e2e` boots
  the bundle, proves the overlay reports real stats, and drives sustained
  over-budget frames until the real renderer reaches `low`.
  `docs/evidence/APEX-13-{frame-budget.json,overlay.png}` are artifacts.

## Pull-request previews

`preview.yml` builds the PR head, runs the cheap gates, and publishes `dist/` to
`gh-pages` under `pr-preview/pr-<n>/`, commenting the live URL on the PR. It closes
by removing the preview directory and its comment.

- **One Pages source: Settings → Pages → Deploy from a branch: `gh-pages` /(root).**
  `pages.yml` owns the root and `preview.yml` owns `pr-preview/` on that same branch.
  Neither workflow uses `actions/deploy-pages`: that mode makes Pages serve an
  Actions artifact and **ignore the branch**, which is why every preview URL used to
  404 while the production root stayed 200. This is a repository setting; it is the
  hosting model, not a code toggle.
- **One writer implementation: `scripts/publish-pages.sh`.** Both workflows call it
  (`root dist`, `preview <n> dist`, `remove-preview <n>`). It replaces only the
  caller's paths (a root publish preserves `pr-preview/`; a preview publish preserves
  the root and the other previews), writes `.nojekyll` so the legacy Pages build does
  not run Jekyll, and pushes **without `--force`**, retrying from the branch's new tip
  if the other workflow landed first. The third-party preview action is gone: it
  force-pushed a stale checkout, which rewound `gh-pages` and removed the root
  production is served from. A stale force push is data loss, not a deploy.
- Both workflows verify the **live** URL (`curl` until HTTP 200) and fail if Pages
  does not serve it, so a preview can never be "green" while 404ing.
- No new secrets: it uses the default `GITHUB_TOKEN`.

### Enabling the preview without downtime (bootstrap)

Switching the source while `gh-pages` has no root would 404 production, so order
matters:

1. Publish the current `main` build to the `gh-pages` root first (preserving
   `pr-preview/`). `pages.yml` does this once the new workflow is on `main`; for the
   first switch, do it from a checkout of `main`:
   `bun run build && bash scripts/publish-pages.sh root dist`.
2. Switch Settings → Pages to **Deploy from a branch: `gh-pages` /(root)**.
3. Verify both live URLs (never a local server):

   ```bash
   bun run verify:preview --url https://imamhakim7.github.io/rally-racing/
   bun run verify:preview --url https://imamhakim7.github.io/rally-racing/pr-preview/pr-<n>/
   ```

   Each writes `docs/evidence/APEX-15-preview.txt` with the real HTTP status, the
   served hashed asset and the cache headers the host sent, plus a boot screenshot.

Local equivalent (`dist/` served with the cache policy):

```bash
bun run build && bun run serve:dist   # http://127.0.0.1:4174
```

## Production release

1. Merge to `main` (squash). This is the release.
2. `pages.yml` runs `bun install --frozen-lockfile && bun run build` and publishes
   `dist/` to the `gh-pages` root (`rsync --delete`, `pr-preview/` excluded).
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

- [ ] Required checks green on the PR (assets-budget, smoke, e2e, preview).
- [ ] `bun run verify:headers` green; `docs/evidence/APEX-15-cache-headers.txt` attached.
- [ ] `bun run test:e2e` green; `docs/evidence/APEX-16-{e2e.json,results.png,trace.zip}` attached.
- [ ] `bun run test:player-car` green; `docs/evidence/APEX-49-gate.json` attached (and the `--stub-car` control fails).
- [ ] `bun run perf:smoke` green; `docs/evidence/APEX-16-perf-smoke.{json,txt}` attached.
- [ ] `bun run frame:check` and `bun run frame:e2e` green; `docs/evidence/APEX-13-frame-budget.json` attached.
- [ ] Preview URL booted and looks correct.
- [ ] `pages.yml` green after merge; production URL serves the new bundle.
- [ ] Evidence attached to the ticket; board moved with a note.
