/**
 * Race vs CPU overlay (#APEX-63): live standings (position + gap) and the finish
 * results screen listing the player and every CPU car in crossing order.
 *
 * A thin projection — it reads the `RaceVsCpuController` and never owns race
 * state. `R` restarts, `Q` quits; the shared `InputManager` drives the car.
 */
import { formatTime } from "./results";
import type { CarStanding } from "./types";
import type { RaceVsCpuController } from "./raceVsCpu";

export interface VsCpuHudHandlers {
  onRestart: () => void;
  onQuit: () => void;
}

const STYLE = `
.apex-vscpu, .apex-vscpu * { box-sizing: border-box; }
.apex-vscpu {
  --fg: #eaf2ff; --muted: #a9bdd6; --accent: #7fd0ff; --good: #6ee7a0; --bad: #ff8f6b;
  --bg: rgba(9, 13, 20, .86); --border: rgba(150, 196, 255, .25);
  position: fixed; inset: 0; pointer-events: none;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--fg);
  font-size: clamp(12px, .8vw + 6px, 22px); line-height: 1.4;
}
.apex-vscpu .panel {
  pointer-events: auto; position: absolute; background: var(--bg); border: 1px solid var(--border);
  border-radius: 10px; padding: 12px 16px;
}
.apex-vscpu .countdown { left: 50%; top: 40%; transform: translate(-50%,-50%); font-size: clamp(48px, 9vw, 130px); font-weight: 800; }
.apex-vscpu .countdown.go { color: var(--good); }
.apex-vscpu .standings { left: 14px; top: 14px; min-width: 200px; }
@media (max-width: 520px) {
  /* #APEX-70: below the top-centre Settings pill (bottom ≈ 48px) so the standings
     card never intersects it on a phone. */
  .apex-vscpu .standings { top: 56px; }
}
.apex-vscpu .standings h2 { margin: 0 0 6px; font-size: .8em; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
.apex-vscpu ol { list-style: none; margin: 0; padding: 0; }
.apex-vscpu li { display: flex; justify-content: space-between; gap: 14px; white-space: nowrap; }
.apex-vscpu li.me { color: var(--accent); font-weight: 700; }
.apex-vscpu .pos { color: var(--good); width: 2ch; }
.apex-vscpu .gap { color: var(--muted); }
.apex-vscpu .results { left: 50%; top: 46%; transform: translate(-50%,-50%); width: min(92vw, 520px); max-height: 88vh; overflow: auto; }
.apex-vscpu .results h2 { margin: 0 0 8px; font-size: 1.4em; }
.apex-vscpu .results .posline { margin: 0 0 10px; color: var(--good); font-size: 1.1em; }
.apex-vscpu .results .posline.invalid { color: var(--bad); }
.apex-vscpu table { width: 100%; border-collapse: collapse; }
.apex-vscpu th { text-align: left; color: var(--muted); font-weight: 600; padding: 0 8px 6px; }
.apex-vscpu th.num { text-align: right; }
.apex-vscpu td { padding: 3px 8px; border-bottom: 1px solid rgba(150,196,255,.14); }
.apex-vscpu td.num { text-align: right; }
.apex-vscpu tr.me td { color: var(--accent); font-weight: 700; }
.apex-vscpu .help { color: var(--muted); margin-top: 12px; font-size: .82em; }
.apex-vscpu .btn {
  pointer-events: auto; cursor: pointer; font: inherit; color: #06121f; background: var(--accent);
  border: 0; border-radius: 6px; padding: 8px 14px; margin: 10px 8px 0 0; font-weight: 700;
}
.apex-vscpu .btn.secondary { background: transparent; color: #cfe4ff; border: 1px solid rgba(150,196,255,.4); }
.apex-vscpu .hide { display: none !important; }
`;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * True when `rank` (1-based) is the race leader — the only position the standings
 * label "LEAD" (#APEX-72). LEAD is a **position** predicate, never a function of
 * gap magnitude: at the start line the whole pack sits within a few milliseconds,
 * so a gap-based rule would label P2 and P3 LEAD too.
 */
export function isLeader(rank: number): boolean {
  return rank === 1;
}

/**
 * The one gap readout shared by the live standings and the finish results table
 * (#APEX-72): rank 1 — and only rank 1 — reads "LEAD"; every other rank reads its
 * signed gap (a tie reads `+0:00.000`), and a car that has not started reads `—`.
 */
export function gapText(standing: CarStanding, rank: number): string {
  if (standing.gap === null) return "—";
  if (isLeader(rank)) return "LEAD";
  const g = standing.gap;
  return `${g < 0 ? "-" : "+"}${formatTime(Math.abs(g))}`;
}

/**
 * The vs-CPU overlay. Renders the countdown, the live standings (every car with
 * position and gap) and — when the run ends — the results listing the player and
 * every CPU in crossing order.
 */
export class VsCpuHud {
  private readonly handlers: VsCpuHudHandlers;
  private readonly root: HTMLDivElement;
  private readonly countdown: HTMLDivElement;
  private readonly standingsPanel: HTMLDivElement;
  private readonly standingsList: HTMLOListElement;
  private readonly resultsPanel: HTMLDivElement;
  private readonly resultsBody: HTMLTableSectionElement;
  private readonly posLine: HTMLParagraphElement;
  private readonly keyListener: (event: KeyboardEvent) => void;
  private keyboardEnabled = true;

  constructor(handlers: VsCpuHudHandlers) {
    this.handlers = handlers;
    const style = el("style");
    style.textContent = STYLE;

    this.root = el("div", "apex-vscpu");
    this.root.setAttribute("data-testid", "apex-vscpu");

    this.countdown = el("div", "panel countdown", "3");

    this.standingsPanel = el("div", "panel standings");
    this.standingsPanel.append(el("h2", undefined, "Standings"));
    this.standingsList = el("ol");
    this.standingsPanel.append(this.standingsList);

    this.resultsPanel = el("div", "panel results");
    this.resultsPanel.append(el("h2", undefined, "Race result"));
    this.posLine = el("p", "posline", "");
    const table = el("table");
    const head = el("thead");
    const headRow = el("tr");
    headRow.append(
      el("th", undefined, "Pos"),
      el("th", undefined, "Driver"),
      el("th", "num", "Gap"),
      el("th", "num", "Time"),
    );
    head.append(headRow);
    this.resultsBody = el("tbody");
    table.append(head, this.resultsBody);
    const restart = el("button", "btn", "Restart");
    restart.addEventListener("click", () => this.handlers.onRestart());
    const quit = el("button", "btn secondary", "Quit");
    quit.addEventListener("click", () => this.handlers.onQuit());
    const help = el("div", "help", "keys: W/A/S/D or arrows drive · R restart · Q quit");
    this.resultsPanel.append(this.posLine, table, restart, quit, help);

    this.root.append(style, this.countdown, this.standingsPanel, this.resultsPanel);

    this.keyListener = (event) => this.onKey(event);
  }

  mount(target: HTMLElement): void {
    target.append(this.root);
    document.addEventListener("keydown", this.keyListener);
  }

  dispose(): void {
    document.removeEventListener("keydown", this.keyListener);
    this.root.remove();
  }

  setKeyboardEnabled(enabled: boolean): void {
    this.keyboardEnabled = enabled;
  }

  render(controller: RaceVsCpuController): void {
    const phase = controller.phase;
    this.root.dataset.phase = phase;
    this.countdown.classList.toggle("hide", phase !== "countdown");
    this.standingsPanel.classList.toggle("hide", phase !== "racing");
    const showResults = phase === "finished" || phase === "invalidated";
    this.resultsPanel.classList.toggle("hide", !showResults);

    if (phase === "countdown") {
      const remaining = controller.countdownRemaining;
      this.countdown.textContent = remaining > 0 ? String(remaining) : "GO";
      this.countdown.classList.toggle("go", remaining <= 0);
    }

    if (phase === "racing" || phase === "countdown") {
      const standings = controller.standings;
      this.standingsList.replaceChildren();
      standings.forEach((standing, index) => {
        const row = el("li", standing.isPlayer ? "me" : undefined);
        const pos = el("span", "pos", `${index + 1}`);
        const name = el("span", undefined, standing.isPlayer ? "You" : standing.name);
        const gap = el("span", "gap", gapText(standing, index + 1));
        row.append(pos, name, gap);
        this.standingsList.append(row);
      });
    }

    if (showResults) {
      const result = controller.result;
      this.resultsBody.replaceChildren();
      if (result) {
        result.standings.forEach((standing, index) => {
          const row = el("tr", standing.isPlayer ? "me" : undefined);
          row.append(
            el("td", undefined, `${index + 1}`),
            el("td", undefined, standing.isPlayer ? "You" : standing.name),
            el("td", "num", gapText(standing, index + 1)),
            el("td", "num", standing.finishTime !== null ? formatTime(standing.finishTime) : "—"),
          );
          this.resultsBody.append(row);
        });
        const player = result.player.position;
        if (result.valid && player !== null) {
          this.posLine.textContent = `P${player} · ${formatTime(result.player.totalTime)}`;
          this.posLine.classList.remove("invalid");
        } else {
          this.posLine.textContent = "Run invalidated — too many missed gates";
          this.posLine.classList.add("invalid");
        }
      }
    }
  }

  private onKey(event: KeyboardEvent): void {
    if (!this.keyboardEnabled || event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === "q") {
      this.handlers.onQuit();
    } else if (key === "r") {
      this.handlers.onRestart();
    }
  }
}
