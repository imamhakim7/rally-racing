/**
 * Race vs CPU — the playable opponent race (#APEX-63).
 *
 * A pure composition controller (ADR 0001): it builds the CPU field with the same
 * `createRaceField(circuit, { seed, tier })` as `simulateRace` and `AiRaceScene`,
 * owns one input-driven player `Vehicle` (#APEX-45/#APEX-47) and reuses
 * `RaceController` for the player's countdown / ordered gates / result. Every car
 * (player + N CPU) advances on the one fixed `dt`, and each CPU sees the player as
 * a structural `DriverBody` (ADR 0002), so the pack separates from and overtakes a
 * human under the exact rules it uses for itself.
 *
 * The CPU field is stepped in the **same sample-then-step order as
 * `simulateRace`** (all commands are computed against one pre-step snapshot, then
 * every car advances), so a non-interactive run reproduces the deterministic
 * oracle's `finishOrder` bit-for-bit (ADR 0003) — the parity contract the suite
 * asserts. Set `options.autopilot` to drive the player with a seeded `CpuDriver`
 * placeholder for that gate; an interactive scene passes `input` instead.
 *
 * Pure with respect to the clock: no three.js, no DOM, no wall clock. The test
 * path steps it headlessly and checks the CPU finish order against `simulateRace`.
 */
import { NEUTRAL_INPUT, Vehicle, type VehicleInput } from "../physics/vehicle";
import { clamp } from "../physics/util";
import { createContainment } from "../stage/containment";
import { sampleSpline } from "../stage/spline";
import { toStageDefinition } from "../stage/race-adapter";
import type { StageCircuit, WeatherPreset } from "../stage/types";
import { createRaceField, parkOffLineCar } from "../ai/race";
import { CpuDriver } from "../ai/driver";
import { physicsSurfaceAt } from "../ai/surface";
import { coerceDifficultyTier, COMPETENT_HUMAN_SKILL, type DifficultyTier } from "../ai/difficulty";
import type { DriverBody, RacingLine } from "../ai/types";
import { RaceController } from "./race";
import { GateCrossingDetector, type RaceGate } from "./gate-crossing";
import { buildResult, rankStandings, type StandingCard } from "./vsCpu-results";
import type { CarStanding, RacePhase, StageDefinition, VsCpuResult } from "./types";

/** A CPU crossing the line within this many metres is marked finished. */
const FINISH_TOLERANCE = 0.5;
const DEFAULT_MAX_SECONDS = 240;
const DEFAULT_OPPONENTS = 4;
const MAX_STEP = 1;

/**
 * Arc distance (metres along the racing line) nearest a world point in the x/z
 * plane. This is the one measure every vs-CPU car is ranked by (#APEX-69): the
 * player is projected onto `line` exactly as far around the lap as the point on
 * the line nearest it is. Pure and deterministic: scans `line.points`, then adds
 * the along-tangent component for sub-sample precision. Bounded to `[0, length]`.
 */
export function nearestDistanceAlongLine(
  line: RacingLine,
  x: number,
  z: number,
): number {
  const count = line.points.length;
  if (count < 1 || !Number.isFinite(x) || !Number.isFinite(z)) return 0;
  let bestIndex = 0;
  let bestSq = Infinity;
  for (let i = 0; i < count; i += 1) {
    const p = line.points[i]!;
    const dx = p.position.x - x;
    const dz = p.position.z - z;
    const sq = dx * dx + dz * dz;
    if (sq < bestSq) {
      bestSq = sq;
      bestIndex = i;
    }
  }
  const p = line.points[bestIndex]!;
  const along = (x - p.position.x) * p.tangent.x + (z - p.position.z) * p.tangent.z;
  return clamp(p.distance + along, 0, Math.max(line.length, 0));
}

