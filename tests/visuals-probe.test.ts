import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// #APEX-78 — the browser probe that proves the shipped vs-CPU mode renders the
// delivered art is itself a seam that a rebase could drop (the #APEX-71 lesson:
// neither `src/main.ts` nor the Playwright scripts are importable by unit tests).
// These pins keep the probe wired to the two acceptance gates so the whole class
// of "primary mode shows programmer art" fails in milliseconds, not in production.
const e2e = readFileSync(new URL("../e2e/race-vs-cpu.mjs", import.meta.url), "utf8");
const probe = readFileSync(new URL("../e2e/visual-probe.mjs", import.meta.url), "utf8");
const evidence = readFileSync(new URL("../scripts/evidence-apex78.mjs", import.meta.url), "utf8");

describe("#APEX-78 vs-CPU visual probe pins", () => {
  it("the e2e race gate asserts the hero visual split during a vs-CPU run", () => {
    expect(e2e).toMatch(/import\s*\{\s*probeVsCpuVisuals\s*\}\s*from\s*"\.\/visual-probe\.mjs"/);
    expect(e2e).toMatch(/checks\.heroVisuals\s*=/);
    expect(e2e).toMatch(/problems\.push\(`vs-CPU field not skinned/);
  });

  it("the probe asserts the hero material split + biome texture/normal binding", () => {
    // Hero split: paint + glass + tyre/rim + livery on EVERY car.
    expect(probe).toMatch(/paint:/);
    expect(probe).toMatch(/glass:/);
    expect(probe).toMatch(/livery:/);
    expect(probe).toMatch(/tyre:/);
    expect(probe).toMatch(/rim:/);
    expect(probe).toMatch(/allCarsHero[\s\S]*?paint && c\.glass && c\.livery/);
    // Ground: the biome texture (map) AND its normal (a `normalMap`, not flat).
    expect(probe).toMatch(/terrainMap:/);
    expect(probe).toMatch(/terrainNormal:/);
  });

  it("the evidence script proves async ordering + restart and frames all six biomes", () => {
    // Deterministic async path: the manifest is held until the run has started.
    expect(evidence).toContain('page.route("**/assets/manifest.json"');
    expect(evidence).toMatch(/proceduralBefore/);
    expect(evidence).toMatch(/controller\?\.restart\(\)/);
    // Probe at 1440x900 + 390x844 and chase frames at 1440/390/360 over 6 biomes.
    expect(evidence).toMatch(/\{ width: 1440, height: 900 \}/);
    expect(evidence).toMatch(/\{ width: 390, height: 844 \}/);
    expect(evidence).toMatch(/\{ width: 360, height: 640 \}/);
    expect(evidence).toMatch(/STAGES\.length|STAGES = \[/);
    expect(evidence).toMatch(/valley-rally/);
  });
});
