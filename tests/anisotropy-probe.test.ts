import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// #APEX-80 — the browser evidence probe that proves the live terrain/road
// materials carry the preset anisotropy is itself a seam a rebase could drop
// (the #APEX-71 lesson: neither `src/main.ts` nor Playwright scripts import into
// unit tests). These pins hold the probe wired to the acceptance gates so "the
// fix sets 1 and the banding never changes" fails in milliseconds, not production.
const probe = readFileSync(new URL("../e2e/visual-probe.mjs", import.meta.url), "utf8");
const evidence = readFileSync(new URL("../scripts/evidence-apex80.mjs", import.meta.url), "utf8");

describe("#APEX-80 anisotropy evidence pins", () => {
  it("exposes a live-material anisotropy read and a forcing seam", () => {
    expect(probe).toMatch(/export function probeTerrainAnisotropy/);
    expect(probe).toMatch(/getMaxAnisotropy\(\)/);
    expect(probe).toMatch(/terrain\?\.map\?\.anisotropy/);
    expect(probe).toMatch(/normalMap\?\.anisotropy/);
    expect(probe).toMatch(/export function setTerrainAnisotropy/);
  });

  it("screenshots the same hill before/after at 1440 and 390 with a streak metric", () => {
    expect(evidence).toMatch(/\{ width: 1440, height: 900 \}/);
    expect(evidence).toMatch(/\{ width: 390, height: 844 \}/);
    expect(evidence).toMatch(/before\.png/);
    expect(evidence).toMatch(/after\.png/);
    expect(evidence).toMatch(/side-by-side\.png/);
    expect(evidence).toMatch(/banding/);
    expect(evidence).toMatch(/APEX-80-evidence\.json/);
  });
});
