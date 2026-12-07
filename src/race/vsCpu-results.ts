/**
 * Result merge for the Race vs CPU mode (#APEX-63).
 *
 * The live standings and the finish result share one `CarStanding` row shape for
 * the player and every CPU car, so the HUD and the results screen can never
 * disagree about who is where. Ordering is purely structural (ADR 0003): cars are
 * ranked by `(lap desc, progress desc)` — finished cars carry `progress === 1`, so
 * they sit above any car still racing — and ties are broken by actual finish
 * time. Gaps are **projected from progress** so a position readout exists before
 * the first car crosses the line.
 *
 * Pure: no three.js, no DOM, no clock of its own; the caller supplies `elapsed`.
 */
import type { CarStanding, VsCpuResult } from "./types";

/** One row *before* the gap / ordering is resolved (the controller's raw card). */
export type StandingCard = Omit<CarStanding, "gap">;

/** The finish time (or projected finish time) a car is measured against, in seconds. */
function effectiveSeconds(card: StandingCard, elapsed: number): number | null {
  if (card.finished && card.finishTime !== null) return card.finishTime;
  if (!Number.isFinite(card.progress) || !(card.progress > 0)) return null;
  return elapsed / card.progress;
}

/**
 * Rank cards into competition order (lap desc, progress desc, finished first,
 * then finish time), and fill each row's `gap` (seconds behind the leader,
 * negative = leading, `null` before the row is running). Equal-times on the same
 * lap/progress fall back to a stable `id` sort so the output is deterministic.
 */
export function rankStandings(cards: readonly StandingCard[], elapsed: number): CarStanding[] {
  const sorted = [...cards].sort((a, b) => {
    if (a.lap !== b.lap) return b.lap - a.lap;
    if (a.progress !== b.progress) return b.progress - a.progress;
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    if (a.finished && b.finished) {
      const diff = (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity);
      return diff !== 0 ? diff : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    }
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });

  const leaderSeconds = effectiveSeconds(sorted[0]!, elapsed);
  return sorted.map((card) => {
    const seconds = effectiveSeconds(card, elapsed);
    const gap = leaderSeconds === null || seconds === null ? null : seconds - leaderSeconds;
    return { ...card, gap };
  });
}

/**
 * The actual crossing order of every car (finishers by time, then the rest by
 * progress). Mirrors `simulateRace.finishOrder`'s ordering rule so the two lists
 * are directly comparable (ADR 0003).
 */
export function finishOrder(standings: readonly CarStanding[]): string[] {
  return standings.map((row) => row.id);
}

/** 1-based competition position of a row within an already-ranked list. */
export function positionOf(standings: readonly CarStanding[], id: string): number | null {
  const index = standings.findIndex((row) => row.id === id);
  return index < 0 ? null : index + 1;
}

export interface BuildResultInput {
  valid: boolean;
  standings: CarStanding[];
  /** Player's total (splits + penalties) in seconds. */
  playerTotalTime: number;
  /** Player penalty seconds, 0 when valid. */
  playerPenaltySeconds: number;
  /** Player id used to look up their position in the ordered standings. */
  playerId: string;
}

/** Assemble the finish result from an already-ranked standings list. */
export function buildResult(input: BuildResultInput): VsCpuResult {
  const position = input.valid ? positionOf(input.standings, input.playerId) : null;
  return {
    valid: input.valid,
    standings: input.standings.map((row) => ({ ...row })),
    player: {
      position,
      totalTime: input.playerTotalTime,
      penaltySeconds: input.playerPenaltySeconds,
    },
    finishOrder: finishOrder(input.standings),
  };
}
