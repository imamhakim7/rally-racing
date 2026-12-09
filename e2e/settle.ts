/**
 * #APEX-82 — wait for the shell entry animations to actually finish.
 *
 * The a11y:shell gate used to hang a fixed `page.waitForTimeout(360)` after
 * entering a screen and then ran axe. The entry animations are CSS animations —
 * the menu screen begins `apex-menu-in` at `--dur-slow` (320ms) and the HUD
 * panels fade `apex-hud-fade` at `--dur` (180ms) — so under load axe could run
 * while an ancestor still had opacity < 1, compositing the text against a
 * mid-fade background and reporting a spurious sub-AA colour-contrast violation
 * on a different node every run.
 *
 * The settle predicate below replaces the fixed clock: it polls
 * `document.getAnimations()` and returns true only once every *finite* animation
 * and transition has reached `finished`/`idle`. The one decorative animation that
 * runs forever — the loading sweep (`apex-loading-sweep`, `infinite`) — is ignored
 * because it never changes the panels axe measures. The predicate is a
 * self-contained function literal (no module references) so Playwright can
 * serialise it straight into the page for `page.waitForFunction`. `document`
 * resolves as a page global there and as `globalThis.document` in the unit test.
 */
export function shellAnimationsSettled(): boolean {
  if (typeof document === "undefined" || typeof document.getAnimations !== "function") {
    // No Web Animations timing to observe — nothing to wait for.
    return true;
  }
  for (const animation of document.getAnimations()) {
    let iterations: number | undefined;
    try {
      const timing = animation.effect && animation.effect.getTiming ? animation.effect.getTiming() : undefined;
      if (timing && typeof timing.iterations === "number") iterations = timing.iterations;
    } catch {
      // A non-timing effect carries no iteration count; treat it as finite.
    }
    if (iterations !== Infinity && animation.playState !== "finished" && animation.playState !== "idle") {
      return false;
    }
  }
  return true;
}
