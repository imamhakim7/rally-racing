# APEX-34 — the shipped build proves its audio

**Defect (#APEX-34):** #APEX-17 shipped the mix graph, the loader and the encoded
loops, but nothing exercised the *deployed* bundle. Unit tests fake the
`AudioContext` and the asset pipeline tests only look at bytes, so a build that
never fetched `assets/manifest.json`, never decoded a loop, or never started a
source would have passed every gate — the reported "shipped build is silent".

**Gate:** `bun run smoke:audio` (CI job `smoke`, step *Audio smoke*) boots
`dist/` in headless Chromium with a real user gesture and asserts, in the
browser:

| Assertion | Why it is the property that matters |
| --- | --- |
| manifest ships `engine`, `tyres`, `wind`, `rain` as `audio/mpeg\|audio/ogg` | the loops are encoded + content-addressed by the pipeline, not the `.wav` placeholders |
| every loop fetch is `200` and servable | `base: "./"` + Pages subpaths (`/rally-racing/`, `pr-preview/pr-N/`) keep resolving |
| `decodeAudioData` runs for each loop with zero failures | the browser can actually decode the shipped codec |
| `createBufferSource` is called and `port.stats().activeVoices > 0` | the buses started (not merely fetched) |
| `port.stats().unlocked` and `updates > 0` after holding throttle | the mix is written every frame once the gesture unlocked the graph |
| `mixer.current.engine.gain > 0` while accelerating | the *car* drives the mix; a hard-coded loop is not audio |

`docs/evidence/APEX-34-audio-probe.json` is written by the run and uploaded as a
CI artifact — it is deliberately **not** committed: a committed probe would be a
claim, not evidence. `.gitignore` keeps the artifact path but refuses the file,
and `tests/audio-assets.test.ts` fails if a copy is ever tracked (#APEX-40).

**Local run:** `bun run build && bun run smoke:audio` (the runtime image ships
the pinned Chromium; on a desktop `CHROME_BIN` may point at a local Chrome).

**No production code change:** the wiring already exists (`src/main.ts` →
`loadAudioBusAssets` → `audio.setAssets`); this ticket adds the proof and the
shared harness's audio MIME mapping, so the gate measures the real path.
