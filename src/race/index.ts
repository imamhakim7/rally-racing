export { RaceController, type RaceControllerOptions } from "./race";
export { StageSession, type RaceListener } from "./session";
export { RaceHud, type RaceHudHandlers, type HudMinimap } from "./hud";
export {
  buildHudState,
  buildPaceNoteHud,
  minimapDot,
  type HudPaceNotes,
  type HudState,
  type HudSplit,
  type HudTelemetry,
  type SplitDirection,
} from "./hud-model";
export {
  PaceNoteTracker,
  buildPaceNotes,
  nearestDistanceOnSpline,
  noteCall,
  severityForAngle,
  type NoteDirection,
  type PaceNote,
  type PaceNoteOptions,
  type PaceNoteTrackerOptions,
  type PaceNoteView,
} from "./pace-notes";
export {
  createSpeechVoice,
  type SpeechSource,
  type SpeechSynthesisLike,
  type SpeechSynthesisUtteranceLike,
  type Voice,
  type VoiceOptions,
} from "./voice";
export {
  createVehicleTelemetryFeed,
  slip01FromTelemetry,
  type TelemetryFeed,
  type VehicleTelemetrySource,
} from "./telemetry";
export {
  GateCrossingDetector,
  type RaceGate,
  type PlanePosition,
} from "./gate-crossing";
export {
  createRaceVsCpuController,
  type RaceVsCpuController,
  type VsCpuOptions,
} from "./raceVsCpu";
export {
  buildResult,
  finishOrder,
  positionOf,
  type BuildResultInput,
  type StandingCard,
} from "./vsCpu-results";
export { VsCpuHud, type VsCpuHudHandlers } from "./vsCpuHud";
export { createDemoStage, defineStage } from "./stage";
export {
  formatDelta,
  formatSpeed,
  formatTime,
  playerPosition,
  positionForTime,
  rankStandings,
  referenceTimeAt,
  splitDelta,
  sumSplits,
} from "./results";
export type {
  CarStanding,
  CheckpointDef,
  OpponentDef,
  RacePhase,
  RaceResult,
  ReferenceSplit,
  Split,
  StageDefinition,
  Standing,
  VsCpuResult,
} from "./types";

import { RaceHud, type HudMinimap, type RaceHudHandlers } from "./hud";
import { StageSession } from "./session";
import { createDemoStage } from "./stage";
import { GateCrossingDetector, type RaceGate } from "./gate-crossing";
import type { TelemetryFeed } from "./telemetry";
import type { StageDefinition } from "./types";
import type { RaceControllerOptions } from "./race";

export interface RaceBootOptions extends RaceControllerOptions {
  /** Stage to load; defaults to the bundled demo stage. */
  stage?: StageDefinition;
  /** Where to mount the HUD overlay (defaults to `document.body`). */
  hudRoot?: HTMLElement;
  /** Speed telemetry source for the HUD (absent = speed shown as `–`). */
  telemetry?: TelemetryFeed;
  /** Circuit minimap path from `StageWorld` (absent = no minimap). */
  minimap?: HudMinimap | null;
  /** Advance to the next stage from the results screen (#APEX-11). */
  onNextStage?: () => void;
  /** Show the HUD's built-in select panel; set false when menus own selection. */
  stageSelect?: boolean;
  /**
   * Resolved stage gates (#APEX-46) the car is detected against. When supplied
   * with `carPosition`, crossings reach `RaceController.crossGate` from the car
   * instead of the (now removed) HUD keyboard harness.
   */
  gates?: readonly RaceGate[];
  /** The player car's x/z position for gate detection (#APEX-46). */
  carPosition?: () => { x: number; z: number } | null;
}

export interface RaceBoot {
  session: StageSession;
  hud: RaceHud;
  /** Advance the race clock by one fixed step (wire into the engine). */
  update: (dt: number) => void;
  /** Render the overlay (call every frame). */
  render: () => void;
  /** Swap the gates detected against (a stage change re-arms the detector). */
  setGates: (gates: readonly RaceGate[]) => void;
  dispose: () => void;
}

/**
 * Compose a playable stage: a `StageSession` plus its `RaceHud`. Gate crossings
 * are detected from the player car's in-world position against the stage gate
 * transforms (#APEX-46) and fed to `RaceController.crossGate`; the keyboard
 * harness that used to simulate them is gone. Returns `update`/`render` hooks for
 * the engine composition root and a `dispose` that tears the overlay down.
 */
export function bootRace(options: RaceBootOptions = {}): RaceBoot {
  const session = new StageSession(options.stage ?? createDemoStage(), {
    maxDelta: options.maxDelta,
    playerName: options.playerName,
  });

  const detector = options.gates ? new GateCrossingDetector(options.gates) : null;

  // A fresh run (start / startWith / restart) re-enters the countdown; re-arm the
  // detector then so a restart can be driven to the finish again.
  const unsubscribe = detector
    ? session.subscribe((controller) => {
        if (controller.phase === "countdown") detector.reset();
      })
    : null;

  const handlers: RaceHudHandlers = {
    onStart: () => session.start(),
    onRestart: () => session.restart(),
    onQuit: () => session.quit(),
    onNextStage: () => options.onNextStage?.(),
  };
  const hud = new RaceHud(handlers);
  if (options.stageSelect === false) hud.setStageSelectEnabled(false);
  hud.setTelemetry(options.telemetry ? () => options.telemetry!.read() : null);
  hud.setMinimap(options.minimap ?? null);
  if (typeof document !== "undefined") {
    hud.mount(options.hudRoot ?? document.body);
    hud.render(session.controller);
  }

  return {
    session,
    hud,
    update: (dt) => {
      // #APEX-47: the feed is a read-only projection of the in-world car; the
      // engine's fixed step already drives the vehicle, so the race only advances
      // its own clock here.
      session.update(dt);
      // #APEX-46: the car's in-world position drives the race, not the keyboard.
      // Only while racing: the countdown gates input, so a pre-race roll must not
      // consume a gate. The detector re-arms on every new run (see subscribe).
      if (detector && options.carPosition && session.controller.inputEnabled) {
        const lapBefore = session.controller.currentLap;
        for (const gateId of detector.update(options.carPosition())) {
          session.crossGate(gateId);
        }
        // #APEX-52: the finish line of a closed loop advances the lap and resets
        // the controller's per-lap gate order, so the in-world detector must
        // re-arm too or the car can never cross the same gates on later laps.
        if (session.controller.currentLap !== lapBefore) detector.reset();
      }
      hud.render(session.controller);
    },
    render: () => hud.render(session.controller),
    setGates: (gates) => detector?.setGates(gates),
    dispose: () => {
      unsubscribe?.();
      options.telemetry?.dispose();
      hud.dispose();
    },
  };
}
