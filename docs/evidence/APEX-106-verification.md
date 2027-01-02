# APEX-106 verification

Ticket: **#APEX-106** — Color grading: a filmic grade pass over the post chain,
per-biome presets. Openspec: [`docs/openspecs/APEX-106.md`](../openspecs/APEX-106.md).
Branch: `feat/APEX-106-color-grading-a-filmic-grade`.

## Verdict per acceptance criterion

| AC | Verdict | Evidence |
| --- | --- | --- |
| **AC1** — aaa-config grade block per tier/biome (lift/gamma/gain/saturation); low tier = curve only (no 3D LUT texture) | **PASS** | `AAA_CONFIG.{high,medium,low}.grade` each carry `looks` for all four `GRADE_LOOKS` (`dawn/desert/forest/night`) with `lift/gamma/gain/saturation`; `high.grade.lutSize=33`, `medium.grade.lutSize=17`, `low.grade.lutSize=0` and `low.gradeEnabled=false` (`tests/aaa-config.test.ts` → "AAA grade block"). `tests/grade.test.ts` pins `buildGradeLutData(0|1|-3)` empty vs `makeGradeLutTexture(5)` a `5³×4` lattice. |
| **AC2** — grade composed after tone mapping, before grain; off ≡ today's path | **PASS** | Normalised chain (real WebGL2, `?quality=high`): `RenderPass → SSAO → UnrealBloomPass → Bokeh → AfterimagePass → GradePass → FilmPass → SMAAPass → SRGBOutputPass` (`docs/evidence/APEX-13-frame-budget.json` `stepDown.raised.passes`; `e2e/aaa-composer.mjs` `requiredPasses`). `tests/postfx.test.ts` → "grade pass ordering + off-state pixel-match" asserts `buildGradePass` precedes `FilmPass` precedes `SMAAPass`, and `SRGBOutputShader` exists only on the grade path with `OutputPass` on the off path. Off-state (`?quality=low`): `enabled=false, gradeEnabled=false, lutSize=0, passes=[]` — byte-identical to the pre-#APEX-106 path (`e2e/grade-gate.mjs` `offStateMatchesToday`). |
| **AC3** — one graded screenshot per biome preset; deterministic | **PASS** | `bun run test:grade` (real WebGL2) boots `?quality=medium&grade=<look>` for all four looks, asserts `postFx.gradeLook`, `gradeLutSize=17`, `GradePass`+`SRGBOutputPass` constructed and `OutputPass` absent, and writes `APEX-106-grade-{dawn,desert,forest,night}.png` (gitignored CI artifact; report `APEX-106-grade.json`, all 13 checks true, 0 page errors). Grades are static per look + tier with the only time-varying state the race clock. |
| **AC4** — frame budget on mid | **PASS** | `bun run frame:check` **12/12** (mid stays within `FRAME_BUDGET_MS` until a sustained miss). `bun run frame:e2e` raises to `medium`, builds the chain **including `GradePass`** on the composed frame the governor holds on budget (`gradePassAtMedium` true, 0 page errors). |

## Commands actually run

```text
bun run typecheck        # EXIT=0
bun run build            # EXIT=0 (tsc + vite + headers)
bun test                 # 835 pass / 3 fail — the 3 failures are
                         #   PRE-EXISTING on the base commit (tests/difficulty.test.ts,
                         #   tests/race-vs-cpu.test.ts, tests/ai-race-edge.test.ts —
                         #   verified by stashing this branch's changes; the failures
                         #   reproduce unchanged on f99d37d)
bun test tests/grade.test.ts tests/aaa-config.test.ts tests/postfx.test.ts   # 40 pass / 0 fail
bun run test:grade       # 13/13 checks true, 0 page errors (docs/evidence/APEX-106-grade.json)
bun run test:aaa         # ok (requiredPasses updated for the #APEX-106 grade split)
bun run frame:e2e        # ok (docs/evidence/APEX-13-frame-budget.json, gradePassAtMedium)
bun scripts/qa-apex13-frame-budget.ts   # 12/12 PASS
```

