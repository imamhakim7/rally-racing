import { describe, expect, it } from "vitest";
import {
  buildResult,
  positionOf,
  rankStandings,
  type StandingCard,
} from "../src/race/vsCpu-results";

const card = (over: Partial<StandingCard> & { id: string }): StandingCard => ({
  name: over.id,
  isPlayer: false,
  lap: 1,
  progress: 0,
  finishTime: null,
  finished: false,
  ...over,
});

describe("vsCpu results (#APEX-63)", () => {
  it("ranks finished cars by finish time above cars still racing", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-3", progress: 0.4 }),
        card({ id: "cpu-1", progress: 1, finished: true, finishTime: 120 }),
        card({ id: "cpu-2", progress: 1, finished: true, finishTime: 118 }),
      ],
      200,
    );
    expect(ranked.map((r) => r.id)).toEqual(["cpu-2", "cpu-1", "cpu-3"]);
  });

  it("orders non-finished cars by descending progress", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-3", progress: 0.2 }),
        card({ id: "cpu-1", progress: 0.9 }),
        card({ id: "cpu-2", progress: 0.5 }),
      ],
      100,
    );
    expect(ranked.map((r) => r.id)).toEqual(["cpu-1", "cpu-2", "cpu-3"]);
  });

  it("projects gaps from progress so a readout exists before any finisher", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-1", progress: 0.5 }),
        card({ id: "cpu-2", progress: 0.25 }),
      ],
      100,
    );
    const leader = ranked[0]!;
    const trailer = ranked[1]!;
    expect(leader.gap).toBeCloseTo(0); // leader has zero projected gap
    expect(trailer.gap).toBeCloseTo(200); // 100/0.25 - 100/0.5 = 200
  });

  it("reports finished-car gaps against the leader's finish time", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-2", progress: 1, finished: true, finishTime: 130 }),
        card({ id: "cpu-1", progress: 1, finished: true, finishTime: 120 }),
      ],
      200,
    );
    expect(ranked[0]!.id).toBe("cpu-1");
    expect(ranked[0]!.gap).toBeCloseTo(0);
    expect(ranked[1]!.gap).toBeCloseTo(10);
  });

  it("breaks exact-tie finishes deterministically by id", () => {
    const ranked = rankStandings(
      [
        card({ id: "cpu-1", progress: 1, finished: true, finishTime: 120 }),
        card({ id: "cpu-3", progress: 1, finished: true, finishTime: 120 }),
        card({ id: "cpu-2", progress: 1, finished: true, finishTime: 120 }),
      ],
      200,
    );
    expect(ranked.map((r) => r.id)).toEqual(["cpu-1", "cpu-2", "cpu-3"]);
  });

  it("keeps every row (no dropped/duplicated car) and the player position", () => {
    const ranked = rankStandings(
      [
        card({ id: "player", isPlayer: true, progress: 1, finished: true, finishTime: 125 }),
        card({ id: "cpu-1", progress: 1, finished: true, finishTime: 120 }),
        card({ id: "cpu-2", progress: 1, finished: true, finishTime: 123 }),
      ],
      200,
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
        card({ id: "player", isPlayer: true, progress: 0.3 }),
        card({ id: "cpu-1", progress: 1, finished: true, finishTime: 120 }),
      ],
      200,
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
