import { describe, expect, it } from "vitest";
import {
  buildResult,
  positionOf,
  rankStandings,
  type StandingCard,
} from "../src/race/vsCpu-results";

const PACE = { referencePace: 20, maxGapSeconds: 60 };

const card = (over: Partial<StandingCard> & { id: string }): StandingCard => ({
  name: over.id,
  isPlayer: false,
  lap: 1,
  distance: 0,
  finishTime: null,
  finished: false,
  ...over,
});

describe("vsCpu results (#APEX-63, gap #APEX-69)", () => {
  it("ranks finished cars by finish time above cars still racing", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-3", distance: 600 }),
        card({ id: "cpu-1", distance: 1500, finished: true, finishTime: 120 }),
        card({ id: "cpu-2", distance: 1500, finished: true, finishTime: 118 }),
      ],
      PACE,
    );
    expect(ranked.map((r) => r.id)).toEqual(["cpu-2", "cpu-1", "cpu-3"]);
  });

  it("orders non-finished cars by descending arc distance", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-3", distance: 300 }),
        card({ id: "cpu-1", distance: 1350 }),
        card({ id: "cpu-2", distance: 750 }),
      ],
      PACE,
    );
    expect(ranked.map((r) => r.id)).toEqual(["cpu-1", "cpu-2", "cpu-3"]);
  });

  it("derives a gap from distance and the reference pace (bounded, never elapsed/progress)", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-1", distance: 1000 }),
        card({ id: "cpu-2", distance: 500 }),
      ],
      PACE,
    );
    const leader = ranked[0]!;
    const trailer = ranked[1]!;
    expect(leader.gap).toBeCloseTo(0); // leader has zero gap
    // (1000 - 500) / 20 = 25 s, not elapsed/progress.
    expect(trailer.gap).toBeCloseTo(25);
  });

  it("reports finished-car gaps against the leader's finish time", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-2", distance: 1500, finished: true, finishTime: 130 }),
        card({ id: "cpu-1", distance: 1500, finished: true, finishTime: 120 }),
      ],
      PACE,
    );
    expect(ranked[0]!.id).toBe("cpu-1");
    expect(ranked[0]!.gap).toBeCloseTo(0);
    expect(ranked[1]!.gap).toBeCloseTo(10);
  });

  it("clamps a large distance gap to the reference lap time bound", () => {
    // A follower ~1500 m behind the leader at 20 m/s would otherwise be 75 s;
    // it must be clamped to the 60 s bound.
    const bounded = rankStandings(
      [
        card({ id: "cpu-lead", distance: 1500 }),
        card({ id: "cpu-tail", distance: 1 }),
      ],
      PACE,
    );
    expect(bounded[1]!.gap).toBeCloseTo(60);
  });

  it("shows no gap for a car with no arc distance (not started)", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-1", distance: 500 }),
        card({ id: "player", isPlayer: true, distance: 0 }),
      ],
      PACE,
    );
    expect(ranked[1]!.gap).toBeNull();
  });

  it("keeps the leader gap zero and bounded even when the leader is near-zero", () => {
    // The regression: a leader at distance ~0.4 m (progress 0.00027) blew up under
    // `elapsed/progress`. With distance the near-zero car is still the leader.
    const ranked = rankStandings(
      [
        card({ id: "cpu-1", distance: 0.4 }),
        card({ id: "cpu-2", distance: 0 }), // not started yet
        card({ id: "cpu-3", distance: 0.1 }), // just behind the near-zero leader
      ],
      PACE,
    );
    const leader = ranked[0]!;
    expect(leader.id).toBe("cpu-1"); // near-zero but still the leader
    expect(leader.gap).toBeCloseTo(0);
    // (0.4 - 0.1) / 20 = 0.015 s — bounded, not (elapsed / 0.00027).
    expect(ranked[1]!.gap).toBeCloseTo(0.015);
    expect(ranked[2]!.gap).toBeNull(); // no distance -> no gap
    for (const row of ranked) {
      if (row.gap !== null) {
        expect(Number.isFinite(row.gap)).toBe(true);
        expect(Math.abs(row.gap!)).toBeLessThanOrEqual(60);
      }
    }
  });

  it("moves order and gap monotonically with relative distance", () => {
    // The trailer holds at 250 m while the leader pulls away: its gap magnitude
    // grows strictly, and the leader's gap stays 0 throughout.
    let lastTrailerGap = -Infinity;
    for (const leaderDistance of [300, 500, 900]) {
      const ranked = rankStandings(
        [
          card({ id: "leader", distance: leaderDistance }),
          card({ id: "trailer", distance: 250 }),
        ],
        PACE,
      );
      expect(ranked[0]!.id).toBe("leader");
      expect(ranked[0]!.gap).toBeCloseTo(0);
      const trailerGap = ranked[1]!.gap!;
      expect(trailerGap).toBeCloseTo((leaderDistance - 250) / 20);
      expect(trailerGap).toBeGreaterThan(lastTrailerGap);
      lastTrailerGap = trailerGap;
    }
  });

  it("breaks exact-tie finishes deterministically by id", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-1", distance: 1500, finished: true, finishTime: 120 }),
        card({ id: "cpu-3", distance: 1500, finished: true, finishTime: 120 }),
        card({ id: "cpu-2", distance: 1500, finished: true, finishTime: 120 }),
      ],
      PACE,
    );
    expect(ranked.map((r) => r.id)).toEqual(["cpu-1", "cpu-2", "cpu-3"]);
  });

  it("keeps every row (no dropped/duplicated car) and the player position", () => {
    const ranked = rankStandings(
      [
        card({ id: "player", isPlayer: true, distance: 1500, finished: true, finishTime: 125 }),
        card({ id: "cpu-1", distance: 1500, finished: true, finishTime: 120 }),
        card({ id: "cpu-2", distance: 1500, finished: true, finishTime: 123 }),
      ],
      PACE,
    );
    const result = buildResult({
      valid: true,
      standings: ranked,
      playerTotalTime: 125,
      playerPenaltySeconds: 0,
      playerId: "player",
    });
    expect(result.standings).toHaveLength(3);
    expect(new Set(result.finishOrder).size).toBe(3);
    expect(result.finishOrder).toEqual(["cpu-1", "cpu-2", "player"]);
    expect(result.player.position).toBe(3);
    expect(positionOf(ranked, "missing")).toBeNull();
  });

  it("marks an invalidated player as unranked but keeps CPU rows", () => {
    const ranked = rankStandings(
      [
        card({ id: "player", isPlayer: true, distance: 450 }),
        card({ id: "cpu-1", distance: 1500, finished: true, finishTime: 120 }),
      ],
      PACE,
    );
    const result = buildResult({
      valid: false,
      standings: ranked,
      playerTotalTime: 0,
      playerPenaltySeconds: 5,
      playerId: "player",
    });
    expect(result.valid).toBe(false);
    expect(result.player.position).toBeNull();
    expect(result.standings).toHaveLength(2);
  });
});
