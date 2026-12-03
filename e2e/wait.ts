// The one place a browser wait is written (#APEX-39).
//
// `page.waitForFunction(pageFunction, arg, options)` takes the *argument* second
// and the *options* third. A call written as
//
//     await page.waitForFunction(fn, { timeout: 5_000 });
//
// therefore puts the options in the argument slot: the declared timeout is
// silently dropped and Playwright's 30s default applies, so a guard that says
// "5 seconds" really waits 30. Nothing fails, nothing warns — the wait just
// stops being the bound the author wrote.
//
// Every browser wait in this repo goes through `waitForFunction` here, and
// tests/wait-for-function.test.ts fails the suite if a call site spells
// `page.waitForFunction` itself again. Bun loads this .ts from the .mjs probes
// directly; there is no build step.

export const DEFAULT_WAIT_MS = 15_000;

/** Just enough of Playwright's Page for the call this module makes. */
export interface WaitablePage {
  waitForFunction: (fn: unknown, arg?: unknown, options?: { timeout: number }) => Promise<unknown>;
}

/** Validate the timeout so a typo cannot silently fall back to 30s. */
export function waitOptions(timeoutMs: number): { timeout: number } {
  if (typeof timeoutMs !== "number" || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError(
      `waitForFunction: timeout must be a positive number of milliseconds, got ${String(timeoutMs)}`,
    );
  }
  return { timeout: timeoutMs };
}

/**
 * `page.waitForFunction(fn, arg, options)` with the options in the options slot.
 * Pass `arg` only when the predicate takes a parameter.
 */
export function waitForFunction(
  page: WaitablePage,
  pageFunction: unknown,
  timeoutMs: number = DEFAULT_WAIT_MS,
  arg?: unknown,
): Promise<unknown> {
  return page.waitForFunction(pageFunction, arg, waitOptions(timeoutMs));
}
