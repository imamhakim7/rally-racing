import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// #APEX-71 — the screenshot "before" capture raced the boot-time
// `loadVisualAssets()`/`applyVisuals()`. `applyVisuals()` fires once, asynchronously,
// and skins the CURRENT world in place, so the first stage's procedural "before"
// rebuild could be re-skinned between the rebuild and the screenshot (the committed
// `APEX-65-before.json` recorded `alpine-forest` with `terrainMap:'ground'` while
// still claiming `ok:true`). Neither `src/main.ts` nor the evidence script is
// importable by unit tests, so — like #APEX-26 — the seams that make the fix hold are
// pinned by source scan and fail the suite if a rebase reverts them.
const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
const script = readFileSync(new URL("../scripts/screenshot-assets.mjs", import.meta.url), "utf8");

describe("#APEX-71 screenshot 'before' capture must not race the boot-time skin", () => {
  it("exposes the boot-time asset-load settle signal on the usage handle", () => {
    // `usage.ready` starts resolved and is reassigned to the ONE `loadVisualAssets()`
    // promise, which never rejects (its catch swallows failure), so waiting on it
    // means `applyVisuals()` has already fired and can never fire again mid-capture.
    expect(main).toMatch(/ready:\s*Promise\.resolve\(\)/);
    expect(main).toMatch(/ready:\s*Promise<void>;?/);
    expect(main).toMatch(/usage\.ready\s*=\s*loadVisualAssets\(\)/);
  });

  it("awaits the settle signal before the procedural before-capture loop", () => {
    // The wait must land AFTER the page is up and BEFORE `FORCE_PROCEDURAL` runs,
    // otherwise a pending load can still re-skin the rebuilt world.
    const readyIdx = script.indexOf("window.apexAssetUsage?.ready");
    const loopIdx = script.indexOf("for (const id of STAGES)");
    expect(readyIdx).toBeGreaterThan(-1);
    expect(loopIdx).toBeGreaterThan(readyIdx);
    expect(script).toMatch(/await window\.apexAssetUsage\?\.ready/);
  });

  it("gates the before report on every stage staying procedural", () => {
    // The released defect still printed `ok:true`; the invariant is now asserted
    // (no ground `terrainMap`) and folds into both the report and the exit code.
    expect(script).toMatch(/staging\.every\(\(s\) => s\.terrainMap === null\)/);
    expect(script).toMatch(/if \(!report\.ok \|\| !beforeOk\) process\.exitCode = 1/);
  });
});
