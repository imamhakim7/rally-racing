import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DEFAULT_WAIT_MS, waitForFunction, waitOptions } from "../e2e/wait.ts";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const HELPER = join("e2e", "wait.ts");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(mjs|ts)$/.test(entry)) out.push(path);
  }
  return out;
}

/**
 * #APEX-39: Playwright's `waitForFunction(fn, arg, options)` takes the argument
 * second, so an options object written there is silently swallowed and the
 * declared timeout is replaced by the 30s default. The behaviour is asserted by
 * executing the helper, and the source scan means a NEW call site cannot
 * re-introduce the bug: it fails the suite instead of waiting 30s in CI.
 */
describe("browser waits (#APEX-39)", () => {
  it("passes the timeout in the options slot, not the argument slot", async () => {
    const calls: unknown[][] = [];
    const page = {
      waitForFunction: async (...args: unknown[]) => {
        calls.push(args);
        return null;
      },
    };

    await waitForFunction(page, "fn", 1_500);

    expect(calls).toEqual([["fn", undefined, { timeout: 1_500 }]]);
  });

  it("keeps a predicate argument and still puts the timeout in the options slot", async () => {
    const calls: unknown[][] = [];
    const page = {
      waitForFunction: async (...args: unknown[]) => {
        calls.push(args);
        return null;
      },
    };

    await waitForFunction(page, "fn", 2_000, "stage_select");

    expect(calls).toEqual([["fn", "stage_select", { timeout: 2_000 }]]);
  });

  it("has an explicit finite default and refuses a missing or nonsense timeout", () => {
    expect(waitOptions(DEFAULT_WAIT_MS)).toEqual({ timeout: 15_000 });
    for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => waitOptions(bad)).toThrow(/positive number of milliseconds/);
    }
  });

  it("is the only place a browser wait is written", () => {
    const files = [...walk(join(repoRoot, "e2e")), ...walk(join(repoRoot, "scripts"))];
    const offenders = files
      .filter((path) => relative(repoRoot, path) !== HELPER)
      .filter((path) => readFileSync(path, "utf8").includes(".waitForFunction("))
      .map((path) => relative(repoRoot, path));

    expect(offenders).toEqual([]);
  });
});
