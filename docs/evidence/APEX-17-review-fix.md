# APEX-17 — review-fix pass (dev)

Dev re-run on `feat/APEX-17-dynamic-car-and-environment-audio` addressing the
`code_review` verdict (`changes_requested`, PR #21). No merge, no push here — the
platform squashes and opens/updates the PR.

## What the review found and what changed

### Required 1 — `?race=` played an unmixed, full-volume wall of loops
`createWebAudioPort` never initialised the five bus gains, so they sat at the Web
Audio default of `1`. The mixer's `update()` is the only writer, and it was only
called from the stage-race `onUpdate`; the `?race=<id>` CPU scene has `race=null`,
so after the first gesture `unlock()`/`setAssets()` started engine/tyres/wind/rain/
impact all at gain `1` under a master of `0.8`.

- `src/audio/graph.ts` — every bus gain now starts at `0` at construction, so an
  un-updated graph is silent. `update()` still raises them per frame.
- `src/main.ts` — the `?race=` scene now drives the mixer too: a new
  `updateAiRaceAudio(dt)` runs each tick, picks the race leader as the "car",
  resolves its surface from the stage spans (`physicsSurfaceAt(aiCircuit, progress)`)
  and writes one frame. The stage race and the AI race share one derivation
  (`carAudioState(speed01, surface)`).

### Required 2 — opponent/positional audio was never wired
`setOpponents` was called only from tests, and the only scene with opponents
(`?race=`) ran no audio update.

- `src/main.ts` — `updateAiRaceAudio` now feeds every non-leader car into
  `audio.setOpponents([...])` each frame, with the listener placed at the chase
  camera facing the leader (`listenerFromCar(leader, camera)`), so HRTF panning and
  JS attenuation run at runtime.
- `src/audio/graph.ts` — opponent voices fall back to the engine loop until a
  dedicated `opponent` loop ships (`assets.opponent ?? assets.engine`), so the
  panner pool is audible rather than permanently silent.
- `window.apexRace.audio` is now exposed (mirroring `window.apexStage.audio`) so the
  smoke/playtest gates can observe the port.

### Optional / nit
- `tests/boot-wiring.test.ts` — pins the audio seams on `src/main.ts`
  (`createWebAudioPort`, `setAssets`, `update`, `updateAiRaceAudio`, `setOpponents`,
  `apexRace = { … audio: audioDebug }`), the #APEX-26 guard for the #APEX-34 conflict
  hotspot.
- `vite.config.ts` — the `apex-asset-dist` containment check now requires a path
  separator (`candidate === ASSET_DIST || startsWith(ASSET_DIST + sep)`), so a sibling
  `dist-*` directory cannot be served.
- `src/audio/graph.ts` — `setOpponents` stores the coerced `y` (was storing
  `undefined` when `source.y` was absent).
- `src/main.ts` — refreshed the stale "silent with none supplied" comment.
- `scripts/smoke-browsers.mjs` — serves `.mp3/.ogg/.wav`, asserts the audio port is
  exposed on both entries, and (when the port is available) clicks to unlock and
  asserts the `?race=` scene drove the mixer (`stats.updates > 0`).

## Tests (this pass)
- New: `?race=` frame stays silent before `update()` writes the buses; opponent
  voices share the engine loop without a dedicated asset; a full mixer→port→spatial
  frame attenuates opponents and writes bus gains. Boot-wiring seam assertions.
- Suite: **57 files / 423 tests green**; typecheck clean; production build clean
  (`assets: 6 files, 24301B (budget=PASS load=PASS)`).

## Files touched
`src/audio/graph.ts`, `src/main.ts`, `vite.config.ts`, `scripts/smoke-browsers.mjs`,
`tests/audio-port.test.ts`, `tests/boot-wiring.test.ts`,
`docs/evidence/APEX-17-{tests,typecheck,build}.txt`.

## Verify
```
bun run typecheck && bun run test
bun run build            # emits dist/assets/audio/*.mp3 + manifest.json
# stage race: drive tarmac vs gravel, mute + reload
# ?race=<id>: click once, then window.apexRace.audio.port.stats().updates > 0
```
