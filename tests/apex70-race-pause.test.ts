import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// #APEX-70 — the vs-CPU pause gate, the pause-first Settings hook and the
// standings non-overlap breakpoint live in the DOM shell + `src/main.ts` (the one
// file no unit test imports). Following #APEX-26 / #APEX-66, these pins catch a
// rebase that silently refunds the fix while typecheck/tests/build stay green.
const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
const vsCpuHud = readFileSync(new URL("../src/race/vsCpuHud.ts", import.meta.url), "utf8");
const settingsPanel = readFileSync(new URL("../src/ui/settingsPanel.ts", import.meta.url), "utf8");

describe("#APEX-70 Race vs CPU pause + pill overlap wiring", () => {
  it("gates the active vs-CPU scene step on the shell pause flag", () => {
    // A paused shell must stop the RaceVsCpuController, not just the solo loop.
    expect(main).toMatch(/if \(paused && vsCpu\) return;\s*\n\s*activeScene\.update\(dt\)/);
  });

  it("pauses on Escape/P during a vs-CPU run by reading the controller phase", () => {
    // The solo session is idle during a vs-CPU run, so the pause key must read
    // the vs-CPU controller phase too.
    expect(main).toMatch(/vsCpu\.scene\.controller\.phase === "racing"/);
    expect(main).toMatch(/race\.session\.phase === "racing"/);
  });

  it("makes the Settings pill pause-first during a race via onBeforeOpen", () => {
    // Opening the sheet while racing defers to the pause overlay instead of
    // letting the car run while the player changes bindings.
    expect(main).toMatch(/onBeforeOpen:/);
    expect(main).toMatch(/onBeforeOpen:[\s\S]*?setPaused\(true\)/);
    expect(main).toMatch(/setPaused\(true\);\s*\n\s*return true/);
  });

  it("routes the pause overlay Restart/Quit to the active run (solo or vs-CPU)", () => {
    expect(main).toMatch(/if \(vsCpu\) vsCpu\.scene\.controller\.restart\(\);\s*\n\s*else restartRace\(\)/);
    expect(main).toMatch(/if \(vsCpu\) quitVsCpu\(\);\s*\n\s*else quitRace\(\)/);
    // Settings from the pause overlay stays paused (no resume-first).
    expect(main).toMatch(/onSettings:\s*\(\)\s*=>\s*\{[^}]*toggle\.click\(\)/);
  });

  it("keeps the standings below the pill on a phone", () => {
    // The top-centre pill bottom is ~48px; on narrow screens the standings card
    // drops below it so the two bubbles never intersect.
    expect(vsCpuHud).toMatch(/@media \(max-width: 520px\)/);
    expect(vsCpuHud).toMatch(/\.apex-vscpu \.standings \{ top: 56px; \}/);
  });

  it("renders the settings sheet above the pause scrim when open", () => {
    // The open sheet must clear the pause scrim (35); a closed pill stays at 30 so
    // it hides behind the scrim while paused, and 38 < loading scrim (40).
    expect(settingsPanel).toMatch(/\.apex-settings-root\.is-open\s*\{\s*z-index: 38;\s*\}/);
  });
});
