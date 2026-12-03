# APEX-39 — `waitForFunction` declares a timeout it never uses

Epic: `2026-Q4-APEX-RALLY-APEX-05` — Performance, Compatibility & Delivery.

Related: **#APEX-16** (the e2e/perf gate whose QA gate found this — a
non-blocking finding), **#APEX-34** (the same call shape had just been copied
into the audio probe; fixed here once, for every surface).

## Problem

Playwright's signature is

```ts
page.waitForFunction(pageFunction, arg?, options?)
```

The **arg** is second and the **options** third. Every call in this repo that
wanted a timeout wrote it as the second argument:

```js
await page.waitForFunction(() => Boolean(window.apexStage?.app), { timeout: 15_000 });
```

So the options object was passed as the predicate argument — Playwright accepted
it silently — and the declared timeout was dropped in favour of the 30s default.
A guard that says "15 seconds" waited 30, and nothing warned.

Reproduced by the QA gate on merged `99deeb5`:

```bash
bun -e '…page.waitForFunction(() => false, {timeout:1500})…'
# TimeoutError: Timeout 30000ms exceeded   (after ≈30s, not 1.5s)
```

It is not a pass/fail bug on a green CI run, which is exactly why it survives: a
broken wait still returns *eventually*, so the only symptom is the budget the
author thought they had. It also hides a real regression — a page that takes 20s
to boot passes a 15s guard.

The class had many members, because the broken shape had been copy-pasted from
probe to probe: `e2e/core-journey.mjs` (the journey gate) plus the browser smoke,
preview, screenshot, playtest and QA probes, 26 call sites across 13 files.

## Goal

1. **One implementation.** `e2e/wait.ts` exports
   `waitForFunction(page, pageFunction, timeoutMs = 15_000, arg?)`, which always
   calls `page.waitForFunction(fn, arg, { timeout })`.
2. **Every surface uses it.** All 26 call sites now import the module — scripts as
   `../e2e/wait.ts`, the journey as `./wait.ts`. Local `waitForPhase` /
   `waitMenuHome` wrappers stay (they carry surface meaning) but delegate.
3. **The bug cannot come back quietly.** `tests/wait-for-function.test.ts`:
   - executes the helper and asserts the options land in the **third** slot, with
     and without a predicate argument;
   - refuses a missing/zero/NaN/Infinity timeout;
   - scans `e2e/` + `scripts/` and **fails if any file calls
     `.waitForFunction(` outside `e2e/wait.ts`** — a new probe that re-types the
     predicate fails the suite instead of waiting 30s in CI.

## Verification

Run on the built bundle in Chromium (runtime container, `xvfb-run`):

| gate | command | result |
| --- | --- | --- |
| journey | `bun run test:e2e` | `ok: true`, `problems: []` |
| audio | `bun run smoke:audio` | `ok: true`, `decodes: 4`, `activeVoices: 4`, `mixDriven: true` |
| menus/tutorial | `bun scripts/screenshot-menu.mjs` | `APEX-11 menu evidence: OK` (exercises `waitMenuHome` + `waitTutorialIndex`) |
| unit | `bunx vitest run` | 60 files / 464 tests |
| types | `bunx tsc --noEmit` | clean |

Teeth check: restoring the old two-argument call in one script makes the scan
test fail (`4 passed` → `1 failed | 3 passed`).

## Notes

- The helper lives in `e2e/` because `e2e/serve-dist.mjs` is already the shared
  harness for the `.mjs` probes; Bun loads the `.ts` directly, and the file is
  typechecked because the unit test imports it.
- `node` in the agent image is a Bun shim that **ignores `--check` and executes
  the file**, so "syntax check" by `node --check` actually runs the probe. Parse
  checks here use `bun build --no-bundle <file>`.
