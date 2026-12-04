# APEX-13 — Frame-budget instrumentation and 60 fps optimisation

Epic: `2026-Q4-APEX-RALLY-APEX-05` — Performance, Compatibility & Delivery (see the
binding [epic architecture](../architecture/2026-Q4-APEX-RALLY-APEX-05.md)).

Depends on: **#APEX-16** (the deterministic perf smoke and the pure
`FrameStats`/`summarizeFrames` contract this ticket reports in-game), **#APEX-14**
(capability detection → quality preset, including the boot-time pixel-ratio cap),
**#APEX-26** (browser smoke that proves the boot path still runs), and the merged
stage/weather work (#APEX-29) whose foliage and sky are the main draw cost.

## Problem

The epic's goal is 60 fps at 1080p on mid-tier hardware. #APEX-16 measures the
**deterministic simulation** cost in CI, but the product is rendered on a GPU: a
scene can hold the simulation budget and still render under 60 fps, and nothing in
the shipped game reports that. A player has no way to see whether a slow frame is
the simulation, the render resolution, or the shadows; a developer has no in-game
number to compare with the CI report. The epic also names the missing half: the
capability preset is chosen **once at boot** and never adapts, so a mid-tier laptop
that boots at `high` stays at `high` even when its p95 frame time is 25 ms — the
"optimisation" half of #APEX-13 does not exist.

## Goal

One in-game **frame-budget instrument** and one **adaptive quality** lever, both
built on the `FrameStats` the CI gate already uses:

1. **Instrumentation.** A hidden-by-default overlay reports the same timing the
   CI smoke asserts — p50/p95 frame time, the effective budget, over-budget and
   spike counts, the 2x-budget tail ratio — plus the draw calls, **triangles** and
   geometry/texture counts the epic's acceptance criteria name (`triangles` is read
   from `renderer.info.render.triangles`, so the "triangles under budget" criterion
   has a live observable as well as the static stage budget). `?perf=1` (or
   `?debug=1`) shows it at boot; `F3` toggles it; the handle is exposed for
   tooling/evidence.
2. **Adaptive quality (the optimisation).** When the measured p95 exceeds the
   60 fps budget for **two consecutive 2-second windows**, the renderer steps
   down exactly one preset (`high → medium → low`) and applies the runtime-mutable
   settings immediately (pixel-ratio cap + shadow mode). A single noisy window, an
   empty window, or an invalid sample never degrades. The preset never steps back
   up automatically — that is how a governor oscillates.
3. **One implementation.** The overlay and the governor consume the same
   `FrameStats` from `summarizeFrames`; the boot path and the runtime step-down
   apply a preset with the same `applyRuntimeQuality` function.

## Non-goals

- **Certifying 60 fps on real hardware.** CI renders with software WebGL; the
  product target is measured on hardware. This ticket gives the in-game number and
  the lever, it does not replace the deterministic CI gate.
- **Changing `antialias`, `anisotropy` or `shadowMapSize` at runtime.**
  `antialias` is a WebGL **context-creation** attribute, anisotropy belongs to
  texture setup, and shadow-map size belongs to each light (changing it mid-frame
  requires disposing/recreating shadow maps). They stay boot-time preset values and
  are documented as such; the adaptive path only spends the two levers the renderer
  owns.
- **A frame graph, occlusion culling or an LOD system.** Those are separate
  optimisation tickets; the epic requires measurement before optimisation.
- **Auto-upgrading quality.** A governor that steps both ways flickers between
  presets every window; recovery is a reload (or a future explicit control).

## Design

```
 rAF frame ──▶ FrameMonitor.push(frameMs)          src/engine/frame-monitor.ts
                    │  invalid/stall samples dropped (> 1000 ms)
                    │  ring of 120 samples
                    ▼
             summarizeFrames(samples, budgetMs)    src/engine/frame-budget.ts (#APEX-16)
                    │  FrameStats (p50/p95/overBudget/ok)
                    ├──▶ FrameOverlay.update(stats, preset)   src/ui/frameOverlay.ts
                    └──▶ 2 consecutive over-budget windows?
                              yes ──▶ applyRuntimeQuality(renderer, nextPreset, dpr)
                                        src/engine/renderer.ts (also the boot path)
```

### Modules

