# Third-party asset shortlist & approval (#APEX-84)

Discovery record for [#APEX-84](../openspecs/APEX-84.md). The machine-readable
import register is [`third-party-assets.json`](./third-party-assets.json); the
committed credits are in [`../../THIRD-PARTY-NOTICES.md`](../../THIRD-PARTY-NOTICES.md).

## Licence policy (binding)

An asset may enter `assets/source/` only if **all** of these hold:

1. **Licence** is `CC0-1.0`, `CC-BY-4.0` or `CC-BY-3.0` (commercial use, no
   per-seat/seat-count terms, no "editorial use only"). Attribution-required
   licences must ship a credit line in `THIRD-PARTY-NOTICES.md`.
2. **Source** is a reputable library on the register's `allowedSourceHosts`
   (Poly Haven, ambientCG, Kenney, OpenGameArt, Quaternius, Poly Pizza).
   No Asset Store / marketplace licence that forbids redistribution of the
   source files — the browser build ships them.
3. **Provenance** is byte-pinned: page URL, download URL, author, retrieval
   date, downloaded SHA-256 and committed SHA-256 are in the register.
4. **Budget** is unchanged: the import must pass the #APEX-6 budget + load gate
   (`docs/assets/budgets.json`), so a texture is downscaled to the resolution the
   pack already ships.
5. **No in-house art**: the source is only downscaled/re-encoded, never redrawn.

## Shortlist

Two or more vetted candidates per category. “Deferred” means approved in
principle for a **follow-up** import, not shipped by this ticket.

### Hero car

| Candidate | Source | Licence | Attribution | Fit / decision |
| --- | --- | --- | --- | --- |
| Quaternius **Cars Pack** (8 low-poly cars, FBX/OBJ/GLB mirror) | <https://quaternius.com/packs/cars.html> · <https://poly.pizza/bundle/FE5IWe6OMk> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Closest to the current stylised low-poly direction; needs a GLB scale/orientation pass and a `paint` material mapping before it can replace `car-hero`. **Deferred** (follow-up ticket). |
| Kenney **Car Kit** (45 modular vehicles/parts) | <https://kenney.nl/assets/car-kit> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Modular parts suit livery/damage work, but the kit's proportions differ from the current lofted body; would require a fit pass. **Deferred.** |

### Surfaces & sky

| Candidate | Source | Licence | Attribution | Fit / decision |
| --- | --- | --- | --- | --- |
| Poly Haven **Asphalt 02** (diffuse + glTF normal, seamless) | <https://polyhaven.com/a/asphalt_02> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required (credited by preference) | Seamless grey tarmac that matches the road; imported at 128² (the pack's existing diffuse resolution) to keep the load gate green. **APPROVED — imported** as `tarmac` / `tarmac-normal`. |
| ambientCG **Asphalt 031** (PBR material, 1K–8K) | <https://ambientcg.com/view?asset=Asphalt031> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Strong alternative road set with roughness/AO maps; larger source and more maps than the budget allows today. **Deferred.** |
| Poly Haven **Kloppenheim 02** / **Sunflowers Pure Sky** (HDRI skies) | <https://polyhaven.com/a/kloppenheim_02> · <https://polyhaven.com/a/sunflowers_puresky> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Real sky lighting needs an HDRI/skybox stage change (#APEX-29), not the current flat cloud plane. **Deferred.** |

### UI art

| Candidate | Source | Licence | Attribution | Fit / decision |
| --- | --- | --- | --- | --- |
| Kenney **UI Pack** (430 panels/buttons/sliders) | <https://kenney.nl/assets/ui-pack> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Usable as a shell skin, but the #APEX-64 shell is token-driven and needs a deliberate visual pass, not a drop-in atlas. **Deferred.** |
| Kenney **Game Icons** (105 input/gamepad prompts) | <https://kenney.nl/assets/game-icons> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Directly relevant to the input prompts (#APEX-12) and tutorial; needs an icon-set selection. **Deferred.** |
| Kenney **UI Pack — Adventure** (130 assets) | <https://kenney.nl/assets/ui-pack-adventure> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Alternative button/panel style; evaluate against the Night Stage palette. **Deferred.** |

### Audio

| Candidate | Source | Licence | Attribution | Fit / decision |
| --- | --- | --- | --- | --- |
| OpenGameArt **racing car engine sound loops** (6 pitched loops, WAV) | <https://opengameart.org/content/racing-car-engine-sound-loops> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Direct engine-bus candidate; needs loop-point QC and an MP3 encode under the 64 KiB budget. **Deferred.** |
| Kenney **Impact Sounds** (130 foley hits) | <https://kenney.nl/assets/impact-sounds> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Direct `impact` bus candidate; needs a short loop/edit and budget check. **Deferred.** |
| Kenney **Sci-fi Sounds** (machine/engine loops) | <https://kenney.nl/assets/sci-fi-sounds> | CC0-1.0 — <https://creativecommons.org/publicdomain/zero/1.0/> | Not required | Alternative machine loops if the OGA engine loop does not loop cleanly. **Deferred.** |

## Decision & approval

- **Approved for import in this ticket:** Poly Haven *Asphalt 02* diffuse + glTF
  normal → `tarmac` / `tarmac-normal`. Licence CC0-1.0 (commercial use, no
  attribution obligation; credited by preference). Author: Rob Tuytel. Retrieved
  2026-12-12. Downscaled to 128×128 and JPEG-encoded (quality 92); pixels
  otherwise unchanged.
- **Approved in principle, deferred to follow-ups:** every other shortlist row.
  A follow-up must add the file to the register first; the licence gate then
  blocks anything unregistered or non-allowlisted.
- **Rationale for the one import:** the road/tarmac surface is the placeholder
  the epic's quality complaints name directly, the runtime already resolves the
  `tarmac` logical name, and a 128² source adds only ~2.6 KiB to the shipped
  manifest — the load model has ~2.5 ms of p50 headroom, so a larger texture
  would fail the agreed budget. Hero car / UI / audio need material, shell and
  loop work that is out of scope for one loop.

**Approval (PM + Tech Lead seat):** `seat-orchestrator` · 2026-12-12 · scope:
the single approved import above + the register/gate. No production release
approval is implied.

## Adding an approved asset (follow-up)

1. Add the candidate row here with the verified licence URL.
2. Add an entry to `third-party-assets.json` (source URLs, author, licence,
   processing, both SHA-256 values) and add the file to `assets/source/`.
3. If the generators own that logical name, remove it from their output list
   (the register's `firstPartyGenerated` is the complete provenance map).
4. Run `bun run assets:licenses` (must pass), `bun run assets:build` (budget +
   load), and regenerate `THIRD-PARTY-NOTICES.md` with
   `bun run assets:licenses --write-notices`.
