import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// #APEX-49 — the drivable-car CI gate must not be silently dropped. The browser
// gate (`e2e/player-car-gate.mjs`) only runs in CI; a rebase that removes the
// `player-car` job or the npm script would leave the playable path unguarded and
// every fast check green (the #APEX-25 class this epic paid for). This static
// test pins the seams by name in milliseconds, the #APEX-26 pattern.
const gate = readFileSync(new URL("../e2e/player-car-gate.mjs", import.meta.url), "utf8");
const workflow = readFileSync(
  new URL("../.github/workflows/e2e.yml", import.meta.url),
  "utf8",
);
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

describe("#APEX-49 drivable-car gate wiring", () => {
  it("exposes the gate as an npm script", () => {
    expect(pkg.scripts["test:player-car"]).toMatch(/e2e\/player-car-gate\.mjs/);
  });

  it("asserts the player-car seam, throttle response and an in-world gate crossing", () => {
    expect(gate).toMatch(/window\.apexStage\?\.player/);
    expect(gate).toMatch(/scene\.scene\.children\.includes\(player\.mesh\)/);
    expect(gate).toMatch(/scene\.update\(1 \/ 60\)/);
    expect(gate).toMatch(/player\.progress/);
    expect(gate).toMatch(/gates\[0\]/);
    // The negative control that proves the gate can fail when the car is gone.
    expect(gate).toMatch(/--stub-car/);
    expect(gate).toMatch(/process\.exitCode\s*=\s*1/);
  });

  it("runs the gate as a required job in the release pipeline (#APEX-15)", () => {
    expect(workflow).toMatch(/player-car:/);
    expect(workflow).toMatch(/test:player-car/);
    expect(workflow).toMatch(/bun run build/);
  });
});
