import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { makeLogoSvg } from "../src/assets/hero";
import { SHELL_TOKENS_CSS } from "../src/ui/tokens";

const decodeSvg = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);

/**
 * #APEX-74 — the hero mark must read "APEX", not "AIDH". The committed
 * `assets/source/apex-logo.svg` is the golden: it is re-derived from
 * `makeLogoSvg()` and the glyph *set* is pinned so the legacy I/D/H letterforms
 * cannot come back unnoticed.
 */
describe("apex logo glyph set (#APEX-74)", () => {
  it("is deterministic — the same bytes on every call", () => {
    const a = decodeSvg(makeLogoSvg());
    const b = decodeSvg(makeLogoSvg());
    expect(a).toBe(b);
    expect(a.trim()).not.toBe("");
  });

  it("golden: the generator byte-equals the committed asset source (no drift)", () => {
    const committed = readFileSync(join(process.cwd(), "assets/source/apex-logo.svg"), "utf8");
    expect(decodeSvg(makeLogoSvg()).trim()).toBe(committed.trim());
  });

  it("spells APEX: glyph-p / glyph-e / glyph-x are present with the chevron A", () => {
    const svg = decodeSvg(makeLogoSvg());
    expect(svg).toContain('id="glyph-p"');
    expect(svg).toContain('id="glyph-e"');
    expect(svg).toContain('id="glyph-x"');
    // The chevron "A" service mark (orange triangle) is the fourth letterform.
    expect(svg).toContain('M20 132 L90 16 L160 132 Z');
    expect(svg).toContain('fill="#ffb02e"');
  });

  it("cannot spell AIDH: the legacy I / D / H primitives are gone", () => {
    const svg = decodeSvg(makeLogoSvg());
    // I was a bare bar, D a full-height bowl, H a two-stem+bar glyph.
    expect(svg).not.toContain('<rect x="240"');
    expect(svg).not.toContain('M302 132');
    expect(svg).not.toContain('M452 132');
    // The old H was the only blue glyph.
    expect(svg).not.toContain('#2f6fed');
    // No <text> glyphs — the letterforms stay vector shapes (no font dependency).
    expect(svg).not.toContain("<text");
  });
});

describe("apex logo size bound (#APEX-74)", () => {
  it("drops the 320px / 64% wordmark width", () => {
    expect(SHELL_TOKENS_CSS).not.toContain("320px");
    expect(SHELL_TOKENS_CSS).not.toContain("min(64%");
  });

  it("bounds to <=200px desktop and <=56px phone", () => {
    const block = SHELL_TOKENS_CSS.match(/\.apex-logo \{[\s\S]*?\}/)?.[0] ?? "";
    expect(block).toContain("min(46%, 200px)");
    // The phone bound is inside a narrow viewport query.
    expect(SHELL_TOKENS_CSS).toContain("@media (max-width: 480px)");
    const narrow = SHELL_TOKENS_CSS.match(/\(max-width: 480px\) \{[\s\S]*?\}/)?.[0] ?? "";
    expect(narrow).toContain("min(32%, 56px)");
  });
});
