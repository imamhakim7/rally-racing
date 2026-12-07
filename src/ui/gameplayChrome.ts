/**
 * Gameplay-chrome visibility predicate (#APEX-66, folded #APEX-67).
 *
 * "Gameplay chrome" is the screen furniture that belongs to a live run — the
 * on-screen touch controls (#APEX-12) and the fixed floating Settings pill
 * (#APEX-12). It may paint only while a run is live: counting down, racing or
 * showing results. While the shell menu is open (home, stage select, settings)
 * both surfaces must hide, or on a phone the steering pad swallows taps on the
 * Race button (#APEX-67) and the Settings pill overlaps the stage-select header
 * (#APEX-66).
 *
 * The single boolean key is the menu's `hidden` attribute: `src/main.ts`
 * subscribes to the race session and toggles that attribute to `true` exactly for
 * the live-run phases (and back to `false` for `stage_select`). This module is the
 * ONE place both surfaces ask "may I show?", so they can never drift apart again.
 */
export function gameplayChromeVisible(menuHidden: boolean): boolean {
  return menuHidden;
}
