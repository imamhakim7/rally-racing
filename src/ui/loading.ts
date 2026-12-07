/**
 * Designed loading screen (#APEX-64).
 *
 * The engine boots and stage transitions are fast, but the shell must never show
 * an unexplained black frame. This overlay is a translucent scrim over the live
 * world with the wordmark, a status line in a polite live region and an
 * indeterminate progress bar. It fades out (`--dur-slow`) once the first frame
 * is painted; reduced motion skips the sweep.
 *
 * Pure presentation: the caller owns when it shows/hides. No state, no race
 * coupling.
 */
import { ensureShellTokens } from "./tokens";

export const LOADING_TIPS = [
  "Brake before the corner, throttle through it.",
  "Lift on the entry, commit on the exit.",
  "Left-foot braking rotates the car.",
  "Trust the co-driver — the calls are early on purpose.",
  "Cut the apex; the rally line is rarely the shortest.",
  "Handbrake for hairpins, not for everything.",
] as const;

const STYLE = `
.apex-loading {
  position: fixed; inset: 0; z-index: 40;
  display: grid; place-items: center;
  padding: calc(var(--gutter) + var(--safe-t)) var(--gutter) calc(var(--gutter) + var(--safe-b));
  background: var(--apex-scrim);
  background-image: var(--apex-grad-vignette);
  color: var(--apex-fg, #eaf2ff);
  opacity: 1;
  transition: opacity var(--dur-slow) var(--ease-out);
}
.apex-loading[hidden] { display: none !important; }
.apex-loading.is-hiding { opacity: 0; pointer-events: none; }
.apex-loading__panel {
  width: min(92vw, 520px); display: grid; gap: var(--space-4);
  background: var(--apex-glass-strong); border: 1px solid var(--apex-hairline-strong);
  border-radius: var(--radius-lg); padding: var(--space-6);
  box-shadow: var(--shadow-2); text-align: center;
  animation: apex-shell-rise var(--dur-slow) var(--ease-swift) both;
}
.apex-loading__brand {
  font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: 0.22em; font-size: var(--fs-2xl); font-weight: 800; margin: 0;
}
.apex-loading__status { margin: 0; color: var(--apex-muted, #a9bdd6); font-size: var(--fs-sm); }
.apex-loading__bar {
  position: relative; height: 6px; border-radius: var(--radius-pill);
  background: rgba(150, 196, 255, 0.16); overflow: hidden;
}
.apex-loading__bar::after {
  content: ""; position: absolute; inset: 0 auto 0 0; width: 38%;
  border-radius: inherit; background: var(--apex-grad-amber);
  animation: apex-loading-sweep 1.1s var(--ease-out) infinite;
}
.apex-loading__tip { margin: 0; color: var(--apex-fg, #eaf2ff); font-size: var(--fs-sm); opacity: 0.9; }
.apex-loading__tip::before {
  content: "TIP"; display: block; font-size: var(--fs-2xs); letter-spacing: 0.22em;
  color: var(--apex-amber); margin-bottom: var(--space-1);
}
@keyframes apex-loading-sweep {
  0% { transform: translateX(-120%); }
  100% { transform: translateX(300%); }
}
@keyframes apex-shell-rise {
  from { opacity: 0; transform: translateY(10px) scale(0.99); }
  to { opacity: 1; transform: none; }
}
html[data-motion="reduced"] .apex-loading__bar::after,
html[data-motion="reduced"] .apex-loading__panel {
  animation: none !important;
}
html[data-motion="reduced"] .apex-loading__bar::after {
  width: 100%; opacity: 0.6;
}
@media (prefers-reduced-motion: reduce) {
  .apex-loading__bar::after, .apex-loading__panel { animation: none !important; }
  .apex-loading__bar::after { width: 100%; opacity: 0.6; }
}
`;

export interface LoadingHandle {
  readonly element: HTMLElement;
  readonly visible: boolean;
  /** Show with an optional status line; a tip is rotated in. */
  show(status?: string): void;
  /** Fade out and hide (waits for the transition under full motion). */
  hide(): void;
  dispose(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountLoading(host: HTMLElement, doc: Document = document): LoadingHandle {
  ensureShellTokens(doc);
  const style = el(doc, "style");
  style.textContent = STYLE;

  const root = el(doc, "div", "apex-loading apex-shell");
  root.setAttribute("data-testid", "apex-loading");
  root.setAttribute("aria-busy", "true");
  root.hidden = true;

  const panel = el(doc, "div", "apex-loading__panel");
  const brand = el(doc, "h1", "apex-loading__brand", "Apex Rally");
  const status = el(doc, "p", "apex-loading__status", "Loading…");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.setAttribute("aria-atomic", "true");
  const bar = el(doc, "div", "apex-loading__bar");
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-label", "Loading");
  const tip = el(doc, "p", "apex-loading__tip");
  panel.append(brand, status, bar, tip);
  root.append(style, panel);
  host.append(root);

  let tipIndex = 0;
  let hideTimer: number | null = null;

  function pickTip(): void {
    tip.textContent = LOADING_TIPS[tipIndex % LOADING_TIPS.length]!;
  }

  function show(statusText?: string): void {
    if (hideTimer !== null) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    status.textContent = statusText ?? "Loading…";
    pickTip();
    tipIndex += 1;
    root.hidden = false;
    root.classList.remove("is-hiding");
    root.setAttribute("aria-busy", "true");
  }

  function hide(): void {
    if (root.hidden) return;
    root.classList.add("is-hiding");
    root.setAttribute("aria-busy", "false");
    // Match --dur-slow so the fade completes before the node stops painting.
    const delay = 340;
    hideTimer = window.setTimeout(() => {
      root.hidden = true;
      root.classList.remove("is-hiding");
      hideTimer = null;
    }, delay);
  }

  return {
    element: root,
    get visible() {
      return !root.hidden;
    },
    show,
    hide,
    dispose() {
      if (hideTimer !== null) clearTimeout(hideTimer);
      root.remove();
    },
  };
}