/** Seeded autopilot for the player, used by the non-interactive parity gate. */
export interface VsCpuAutopilot {
  /** Target-speed multiplier; defaults to the "competent human" reference (`1`). */
  skill?: number;
  /** Metres ahead of the front row to launch the player (default 0 = pole). */
  headStart?: number;
}

export interface VsCpuOptions {
  circuit: StageCircuit;
  tier: DifficultyTier;
  /** Determinism seed for the CPU field (default 1). */
  seed?: number;
  /** Number of CPU opponents (default 4, min 1). */
  opponentCount?: number;
  /** Results label (default "You"). */
  playerName?: string;
  /** Resolved #APEX-46 gates, for the player's crossing detector. */
  gates: RaceGate[];
  /** Latest player command each fixed step; omitted = inert (non-interactive). */
  input?: () => VehicleInput;
  /**
   * Drive the player with a seeded `CpuDriver` placeholder instead of `input`
   * (the non-interactive run of ADR 0003). Mutually exclusive with `input`.
   */
  autopilot?: VsCpuAutopilot | null;
  /** Hard cap on simulated seconds (default 240). */
  maxSeconds?: number;
  /** Physics-surface weather the field samples; default "clear" (matches `simulateRace`). */
  weather?: WeatherPreset;
}

/** The player body the CPU pack must see and avoid (ADR 0002). */
class PlayerBody implements DriverBody {
  readonly id = "player";
  constructor(
    private readonly vehicle: Vehicle,
    private readonly hasFinished: () => boolean,
  ) {}

  get finished(): boolean {
    return this.hasFinished();
  }

  position(): { x: number; z: number } {
    const state = this.vehicle.getState();
    return { x: state.x, z: state.z };
  }

  speed(): number {
    const state = this.vehicle.getState();
    return Math.hypot(state.vLong, state.vLat);
  }
}

export interface RaceVsCpuController {
  readonly phase: RacePhase;
  /** Player + every CPU, in live order, gaps filled. */
  readonly standings: CarStanding[];
  /** The merged result once the player has finished or been invalidated. */
  readonly result: VsCpuResult | null;
  /** The in-world player vehicle (#APEX-45); rendered by the scene. */
  readonly playerVehicle: Vehicle;
  /** The seeded CPU field (one `CpuDriver` per opponent). */
  readonly drivers: readonly CpuDriver[];
  /** The shared racing line the field and the player start are placed from. */
  readonly line: RacingLine;
  /** Whole seconds left on the countdown (0 once racing). */
  readonly countdownRemaining: number;
  /** The id of the most recent player gate crossing (evidence/e2e); null before the first. */
  readonly lastGateId: string | null;
  /** Enter the countdown and (re)place the field. */
  start(): void;
  /** Advance the player + CPU field by one fixed step. */
  update(dt: number): void;
  /** Feed a player gate crossing (the controller also detects them internally). */
  crossGate(gateId: string): void;
  /** Re-run the same seeded field from the countdown. */
  restart(): void;
  /** Abandon the run and return to stage select. */
  quit(): void;
}

/** Build the player's stage definition: one lap (ADR 0003), no authored opponents. */
function playerStage(circuit: StageCircuit, lineLength: number): StageDefinition {
  const definition = toStageDefinition(circuit, lineLength, 1);
  return { ...definition, opponents: [] };
}

