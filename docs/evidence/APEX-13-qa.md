# APEX-13 — QA verification (gate run)

Ticket: **Frame-budget instrumentation and 60fps optimisation** (`2026-Q4-APEX-RALLY-APEX-05`, Performance, Compatibility & Delivery)
QA seat: `qa` · Environment: this worktree, Bun 1.4.4, Chromium (Playwright 1.65.1, **SwiftShader** WebGL2), no GPU.
Branch under test: `feat/APEX-13-frame-budget-instrumentation-and-60fps` @ `f172c98`.
Branch state: **already merged — `HEAD` == `origin/main` (`f172c98`)**; ticket PRs **#44** and **#47** both `merged`,
no open PR for this ticket. There is no open PR to review; the merged tip is what was verified.

Acceptance comes from the ticket's `fields` and is elaborated by the binding
[openspec `docs/openspecs/APEX-13.md`](openspecs/APEX-13.md) §Acceptance criteria (AC1–AC6).

## Per-criterion verdict

| # | Criterion | Verdict | Evidence |
| --- | --- | --- | --- |
| — | **Median frame time under 16.6 ms (mid-tier) / 33 ms (entry phone) on representative stages** | **PASS (deterministic gate) — hardware certification out of scope** | `bun run perf:smoke` on all six shipped stages: worst p95 **0.024 ms** vs the **8.333 ms** simulation budget (half the 60 fps frame), 9,459 steps, `deterministic: true`, 0 spikes (`APEX-13-qa-perf-smoke.txt`). The in-game budget is `1000/60 + 1 ms` and is asserted from the built bundle (`APEX-13-qa-frame-e2e.txt`, `APEX-13-qa-browser.txt`). Per the openspec §Non-goals/AC6, a real-GPU 60/30 fps measurement is explicitly **not** this ticket's deliverable; CI renders with software WebGL. |
| — | **Draw calls and triangles under budget** | **PASS** | Static stage budget enforced fail-closed by `buildStageWorld`: independent reproduction of `checkNatureBudget` for all six stages — worst `alpine-forest` **15,642 tris / 4 draws** vs **16,000 / 4** budget; all six `ok` (`APEX-13-qa-independent.txt`). Live observable present and non-zero in the built bundle (`data-draw-calls`, `data-triangles`; `APEX-13-qa-browser.txt`). |
| — | **No GC-induced frame spikes above budget** | **PASS** | `FrameStats.spikes`/`spikeRatio` (frames > **2×** effective budget) + the single `withinSpikeBudget` 1 % predicate. `bun run frame:check` proves the exact blind spot: p95 inside budget with a 3 % tail is `ok` but fails the spike bound; exactly 1 % passes, 1.1 % fails. `perf:smoke` fails a stage above 1 % spikes. The built bundle counts a forced 60 ms tail (`spikes 120/120`, state `over`) (`APEX-13-qa-frame-check.txt`, `APEX-13-qa-frame-e2e.txt`, `APEX-13-qa-independent.txt`). |
| — | **Stats overlay reports fps, frame time, draw calls and memory** | **PASS** | Built bundle, independent browser probe: overlay hidden by default, shown by `?perf=1`, toggled by `F3`; text carries `fps`, `p50`/`p95` frame time, `calls`, `tris`, `geo`/`tex`, spike count/ratio and preset; live counters non-zero at both a 1920×1080 and a 390×844 (entry-phone) viewport, with overlay == body == canvas == monitor preset (`APEX-13-qa-browser.txt`). |

## openspec AC1–AC6 (the ticket's own elaboration)

