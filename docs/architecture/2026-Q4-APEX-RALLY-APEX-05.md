# Epic architecture — `2026-Q4-APEX-RALLY-APEX-05` Performance, Compatibility & Delivery

Binding design for every ticket under this epic. If a ticket needs to diverge, it
updates this document first, then the code (SDD rule: spec → change → test → validate).

## Goal

60 fps at 1080p on mid-tier hardware, 30 fps on entry phones, graceful WebGL fallback,
and **CI that gates quality and ships to CDN hosting**.

## Principles

1. **Budget first, optimise second.** A frame budget and a load budget are measured, not
   assumed. Instrumentation (#APEX-13) precedes optimisation; the CI performance smoke
   (#APEX-16) fails closed when the budget is exceeded.
2. **Detect, never assume.** The device is probed at boot (`src/engine/capabilities.ts`)
   and a quality preset is chosen from evidence. Unsupported devices degrade to an
   actionable screen, never a black canvas or a thrown error (#APEX-14).
3. **Pure core, port at the edge.** Decision logic (cache policy, budgets, preset choice)
   is plain, deterministic, headless TypeScript with injected platform ports so it is
   unit-tested in Vitest (`environment: "node"`).
4. **Immutable, content-addressed assets.** Every shipped byte that can change is
   addressed by the hash of its contents, so it can be cached forever. The one document
   that names those hashes — the HTML entry point — is never cached.
5. **One CI owner per stage.** Shared surfaces (`.github/workflows/*`, `src/main.ts`,
   `package.json`) have a single owner at a time; parallel tickets rebase rather than
   edit the same file.
6. **Delivery is code.** The build, the deploy, the cache policy and the verification are
   versioned and tested, not clicked together in a dashboard.

## System shape

```
 source ──vite build──▶ dist/
                         ├─ index.html            (unhashed; names the bundle)
                         └─ assets/<name>-<hash>.js  (content-hashed, immutable)

 src/assets pipeline ──▶ assets/dist/<name>.<sha8>.<ext> + manifest.json
                         (content-addressed runtime bundles, #APEX-6)

 cache policy (src/deploy/cache-policy.ts) ──▶ public/_headers (CDN header contract)
                         │                          │
                         └──▶ local static server ──┴──▶ cache-header test / evidence

 .github/workflows ──▶ quality gates (typecheck, unit, browser smoke, budgets)
                   ──▶ pages.yml   : production, on push to main (#APEX-24)
                   ──▶ preview.yml : per-PR preview URL
```

## Interfaces owned by this epic

```ts
// instrumentation (#APEX-13): one sampler feeds the overlay and the governor
interface FrameBudget { targetMs: number; toleranceMs: number }
interface FrameStats { samples: number; mean: number; p50: number; p95: number; max: number;
  overBudget: number; spikes: number; spikeRatio: number; budgetMs: number; ok: boolean }
interface FrameCounters { drawCalls: number; triangles: number; geometries: number; textures: number }
function withinSpikeBudget(stats: FrameStats): boolean  // <= 1% over 2x budget (#APEX-44)
class FrameMonitor { push(frameMs: number): FrameWindow | null } // window: stats + preset + degraded
function applyRuntimeQuality(target: RuntimeQualityTarget, quality: QualityPreset, dpr: number): void

// capability (#APEX-14): detection → verdict → preset
function detectCapabilities(gl: WebGL2RenderingContext): Capabilities
function assessSupport(caps: Capabilities, hints: DeviceHints): SupportAssessment
function resolveQualityPreset(a: SupportAssessment): QualityPreset

// cache policy (#APEX-15): one function decides the Cache-Control for any path
function cacheControlFor(pathname: string): string            // "no-store" | "…, immutable" | revalidate
function renderHeadersFile(): string                          // `_headers` for the CDN
```

## Invariants

1. **The entry document is never cached.** `/` and every `*.html` are `no-store`; a stale
   index must never pin a player to an old bundle.
2. **Hashed assets are immutable.** Any content-hashed file (Vite `name-<hash>.ext` or the
   asset pipeline's `name.<sha8>.<ext>`) is served `public, max-age=31536000, immutable`.
   "Hash in the URL" is the precondition that makes the year-long TTL safe.
3. **Everything else revalidates.** Unhashed, non-index files are `max-age=0,
   must-revalidate` — correct, not merely fast.
4. **One policy, one source.** The `_headers` file emitted for the CDN and the local
   static server both derive from `cacheControlFor`; they cannot drift.
5. **CI gates are required.** A red typecheck, unit suite, browser smoke or asset budget
   blocks the merge. No gate is satisfied by a manual claim.
6. **The performance smoke is deterministic.** It seeds the simulation harness (#APEX-16)
   so a frame-budget assertion is reproducible, not flaky. The in-game overlay (#APEX-13)
   reports the same `FrameStats` on the real frame clock; the CI gate stays deterministic.

## E2E & performance smoke (#APEX-16)

The epic's delivery guard: a browser-level **core journey** gate and a deterministic
**frame-budget** gate. Both are owned by `e2e/core-journey.mjs` and
`scripts/perf-smoke.ts`, wired by `.github/workflows/e2e.yml`; the budget math is the
pure `src/engine/frame-budget.ts`.

```
 dist/ ──▶ e2e/serve-dist.mjs ──▶ core-journey.mjs ──▶ trace + results.png + e2e.json
                                     (boot→select→race→finish→retry)
 seeded stage + seed ──▶ perf-smoke.ts ──▶ summarizeFrames ──▶ perf-smoke.json/txt
```

- **Frame budget = per-frame simulation cost.** `summarizeFrames(samplesMs, budgetMs)`
  returns the epic's `FrameStats`; the gate fails closed when p95 exceeds the 60 fps
  budget (16.667 ms) with margin, and when more than 1% of steps exceed **2×** the
  budget (`withinSpikeBudget`, #APEX-44) — a p95 inside budget does not bound the
  tail. It measures the deterministic simulation, so the verdict is reproducible;
  the real-GPU 60 fps target is a product measurement, not a CI one (#APEX-13's
  overlay reports the same quantity, plus the renderer's draw/memory counters,
  in-game).
- **The journey is the player's path.** Every transition is a real DOM click or key, so a
  UI regression (broken card, stuck countdown, missing results, stale retry clock) fails
  the gate, not just a unit test.
- **Compatibility stays #APEX-14/#APEX-26.** The journey runs on Chromium/SwiftShader for
  determinism; the cross-engine matrix is that ticket's gate.

## In-game frame budget & adaptive quality (#APEX-13)

The product measurement and the spending lever, built on the same summary the CI gate
uses. `src/engine/frame-monitor.ts` samples rendered-frame durations into ~2 s windows
(120 samples), drops stalls/invalid samples, and calls `summarizeFrames` from
`src/engine/frame-budget.ts`; `src/ui/frameOverlay.ts` projects the window
(`?perf=1`/`F3`), and the governor steps `high → medium → low` after two consecutive
over-budget windows. `applyRuntimeQuality` in `src/engine/renderer.ts` is the only writer
of the runtime-mutable preset fields (pixel-ratio cap + shadow mode) and is shared with
the boot path. `antialias`, anisotropy and shadow-map size stay boot-only (context,
texture and light ownership), and quality never steps back up automatically.

## Epic acceptance (inherited by tickets)

- Build, typecheck and unit tests are green and required in CI.
- The production build is content-hashed; the index is served no-store and hashed assets
  immutably (asserted by a test, not by inspection).
- Every pull request gets a live preview URL before merge.
- A release runbook documents build → verify → deploy → rollback.
