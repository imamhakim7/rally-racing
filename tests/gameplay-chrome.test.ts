import { describe, expect, it } from "vitest";
import { gameplayChromeVisible } from "../src/ui/gameplayChrome";

// #APEX-66 / #APEX-67 — one predicate rules every gameplay-chrome surface (the
// floating Settings pill and the on-screen touch controls). It is a pure
// projection of the menu's `hidden` attribute, unit-tested here so a future edit
// to either call site cannot make the two drift apart without failing a test.
describe("gameplayChromeVisible (#APEX-66/#APEX-67)", () => {
  it("hides gameplay chrome while the shell menu is open (home / stage select / settings)", () => {
    expect(gameplayChromeVisible(false)).toBe(false);
  });

  it("shows gameplay chrome while a run is live (menu hidden = countdown / racing / finished)", () => {
    expect(gameplayChromeVisible(true)).toBe(true);
  });
});
