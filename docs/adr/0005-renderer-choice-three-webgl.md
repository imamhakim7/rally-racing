# ADR 0005 — Retain Three.js (WebGL2) for the playable renderer; budget a renderer abstraction for a future WebGPU/native swap

- **Status:** Accepted
- **Ticket:** #APEX-83
- **Epic:** `2026-Q4-APEX-RALLY-APEX-04`
- **Date:** 2026-12-15

## Context

The game renders through three.js on **WebGL2** (`three@0.187.0`, r163+ dropped the
WebGL1 path). Stakeholders asked whether the choice is *wrong*: "latest Three.js"
marketing claims Unreal-class fidelity, and players expect PS5 rally titles (EA WRC,
Drift5). We have to either re-validate the choice or migrate before sinking more work
into the WebGL2 pipeline.

## Decision

**Retain Three.js on WebGL2 for this product.** The claim is directionally right, the
migration is not needed for a *browser* game:

- three.js **r16x+r187 already implements the class-level parts of the reference
  look** — ACES filmic tone mapping, sRGB output colour management, PBR
  (`MeshStandardMaterial`/`MeshPhysicalMaterial`), HDR image-based lighting via
  `PMREMGenerator`, KTX2/Basis + Draco compressed glTF, instancing, and a post
  stack (`EffectComposer` + `UnrealBloomPass` + `SMAAPass` + `OutputPass`) — all of
  which this ticket wires up (AC2). Unreal-tier parity is a *native/console* pipeline
  concern, not a rendering-feature ceiling that WebGL2 hits first for one car, one
  track and a HUD.
- The product's hard constraints are **browser reach** (`WebGL2` is already the floor
  we detect and gate on in `src/engine/capabilities.ts`) and **deterministic
  fixed-step simulation** (`src/engine/loop.ts`). Moving to the WebGPU renderer path
  would narrow reach for no fidelity the current art pipeline can exploit, and
  re-open the asset/extension detection (#APEX-6/#APEX-14) that is already proven.
- The real risk is not the renderer but **coupling**: if the scene code imports
  `THREE.WebGLRenderer` directly everywhere, a future swap is a rewrite. The repo
  already has the seam — `RendererHandle` in `src/engine/renderer.ts` is the structural
  renderer surface (`render`/`setSize`/`setQuality`/`dispose`/`raw`/`info`) that
  `main.ts` and the engine consume without importing three. This ticket keeps and
  widens that seam (adds the `postFx` observable) rather than bypassing it.

## Conditions that would trigger a switch

Recorded so the decision is reversible with evidence, not by drift:

1. **A native/console or high-end standalone target appears** that needs features
   WebGL2 cannot express (mesh shaders, bindless, full hardware ray tracing).
2. **A shipped scene that demonstrably needs it** — e.g. a stage that measurably
   exceeds WebGL2's submission or fill-rate budget at 60 fps on the reference GPU,
   and cannot be fixed by instancing/LOD/KTX2/the post budget.
3. **WebGL2 reaches end-of-support** in a browser we must ship (the same gate that
   already forced the WebGL1→WebGL2 decision at r163).
4. **The renderer abstraction cost becomes cheaper than the benefit** — i.e. a WebGPU
   backend can implement `RendererHandle` and pass the *same* browser/unit gates as the
   WebGL2 backend with no scene-code changes (the migration would then be an additive
   backend, not a rewrite).

## Alternatives considered

1. **Migrate now to `three`'s WebGPU renderer / `three/webgpu`.** Rejected. Fewer
   browsers, a different shader/material story, no parity demand today, and it spends
   the ticket's budget re-platforming instead of lifting look + feel.
2. **Drop three.js for a raw WebGL2/WebGPU engine.** Rejected. Reimplements PBR, KTX2,
   the asset pipeline and the post stack for no reach or fidelity gain on a one-car
   rally game.
3. **Keep three.js and assert it is sufficient, with no written decision.** Rejected.
   A vibes-based "it is fine" is not re-evaluable; the ADR's value is an explicit
   verdict plus the *conditions* that would trigger a switch, so the platform can
   re-decide with evidence later instead of by drift.

## Consequences

- **Positive.** The slice reaches the WRC-class look/feel fidelity that is achievable
  in a browser (AC2/AC3) without a risky re-platform, and the migration trigger list
  turns "is three.js wrong?" from a vibe into a documented, re-evaluable gate.
- **Negative.** WebGL2 is the committed ceiling until a trigger condition lands; the
  `postFx` observable is one more field on `RendererHandle` that future renderer
  backends must honor (kept optional, so test fakes and alternate backends skip it).
- **Rollback.** Delete this ADR and revert `src/engine/postfx.ts` to return to the
  pre-change raw-WebGL renderer.
