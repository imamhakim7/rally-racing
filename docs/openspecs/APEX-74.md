# APEX-74 — Home hero logo spells 'AIDH' and renders 320px wide above the real APEX RALLY wordmark

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.

Consumes: **#APEX-65** (the real asset pack that ships `assets/source/apex-logo.svg`
via `makeLogoSvg()`), **#APEX-64** (the shell `.apex-logo` token), **#APEX-6** (the
pipeline that hashes/budget-checks the SVG and enforces determinism).

## Problem

The UI logo injected over the home panel and the loading panel is wrong in two ways:

1. **The letters are wrong.** `makeLogoSvg()` (`src/assets/hero.ts`) draws a
   triangle 'A', a plain 'I' bar, a 'D' and an 'H' — the 'P', 'E' and 'X'
   letterforms are simply not there, so the committed `assets/source/apex-logo.svg`
   reads "AIDH", a meaningless block.
2. **It is too big and duplicates the real title.** `.apex-logo`
   (`src/ui/tokens.ts`) draws the image `width: min(64%, 320px)`, so the home panel
   leads with a ~320px "AIDH" artefact directly above the already-correct H1 text
   wordmark "APEX RALLY". Two 'APEX RALLY' lockups compete, and the large decorative
   image dominates the panel.

No test currently asserts *what* the logo renders or *how large* it draws, so the
wrong glyphs ship silently.

## Goal

The hero mark reads as the product name (**APEX**) as an intentional badge/lockup,
at a size that sits *with* the title (bounded, no overflow, no competing lockup).
The decorative image stays `alt=""`/`aria-hidden`; the pipeline determinism and
budget invariants are unchanged.

## Non-goals

- No redesign of the H1 "APEX RALLY" wordmark or the home/loading panel layout.
- No change to the asset pipeline budgets (`docs/assets/budgets.json`) or the SVG
  passthrough path.
- No new `<text>` glyphs (the wordmark stays vector `<path>`/`<rect>` shapes so the
  glyph set is greppable/assertable without a font).

## Design

Two orthogonal changes:

### 1. Correct the letterforms to read "APEX" (`src/assets/hero.ts`)

`makeLogoSvg()` keeps a four-glyph horizontal lockup on the same 640×160 canvas but
renders **A · P · E · X**:

- **A** — the existing chevron service mark (orange triangle + dark counter).
- **P** — a white stem + a rounded bowl that closes back to the stem at mid-height
  (the lower-right is empty, so it is a P, not the old full-height D).
- **E** — a white spine + three equal-width bars.
- **X** — an amber two-stroke cross.

Each new glyph carries a stable `id` (`glyph-p`, `glyph-e`, `glyph-x`) so a unit
test can pin the glyph *set* directly and reject a reintroduced I/D/H. The function
is exported for that test and stays deterministic.

### 2. Bound the mark (`src/ui/tokens.ts`)

`.apex-logo` keeps its centred, drop-shadowed treatment but draws as a **mark**, not
a second wordmark:

- Desktop: `width: min(46%, 200px)`.
- `@media (max-width: 480px)`: `width: min(32%, 56px)`.

The image sits above the hazard stripe and the H1 (grid flow, `margin: 0 auto`), so
it can never overlap the H1. The loading panel keeps the corrected mark unchanged.

### Invariants

1. `makeLogoSvg()` output is byte-deterministic and equals the committed
   `assets/source/apex-logo.svg`.
2. The SVG's glyph set is A/P/E/X; the legacy I/D/H primitives are absent.
3. The rendered `.apex-logo` box is inside its host panel and disjoint from the H1
   box (its bottom edge ≤ the H1's top edge) at 1440×900, 390×844 and 360×640.
4. The image stays `alt=""` + `aria-hidden="true"` (decorative); `a11y:shell` stays
   green.

## Architecture (epic binding)

- **View projection, not state** (epic principle 2): only the generator string and
  the CSS token change; `injectLogoImage` (`src/assets/apply.ts`) and the pipeline
  are untouched.
- **Design tokens** (epic principle 3): no new colour — the glyphs reuse the
  committed `#ffb02e` amber and `#f4f6fb` near-white from the existing mark.
- **WCAG AA** (epic principle 6): the decorative image stays `aria-hidden`/`alt=""`;
  the accessible name remains the H1 "APEX RALLY" + the SVG's `aria-label`.

## Acceptance criteria (Given/When/Then)

- **AC1 — the letterforms read APEX.** Given `makeLogoSvg()`, Then the output spells
  A/P/E/X (the glyph set is pinned by a shape assertion + determinism check against
  the committed SVG), and the legacy I/D/H primitives cannot return.
- **AC2 — the mark is bounded and non-overlapping.** Given the home panel at
  1440×900, 390×844 and 360×640, Then the rendered `.apex-logo` box is ≤200px
  (desktop) / ≤56px (phone), sits inside its host panel and never overlaps the H1
  (probe assertion on the rendered box).
- **AC3 — one lockup.** The mark reads APEX (not "APEX RALLY"); the H1 remains the
  single full wordmark, so the menu presents no competing 'APEX RALLY' lockup.
- **AC4 — no regressions.** `alt=""`/`aria-hidden` intact; `bun run test`,
  `bun run typecheck`, `bun run build`, `bun run test:e2e:race` and
  `bun run a11y:shell` green; asset regeneration deterministic with a budget PASS.

## How to test

- **Static (no browser).** `tests/hero-logo.test.ts`:
  - `makeLogoSvg()` is deterministic and byte-equals the committed
    `assets/source/apex-logo.svg` (golden/drift guard);
  - the glyph set is `glyph-p` / `glyph-e` / `glyph-x` present + the chevron 'A'
    present, and the legacy I (`<rect x="240"`)/D (`M302 132`)/H (`M452 132`) primes
    absent;
  - the token CSS `.apex-logo` no longer declares `320px`/`64%` and declares the
    `200px`/`56px` bounds.
- **Browser evidence.** `scripts/screenshot-apex74.mjs` serves the built bundle at
  1440×900, 390×844 and 360×640, waits for the injected logo, probes the rendered
  `.apex-logo` box against its host panel and the H1 (containment, no overlap,
  width bound) and writes `docs/evidence/APEX-74-home-1440.png` +
  `APEX-74-home-390.png` + `APEX-74-home.json`.

## Evidence plan

- `docs/evidence/APEX-74-home-1440.png`, `APEX-74-home-390.png`, `APEX-74-home.json`.
- `docs/evidence/APEX-74-tests.txt` / `APEX-74-typecheck.txt` / `APEX-74-build.txt`.
- Asset regeneration log (deterministic) + budget PASS.

## Rollback

Reverting the `makeLogoSvg()` glyph change and the `.apex-logo` width bound restores
the prior behaviour; no state, persistence or pipeline change.