| Module | Responsibility |
| --- | --- |
| `src/engine/frame-monitor.ts` | `FrameMonitor`: samples frame durations into fixed windows and applies the deterministic degrade policy (`DEGRADE_AFTER_WINDOWS`, `lowerQualityPreset`). Pure, headless. Owns the "what counts as a sample" predicate (finite, `> 0`, `<= 1000 ms`) so the overlay and the governor cannot disagree. |
| `src/engine/frame-budget.ts` | Existing (#APEX-16) `FrameBudget`, `FrameStats`, `effectiveBudgetMs`, `summarizeFrames`. **The only percentile math.** #APEX-13 consumes it; it does not re-implement it. |
| `src/engine/renderer.ts` | `applyRuntimeQuality(target, quality, devicePixelRatio)` — the single runtime-quality writer, called by both `buildRenderer` (boot) and `RendererHandle.setQuality` (adaptation). |
| `src/ui/frameOverlay.ts` | Thin DOM projection: `formatFrameBudget` (pure text), `frameBudgetAttributes` (pure data attributes), `updateFrameBudgetElement`, `mountFrameOverlay` (element + style + visibility). Diagnostics only; hidden from assistive tech. |
| `src/main.ts` | Wires the monitor to one rendered frame, mounts the overlay (`?perf=1`/`F3`), and applies a degraded preset to `app.renderer` + `app.resize()`. Exposes `window.apexFrameBudget`. |
| `scripts/qa-apex13-frame-budget.ts` | The policy probe: exercises the policy sequences (good, sustained over-budget, hysteresis, at-`low`), the stall/invalid sample rules, the 2x-budget spike tail (including a passing p95 with a 3% tail), the overlay's counters, the shared quality writer, and the boot wiring. Exits non-zero on any failure. |
| `e2e/frame-budget.mjs` | The browser gate: boots the built bundle with `?perf=1`, waits for a real `FrameStats` window, proves the overlay and the renderer agree on the preset, then drives 600 over-budget frames through the production sampling path and asserts the real renderer reaches `low`. |
| `tests/frame-monitor.test.ts` | Window/sample/degrade truth table. |
| `tests/frame-overlay.test.ts` | Text + attribute projection, including the over-budget state. |
| `tests/renderer-runtime-quality.test.ts` | `applyRuntimeQuality` for each preset against a stub renderer (pixel ratio, shadows, `needsUpdate`), and that the boot path calls it. |
| `tests/boot-wiring.test.ts` | Pins the `main.ts` seams (monitor, overlay, `setQuality`, `FRAME_BUDGET_MS`) so a rebase cannot silently remove them (#APEX-26 lesson). |

### Interfaces

```ts
// src/engine/frame-monitor.ts
export const FRAME_WINDOW_SAMPLES = 120;      // ~2 s at 60 fps
export const DEGRADE_AFTER_WINDOWS = 2;       // consecutive over-budget windows
export const FRAME_SAMPLE_STALL_MS = 1000;    // backgrounded tab / breakpoint
export const QUALITY_STEPS: readonly QualityPresetId[]; // ["high","medium","low"]
export function lowerQualityPreset(p: QualityPresetId): QualityPresetId | null;

export interface FrameMonitorOptions {
  budget: FrameBudget;
  initialPreset?: QualityPresetId;   // the boot capability preset
  windowSize?: number;               // default FRAME_WINDOW_SAMPLES
  degradeAfter?: number;             // default DEGRADE_AFTER_WINDOWS
}
export interface FrameWindow {
  stats: FrameStats;
  preset: QualityPresetId;           // preset AFTER this window's decision
  degraded: boolean;                 // true only on the step-down window
  consecutiveOverBudget: number;
}
export class FrameMonitor {
  readonly budgetMs: number;
  readonly preset: QualityPresetId;
  readonly stats: FrameStats | null; // last closed window
  push(frameMs: number): FrameWindow | null; // null until a window closes
}

// src/engine/renderer.ts
export interface RuntimeQualityTarget {
  setPixelRatio(value: number): void;
  readonly shadowMap: { enabled: boolean; type: THREE.ShadowMapType; needsUpdate: boolean };
}
export function applyRuntimeQuality(
  target: RuntimeQualityTarget,
  quality: QualityPreset,
  devicePixelRatio: number,
): void;
// RendererHandle gains: setQuality?(quality: QualityPreset): void

// src/ui/frameOverlay.ts
export function formatFrameBudget(stats: FrameStats, preset: QualityPresetId): string;
export function frameBudgetAttributes(stats: FrameStats, preset: QualityPresetId): Record<string, string>;
export function updateFrameBudgetElement(el: HTMLElement, stats: FrameStats, preset: QualityPresetId): void;
export function mountFrameOverlay(host: HTMLElement, doc: Document): FrameOverlayHandle;
```

### Policy (deterministic, unit-tested)

- A sample counts iff it is finite, `> 0`, and `<= FRAME_SAMPLE_STALL_MS`. The
  first rendered frame after a backgrounded tab is a **stall**, not a 3-second
  frame; it must not degrade quality.
- A window closes after `windowSize` valid samples. Its verdict is
  `stats.p95 > budgetMs` (the same representative frame the CI gate uses), never a
  single `max` spike. `budgetMs` is `targetMs + toleranceMs`; the in-game budget
  carries **1 ms** of tolerance for 60 Hz vsync quantisation (rAF deltas land a
  hair over 16.667 ms on healthy hardware), while a dropped frame (~33 ms) still
  exceeds it.
- One over-budget window is a warning. The **second consecutive** one steps the
  preset down one level and resets the counter; `low` stays `low`.
- A window within budget resets the consecutive counter — a ticket that recovers
  on its own is not punished for an old miss.
- An empty window (`stats.samples === 0`) is not evidence and never degrades.
- `FrameStats.ok` stays the CI contract (`p95 <= budgetMs`); the overlay displays
  it, the governor branches on the same `p95` value. No second threshold.

### Runtime-mutable vs boot-only

| Preset field | When it applies | Why |
| --- | --- | --- |
| `maxPixelRatio` | boot **and** runtime | the main fill-rate lever; `setPixelRatio` re-sizes the drawing buffer immediately |
| `shadows` (`false`/`basic`/`soft`) | boot **and** runtime | disabling shadow maps is the second lever; `shadowMap.needsUpdate` re-renders them |
| `antialias` | boot only | a WebGL context attribute is fixed at creation |
| `anisotropy` | boot only | owned by texture setup |
| `shadowMapSize` | boot only | owned by each light's shadow; changing it needs map disposal |

## Acceptance criteria

1. **AC1 — instrumentation.** With `?perf=1` (or `F3`) the game shows an overlay
   containing the 60 fps budget, p50/p95 frame time, the over-budget and spike
   counts, the spike ratio, the active preset, and the draw calls, triangles and
   geometry/texture counts of the frame it summarises (#APEX-43, #APEX-13 AC
   "draw calls and triangles under budget"). It is hidden by default, has no
   per-frame DOM churn (text changes only when the formatted value changes), and is
   exposed as `window.apexFrameBudget` for tooling/evidence. It paints once per
   closed window.
2. **AC2 — one statistics pipeline.** The monitor calls `summarizeFrames`; neither
   the monitor, the overlay nor `main.ts` computes a percentile or `ok` itself.
   A test fails if a second percentile implementation appears.
3. **AC3 — adaptive step-down.** Two consecutive over-budget windows step the
   preset down exactly one level (`high → medium → low`) and apply it; one window,
   an empty window, an invalid sample or a stall does not. A within-budget window
   resets the counter. `low` is terminal.
4. **AC4 — one quality writer.** Boot and adaptation both call
   `applyRuntimeQuality`; a stub-renderer test asserts pixel ratio, shadow enable
   and shadow type per preset, and that the runtime path touches only the mutable
   fields (no `antialias`).
5. **AC5 — evidence and gates.** `bun run frame:check` exercises the policy and
   exits 0; `bun run frame:e2e` proves the built bundle mounts the overlay, reports
   the draw/memory counters, and that the production sampling path steps the
   **real** renderer to `low` and counts a forced spike tail; `bun run typecheck`,
   `bun run test`, `bun run build` and `bun run perf:smoke` stay green. The
   overlay's reported quantity matches the CI `FrameStats` definition: budget =
   1000/60 ms plus a 1 ms in-game vsync tolerance, `ok` = p95 within that budget.
6. **AC6 — the tail is bounded, not inferred (#APEX-44).** `FrameStats` carries
   `spikes` (samples over **2×** the effective budget) and `spikeRatio`, computed
   in the one `summarizeFrames`; `withinSpikeBudget` is the single 1%-of-frames
   predicate. A window whose p95 passes can still fail the tail
   (97×10 ms + 3×50 ms is `ok` but 3% spikes), and `bun run perf:smoke` fails a
   stage above 1% spikes. Real-GPU certification of this bound remains a hardware
   measurement, like AC1.

## Invariants

1. **Measure, then spend.** Quality only changes on a closed window's `FrameStats`;
   there is no boot-time guess beyond the capability preset.
2. **One predicate, one implementation.** "What is a valid frame sample", "is this
   window over budget" and "how is a preset applied" each live in exactly one
   module (`frame-monitor.ts`, `frame-budget.ts`, `renderer.ts`).
3. **Fail safe.** Invalid/empty evidence never spends quality; a stalled frame is
   dropped, not averaged in.
4. **No oscillation.** One-way degradation with a consecutive-window threshold;
   no automatic upgrade.
5. **Diagnostics never break the game.** The overlay update is a string compare
   and attribute writes; sampler/overlay errors are not on the simulation path.
6. **The CI contract is unchanged.** #APEX-16's `perf:smoke` keeps using
   `summarizeFrames` with the simulation half-budget; #APEX-13 adds no second
   budget for CI.

## Evidence

- `bun run frame:check` (policy sequences + wiring) — deterministic, no browser.
- `bun run frame:e2e` — the overlay and the adaptive step-down on the built
  bundle in headless Chromium; writes `docs/evidence/APEX-13-frame-budget.json`
  and `APEX-13-overlay.png` as CI artifacts (run evidence, not committed claims).
- `bun run perf:smoke` — unchanged simulation budget gate.
- `bun run typecheck`, `bun run test`, `bun run build`.
