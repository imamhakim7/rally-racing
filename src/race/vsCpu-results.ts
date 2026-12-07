/**
 * Result merge for the Race vs CPU mode (#APEX-63, corrected #APEX-69).
 *
 * The live standings and the finish result share one `CarStanding` row shape for
 * the player and every CPU car, so the HUD and the results screen can never
 * disagree about who is where. Ordering is purely structural (ADR 0003): cars are
 * ranked by `(lap desc, distance desc)` — every car's `distance` is arc distance
 * along the racing line (metres), the **one** measure — and finished cars carry a
 * real crossing time that breaks ties. Gaps are **derived from distance and a
 * reference pace** and clamped to the stage's reference lap time, so a readout
 * exists before the first crossing and can never explode the way `elapsed /
 * progress` did for a car with tiny progress (#APEX-69). A not-yet-started car
 * shows no gap (`null`).
 *
 * Pure: no three.js, no DOM, no clock of its own; the caller supplies the pace.
 */
import { clamp } from "../physics/util";
import type { CarStanding, VsCpuResult } from "./types";

/** One row *before* the gap / ordering is resolved (the controller's raw card). */
export type StandingCard = Omit<CarStanding, "gap">;

/**
 * Reference pace the controller measures distance gaps against.
 */
export interface StandingsPace {
  /** Reference pace in metres/second (`line.length / line.referenceTime`). */
  referencePace: number;
  /** Absolute seconds a gap is clamped to (`line.referenceTime`). */
  maxGapSeconds: number;
}

/**
 * Seconds a card is behind the leader, from one shared measure (arc distance).
 *
 * - A card with no arc distance (not started) has no gap.
 * - Two finished cars compare their real crossing times.
 * - Otherwise the gap is `(leaderDistance - distance) / referencePace`, clamped
 *   to `±maxGapSeconds` so it can never exceed the stage's reference lap time.
 */
function gapSeconds(
  card: StandingCard,
  leader: StandingCard,
  referencePace: number,
  maxGapSeconds: number,
): number | null {
  if (!Number.isFinite(card.distance) || !(card.distance > 0)) return null;
  const pace = referencePace > 0 ? referencePace : 1;

  let raw: number;
  if (
    card.finished &&
    leader.finished &&
    card.finishTime !== null &&
    leader.finishTime !== null
  ) {
    raw = card.finishTime - leader.finishTime;
  } else {
    raw = (leader.distance - card.distance) / pace;
  }
  return clamp(raw, -maxGapSeconds, maxGapSeconds);
}

/**
 * Rank cards into competition order (lap desc, distance desc, finished first,
 * then finish time), and fill each row's `gap` (seconds behind the leader,
 * negative = leading, `null` before the row is running). Equal-distances on the
 * same lap fall back to a stable `id` sort so the output is deterministic.
 */
export function rankStandings(cards: readonly StandingCard[], pace: StandingsPace): CarStanding[] {
  const maxGapSeconds = Number.isFinite(pace.maxGapSeconds) ? Math.max(0, pace.maxGapSeconds) : 0;
  const sorted = [...cards].sort((a, b) => {
    if (a.lap !== b.lap) return b.lap - a.lap;
    if (a.distance !== b.distance) return b.distance - a.distance;
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    if (a.finished && b.finished) {
      const diff = (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity);
      return diff !== 0 ? diff : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    }
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });

  const leader = sorted[0]!;
  return sorted.map((card) => ({
    ...card,
    gap: gapSeconds(card, leader, pace.referencePace, maxGapSeconds),
  }));
}

/**
 * The actual crossing order of every car (finishers by time, then the rest by
 * distance). Mirrors `simulateRace.finishOrder`'s ordering rule so the two lists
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