export function createRaceVsCpuController(options: VsCpuOptions): RaceVsCpuController {
  const circuit = options.circuit;
  const tier = coerceDifficultyTier(options.tier);
  const seed = options.seed ?? 1;
  const opponentCount = Number.isFinite(options.opponentCount)
    ? Math.max(1, Math.floor(options.opponentCount!))
    : DEFAULT_OPPONENTS;
  const maxSeconds = options.maxSeconds ?? DEFAULT_MAX_SECONDS;
  const playerName = options.playerName ?? "You";
  const input = options.input ?? ((): VehicleInput => ({ ...NEUTRAL_INPUT }));
  const weather = options.weather ?? "clear";
  const autopilot = options.autopilot ?? null;
  const specs = Array.from({ length: opponentCount }, (_, i) => ({ id: `cpu-${i + 1}` }));

  const spline = sampleSpline(circuit.spline, circuit.road.sampleStep);
  const sampleStep = circuit.road.sampleStep;
  // Match `simulateRace`'s on-road containment (no shoulder) so the CPU field is
  // subject to the identical soft barrier, never able to ride off the ribbon.
  const containment = createContainment(circuit, spline, 0);

  const race = new RaceController({ playerName });
  const detector = new GateCrossingDetector(options.gates);
  const playerVehicle = new Vehicle();
  // The player has "finished" once the RaceController has finished the run;
  // during countdown/racing it is a live body the pack must avoid.
  const playerBody = new PlayerBody(playerVehicle, () => race.phase === "finished");

  let drivers: CpuDriver[] = [];
  let line: RacingLine = null as unknown as RacingLine;
  let halfWidth = 0;
  let elapsed = 0;
  let playerDriver: CpuDriver | null = null;
  let lastGateId: string | null = null;
  /** Arc distance along the racing line of the player (monotonic while racing). */
  let playerDistance = 0;

  /** The reference pace the standings measure distance gaps against (#APEX-69). */
  function pace() {
    const referenceTime = line.referenceTime;
    const referencePace = referenceTime > 0 ? line.length / referenceTime : 0;
    return { referencePace, maxGapSeconds: referenceTime };
  }

  /** Rebuild the identical seeded field and place the player. */
  function placeField(): void {
    const field = createRaceField(circuit, { cars: [...specs], seed, tier });
    drivers = field.drivers;
    line = field.line;
    halfWidth = field.halfWidth;

    const front = drivers.reduce((m, d) => Math.max(m, d.distance), 0);
    const startDistance = front + (autopilot?.headStart ?? 0);
    playerDistance = startDistance;

    if (autopilot) {
      const driver = new CpuDriver({
        id: "player",
        skill: autopilot.skill ?? COMPETENT_HUMAN_SKILL,
        vehicle: playerVehicle,
      });
      driver.setSampleStep(sampleStep);
      driver.placeOnLine(line, startDistance, 0);
      playerDriver = driver;
    } else {
      const start = line.sampleAtDistance(startDistance);
      playerVehicle.reset({
        x: start.position.x,
        z: start.position.z,
        yaw: Math.atan2(start.tangent.x, start.tangent.z),
      });
      playerDriver = null;
    }
  }
  placeField();

  function surfaceAt(distance: number) {
    return physicsSurfaceAt(circuit, clamp(distance / Math.max(line.length, 1), 0, 1), weather);
  }

  /** Step the CPU field in `simulateRace`'s sample-then-step order. */
  function stepCpuField(step: number): void {
    const opponents: DriverBody[] = [...drivers, playerBody];

    // Sample every command from the same pre-step snapshot (finish detection and
    // parking happen here, exactly as `simulateRace` does).
    const commands: VehicleInput[] = new Array(drivers.length);
    for (let i = 0; i < drivers.length; i += 1) {
      const driver = drivers[i]!;
      if (driver.finished) {
        commands[i] = NEUTRAL_INPUT;
        continue;
      }
      const command = driver.control(line, surfaceAt(driver.distance), opponents);
      if (driver.distance >= line.length - FINISH_TOLERANCE) {
        driver.markFinished(elapsed);
        parkOffLineCar(driver, line, halfWidth, i);
        commands[i] = NEUTRAL_INPUT;
      } else {
        commands[i] = command;
      }
    }

    // Advance every car in a stable order using the pre-sampled commands.
    for (let i = 0; i < drivers.length; i += 1) {
      const driver = drivers[i]!;
      if (driver.finished) {
        driver.vehicle.step(commands[i]!, step, surfaceAt(driver.distance));
        continue;
      }
      driver.vehicle.step(commands[i]!, step, surfaceAt(driver.distance));
      driver.refreshProgress(line);
      containment.apply(driver.vehicle);
      driver.refreshProgress(line);
    }
  }

  /** Step the player once and fold any gate crossings into the RaceController. */
  function stepPlayer(step: number): void {
    const state = playerVehicle.getState();
    const t = clamp(containment.project(state.x, state.z).t, 0, 1);
    const surface = physicsSurfaceAt(circuit, t, weather);
    const command =
      playerDriver !== null ? playerDriver.control(line, surface, drivers) : input();
    playerVehicle.step(command, step, surface);
    containment.apply(playerVehicle);
    const next = playerVehicle.getState();
    // Latch the player's arc distance monotonically: the measure can only grow
    // while racing, so order/gap follow relative distance, never dither (#APEX-69).
    playerDistance = Math.max(playerDistance, nearestDistanceAlongLine(line, next.x, next.z));
    for (const gateId of detector.update({ x: next.x, z: next.z })) {
      race.crossGate(gateId);
      lastGateId = gateId;
    }
  }

  function playerCard(): StandingCard {
    const finished = race.phase === "finished";
    return {
      id: playerBody.id,
      name: playerName,
      isPlayer: true,
      lap: race.currentLap,
      distance: finished ? line.length : clamp(playerDistance, 0, line.length),
      finishTime: finished && race.result ? race.result.totalTime : null,
      finished,
    };
  }

  function cpuCards(): StandingCard[] {
    return drivers.map((driver) => ({
      id: driver.id,
      name: driver.id,
      isPlayer: false,
      lap: 1,
      distance: clamp(driver.distance, 0, line.length),
      finishTime: driver.finishTime,
      finished: driver.finished,
    }));
  }

  function currentResult(): VsCpuResult | null {
    if (race.phase !== "finished" && race.phase !== "invalidated") return null;
    const standings = rankStandings([playerCard(), ...cpuCards()], pace());
    const player = race.result;
    return buildResult({
      valid: race.phase === "finished",
      standings,
      playerTotalTime: player ? player.totalTime : 0,
      playerPenaltySeconds: player ? player.penaltySeconds : 0,
      playerId: playerBody.id,
    });
  }

  return {
    get phase() {
      return race.phase;
    },
    get playerVehicle() {
      return playerVehicle;
    },
    get drivers() {
      return drivers;
    },
    get line() {
      return line;
    },
    get countdownRemaining() {
      return race.countdownRemaining;
    },
    get lastGateId() {
      return lastGateId;
    },
    get standings() {
      return rankStandings([playerCard(), ...cpuCards()], pace());
    },
    get result() {
      return currentResult();
    },
    start() {
      placeField();
      detector.reset();
      elapsed = 0;
      lastGateId = null;
      race.startStage(playerStage(circuit, line.length));
    },
    update(rawDt: number) {
      const step = rawDt > 0 && Number.isFinite(rawDt) ? Math.min(rawDt, MAX_STEP) : 0;
      if (step === 0) return;

      race.update(step);
      const phase = race.phase;

      if (phase === "countdown" || phase === "stage_select") return;

      if (phase === "racing") {
        stepCpuField(step);
        stepPlayer(step);
        elapsed += step;
        return;
      }

      // finished / invalidated: keep the CPU field racing so every car crosses the
      // line for the results screen; the player holds (done, or rooted out).
      if (elapsed >= maxSeconds) return;
      if (drivers.every((d) => d.finished)) return;
      stepCpuField(step);
      elapsed += step;
    },
    crossGate(gateId: string) {
      race.crossGate(gateId);
    },
    restart() {
      placeField();
      detector.reset();
      elapsed = 0;
      lastGateId = null;
      race.restart();
    },
    quit() {
      race.quit();
      elapsed = 0;
      lastGateId = null;
      detector.reset();
    },
  };
}
