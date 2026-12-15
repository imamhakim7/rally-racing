# APEX-84 verification

Ticket: **#APEX-84** — Replace placeholder game assets with correctly licensed
third-party assets. Openspec: [`docs/openspecs/APEX-84.md`](../openspecs/APEX-84.md).
Branch: `chore/APEX-84-replace-placeholder-game-assets-with`.

## Verdict per acceptance criterion

| AC | Verdict | Evidence |
| --- | --- | --- |
| **AC1** — every third-party source registered with provenance | **PASS** | `docs/assets/third-party-assets.json` registers `tarmac` + `tarmac-normal` (Poly Haven, CC0-1.0, Rob Tuytel, 2026-12-12) with downloaded + committed SHA-256; `assets/source/` is fully accounted for (2 registered + 27 first-party generated). `docs/evidence/APEX-84-licenses.txt`, `APEX-84-source-hashes.txt`. |
| **AC2** — vetted shortlist + approval note | **PASS** | `docs/assets/third-party-assets.md`: 2–3 candidates per category (hero car, surfaces/sky, UI art, audio), each with source URL, licence id **and** URL (`creativecommons.org/publicdomain/zero/1.0/` on every row), attribution requirement and fit note; PM + Tech Lead approval note names the approved import and deferred candidates. |
| **AC3** — licence gate fails closed | **PASS** | `tests/third-party-assets.test.ts` (14 tests) pins the negative classes: non-allowlisted licence, allowlisted id with a mismatched licence URL, missing attribution, unapproved host, hash mismatch, unregistered file — including a `.txt` file the pipeline would not build (plus missing/duplicate/generated-overlap). `bun run assets:licenses` exits 0 on the committed register and exits 1, naming `notes.txt`, when an unregistered non-asset file is added (`APEX-84-licenses-negative.txt`). |
| **AC4** — approved replacement ships; budgets green | **PASS** | `bun run assets:build` → `assets: 29 files, 87 580 B total (budget=PASS load=PASS)`, p50 1497.5 ms / p95 1556.5 ms (budgets unchanged). Manifest ships `tarmac`/`tarmac-normal` as KTX2. Browser capture: `APEX-84-after-*.png` + `APEX-84-after.json` (all six stages, `groundTextures` applied, no page errors) vs `APEX-84-before-*.png` (generated tarmac on the base commit). |
| **AC5** — notices + CI | **PASS** | `THIRD-PARTY-NOTICES.md` matches `renderNotices(register)` (drift-checked by the gate + test); `.github/workflows/assets-budget.yml` runs `bun run assets:licenses` before the build. |

## Commands actually run

```text
bun run typecheck        # EXIT=0        docs/evidence/APEX-84-typecheck.txt
bun run test             # 96 files, 752 passed  docs/evidence/APEX-84-tests.txt
bun run assets:licenses  # PASS — 29 sources accounted (2 third-party, 27 generated)
bun run assets:build     # PASS — 87 580 B, p50 1497.5 ms, p95 1556.5 ms
bun run assets:check     # PASS — 87 580 B, p95 1556.5 ms on the built manifest
bun run assets:import    # re-downloaded both sources; derived hashes reproduced
bun run build            # EXIT=0 (tsc + vite + headers)
bun scripts/screenshot-assets.mjs --label=apex84-after   # ok, problems: []
bun scripts/screenshot-assets.mjs --label=apex84-before  # generated-tarmac baseline
```

## What changed

- `assets/source/tarmac.jpg`, `assets/source/tarmac-normal.jpg` — CC0 Poly Haven
  *Asphalt 02* (diffuse + glTF normal), downscaled to the pack's 128² tarmac
  resolution. `tarmac.png`/`tarmac-normal.png` (generated) are removed.
- `src/assets/hero.ts` — the generator no longer writes the tarmac pair; all other
  generated sources are byte-identical (`tests/third-party-assets.test.ts`).
- `src/assets/sample.ts` — exports `buildSampleAssets()` (names/bytes for the
  provenance gate) and only writes when run directly.
- `src/assets/licenses.ts` — pure register validator + notices renderer.
- `scripts/check-asset-licenses.ts`, `scripts/import-third-party-assets.ts`,
  `bun run assets:licenses` / `assets:import`.
- `docs/assets/third-party-assets.{json,md}`, `THIRD-PARTY-NOTICES.md`,
  openspec + epic-architecture + asset-pipeline docs, CI step.
- `tests/third-party-assets.test.ts`; `tests/optimize.test.ts` fixture moves from
  the removed `tarmac.png` to `grass.png`.

## Rework (code review of PR #78)

The review requested changes; all addressed on the same branch:

- Removed the out-of-scope `bin/` platform SDLC/deploy helpers (8 files) that the
  squash had swept into the PR, and added `/bin/` to `.gitignore` so a copied
  helper can never be committed again.
- `src/assets/licenses.ts` now requires an allowlisted licence's `url` to **equal**
  the allowlist entry (not just be https); new negative test pins it.
- `scripts/import-third-party-assets.ts` refuses a register `file` containing a
  path separator or `..` before writing anything to `assets/source/`.
- `docs/openspecs/APEX-84.md` AC4 wording fixed: the manifest ships KTX2 entries
  whose committed source bytes match the register's `derivedSha256` (previously
  "with the registered hashes", which misnamed the KTX2 content hash).

### Second review cycle (R1/R2)

- `docs/assets/third-party-assets.md` now carries the licence URL on **every**
  shortlist row (AC2), not just the licence id.
- `src/assets/licenses.ts` coverage is no longer an extension allowlist: every
  file in `assets/source/` must be either first-party generated or registered, so
  a `.txt` or other unknown-extension file can no longer bypass the gate (AC3).
  The gate's PASS line reports the accounted count, not the raw directory listing.
- `tests/third-party-assets.test.ts` adds the unknown-extension regression (14
  tests) and `docs/evidence/APEX-84-licenses-negative.txt` records the probe.
  `APEX-84-tests.txt` / `APEX-84-licenses.txt` refreshed.

## Budget note

`docs/assets/budgets.json` is untouched. The imported pair adds 2 598 B to the
shipped manifest (87 580 B vs 84 982 B), so the Slow-4G p50 gate passes with
~2.5 ms headroom. Any further texture import needs its own budget analysis; the
shortlist marks the remaining categories as follow-ups for that reason.