## Review loop (review R1 → R2)

The first review (`changes_requested`) found the shipped 3D LUT was transposed and the
grade-look reset on a governor step-down. All findings inside the delivered diff are
fixed here on the same branch (no new ticket):

- **Critical — R↔B LUT transpose.** `buildGradeLutData` now stores `grade(r,g,b)` at the
  x-fastest texel index `r + g*n + b*n*n` (blue was the fastest axis, so the GPU read the
  grade of `(b,g,r)`). `tests/grade.test.ts` now samples the lattice exactly as
  `texture(gradeLut, vec3(r,g,b))` does and asserts equality with `applyGrade` at every
  grid point for the asymmetric `desert` look (fails on the transposed lattice; 0 mismatch
  now). The `GradeShader` also samples at the boxel centre (`0.5/lutSize` inset, same as
  three's `LUTPass`) instead of `clamp(color)` so `LinearFilter` returns the exact entry.
- **Required — step-down lost the biome look.** `PostFxStack.setConfig` now carries the
  resolved `gradeLook` across the tier change (it is scene content, not a tier setting) and
  re-applies the grade uniforms when the pass survives a same-signature change.
  `tests/postfx.test.ts` pins the preservation.
- **Optional — LUT texture leak.** `applyGradeUniforms` disposes the previous LUT before
  baking a new one, and `teardown()` frees the live LUT (pass dispose does not).
- The float-LUT `LinearFilter` dependency on `OES_texture_float_linear` is documented in
  `src/engine/grade.ts`; `low` keeps the no-LUT fallback for weak devices.

## What changed

- `src/engine/grade.ts` (new) — pure `applyGrade`/`buildGradeLutData`/`makeGradeLutTexture`
  (headless-tested) + `GradeShader` (tone map → grade, 3D LUT or curve) + `SRGBOutputShader`
  (final sRGB encode on the graded path). No stage import here (layer rule held).
- `src/engine/aaa-config.ts` — `AaaConfig.gradeEnabled` + `grade: GradeTier` (`lutSize`, `rolloff`,
  `looks`); `GRADE_LOOK_PRESETS` (the four creative looks). `low` = curve only (`lutSize: 0`).
- `src/engine/postfx.ts` — `computePostFxConfig` gains the grade surface; the composer slots the
  grade between Afterimage and Film, swaps the `OutputPass` tail for `GradePass + SRGBOutputPass`
  on the graded path, and adds grade to the constructor-level signature. `PostFxStack.setGradeLook`.
- `src/engine/renderer.ts` — `RendererHandle.setGradeLook` wiring.
- `src/stage/grade.ts` (new) — `gradeLookFor(biome, timeOfDay)` maps the seven terrain biomes onto
  the four grade looks (no engine→stage import; stage→engine only).
- `src/main.ts` — `?grade=` evidence-host pin (`evidenceHost` guard, `GRADE_LOOKS` shape predicate);
  resolve + apply the look at boot and on stage swap.
- `tests/{grade,aaa-config,postfx}.test.ts`; `e2e/grade-gate.mjs`; `bun run test:grade`;
  `e2e/frame-budget.mjs` + `e2e/aaa-composer.mjs` updated for the grade split.

## Notes

- All three failing unit tests are **pre-existing** and unrelated (race difficulty balance,
  CPU edge containment, Race-vs-CPU finish-order reproducibility — simulated runs that time out on
  this SwiftShader machine). They reproduce on the base commit `f99d37d` with this branch's changes
  stashed.
- Browser-gate artifacts (`APEX-106-grade.json`, `APEX-106-grade-*.png`) are gitignored CI
  artifacts (matching the #APEX-87 composer-gate convention); CI regenerates them from
  `bun run test:grade`.