| AC | Verdict | Evidence |
| --- | --- | --- |
| AC1 instrumentation (overlay contents, hidden by default, no per-frame churn, `window.apexFrameBudget`) | **PASS** | `APEX-13-qa-browser.txt`; `frame:check` "overlay projection"; text written only on a closed window (`applyFrameBudget` string-compares). |
| AC2 one statistics pipeline (`summarizeFrames` only) | **PASS** | Independent scan: no second frame percentile and no second `FrameStats.ok` writer outside `frame-budget.ts` (`APEX-13-qa-independent.txt`); monitor stats deep-equal `summarizeFrames`. |
| AC3 adaptive step-down (2 consecutive windows, one level, `low` terminal, reset on good window, no degrade on one/empty/invalid/stall) | **PASS** | Independent boundary probe: 1 window keeps `high`; a good window resets the counter; 2 consecutive → `medium`; next pair → `low`; `low` terminal; invalid/stall never closes a window (`APEX-13-qa-independent.txt`). Real renderer driven `high → low` in Chromium (`APEX-13-qa-browser.txt`, `APEX-13-qa-frame-e2e.txt`). |
| AC4 one quality writer (`applyRuntimeQuality`; only mutable fields) | **PASS** | Independent stub probe: pixel-ratio cap 2/1.5/1, shadow enable/type per preset, `needsUpdate` set, never above `devicePixelRatio`; no `antialias` on the mutable target (`APEX-13-qa-independent.txt`). |
| AC5 evidence and gates | **PASS** | `typecheck` exit 0; `test` 67 files / **537 passed, 2 skipped**; `build` exit 0; `perf:smoke` exit 0; `frame:check` 12/12; `frame:e2e` all 17 checks true, 0 page errors (`APEX-13-qa-*.txt`). |
| AC6 the tail is bounded, not inferred | **PASS** | See spike criterion above. |

## Independent checks (not the shipped suite)

- **Policy/boundary probe** (`APEX-13-qa-independent.txt`) — exercises `percentile`, `summarizeFrames`,
  `FrameMonitor`, `applyRuntimeQuality` and `checkNatureBudget` from source at exact boundaries
  (p95 == budget, exactly 1 % spikes), and scans `src/engine` for a second percentile/`ok`. All pass.
- **Browser probe** (`APEX-13-qa-browser.txt`) — boots the **built `dist/`** in headless Chromium at
  1920×1080 and 390×844 (DPR 3), loads `alpine-forest`, `canyon-sprint`, `mountain-pass`, and checks the
  overlay contract, per-surface preset agreement, live counters, and the adaptive step-down. All pass, 0 page errors.
- **Negative test that did not reproduce**: three initial probe failures were defects in *my* probe
  (a mis-counted window loop, a stub whose setter mutated a copy, and an over-broad percentile scan that
  matched the unrelated asset load-budget). Corrected probe is green — recorded so no false bug is filed.

## Observations & caveats (recorded, not hidden)

1. **Real-hardware numbers are absent by design.** This host has no GPU; Chromium renders through
   SwiftShader, so the browser-measured medians (e.g. 1080p `alpine-forest` p50 ≈ 48 ms) are a
   *software-renderer* number, not a product claim. The ticket's AC1 is enforced as the deterministic
   simulation budget (CI) plus a live in-game observable and adaptive governor; a real mid-tier/entry-phone
   certification remains a hardware measurement (openspec §Non-goals, AC6).
2. **The live frame counter exceeds the *nature* budget because the budget is scoped to the nature layer.**
   The full 1080p frame reports ~23.9k triangles / ~44 draw calls (road, gates, sky, car, HUD, foliage,
   terrain), while `NATURE_BUDGET` (16k / 4) covers foliage + terrain only. The openspec AC1 explicitly
   defines the budget as the static nature budget, with the overlay's `renderer.info.render.triangles`
   as the live observable — so this is by design, not a missed criterion. Flagged for the release owner
   in case a whole-frame budget is wanted later.
3. **Some draws grew to ~44 on the AI-race path at 1080p** (vs 18 on the menu scene). No whole-frame
   draw-call budget exists to compare against; the adaptive governor is the runtime lever.

## Verdict

**QA PASS** on all ticket acceptance criteria (and openspec AC1–AC6), with the real-hardware
certification documented as an explicit non-goal. No defect found; **no bug ticket opened**.

Verification commands (all exit 0):

```
bun run typecheck
bun run test                     # 67 files, 537 passed, 2 skipped
bun run build
bun run perf:smoke               # worst p95 0.024 ms vs 8.333 ms; 0 spikes
bun run frame:check              # 12/12
xvfb-run -a bun run frame:e2e    # all checks true, 0 page errors
bun /tmp/opencode/qa-apex13-independent.ts        # independent policy/budget probe
bun e2e/qa-apex13-browser.mjs   # (temporary) independent built-bundle browser probe
```
