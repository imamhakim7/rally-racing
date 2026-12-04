# APEX-45 — QA verification

Ticket: **#APEX-45** Render the player car in the live stage world with a chase camera
Epic: `2026-Q4-APEX-RALLY-APEX-07` Playable Rally: Player Car in the World
Verdict: **PASS** (acceptance criteria mapped to automated tests + browser evidence).

## Evidence index

| Artifact | What it proves |
| --- | --- |
| `docs/evidence/APEX-45-tests.txt` | `bun run test` → 68 files, 550 passed, exit 0 |
| `docs/evidence/APEX-45-typecheck.txt` | `bun run typecheck` → exit 0 |
| `docs/evidence/APEX-45-build.txt` | `bun run build` (tsc + vite + headers) → exit 0 |
| `docs/evidence/APEX-45-default-route.png` | `/` with the car on the road (menu hidden) |
| `docs/evidence/APEX-45-stage-switched.png` | a live stage swap with the car rebuilt and driven |
| `docs/evidence/APEX-45-evidence.json` | browser probe: car in scene, on road, moved, camera attached, all stages drivable |
| `docs/evidence/APEX-45-evidence-console.txt` | raw console output of the evidence run |
| `docs/evidence/APEX-45-security.txt` | security scan |
| `docs/evidence/APEX-45-review.md` | independent review |

## Acceptance criteria → verification

1. **A car mesh is visible on the road at `/` (no query params).**
   - `tests/playerCar.test.ts` › *AC1: places the car on the road at the start and keeps it on screen* — the mesh is in the scene at the start pose and projects inside the camera frustum.
   - Browser: `APEX-45-evidence.json` `initial.carInScene === true`, `initial.lateral (0) <= halfWidth (8.5)`, `cameraDistance ≈ 10.97`; screenshot `APEX-45-default-route.png` (car body detected by pixel scan, ~3962 car-red pixels).

2. **W/Up accelerates, S/Down brakes+reverses, A/D steer, Space handbrakes; motion matches the fixed-timestep step.**
   - `tests/playerCar.test.ts` › *AC2: drives forward under throttle through the fixed physics step* (vLong > 5, moved along +Z), *AC2: braking then reversing drives the car backwards* (vLong < −1), *AC2: identical inputs and steps produce an identical pose (fixed step)* (states/positions deep-equal).
   - Steering/handbrake inputs are the existing `InputManager` → `actionsToVehicleInput` (#APEX-12), unchanged; the car calls `Vehicle.step(input, dt, surface)` once per engine fixed step.
   - Browser: `APEX-45-evidence.json` `defaultMoved === true`, `travelled ≈ 4.65 m` from a key-held W.

3. **A chase camera trails the car smoothly and never detaches.**
   - `tests/playerCar.test.ts` › *AC3: the chase camera trails the car and never detaches* — 8 slalom segments, camera distance < 25 m and the car stays in the frustum every segment.
   - Camera is derived from the interpolated previous→current pose, so it is frame-rate independent and always attached.

4. **Surface-dependent grip and ribbon containment apply.**
   - `tests/playerCar.test.ts` › *AC4: authored surface grip changes the drive (tarmac vs low-grip gravel)* — tarmac speed > gravel speed × 1.1 under identical input.
   - `tests/playerCar.test.ts` › *AC4: ribbon containment pulls a runaway car back inside the corridor* — a car teleported 40 m off-line is clamped to `halfWidth` with damped speed.
   - Uses the shared `physicsSurfaceAt` (#APEX-28/#APEX-42) and `StageWorld.containment.apply` (#APEX-28) — the same code the CPU field uses.

5. **All stages in `src/stage/data/` are drivable.**
   - `tests/playerCar.test.ts` › *AC5: every bundled stage is drivable and stays on the corridor* — all 6 bundled stages: build a car, drive 3 s, stay within the corridor, progress > 0 and keep the car on screen.
   - Browser: `APEX-45-evidence.json` `allStagesDrivable === true`; `perStage[*].moved/onRoad/carInScene` all true after live stage swaps.

## Regression

- `bun e2e/core-journey.mjs` → `ok: true` (boot → stage select → countdown → race → results → retry → deterministic harness); the default-route player car does not disturb the race HUD journey.
- `tests/stage-scene.test.ts` still passes: `createStageScene` without a player factory remains the static inspection scene.
- `tests/wait-for-function.test.ts` (#APEX-39) passes: the evidence script uses the single shared `waitForFunction` helper.

## How a human reproduces

```
bun install && bun run dev
# open http://localhost:5173/ — a car sits on the road
# hold W to accelerate, A/D to steer, S to brake/reverse, Space to drift
# switch stages from the menu and repeat
bun run test && bun run typecheck
```
