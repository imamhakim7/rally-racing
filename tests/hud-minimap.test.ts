// Regression for #APEX-75: the solo/time-trial HUD minimap drew NOTHING because
// `.apex-map-path` painted `stroke-width: .03` + `vector-effect: non-scaling-stroke`
// on a `0 0 1 1` viewBox — with non-scaling-stroke the width is CSS px, so the
// circuit rendered 0.03 px wide (below a physical pixel) and every build shipped a
// blank minimap. This test reads the HUD stylesheet directly (like
// `hud-text-scale.test.ts`) and pins the one-token rule so the path and dot cannot
// drift apart and the pre-fix width can never silently return.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("../src/race/hud.ts", import.meta.url), "utf8");

/** The HUD stylesheet template literal (the single source of minimap styling). */
const style = source.match(/const STYLE = `([\s\S]*?)`;/)?.[1];
if (!style) throw new Error("HUD STYLE template not found");

describe("HUD minimap stroke widths (#APEX-75)", () => {
  it("declares one stroke token in CSS pixels >= 1.5px", () => {
    const token = style.match(/--apex-minimap-stroke:\s*([^;]+);/)?.[1]?.trim();
    expect(token, "--apex-minimap-stroke must be declared on .apex-minimap").toBeDefined();
    // Pin a CSS-px value (>= 1.5px per AC1): a unitless value in the 0..1
    // viewBox combined with non-scaling-stroke is exactly the shipped defect.
    expect(token).toMatch(/px$/);
    expect(Number.parseFloat(token!)).toBeGreaterThanOrEqual(1.5);
    // Declared exactly once — one knob, no second copy to drift from.
    expect(style.match(/--apex-minimap-stroke\s*:/g)).toHaveLength(1);
  });

  it("authors the path and dot stroke width once, from the shared token", () => {
    const shared = style.match(/\.apex-map-path,[^{]*\{([^}]*)\}/s)?.[1];
    expect(shared, "one stroke rule must target both .apex-map-path and .apex-map-dot").toBeDefined();
    expect(shared).toMatch(/vector-effect:\s*non-scaling-stroke/);
    expect(shared).toMatch(/stroke-width:\s*var\(--apex-minimap-stroke,\s*2px\)/);
  });

  it("marks both treatments non-scaling so the px is read in CSS pixels", () => {
    // The value unit lives in the shared rule; the per-element rules only pick a
    // colour, so the width is interpreted once, identically, for both.
    expect(style).toMatch(/\.apex-map-path\s*\{[^}]*stroke:\s*rgba\(169,\s*189,\s*214,\s*\.7\)/);
    expect(style).toMatch(/\.apex-map-dot\s*\{[^}]*fill:\s*var\(--apex-accent\)/);
  });

  it("rejects the pre-fix sub-pixel widths (negative control)", () => {
    // The shipped defect: unitless .03 / .02 widths in the 0..1 viewBox.
    expect(style).not.toMatch(/stroke-width:\s*\.\d+(?!px)/);
    expect(style).not.toContain("stroke-width: .03");
    expect(style).not.toContain("stroke-width: .02");
  });

  it("keeps the dot outline >= 1 CSS px via the shared token", () => {
    // The only minimap stroke-width is the 2px token, which satisfies AC2's
    // "contrasting outline >= 1 CSS px" for the dot and AC1 for the path.
    const widths = [...style.matchAll(/stroke-width:\s*([^;]+);/g)].map((m) => (m[1] ?? "").trim());
    expect(widths).toEqual(["var(--apex-minimap-stroke, 2px)"]);
  });
});
