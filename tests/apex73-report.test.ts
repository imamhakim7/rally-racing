import { afterAll, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runPipeline } from "../src/assets/pipeline.ts";
import type { BudgetConfig, LoadProfile } from "../src/assets/types.ts";

/**
 * #APEX-73 / AC5 — the committed budget report must be reproducible from the
 * committed sources. Regenerating the pack redisplays every content hash the
 * report records, byte-identically: a report that was authored against a
 * pre-rebase source tree (e.g. the #APEX-72 wordmark shrink) stays stale when the
 * merge lands, and that staleness was exactly the gate failure this test pins.
 */
const ROOT = process.cwd();
const budgets = JSON.parse(readFileSync(join(ROOT, "docs/assets/budgets.json"), "utf8")) as BudgetConfig;
const profiles = JSON.parse(readFileSync(join(ROOT, "docs/assets/load-profiles.json"), "utf8")) as Record<string, LoadProfile>;

const tempDirs: string[] = [];
afterAll(() => {
  for (const d of tempDirs) rmSync(d, { recursive: true, force: true });
});

describe("committed budget report matches a fresh build (#APEX-73)", () => {
  it("regenerates the committed asset hashes byte-identically", async () => {
    const committed = JSON.parse(
      readFileSync(join(ROOT, "docs/evidence/APEX-65-budget-report.json"), "utf8"),
    ) as {
      totals: { bytes: number; count: number };
      assets: { logicalName: string; hash: string; bytes: number }[];
    };

    const outDir = mkdtempSync(join(tmpdir(), "apex73-report-"));
    tempDirs.push(outDir);
    const result = await runPipeline({
      sourceDir: join(ROOT, "assets/source"),
      outDir,
      budgets,
      profile: profiles[budgets.profile]!,
      generatedAt: "2026-01-01T00:00:00.000Z",
      geometry: "meshopt",
      trials: 1,
      seed: 1,
    });

    expect(result.manifest.assets).toHaveLength(committed.assets.length);
    const fresh = new Map(result.manifest.assets.map((a) => [a.logicalName, a]));
    for (const asset of committed.assets) {
      const built = fresh.get(asset.logicalName);
      expect(built, `asset ${asset.logicalName} present in fresh build`).toBeTruthy();
      expect(built!.hash, `hash of ${asset.logicalName}`).toBe(asset.hash);
      expect(built!.bytes, `bytes of ${asset.logicalName}`).toBe(asset.bytes);
    }
    expect(result.manifest.totals.bytes).toBe(committed.totals.bytes);
    expect(result.manifest.totals.count).toBe(committed.totals.count);
  });
});
