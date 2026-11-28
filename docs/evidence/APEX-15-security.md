# APEX-15 — security review

Ticket: CI/CD, static hosting and release pipeline (`2026-Q4-APEX-RALLY-APEX-05`)
Security seat: security · Surface: CI workflows, static-serving scripts, cache policy.

## Threat model for this change

The ticket adds CI workflows and a static file server; it ships no new runtime code
to the game. The relevant risks are (a) CI privilege/secret exposure, (b) path
traversal / arbitrary file read in the local static server, (c) serving attacker- or
stale-controlled content, and (d) supply-chain additions.

### 1. CI privilege & secrets — PASS

- `preview.yml` requests `contents: write` (push the preview to `gh-pages`) and
  `pull-requests: write` (comment the URL). It uses **only** the default
  `GITHUB_TOKEN`, scoped to the run; no repository or cloud secrets are referenced.
- `permissions:` is declared explicitly (deny-by-default improvement over inheriting
  the repo default). No `pull_request_target` (which would expose secrets to fork
  PRs) is used — the workflow triggers on `pull_request`.
- `assets-budget.yml` requests no write permissions.
- No new third-party action beyond `rossjrw/pr-preview-action@v1`, which runs on a
  standard `GITHUB_TOKEN`. (Pinning to a commit SHA would be a future hardening step.)
- The preview build checks out `github.event.pull_request.head.sha` and runs trusted
  repo scripts; it does not execute arbitrary PR-authored shell beyond the repo's own
  `package.json` scripts, which are reviewed as code.

### 2. Path traversal in the static server — PASS

`src/deploy/static-server.ts` resolves the request path with `normalize(join(root,
path))` and rejects anything that escapes the root
(`filePath !== inroot && !filePath.startsWith(inroot + sep)` → 403). Directory
requests resolve to `index.html`. Unknown files 404 with `no-store`. This server is
used for local preview and tests, not exposed to the internet.

### 3. Content correctness / cache poisoning — PASS

- The entry document is `no-store`, so a stale or rollback artifact can never pin a
  client to an old bundle.
- Only content-addressed files (hash in the path, under `/assets/`) are cached
  immutably; a byte change changes the URL, which is precisely what removes the
  stale-cache class of bug. An unhashed file is never cached immutably.
- The header value is a fixed constant chosen by `cacheControlFor`; the path is never
  interpolated into the header, so there is no header-injection vector.

### 4. Supply chain — PASS

- No new dependencies. `scripts/*` use only `node:*` built-ins and `playwright`
  (already a devDependency). `bun install --frozen-lockfile` is used in CI.
- No remote code fetched at runtime or build time; the CDN contract is a static
  `_headers` file.

### 5. Data exposure — PASS

The built bundle is the game itself; no secrets or environment values are embedded
(the app takes no build-time secrets). `_headers` and the build manifest are public
by design.

## Verdict

**PASS — no blocking security findings.** Recommended follow-ups (non-blocking): pin
`rossjrw/pr-preview-action` to a commit SHA, and keep the local static server
bound to `127.0.0.1` (it is).

Evidence: `docs/evidence/APEX-15-typecheck.txt`, `docs/evidence/APEX-15-tests.txt`,
`docs/evidence/APEX-15-cache-headers.txt`, `docs/evidence/APEX-15-preview.txt`.
