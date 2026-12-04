/**
 * In-game frame-budget overlay (#APEX-13).
 *
 * A thin DOM projection of the `FrameStats` produced by `FrameMonitor` (which in
 * turn uses the CI gate's `summarizeFrames`). It reports the same numbers the
 * performance smoke asserts, so "the game feels slow" can be compared with the
 * gate instead of guessed at.
 *
 * Diagnostics only: hidden by default, toggled with `?perf=1` or `F3`, and hidden
 * from assistive technology (a live FPS counter in a live region would be noise).
 * The text changes at most once per closed window, not once per frame.
 */
import { withinSpikeBudget, type FrameStats } from "../engine/frame-budget";
import type { QualityPresetId } from "../engine/capabilities";

/** Renderer counters reported beside the frame statistics (#APEX-43). */
export interface FrameCounters {
  /** Draw calls issued by the last rendered frame (`renderer.info.render.calls`). */
  drawCalls: number;
  /** Live geometry count (`renderer.info.memory.geometries`). */
  geometries: number;
  /** Live texture count (`renderer.info.memory.textures`). */
  textures: number;
  /**
   * Triangles drawn by the last frame (`renderer.info.render.triangles`).
   * #APEX-13's acceptance criterion names triangles under budget; the static
   * stage budget enforces it at build time, and this is the live number the epic
   * asks the overlay to show (lesson L6: ship the observable the AC names).
   */
  triangles: number;
}

export interface FrameOverlayHandle {
  readonly element: HTMLElement;
  readonly visible: boolean;
  /** Paint a closed window. Cheap: a string compare plus attribute writes. */
  update(stats: FrameStats, preset: QualityPresetId, counters?: FrameCounters): void;
  setVisible(visible: boolean): void;
  dispose(): void;
}

const STYLE = `
.apex-frame-budget {
  position: fixed; top: max(8px, env(safe-area-inset-top)); left: max(8px, env(safe-area-inset-left));
  z-index: 30; pointer-events: none; padding: 6px 10px; border-radius: 8px;
  background: rgba(9, 13, 20, .82); border: 1px solid rgba(150, 196, 255, .3);
  color: #eaf2ff; font: 12px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: nowrap; max-width: calc(100vw - 16px); overflow: hidden; text-overflow: ellipsis;
}
.apex-frame-budget[hidden] { display: none !important; }
.apex-frame-budget[data-frame-budget="over"] { border-color: #ff9b6b; }
`;

/** One line: budget, fps, p50/p95, over-budget + spikes, preset, counters. */
export function formatFrameBudget(
  stats: FrameStats,
  preset: QualityPresetId,
  counters?: FrameCounters,
): string {
  const fps = stats.p50 > 0 ? 1000 / stats.p50 : 0;
  const state = stats.ok ? "within" : "OVER";
  const parts = [
    `frame budget ${stats.budgetMs.toFixed(1)} ms`,
    `${fps.toFixed(0)} fps`,
    `p50 ${stats.p50.toFixed(1)} ms`,
    `p95 ${stats.p95.toFixed(1)} ms`,
    `${stats.overBudget}/${stats.samples} over`,
    `${stats.spikes}/${stats.samples} spikes (${(stats.spikeRatio * 100).toFixed(1)}%)`,
    `${state} · ${preset}`,
  ];
  if (counters) {
    parts.push(
      `calls ${counters.drawCalls} · tris ${counters.triangles} · geo ${counters.geometries} · tex ${counters.textures}`,
    );
  }
  return parts.join(" · ");
}

/**
 * The machine-readable projection of a window. Evidence scripts and the browser
 * smoke read these instead of parsing the display string.
 */
export function frameBudgetAttributes(
  stats: FrameStats,
  preset: QualityPresetId,
  counters?: FrameCounters,
): Record<string, string> {
  return {
    "data-frame-budget": stats.ok ? "ok" : "over",
    "data-preset": preset,
    "data-p50-ms": stats.p50.toFixed(2),
    "data-p95-ms": stats.p95.toFixed(2),
    "data-max-ms": stats.max.toFixed(2),
    "data-budget-ms": stats.budgetMs.toFixed(2),
    "data-over-budget": String(stats.overBudget),
    "data-spikes": String(stats.spikes),
    "data-spike-ratio": stats.spikeRatio.toFixed(4),
    "data-spike-budget": withinSpikeBudget(stats) ? "ok" : "over",
    "data-samples": String(stats.samples),
    "data-draw-calls": String(counters?.drawCalls ?? 0),
    "data-triangles": String(counters?.triangles ?? 0),
    "data-memory-geometries": String(counters?.geometries ?? 0),
    "data-memory-textures": String(counters?.textures ?? 0),
  };
}

/**
 * Write a window to two elements: `textElement` gets the display line,
 * `attributeElement` gets the machine-readable attributes. The split exists
 * because the mounted overlay owns a `<style>` sibling inside its root; writing
 * `textContent` on the root would delete the stylesheet.
 */
export function applyFrameBudget(
  textElement: HTMLElement,
  attributeElement: HTMLElement,
  stats: FrameStats,
  preset: QualityPresetId,
  counters?: FrameCounters,
): void {
  const text = formatFrameBudget(stats, preset, counters);
  if (textElement.textContent !== text) textElement.textContent = text;
  for (const [name, value] of Object.entries(frameBudgetAttributes(stats, preset, counters))) {
    attributeElement.setAttribute(name, value);
  }
}

/** Write a window to a single element (text + attributes). */
export function updateFrameBudgetElement(
  element: HTMLElement,
  stats: FrameStats,
  preset: QualityPresetId,
  counters?: FrameCounters,
): void {
  applyFrameBudget(element, element, stats, preset, counters);
}

function el<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className?: string,
): HTMLElementTagNameMap[K] {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  return node;
}

/**
 * Mount the overlay on `host`. Hidden until `setVisible(true)` (or the boot
 * `?perf=1` path). The element carries `data-testid="apex-frame-budget"` so the
 * browser smoke can find it without knowing the CSS.
 */
export function mountFrameOverlay(host: HTMLElement, doc: Document): FrameOverlayHandle {
  const style = el(doc, "style");
  style.textContent = STYLE;

  const root = el(doc, "div", "apex-frame-budget");
  root.setAttribute("data-testid", "apex-frame-budget");
  // A diagnostics readout is not page content; a per-second live region would
  // interrupt screen-reader users with numbers they cannot act on.
  root.setAttribute("aria-hidden", "true");
  root.hidden = true;

  // The display text is a child, never `root.textContent`: writing the root's
  // text would delete the <style> element appended beside it (the first debug
  // screenshot caught exactly that — an unstyled line below the canvas).
  const text = el(doc, "span", "apex-frame-budget__text");
  text.textContent = "frame budget warming up…";

  root.append(style, text);
  host.append(root);

  let visible = false;
  return {
    element: root,
    get visible() {
      return visible;
    },
    update(stats, preset, counters) {
      applyFrameBudget(text, root, stats, preset, counters);
    },
    setVisible(next) {
      visible = next;
      root.hidden = !next;
    },
    dispose() {
      root.remove();
      visible = false;
    },
  };
}
