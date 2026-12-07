# APEX-64 — Game shell design spec

Epic: `2026-Q4-APEX-RALLY-APEX-04` — Best-in-Class UI/UX.
Implements the art direction, design tokens, screen layouts, states and
accessibility behaviours for the whole game shell (menu, HUD, results, loading,
pause). It consumes the epic's binding token/palette decisions
([epic architecture](../architecture/2026-Q4-APEX-RALLY-APEX-04.md)) and the
accessibility contract from [#APEX-12](../openspecs/APEX-12.md); it does not fork
them.

Status: **implemented** (`src/ui/tokens.ts`, `src/ui/menu.ts`, `src/ui/loading.ts`,
`src/ui/pause.ts`, `src/race/hud.ts`, `src/race/hud-model.ts`, `src/main.ts`).

---

## 1. Art direction — "Night Stage"

A rally is read in the dark: a co-driver's instrument cluster lit by headlights,
cold road, warm cabin. The shell is a **digital rally instrument panel** layered
over the live world — never a modal that hides it.

| Element | Direction | Realisation |
| --- | --- | --- |
| Base | Deep asphalt (navy-charcoal), never pure black | `--apex-asphalt-900..600` |
| Surfaces | Smoked glass with a fine hairline and blur | `--apex-glass`, `--apex-hairline` |
| Accent | Cold "pace" cyan (from the AA palette) drives interactive colour | `--apex-accent` |
| Warmth | A single amber "headlight" used only for graphic accents (rules, chevrons, ticks) | `--apex-amber` |
| Semantics | Green = ahead/valid, orange-red = behind/penalty — always with sign + glyph | `--apex-good` / `--apex-bad` |
| Motif | Diagonal hazard chevrons and a thin rally stripe as a divider | `--grad-stripe` |
| Type | Condensed uppercase display + tabular monospace instruments | `--apex-font-display`, `--apex-font-mono` |
| Motion | Fast, confident ease-out; one entry sweep; everything reduces to zero | `--dur-*`, `--ease-*` |
| Backdrop | The live world/car is the backdrop; a scrim + vignette keeps text legible without hiding it | `--apex-scrim`, `--grad-vignette` |

No web fonts are loaded (asset/offline budget): the identity comes from a
condensed display stack with graceful fallbacks, tracking, casing and rules.

---

## 2. Design tokens

Declared **once** in `src/ui/tokens.ts` as `:root` custom properties and consumed
by every overlay. Semantic colour tokens are still authored in
`src/ui/palette.ts` (the epic's single source) and projected onto `:root` by
`src/ui/a11y.ts`; the shell tokens only *derive* from them.

### 2.1 Type

| Token | Value | Use |
| --- | --- | --- |
| `--apex-font-display` | `"Arial Narrow","Roboto Condensed",system-ui,sans-serif` | headings, stage names |
| `--apex-font-ui` | `system-ui,-apple-system,"Segoe UI",Roboto,sans-serif` | body, controls |
| `--apex-font-mono` | `ui-monospace,SFMono-Regular,Menlo,monospace` | timers, speed, gear, deltas |
| `--fs-2xs` | `0.6875rem` | captions, units |
| `--fs-xs` | `0.8125rem` | hints |
| `--fs-sm` | `0.9375rem` | secondary text |
| `--fs-base` | `1rem` | body |
| `--fs-lg` | `1.25rem` | card titles |
| `--fs-xl` | `1.5rem` | section titles |
| `--fs-2xl` | `2rem` | screen titles |
| `--fs-3xl` | `2.75rem` | hero |
| `--fs-4xl` | `clamp(2.5rem,6vw,4.5rem)` | home wordmark |

All *text* sizes are multiplied by `--apex-text-scale` (set from
Accessibility settings, `1..2`) via the `.apex-shell` root rule, so 200 % text
scaling stays proportional and never clips (see §6).

### 2.2 Spacing, radius, elevation, motion

| Token | Value |
| --- | --- |
| `--space-1..8` | `4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px` |
| `--radius-xs/sm/md/lg/pill` | `4px, 8px, 12px, 20px, 999px` |
| `--shadow-1 / --shadow-2` | soft dark single / large panel |
| `--glow-accent` | focus/active accent halo |
| `--dur-fast / --dur / --dur-slow` | `120ms / 180ms / 320ms` |
| `--ease-out / --ease-swift` | `cubic-bezier(.2,.7,.2,1)` / `cubic-bezier(.16,1,.3,1)` |
| `--gutter` | `clamp(12px,2.5vw,40px)` |
| `--safe-t/r/b/l` | `env(safe-area-inset-*)` with `0px` fallback |

### 2.3 Colour (derived, palette-driven)

| Token | Value | Meaning |
| --- | --- | --- |
| `--apex-asphalt-900..600` | `#070a0f, #0c1016, #121822, #1a222e` | base → raised surface |
| `--apex-glass` | `rgba(8,12,19,.72)` | panel behind text (AA target) |
| `--apex-glass-strong` | `rgba(6,10,16,.92)` | modal/loading panel |
| `--apex-scrim` | `rgba(4,7,12,.55)` | menu backdrop tint |
| `--apex-hairline / -strong` | `rgba(150,196,255,.18 / .34)` | borders |
| `--apex-amber` | `#ffb347` | warm graphic accent |
| `--apex-fg/muted/accent/good/bad` | from `palette.ts` | semantic text |

Contrast is asserted in `tests/a11y.test.ts` and the browser audit
(`scripts/check-a11y-shell.mjs`).

---

## 3. Screens & layout

Layout is corner-anchored and centre-safe: the racing line (central band) is
never covered at default HUD settings. Every screen is a `.apex-shell-screen`
with a single `h1`/`h2`, a labelled main region and a polite live region.

### 3.1 Home

```
┌──────────────────────────────────────────────┐
│  [ live world / car visible behind scrim ]    │
│   ╱╱╱ rally stripe ╱╱╱                         │
│   APEX RALLY            <- wordmark (display) │
│   Point-to-point rally racing                 │
│   [ Play ]  [ Tutorial ]  [ Settings ]        │
│   first-run note (dismissed after tutorial)   │
│                                    v1.0 · ⌨/🎮 │
└──────────────────────────────────────────────┘
```

Content sits in a glass panel so the world stays visible around it while text
meets AA over the composited background. `Play` is autofocused.

### 3.2 Mode / stage select

Header (`Choose a stage` + `Back`), a responsive card grid
(`repeat(auto-fill,minmax(min(100%,240px),1fr))`), each card showing name, biome,
length and difficulty **glyph + word**; selected card carries
`aria-pressed="true"` plus a colour-and-shape lock. Primary `Race` action is
disabled until a stage is chosen. Arrow keys move card focus.

### 3.3 Settings

Within the home shell (volume, co-driver voice, reduce motion) and the dedicated
#APEX-12 panel (motion, colour vision, text size, remapping). Same tokens, same
focus ring.

### 3.4 Loading

Shown on boot and on a stage transition: full-bleed scrim over the world, a
heading, an indeterminate progress bar, a rotating tip, and `aria-live="polite"`
status. No black screen — the world stays visible behind the scrim. Minimum
on-screen time avoids a flash on fast loads; it fades out (`--dur-slow`).

### 3.5 Pause / quit

Distinct from the race states: an in-shell overlay with `Resume`, `Restart`,
`Settings` and `Quit to menu`. Pausing feeds neutral input and stops race/time
updates, so the timer is honest. Focus is trapped on open and restored on close;
`Escape`/`P` toggles.

### 3.6 Race HUD

Corner layout, centre band kept clear:

```
┌ TIME / POSITION ────────────────┐        ┌──────────────┐
│ 1:07.482  P2                    │        │   minimap    │
│ next: Finish   ▼ -0.482         │        │      ●       │
├─────────────────────────────────┤        └──────────────┘
│ progress ▓▓▓▓▓▓░░░░░ 62%        │
│                                 │
│  [co-driver]         [ 128 ]    │
│  Right 3              km/h      │
│  240 m                4   GEAR  │
└─────────────────────────────────┘
```

- Top-left: total time, position, next gate, split delta (green/red + sign + ▼▲/=).
- Top-right: minimap with progress dot (decorative, `aria-hidden`; meaning is in
  the live region).
- Bottom-left: co-driver pace notes (call, distance, following, optional voice).
- Bottom-right: speed + **gear** + progress percentage.
- Bottom-centre: a thin progress bar; hidden on very short viewports to protect
  the racing line.

### 3.7 Results

Centred glass panel: result headline (position + total, or an explicit invalid
message), a per-gate split table with a sparkline bar per row, standings with the
player row marked by weight + label (never colour alone), and `Restart`,
`Next stage`, `Quit`.

---

## 4. States

| Screen | Empty | Loading | Error | Idle/ready | Busy/paused |
| --- | --- | --- | --- | --- | --- |
| Home | first-run note shown | — | — | Play autofocused | — |
| Stage select | "No stages" message + disabled Race | card grid shimmer | inline message | selected card + Race enabled | — |
| Settings | — | — | inline conflict text | controls live | — |
| Loading | — | progress + tip | "Couldn't load" + Retry | — | — |
| HUD | speed `–`, P– before first split | countdown 3-2-1-GO | missed-gate penalty chip | live readouts | pause overlay |
| Results | — | — | "Run invalidated" | table + actions | — |

Empty/error strings are pure view-model output (`menu-model.ts`, `hud-model.ts`)
so they are unit-tested headlessly.

---

## 5. Interaction — pointer, keyboard, gamepad

- **Pointer:** 44 px minimum hit targets; hover raises the hairline; `:active`
  presses 1 px.
- **Keyboard:** logical DOM order; visible `:focus-visible` ring
  (`var(--focus-color)`, 3 px, 2 px offset) on every interactive element.
  `Enter`/`Space` activate; `Escape` backs out one level (settings → home,
  pause → resume, race → pause); arrow keys move the stage grid.
- **Gamepad:** routed through the shared `src/input` manager (#APEX-12); the
  shell surfaces never read gamepads directly. Gamepad focus navigation mirrors
  keyboard.
- **Touch:** large primary actions, `touch-action` respected, safe-area insets.

---

## 6. Accessibility notes (WCAG AA)

- **Contrast:** every foreground token meets ≥4.5:1 against the surface it is
  painted on, for all four colour-vision palettes. Measured in
  `tests/a11y.test.ts` and re-measured in the browser audit.
- **Non-colour-only:** splits carry a sign and a ▼/▲/= glyph; the player result
  row is bold and labelled; difficulty uses stars + word.
- **Focus:** visible `:focus-visible`; no focus trapping except the pause modal,
  which traps and restores focus. `aria-hidden` is never applied to focusable
  content.
- **Live regions:** exactly one `role="status" aria-live="polite"` region per
  screen (menu selection, HUD race summary, pace note, loading status), updated
  only on coarse changes — never per frame.
- **Reduced motion:** `html[data-motion="reduced"]` and
  `prefers-reduced-motion: reduce` zero `--dur-*` and disable entry/again
  animations (split flash, card reveal, loading bar animation becomes a static
  bar).
- **Scalable text:** all overlay text is sized in `rem`/`clamp()` and multiplied
  by `--apex-text-scale`; layouts reflow rather than clip at 200 %.
- **Semantics:** one `h1` per screen; cards are real `<button>`s; controls have
  labels; the canvas has an `aria-label`; the minimap SVG is `aria-hidden`.
- **Safe areas:** all fixed UI respects `env(safe-area-inset-*)`.

---

## 7. Responsive rules (360 → 4K)

| Step | Behaviour |
| --- | --- |
| ≤480 px | single column; HUD panels shrink via `clamp()`; minimap small; progress bar hidden; card min-width `min(100%, …)` |
| 481–1023 px | 2-column card grid; full HUD corners |
| 1024–1919 px | 3-column grid; generous gutters |
| ≥1920 px | content max-width `--maxw-shell` (1280 px) centred; HUD client size clamps to avoid a comically large instrument cluster |
| 4K (3840) | same as ≥1920; DPR-aware; no element exceeds its clamp |

No layout shift on load: the loading scrim covers the initial paint and fades
without moving content; fonts are system (no FOUT reflow).

---

## 8. Acceptance mapping

| Ticket AC | Where |
| --- | --- |
| Design tokens + spec committed and implemented | this doc; `src/ui/tokens.ts`; consumers |
| Responsive 360–4K, real focus/aria | §3, §5, §6; `scripts/screenshot-shell.mjs` |
| World visible behind menu; designed loading/pause/results | §1, §3.1, §3.4, §3.5, §3.7 |
| A11y audit passes; screenshots + e2e evidence committed | `scripts/check-a11y-shell.mjs`, `scripts/screenshot-shell.mjs`, `docs/evidence/APEX-64-*` |
