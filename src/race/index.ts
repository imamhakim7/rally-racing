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
  CheckpointDef,
  OpponentDef,
  RacePhase,
  RaceResult,
  ReferenceSplit,
  Split,
  StageDefinition,
  Standing,
} from "./types";

import { RaceHud, type HudMinimap, type RaceHudHandlers } from "./hud";
import { StageSession } from "./session";
import { createDemoStage } from "./stage";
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
}

export interface RaceBoot {
  session: StageSession;
  hud: RaceHud;
  /** Advance the race clock by one fixed step (wire into the engine). */
  update: (dt: number) => void;
  /** Render the overlay (call every frame). */
  render: () => void;
  dispose: () => void;
}

/**
 * Compose a playable stage: a `StageSession` plus its `RaceHud`, with keyboard
 * gate crossings. Returns `update`/`render` hooks for the engine composition
 * root and a `dispose` that tears the overlay down.
 */
export function bootRace(options: RaceBootOptions = {}): RaceBoot {
  const session = new StageSession(options.stage ?? createDemoStage(), {
    maxDelta: options.maxDelta,
    playerName: options.playerName,
  });

  const handlers: RaceHudHandlers = {
    onStart: () => session.start(),
    onRestart: () => session.restart(),
    onQuit: () => session.quit(),
    onNextStage: () => options.onNextStage?.(),
    onCrossGate: (gateId) => session.crossGate(gateId),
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
      hud.render(session.controller);
    },
    render: () => hud.render(session.controller),
    dispose: () => {
      options.telemetry?.dispose();
      hud.dispose();
    },
  };
}
