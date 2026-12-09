import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { shellAnimationsSettled } from "../e2e/settle";

interface MockAnimation {
  playState: "idle" | "running" | "paused" | "finished";
  effect?: { getTiming?: () => { iterations?: number } | undefined } | null;
}

const withDocument = (animations: () => MockAnimation[]) => {
  (globalThis as unknown as { document: { getAnimations: typeof animations } }).document = {
    getAnimations: animations,
  };
};

afterEach(() => {
  delete (globalThis as unknown as { document?: unknown }).document;
});

// #APEX-82: the a11y:shell gate measured on a fixed clock, so it could run axe
// while an entry animation was mid-fade. The predicate is the one behaviour that
// must be deterministic — it is exercised both here (mocked document) and in the
// real gate (`bun run a11y:shell`).
describe("shell entry animation settle predicate (#APEX-82)", () => {
  it("settles when there is no Web Animations API to observe", () => {
    delete (globalThis as unknown as { document?: unknown }).document;
    expect(shellAnimationsSettled()).toBe(true);
  });

  it("waits while a finite animation is still running", () => {
    withDocument(() => [{ playState: "running", effect: { getTiming: () => ({ iterations: 1 }) } }]);
    expect(shellAnimationsSettled()).toBe(false);
  });

  it("waits while a finite animation is paused", () => {
    withDocument(() => [{ playState: "paused", effect: { getTiming: () => ({ iterations: 1 }) } }]);
    expect(shellAnimationsSettled()).toBe(false);
  });

  it("settles once every finite animation has finished", () => {
    withDocument(() => [{ playState: "finished", effect: { getTiming: () => ({ iterations: 1 }) } }]);
    expect(shellAnimationsSettled()).toBe(true);
  });

  it("treats an idle animation as settled", () => {
    withDocument(() => [{ playState: "idle", effect: { getTiming: () => ({ iterations: 1 }) } }]);
    expect(shellAnimationsSettled()).toBe(true);
  });

  it("ignores the decorative infinite sweep so the loading screen cannot hang", () => {
    // `apex-loading-sweep` runs forever (`infinite`); it never changes the glass
    // panels axe measures, so a running infinite loop must not gate the measure.
    withDocument(() => [{ playState: "running", effect: { getTiming: () => ({ iterations: Infinity }) } }]);
    expect(shellAnimationsSettled()).toBe(true);
  });

  it("treats a transition (no iterations) as finite and waits it out", () => {
    // A CSS transition (the loading scrim's opacity fade) reports playState
    // "running" and a finite duration; measuring it mid-fade is the same bug.
    withDocument(() => [{ playState: "running", effect: { getTiming: () => ({}) } }]);
    expect(shellAnimationsSettled()).toBe(false);
  });

  it("stays truthful when an effect exposes no timing", () => {
    withDocument(() => [{ playState: "running", effect: null }]);
    expect(shellAnimationsSettled()).toBe(false);
  });

  it("is a self-contained literal Playwright can serialise into the page", () => {
    // A closure over module scope would render undefined inside the page; the
    // shipped predicate must be a plain function of the page global `document`.
    const source = shellAnimationsSettled.toString();
    expect(source).not.toMatch(/\b(import|require)\s*\(/);
    expect(source).not.toContain("isSettled");
  });

  it("is the gate's settle, not a reintroduced fixed clock", () => {
    // Reintroducing `waitForTimeout` (the fixed 360ms) silently re-opens the race;
    // a fixed clock passes on an idle box and flakes under load, exactly like the
    // pre-fix gate. Pin the gate to the deterministic predicate instead.
    const gate = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "scripts", "check-a11y-shell.mjs");
    const source = readFileSync(gate, "utf8");
    expect(source).not.toContain("waitForTimeout");
    expect(source).toContain("shellAnimationsSettled");
  });

  it("surfaces a settle timeout, never silently no-ops the gate", () => {
    // #APEX-82 review: the settle wait carried `.catch(() => {})`, so a timeout
    // silently ran axe on a mid-animation frame — reintroducing the flake with no
    // signal. The timeout must be a visible harness failure (a `fail(...)`), and
    // the bound must have real headroom (`DEFAULT_WAIT_MS`), not a tight 5s.
    const gate = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "scripts", "check-a11y-shell.mjs");
    const source = readFileSync(gate, "utf8");
    expect(source).toContain("DEFAULT_WAIT_MS");
    expect(source).toContain("entry animation did not settle");
    expect(source).not.toContain("shellAnimationsSettled, 5_000");
    expect(source).not.toMatch(/shellAnimationsSettled[^;]*\.catch\(\(\) => \{\}\);/);
  });
});
