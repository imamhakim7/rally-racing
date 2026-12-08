import { describe, expect, it } from "vitest";
import { gapText, isLeader } from "../src/race/vsCpuHud";
import { rankStandings, type StandingCard } from "../src/race/vsCpu-results";
import type { CarStanding } from "../src/race/types";

const standing = (over: Partial<CarStanding> & { id: string }): CarStanding => ({
  name: over.name ?? over.id,
  isPlayer: false,
  lap: 1,
  distance: 0,
  gap: null,
  finishTime: null,
  finished: false,
  ...over,
});

const card = (over: Partial<StandingCard> & { id: string }): StandingCard => ({
  name: over.id,
  isPlayer: false,
  lap: 1,
  distance: 0,
  finishTime: null,
  finished: false,
  ...over,
});

describe("isLeader (#APEX-72)", () => {
  it("is true for rank 1 only", () => {
    expect(isLeader(1)).toBe(true);
    expect(isLeader(2)).toBe(false);
    expect(isLeader(3)).toBe(false);
    expect(isLeader(0)).toBe(false);
  });
});

describe("gapText (#APEX-72: LEAD is a position, not a gap magnitude)", () => {
  it("labels rank 1 LEAD regardless of gap magnitude", () => {
    expect(gapText(standing({ id: "cpu-1", gap: 0 }), 1)).toBe("LEAD");
    expect(gapText(standing({ id: "cpu-1", gap: 0.001 }), 1)).toBe("LEAD");
    expect(gapText(standing({ id: "cpu-1", gap: 0.004 }), 1)).toBe("LEAD");
  });

  it("labels rank 2 with a 1 ms gap as +0:00.001, never LEAD", () => {
    expect(gapText(standing({ id: "cpu-2", gap: 0.001 }), 2)).toBe("+0:00.001");
  });

  it("reads a tie for a non-leader as +0:00.000", () => {
    expect(gapText(standing({ id: "cpu-2", gap: 0 }), 2)).toBe("+0:00.000");
  });

  it("renders a not-started car as an em dash, even at rank 1", () => {
    expect(gapText(standing({ id: "cpu-3", gap: null }), 3)).toBe("—");
    expect(gapText(standing({ id: "cpu-1", gap: null }), 1)).toBe("—");
  });

  it("fixture: three cars within 5 ms at the start line -> exactly one LEAD", () => {
    // Same "one predicate" path the live panel and results table drive: rank the
    // raw cards, then label each row by (standings, 1-based rank). Every gap is
    // under the old 5 ms threshold, so the previous gap-based rule would mark all
    // three LEAD; the position rule marks exactly one.
    const ranked = rankStandings(
      [
        card({ id: "cpu-2", distance: 999.98 }),
        card({ id: "cpu-1", distance: 1000 }),
        card({ id: "cpu-3", distance: 999.92 }),
      ],
      { referencePace: 20, maxGapSeconds: 60 },
    );
    for (const row of ranked) {
      expect(Math.abs(row.gap!)).toBeLessThan(0.005);
    }
    const labels = ranked.map((row, index) => gapText(row, index + 1));
    expect(labels).toEqual(["LEAD", "+0:00.001", "+0:00.004"]);
    expect(labels.filter((label) => label === "LEAD")).toHaveLength(1);
  });
});
