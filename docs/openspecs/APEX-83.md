# APEX-83 — Upgrade rendering & car-game feel to AAA rally standard; validate the Three.js choice

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.

## Problem

The visuals are built on WebGL2 three.js with `MeshStandardMaterial` (PBR) and a
sun+hemisphere light rig with (soft) shadows, but three caps keep the slice below
the bar players expect from PS5 rally titles (EA WRC, Drift5):

1. **No post-processing.** The renderer is raw WebGL: no ACES filmic tone mapping,
   no HDR bloom, no post AA. Colours land linear-ish and shadow falloff reads flat.
2. **No HDR image-based lighting.** Lighting is a hemisphere + directional only, so
   PBR metalness reads as dark plastic instead of reflective paint.
3. **Car feel is a static chase camera.** The chase rig is a fixed offset + look-at:
   no drift-follow, no weight-transfer dive/roll, no speed/drift FOV kick. Physics
   already models drift via the simplified Pacejka tyre, but the camera never sells
   it.

Stakeholders also question the **renderer choice**: "is Three.js wrong given 'latest
Three.js' claims of Unreal-like fidelity?" That question is unanswered in writing.

## Goal

Deliver a vertical slice that (a) enables ACES tonemapping + HDR bloom + post AA +
HDR image-based lighting so PBR reads like a modern rally game at ≥60 fps, (b) makes
the car *feel* like a rally car through weight-transfer telemetry and a drift-follow
camera, while the HUD (already rally-standard: speed · gear · route progress · minimap
· pace notes) stays intact, and (c) publishes an ADR (**retain Three.js**) with the
evidence and the conditions that would trigger a migration.

## Non-goals

- No WebGPU renderer swap in this ticket (the ADR decides to *retain* WebGL2 three.js
  and to budget for a renderer abstraction, not to build the swap now).
