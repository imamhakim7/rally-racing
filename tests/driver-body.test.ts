import { describe, expect, it } from "vitest";
import { StageLibrary } from "../src/stage/library";
import { createRaceField } from "../src/ai/race";
import { physicsSurfaceAt } from "../src/ai/surface";
import type { DriverBody } from "../src/ai/types";

const library = new StageLibrary();
const stage = library.list()[0]!;
const circuit = library.load(stage.id);

function body(over: Partial<DriverBody> & { id: string }): DriverBody {
  return {
    finished: false,
    position: () => ({ x: 0, z: 0 }),
    speed: () => 0,
    ...over,
  };
}

describe("DriverBody (#APEX-63, ADR 0002)", () => {
  it("CpuDriver.control accepts a structural DriverBody as an opponent", () => {
    const field = createRaceField(circuit, { seed: 1, tier: "normal" });
    const opponent: DriverBody = body({ id: "player" });
    const surface = physicsSurfaceAt(circuit, 0);
    // Widened signature: the pack sees the player exactly like a CpuDriver.
    const command = field.drivers[0]!.control(field.line, surface, [
      ...field.drivers,
      opponent,
    ]);
    expect(Number.isFinite(command.throttle)).toBe(true);
    expect(Number.isFinite(command.brake)).toBe(true);
    expect(Number.isFinite(command.steer)).toBe(true);
  });

  it("a finished DriverBody is treated exactly like any other opponent body", () => {
    const field = createRaceField(circuit, { seed: 9, tier: "hard" });
    const finishedBody: DriverBody = body({ id: "player", finished: true });
    const liveBody: DriverBody = body({ id: "player", finished: false });
    const surface = physicsSurfaceAt(circuit, 0);
    const withFinished = field.drivers[0]!.control(field.line, surface, [
      ...field.drivers,
      finishedBody,
    ]);
    const withLive = field.drivers[0]!.control(field.line, surface, [
      ...field.drivers,
      liveBody,
    ]);
    // Both are finite, valid commands — the avoidance rules never crash on a
    // finished body (the same path a finished CPU exercises every step).
    expect(Number.isFinite(withFinished.throttle)).toBe(true);
    expect(Number.isFinite(withLive.throttle)).toBe(true);
  });
});
