import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MENU_STYLE } from "../src/ui/menu";

// #APEX-66 — the stage-select header must never clip above the viewport on a
// phone, and the persistent Settings pill must never overlap menu content. The
// layout rule lives in the injected `MENU_STYLE`; the pill-visibility rule lives
// in the `src/main.ts` composition root (the one file no unit test imports, so it
// is pinned by source seam the same way #APEX-26 pins the boot wiring).
describe("menu shell layout (#APEX-66)", () => {
  it("centres a screen only when it fits, so a tall menu stacks below the safe area", () => {
    // `margin: auto` on a grid item centres it when shorter than the container and
    // aligns it to the grid's top padding when taller — the clip fix. `place-items:
    // center` is the pattern that pushed the stage-select header above the viewport.
    expect(MENU_STYLE).toMatch(/\.apex-menu__screen\s*\{\s*width:\s*min\(100%,\s*var\(--maxw-shell\)\);\s*margin:\s*auto;\s*\}/);
    expect(MENU_STYLE).not.toMatch(/\.apex-menu\s*\{[^}]*place-items:\s*center/);
  });

  it("keeps the safe-area + gutter top padding so the header sits below the notch", () => {
    expect(MENU_STYLE).toMatch(
      /padding:\s*calc\(var\(--gutter\) \+ var\(--safe-t\)\) var\(--gutter\) calc\(var\(--gutter\) \+ var\(--safe-b\)\)/,
    );
  });
});

// #APEX-66 / #APEX-67 — hide gameplay chrome (the persistent Settings pill AND the
// on-screen touch controls) while the shell menu is open, through ONE predicate.
describe("gameplay-chrome visibility coordination (#APEX-66)", () => {
  const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");

  it("drives both chrome surfaces from the shared predicate keyed on the menu's hidden attribute", () => {
    expect(main).toMatch(/const visible = gameplayChromeVisible\(menu\.element\.hidden\)/);
    expect(main).toMatch(/settingsPanel\.element\.hidden = !visible/);
    expect(main).toMatch(/touch\?\.setVisible\(visible\)/);
  });

  it("observes the menu hidden attribute with the single sync function", () => {
    expect(main).toMatch(/new MutationObserver\(syncGameplayChromeWithMenu\)\.observe\(menu\.element/);
    expect(main).toMatch(/attributeFilter:\s*\["hidden"\]/);
  });

  it("never shows the touch layer unconditionally at boot", () => {
    expect(main).not.toMatch(/touch\?\.setVisible\(true\)/);
  });
});