- No new car/HUD art: the hero-car GLB and biome ground textures (#APEX-65/#APEX-78)
  stay the delivered art; this ticket changes how they are lit/toned and how the
  camera reads, not their geometry or the HUD DOM.
- No physics handling rewrite: the single-track Pacejka model keeps its force and grip
  balance (the AI containment sweeps depend on it, lesson L1). Weight transfer is
  **reported** (telemetry + camera) without redistributing axle force, so the seeded
  CPU-driving sweeps stay on the ribbon.
- Gear stays the speed-derived display projection already shipped by #APEX-64; a real
  gearbox is out of scope.

## Design

### Rendering chain (AC2)

New `src/engine/postfx.ts` owns the post-processing decision and the composer:

- `computePostFxConfig(quality)` — a **pure** function mapping the capability preset
  to `{ enabled, bloom, bloomStrength, bloomThreshold, exposure, toneMapping, aa }`.
  High/medium enable bloom + SMAA; low disables the composer (and has no AA either
  — the `low` preset sets `antialias: false`) so a weak device still holds 60 fps.
- `PostFxStack` — a thin wrapper over three's addons
  (`EffectComposer` → `RenderPass` → `UnrealBloomPass` → `SMAAPass` → `OutputPass`),
  with `render`/`setSize`/`setConfig`/`dispose`. Lazy: the composer is only built when
  `enabled`, and holds no GL state until first render, so the module stays importable
  and headless-testable.

`src/engine/renderer.ts` always sets `renderer.outputColorSpace = SRGBColorSpace` and
`renderer.toneMapping = ACESFilmicToneMapping` (+ exposure) — this is the documented
three.js r152+ pattern: with the composer present, `OutputPass` reads those renderer
fields and applies them as the final pass; without the composer (low) the renderer
applies them straight to the screen. The handle gains a `postFx` observable so
evidence scripts and tests can assert bloom/tonemap/AA are actually wired (lesson L6:
an AC names an observable; ship that observable).

`applyHdrEnvironment(renderer, scene)` in `postfx.ts` sets `scene.environment` from a
`PMREMGenerator` over the built-in `RoomEnvironment` Scene, so metalness/clearcoat on
the hero car pick up genuine image-based reflection instead of reading black. It is
best-effort and idempotent (caches one PMREM per renderer), returning `false` instead
of throwing when `EXT_color_buffer_float`/PMREM are unavailable.

### Car feel (AC3)

- `src/physics/weight-transfer.ts` — pure `weightTransferG(ax, ay, options)` →
  `{ gLong, gLat, pitch, roll }`, where pitch/roll are clamped first-order derivatives
  of the body-frame accelerations. Unit-tested and deterministic.
- `src/physics/vehicle.ts` records the last body-frame `ax`/`ay` during `step()` and
  exposes `gLong`/`gLat`/`pitch`/`roll` on `VehicleTelemetry`. This is additive
  reporting; it does **not** change the force balance the CPU/AI drivers consume.
- `src/scenes/cameraRig.ts` — one shared chase-camera projection (the playable paths
  each hand-rolled one). Two pure knobs make the *feel* unit-testable headlessly:
  `driftYawLag(slipAngle, yawRate, motion)` returns the lagging yaw offset, and
  `chaseFov(speed, drifting, motion, …)` the speed+drift FOV kick; the `CameraRig`
  class smooths both and positions a `PerspectiveCamera` from them, scaling
  dive/roll/head-shake by the `MotionPolicy` (reduced motion ⇒ zeros, epic principle).
  `playerCar.ts` is rewired to use it.

### Renderer abstraction (AC5 seam)

`RendererHandle` (`src/engine/renderer.ts`) is already the renderer abstraction: a
structural surface (`render`/`setSize`/`setQuality`/`dispose`/`raw`/`info`) that `main.ts`
consumes without importing three. The ADR records it as the swap seam a future WebGPU
backend must implement; the post-FX addition widens it with the `postFx` observable
only.

## Invariants

1. Post-processing is off at the `low` preset and on at `high`/`medium`; the composer
   is never constructed for `low`, so a weak device never pays for it.
2. ACES tonemapping + sRGB output are applied on **every** preset (composer or not),
   so a preset step-down changes bloom/AA, never the colour pipeline identity.
3. Weight transfer is telemetry-only and deterministic: the force model the seeded
   CPU-driving sweep (lesson L1) depends on is byte-for-byte unchanged.
4. Reduced motion zeroes camera dive/roll/shake and FOV kick (epic: reduced motion is
   a policy, not just a CSS media query), and a Settings toggle applies **live** — the
   shared `MotionPolicy` object is read every frame, never a boot-time snapshot.
5. The playable slice still boots a real car and crosses a gate — the #APEX-49
   player-car gate and the race e2e must stay green (lesson L7/L8).

## Acceptance criteria (Given/When/Then)

- **AC1 — ≥60 fps.** Given the built slice on a mid-tier GPU, When the perf smoke /
  frame-budget gate runs, Then the frame budget holds with post-FX on at the capability
  preset (post-FX is the only added per-frame cost, so it is budgeted and off at `low`).
- **AC2 — PBR + HDR + shadows + post-FX.** Given the booted scene, Then the renderer
  reports ACES tonemapping + sRGB output, HDR IBL is set on materials that sample it,
  soft shadows are on, and the composer enables bloom + post AA at high/medium —
  all observable via `renderer.postFx`.
- **AC3 — car feel.** Given a sustained drift and a hard brake, Then telemetry reports
  non-zero lateral/pitch transfer and the chase camera's yaw lags the car yaw with a
  speed/drift FOV kick that is zero under reduced motion (pure, unit-tested).
- **AC4 — rally HUD.** Given a racing session, Then the HUD conveys speed, gear and
  route progress in a corner-anchored layout (unchanged from #APEX-10/#APEX-64, now
  regression-pinned).
- **AC5 — ADR.** Given the review thread, Then `docs/adr/0005-*` states **retain
  Three.js**, the evidence for that verdict, and the conditions that would trigger a
  migration to WebGPU/native.

## How to test

- **Unit.** `tests/postfx.test.ts` (config mapping + observable shape + static pins),
  `tests/weight-transfer.test.ts`, `tests/camera-rig.test.ts` (drift-lag, FOV, motion
  zeroing).
- **Type/build.** `bun run typecheck`, `bun run test`, `bun run build`.
- **Browser.** `bun run build` + headless Chromium: assert `renderer.postFx.enabled`,
  `bloom` and `toneMapping === "ACESFilmic"` on the booted bundle, and capture an
  evidence screenshot.

## Rollback

Reverting `src/engine/postfx.ts` wiring, `cameraRig.ts` and the vehicle telemetry
fields restores the pre-change look/feel. The ADR and openspec are additive documents.
