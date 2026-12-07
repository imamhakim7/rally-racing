/**
 * Pause / quit overlay (#APEX-64).
 *
 * A distinct shell state from the race phases: the caller stops stepping race
 * time and feeds neutral input, then shows this modal. It is a real modal dialog
 * — `role="dialog" aria-modal`, focus moved in on open, Tab trapped, and focus
 * restored to the trigger on close — with the same tokens as every other screen.
 */
import { ensureShellTokens } from "./tokens";

const STYLE = `
.apex-pause {
  position: fixed; inset: 0; z-index: 35;
  display: grid; place-items: center;
  padding: calc(var(--gutter) + var(--safe-t)) var(--gutter) calc(var(--gutter) + var(--safe-b));
  background: var(--apex-scrim);
  backdrop-filter: blur(6px);
}
.apex-pause[hidden] { display: none !important; }
.apex-pause__panel {
  width: min(92vw, 420px); display: grid; gap: var(--space-4);
  background: var(--apex-glass-strong); border: 1px solid var(--apex-hairline-strong);
  border-radius: var(--radius-lg); padding: var(--space-6);
  box-shadow: var(--shadow-2);
  animation: apex-pause-in var(--dur) var(--ease-swift) both;
}
.apex-pause__title {
  margin: 0; font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: 0.16em; font-size: var(--fs-2xl); font-weight: 800;
}
.apex-pause__sub { margin: 0; color: var(--apex-muted, #a9bdd6); font-size: var(--fs-sm); }
.apex-pause__actions { display: grid; gap: var(--space-2); }
.apex-pause__hint {
  margin: 0; color: var(--apex-muted, #a9bdd6); font-size: var(--fs-2xs);
  letter-spacing: 0.04em; text-align: center;
}
@keyframes apex-pause-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
html[data-motion="reduced"] .apex-pause__panel { animation: none !important; }
@media (prefers-reduced-motion: reduce) {
  .apex-pause__panel { animation: none !important; }
}
`;

export interface PauseHandlers {
  onResume(): void;
  onRestart(): void;
  onSettings(): void;
  onQuit(): void;
}

export interface PauseHandle {
  readonly element: HTMLElement;
  readonly visible: boolean;
  open(): void;
  close(): void;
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

export function mountPause(
  host: HTMLElement,
  handlers: PauseHandlers,
  doc: Document = document,
): PauseHandle {
  ensureShellTokens(doc);
  const style = el(doc, "style");
  style.textContent = STYLE;

  const root = el(doc, "div", "apex-pause apex-shell");
  root.setAttribute("data-testid", "apex-pause");
  root.hidden = true;

  const panel = el(doc, "div", "apex-pause__panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "apex-pause-title");

  const title = el(doc, "h2", "apex-pause__title", "Paused");
  title.id = "apex-pause-title";
  const sub = el(doc, "p", "apex-pause__sub", "Stage time is stopped.");

  const actions = el(doc, "div", "apex-pause__actions");
  const resume = el(doc, "button", "apex-btn apex-btn--primary", "Resume");
  const restart = el(doc, "button", "apex-btn", "Restart stage");
  const settings = el(doc, "button", "apex-btn", "Settings");
  const quit = el(doc, "button", "apex-btn apex-btn--ghost", "Quit to menu");
  for (const button of [resume, restart, settings, quit]) {
    button.type = "button";
    actions.append(button);
  }
  const hint = el(doc, "p", "apex-pause__hint", "Esc resumes · R restarts · Q quits");
  panel.append(title, sub, actions, hint);
  root.append(style, panel);
  host.append(root);

  let lastFocused: HTMLElement | null = null;

  const focusables = (): HTMLButtonElement[] => [resume, restart, settings, quit];

  function onKeydown(event: KeyboardEvent): void {
    if (root.hidden) return;
    if (event.key === "Tab") {
      const list = focusables();
      const first = list[0]!;
      const last = list[list.length - 1]!;
      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
  }

  resume.addEventListener("click", () => handlers.onResume());
  restart.addEventListener("click", () => handlers.onRestart());
  settings.addEventListener("click", () => handlers.onSettings());
  quit.addEventListener("click", () => handlers.onQuit());

  function open(): void {
    if (!root.hidden) return;
    lastFocused = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
    root.hidden = false;
    resume.focus();
  }

  function close(): void {
    if (root.hidden) return;
    root.hidden = true;
    (lastFocused && doc.contains(lastFocused) ? lastFocused : doc.body)?.focus();
  }

  root.addEventListener("keydown", onKeydown);

  return {
    element: root,
    get visible() {
      return !root.hidden;
    },
    open,
    close,
    dispose() {
      root.removeEventListener("keydown", onKeydown);
      root.remove();
    },
  };
}
