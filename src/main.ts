import { createEngine, type EngineApp, type SceneHandle } from "./engine";
import { isQualityPresetId } from "./engine/aaa-config";
import { FRAME_BUDGET_MS } from "./engine/frame-budget";
import { FrameMonitor } from "./engine/frame-monitor";
import { getWebGL2Context } from "./engine/renderer";
import { applyHdrEnvironment } from "./engine/postfx";
import { GRADE_LOOKS, type GradeLook } from "./engine/grade";
import { gradeLookFor } from "./stage/grade";
import {
  assessSupport,
  detectCapabilities,
  forcedUnsupportedAssessment,
  resolveQualityPreset,
  QUALITY_PRESETS,
  type DeviceHints,
  type GlCapabilities,
  type QualityPreset,
  type QualityPresetId,
  type SupportAssessment,
} from "./engine/capabilities";
import {
  StageLibrary,
  createStageScene,
  isWeatherPreset,
  sampleSpline,
  toRaceGates,
  toStageDefinition,
  type StageSceneHandle,
  type TimeOfDaySpec,
} from "./stage";
import {
  PaceNoteTracker,
  bootRace,
  buildPaceNotes,
  createSpeechVoice,
  createVehicleTelemetryFeed,
  nearestDistanceOnSpline,
  type SpeechSource,
  type Voice,
} from "./race";
import { createKeyboardInput, type InputSource, type KeyboardTarget } from "./input/keyboard";
import { mountSupportScreen } from "./ui/supportScreen";
import { mountMenu, type MenuHandle } from "./ui/menu";
import { nextStageId } from "./ui/menu-model";
import { TutorialModel } from "./ui/tutorial";
import { mountTutorialOverlay, type TutorialOverlayHandle } from "./ui/tutorialOverlay";
import { createAiRaceScene, type AiRaceScene } from "./scenes/aiRaceScene";
import { createPlayerCar, type PlayerCar } from "./scenes/playerCar";
import { NEUTRAL_INPUT } from "./physics/vehicle";
import { captureRace } from "./ai/capture";
import { coerceDifficultyTier, type DifficultyTier } from "./ai/difficulty";
import { physicsSurfaceAt } from "./ai";
import { createRaceVsCpuScene, type RaceVsCpuScene } from "./scenes/raceVsCpuScene";
import { VsCpuHud } from "./race/vsCpuHud";
import {
  AudioMixer,
  createLocalStorageSettingsStore,
  createMemorySettingsStore,
  createWebAudioPort,
  kmhFromMetresPerSecond,
  listenerFromCar,
  loadAudioBusAssets,
  loadAudioSettings,
  resolveAudioUrl,
  setAudioMuted,
  setAudioVolume,
  speed01FromKmh,
  type AudioContextSource,
  type AudioManifest,
  type AudioPort,
  type AudioSettings,
  type AudioSettingsStore,
  type CarAudioState,
  type EnvironmentAudioState,
} from "./audio";
import {
  createInputManager,
  createLocalStorageStore,
  type GameSettings,
  type InputManager,
} from "./input";
import { applySettingsToDocument, systemPrefersReducedMotion } from "./ui/a11y";
import { motionPolicy, resolveMotionState } from "./engine/motion";
import { mountMotionBlur } from "./ui/motionBlur";
import { createTouchControls } from "./ui/touchControls";
import { mountSettingsPanel, type SettingsPanelHandle } from "./ui/settingsPanel";
import { gameplayChromeVisible } from "./ui/gameplayChrome";
import { mountFrameOverlay, type FrameCounters, type FrameOverlayHandle } from "./ui/frameOverlay";
import { mountLoading, type LoadingHandle } from "./ui/loading";
import { mountPause, type PauseHandle } from "./ui/pause";
import { ensureShellTokens } from "./ui/tokens";
import type { Object3D } from "three";
import { createAssetLoader } from "./assets/loader";
import {
  createCloudLayer,
  GROUND_SURFACES,
  injectLogoImage,
  skinWorldGround,
  type AnisotropyBounds,
  type GroundTextures,
} from "./assets/apply";
import { CAR_COLORS, skinCarWithHero } from "./scenes/heroCar";

/**
 * Browser entry point. Boots the engine with the stage scene and wires the
 * (minimal) stage select, then layers the stage race loop on top. With
 * `?race=<stageId>` it boots the visible CPU race scene (#APEX-7) instead.
 *
 * Boot order matters here: WebGL2 and the required extensions are detected
 * *first*. A browser that cannot run the game gets an actionable unsupported
 * screen instead of a thrown error and a black canvas (#APEX-14); a supported
 * browser gets a capability-derived quality preset.
 *
 * All simulation lives in `src/engine` / `src/ai`; stage data and world building
 * live in `src/stage`; race state lives in `src/race`. The engine's fixed-timestep
 * loop drives everything through one clock: the scene (via `sceneHandle.update`)
 * and, when present, the race loop (via `onUpdate`), so world physics and race
 * timing stay frame-rate independent and in lockstep.
 *
 * Integration note: the vehicle (#APEX-2, `src/physics`) consumes the resolved
 * `StageWorld` (surface zones, gate transforms, spline). In-world gate detection
 * (#APEX-46) reads the car's position against those gate transforms and feeds the
 * race loop, so the timer and splits follow driving — the HUD keyboard harness is
 * gone. The `?race=` scene is the watchable CPU race from #APEX-7
 * (evidence/playtest), built on the same `CpuDriver` + `Vehicle` logic as the
 * headless simulator.
 */
const canvasElement = document.getElementById("app");
if (!(canvasElement instanceof HTMLCanvasElement)) {
  throw new Error("Apex Rally boot failed: <canvas id=\"app\"> not found.");
}
const canvas: HTMLCanvasElement = canvasElement;

function deviceHints(): DeviceHints {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return { deviceMemory: nav.deviceMemory, hardwareConcurrency: nav.hardwareConcurrency };
}

/**
 * #APEX-17: persistence for the audio mute/volume. Uses `localStorage` where it
 * is available (and not blocked), otherwise an in-memory store so the game still
 * runs. `localStorage` access itself can throw in a sandboxed frame.
 */
function audioSettingsStore(): AudioSettingsStore {
  try {
    return createLocalStorageSettingsStore(window.localStorage);
  } catch {
    return createMemorySettingsStore();
  }
}

/**
 * Probe WebGL2 on a throwaway canvas so the app canvas context is created once,
 * later, with the preset's `antialias` attribute. Context attributes are fixed at
 * creation and a supplied context makes three.js ignore its own `antialias`
 * option — probing on the app canvas would silently force antialias on.
 */
function detectBootCapabilities(): GlCapabilities {
  try {
    const probe = document.createElement("canvas");
    const context = getWebGL2Context(probe);
    const caps = detectCapabilities(context);
    const lose = context?.getExtension("WEBGL_lose_context") as { loseContext(): void } | null;
    lose?.loseContext();
    return caps;
  } catch {
    return detectCapabilities(null);
  }
}

/** Detect support without ever throwing (context creation can throw in the wild). */
function resolveAssessment(): SupportAssessment {
  if (new URLSearchParams(location.search).get("forceUnsupported") === "1") {
    return forcedUnsupportedAssessment();
  }
  return assessSupport(detectBootCapabilities(), deviceHints());
}

function showUnsupported(assessment: SupportAssessment): void {
  document.body.setAttribute("data-support", "unsupported");
  const host = document.getElementById("support") ?? document.body;
  mountSupportScreen(host, assessment);
  window.apexStage = { support: assessment };
}

function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null; // private mode / storage disabled — the store falls back to memory
  }
}

function bootGame(assessment: SupportAssessment): void {
  // #APEX-87: `?quality=low|medium|high` pins the preset — on EVIDENCE HOSTS
  // ONLY. A software rasterizer boots `low` on its verdict, so the AAA composer
  // path (e2e/aaa-composer.mjs) must stay explicitly reachable; a remote page
  // may not hand a weak device a link into the stack that stalls it (security
  // pass, Low advisory). The id is validated by the one shape predicate beside
  // the table read (#PLT-671 class).
  const pinned = new URLSearchParams(window.location.search).get("quality");
  const host = window.location.hostname;
  const evidenceHost = host === "localhost" || host === "" || /^[0-9a-fA-F:.]+$/.test(host);
  const quality =
    evidenceHost && isQualityPresetId(pinned)
      ? QUALITY_PRESETS[pinned]
      : resolveQualityPreset(assessment);
  document.body.setAttribute("data-support", assessment.level);
  canvas.setAttribute("data-support", assessment.level);
  // #APEX-13: the active preset is observable (and changes when the frame-budget
  // governor steps it down), so evidence scripts and the browser smoke read it.
  document.body.setAttribute("data-quality", quality.id);
  canvas.setAttribute("data-quality", quality.id);

  // Input abstraction + accessibility (#APEX-12). Settings load first and are
  // applied to the document root before anything paints; the input manager owns
  // the live binding table and feeds the telemetry harness a single command.
  const settingsStore = createLocalStorageStore(safeLocalStorage());
  let settings: GameSettings = settingsStore.load();
  const reducedMotionQuery = (): MediaQueryList | null =>
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  const systemReducedMotion = systemPrefersReducedMotion(reducedMotionQuery);
  // Camera motion policy (#APEX-12 / #APEX-83): reduced motion zeroes shake/blur in
  // the scene. A single live object shared by every scene effect — the drift-follow
  // CameraRig, the AI/vs-CPU shake and motion blur — each reads `reduced` per frame,
  // so a Settings toggle applies without a scene rebuild (epic: reduced motion is a
  // policy, not a boot-time snapshot).
  const motion = motionPolicy(
    resolveMotionState(settings.accessibility.reducedMotion, systemReducedMotion),
  );
  const applySettings = (next: GameSettings): void => {
    settings = next;
    settingsStore.save(next);
    applySettingsToDocument(document, next, systemReducedMotion);
    input.setBindings(next.input.bindings);
    motion.reduced =
      resolveMotionState(next.accessibility.reducedMotion, systemReducedMotion) === "reduced";
  };

  const isTouch =
    "ontouchstart" in window || (navigator.maxTouchPoints ?? 0) > 0;
  const touch = isTouch ? createTouchControls(document.body, document) : null;
  const input = createInputManager({
    bindings: settings.input.bindings,
    deadzone: settings.input.deadzone,
    touch,
  });
  applySettingsToDocument(document, settings, systemReducedMotion);

  // #APEX-64: the shared shell tokens must exist before any overlay paints, and
  // the designed loading screen covers the very first frame so the boot is never
  // a black flash — it is translucent, so the world reads through behind it.
  ensureShellTokens(document);
  const loading: LoadingHandle = mountLoading(document.body, document);
  loading.show("Preparing stage…");
  /** Show the loading scrim around a synchronous stage build, then retire it. */
  const withLoading = (label: string, run: () => void): void => {
    loading.show(label);
    run();
    requestAnimationFrame(() => requestAnimationFrame(() => loading.hide()));
  };
  // Shell-level pause (#APEX-64): stops race time and feeds the car neutral input
  // without touching authoritative race state.
  let paused = false;

  const library = new StageLibrary();

  // #APEX-7: the two scenes have different shapes (stage select vs. race field);
  // they only share the engine's `SceneHandle` contract, so keep each narrow type
  // separately. `bootRace()` is skipped when the AI scene owns the clock.
  const params = new URLSearchParams(window.location.search);
  const raceParam = params.get("race");
  const aiRaceId = raceParam && library.has(raceParam) ? raceParam : null;
  // #APEX-8: `?difficulty=<tier>` tunes the visible CPU field; unknown ⇒ normal.
  const difficultyParam = new URLSearchParams(window.location.search).get("difficulty");
  const aiTier = coerceDifficultyTier(difficultyParam);
  // #APEX-9: `?race=<stage>&ghost=<seed>` records a deterministic reference run
  // in-process and replays it as a semi-transparent ghost over the live race, so a
  // recorded run can be raced against. `ghost=on`/`ghost=1` uses the default seed.
  // #APEX-29/#APEX-42: `?time=dusk&weather=rain` configures the environment at
  // boot (the openspec's manual test path). The same values are runtime-switchable
  // through `window.apexRace.scene.setWeather(...)` / `.sky.setTimeOfDay(...)`.
  const timeParam = params.get("time");
  const bootTime: TimeOfDaySpec | undefined =
    timeParam === "midday" || timeParam === "dusk"
      ? timeParam
      : timeParam !== null && timeParam.trim() !== "" && Number.isFinite(Number(timeParam))
        ? Number(timeParam)
        : undefined;
  const weatherParam = params.get("weather");
  const bootWeather = isWeatherPreset(weatherParam) ? weatherParam : undefined;
  // #APEX-106: `?grade=dawn|desert|forest|night` pins the colour grade — EVIDENCE
  // HOSTS ONLY (the same rule as `?quality=` above). The four looks are the
  // grading dimension; a remote page may not override the scene's own look. The
  // value is validated by the one shape predicate beside the table read.
  const gradeParam = params.get("grade");
  const bootGradeLook: GradeLook | undefined =
    evidenceHost && gradeParam !== null && (GRADE_LOOKS as readonly string[]).includes(gradeParam)
      ? (gradeParam as GradeLook)
      : undefined;
  const ghostParam = aiRaceId ? params.get("ghost") : null;
  let ghost: ReturnType<typeof captureRace>["trace"] | undefined;
  if (ghostParam && ghostParam !== "0") {
    const parsed = Number.parseInt(ghostParam, 10);
    const ghostSeed = Number.isFinite(parsed) ? parsed : 7;
    ghost = captureRace(library.load(aiRaceId!), { seed: ghostSeed }).trace;
  }
  const aiRace: AiRaceScene | null = aiRaceId
    ? createAiRaceScene(library.load(aiRaceId), {
        motion,
        ghost,
        tier: aiTier,
        timeOfDay: bootTime,
        weather: bootWeather,
        // #APEX-87 R3: thread the boot preset into the attract race so the
        // field's glass pays what the tier's table entry says — `low` arms no
        // transmission pass, medium/high keep the refraction.
        quality: quality.id,
      })
    : null;
  // The AI race needs the circuit itself (not just the scene) to resolve the
  // leader's surface for the audio mix; `StageLibrary.load` is cached.
  const aiCircuit = aiRace ? library.load(aiRace.circuitId) : null;
  const motionBlur = aiRace ? mountMotionBlur(document.body, document) : null;
  const stageScene: StageSceneHandle | null = aiRace
    ? null
    : createStageScene(library, undefined, {
        // #APEX-45: make the default route playable — the player car is driven by
        // the shared input manager (#APEX-12) through the fixed Vehicle step, on
        // the resolved StageWorld, and followed by its chase camera. The factory
        // is re-run on every stage swap, so each stage is drivable.
        player: (context) =>
          createPlayerCar(context, {
            // #APEX-64: a paused shell feeds neutral input so the car coasts to a
            // stop instead of the sim stepping under the pause overlay.
            input: () => (paused ? { ...NEUTRAL_INPUT } : input.read()),
            // #APEX-83: the drift-follow camera honours the accessibility policy.
            motion,
            // #APEX-87: the capability preset selects the car's AAA feature set
            // (PBR clearcoat, smoke, reflections); the renderer arrives via
            // `attachRenderer` once the engine has booted.
            quality: context.quality,
            renderer: context.renderer,
          }),
        // #APEX-87: GI probe bake + cascaded shadows on medium/high.
        quality: quality.id,
      });
  if (stageScene) {
    if (bootTime !== undefined) stageScene.sky.setTimeOfDay(bootTime);
    if (bootWeather) stageScene.sky.setWeather(bootWeather);
  }
  // #APEX-106: resolve the per-biome grade look — pinned by `?grade=` on evidence
  // hosts, else derived from the active stage's biome + time of day. Static per
  // scene, so a graded screenshot is reproducible under the fixed seed. Read
  // lazily (the stage swaps biome via `load()`, so the look follows the scene).
  const resolveGradeLook = (): GradeLook =>
    bootGradeLook ??
    gradeLookFor(
      stageScene?.current.biome ?? aiCircuit?.biome ?? "forest",
      bootTime ?? stageScene?.sky.timeOfDay ?? "midday",
    );
  // The active scene is mutable so the menu can swap between the solo stage and
  // the Race-vs-CPU scene without rebuilding the engine. The fixed-step loop
  // reads the proxy, so a swap is picked up on the next tick; `resize` propagates.
  let activeScene: SceneHandle = aiRace ?? stageScene!;
  const sceneHandle: SceneHandle = {
    get scene() {
      return activeScene.scene;
    },
    get camera() {
      return activeScene.camera;
    },
    update(dt: number) {
      // #APEX-70: a paused shell also stops the active vs-CPU scene's fixed step
      // (its controller would otherwise keep racing under the pause overlay).
      if (paused && vsCpu) return;
      activeScene.update(dt);
    },
    interpolate(alpha: number) {
      activeScene.interpolate(alpha);
    },
    resize(width: number, height: number) {
      activeScene.resize(width, height);
    },
    dispose() {
      activeScene.dispose();
    },
  };

  const catalog = library.list();
  const stageIds = catalog.map((entry) => entry.id);
  // #APEX-11: the selected stage drives the race definition (gates, reference
  // pace, opponents), so the run matches the card the player chose.
  const raceDefinitionFor = (id: string) =>
    toStageDefinition(library.load(id), catalog.find((entry) => entry.id === id)?.lengthM);

  // Stage race loop: countdown -> ordered checkpoints -> finish -> results. Gate
  // crossings are detected from the player car's in-world position against the
  // resolved stage gate transforms (#APEX-46), so the race is driven by driving.
  // The in-world car (#APEX-45) is the ONE source of position and speed: both the
  // detector (`carPosition`) and the HUD telemetry read it, so a split can only be
  // earned by the car the player drives — never a second, hidden `Vehicle` that
  // could drift out of sync. It starts on the stage start line, so the run is
  // immediately playable.
  const playerCar = (): PlayerCar | null => (stageScene?.player as PlayerCar | null) ?? null;
  // #APEX-47: the HUD, minimap, pace notes and audio read the ONE in-world car
  // through this read-only projection; the former standalone keyboard harness is
  // gone from the play path, so the readouts cannot disagree with the car. The
  // source is pulled per read, so a stage swap (a rebuilt car) is followed.
  const telemetry = createVehicleTelemetryFeed(
    () => (stageScene?.player as PlayerCar | null) ?? null,
  );
  // #APEX-46 evidence/tooling hook: teleport the real player car to a pose (zero
  // velocity). A gate still only counts when the car drives through the aperture.
  const placeCar = (x: number, z: number, yaw = 0): void => {
    playerCar()?.place(x, z, yaw);
  };
  const spawnAtStart = (scene: StageSceneHandle): void => {
    (scene.player as PlayerCar | null)?.reset();
  };
  if (stageScene) spawnAtStart(stageScene);
  let race: ReturnType<typeof bootRace> | null = null;
  if (!aiRace) {
    race = bootRace({
      telemetry,
      stage: raceDefinitionFor(stageScene!.current.id),
      minimap: stageScene!.world.minimap,
      // #APEX-46: the car drives the race; there is no keyboard harness.
      gates: toRaceGates(stageScene!.world.gates),
      carPosition: () => playerCar()?.position() ?? null,
      // #APEX-11 owns stage selection: hide the HUD's built-in select panel.
      stageSelect: false,
      onNextStage: () => {
        if (!stageScene || !race) return;
        withLoading("Loading next stage…", () => {
          const next = nextStageId(stageIds, stageScene!.current.id);
          stageScene!.load(next);
          // #APEX-106: the next stage may be a different biome — re-resolve the
          // grade look for the scene now in view.
          app.renderer.setGradeLook?.(resolveGradeLook());
          applyVisuals();
          spawnAtStart(stageScene!);
          race!.setGates(toRaceGates(stageScene!.world.gates));
          race!.session.startWith(raceDefinitionFor(next));
        });
      },
    });
  }

  // Co-driver pace notes (#APEX-18): derive once per stage from the sampled
  // centreline and advance the scheduler from the car harness position. The
  // optional voice reads the next note as it enters the lead window.
  const splineFor = (scene: StageSceneHandle) =>
    sampleSpline(scene.current.spline, scene.current.road.sampleStep);
  const notesFor = (scene: StageSceneHandle) =>
    buildPaceNotes(splineFor(scene), { checkpoints: scene.current.checkpoints });
  let paceSpline = stageScene ? splineFor(stageScene) : null;
  let paceTracker = stageScene ? new PaceNoteTracker(notesFor(stageScene)) : null;
  const voice = createSpeechVoice(window as unknown as SpeechSource);
  let voiceEnabled = settings.game.voice && voice.available;

  // Audio mix (#APEX-17): a pure model + a Web Audio port. Master mute/volume
  // persist through localStorage; the AudioContext unlocks on the first user
  // gesture (browser autoplay policy). Sampled loops come from the shared asset
  // pipeline (#APEX-6) and are fetched/decoded below; until they arrive (or if
  // the fetch fails) the graph is complete but silent, and the game is
  // unaffected. Bus gains are 0 until the mixer writes them.
  const audioStore = audioSettingsStore();
  let audioSettings: AudioSettings = loadAudioSettings(audioStore);
  const audio: AudioPort = createWebAudioPort(window as unknown as AudioContextSource, {
    maxOpponents: aiRace ? aiRace.carCount : 4,
  });
  audio.setSettings(audioSettings);
  const audioMixer = new AudioMixer();
  const audioEnv: EnvironmentAudioState = { wind01: 0, rain01: 0 };
  const unlockAudio = (): void => audio.unlock();
  window.addEventListener("pointerdown", unlockAudio, { once: true });
  window.addEventListener("keydown", unlockAudio, { once: true });

  /** Settings mutations the menus (#APEX-11) call; each persists and re-applies. */
  const audioControls = {
    get settings(): AudioSettings {
      return audioSettings;
    },
    setMuted(muted: boolean): AudioSettings {
      audioSettings = setAudioMuted(audioStore, audioSettings, muted);
      audio.setSettings(audioSettings);
      return audioSettings;
    },
    setVolume(volume: number): AudioSettings {
      audioSettings = setAudioVolume(audioStore, audioSettings, volume);
      audio.setSettings(audioSettings);
      return audioSettings;
    },
  };

  const audioDebug: AudioDebugHandle = { port: audio, controls: audioControls, mixer: audioMixer, env: audioEnv };

  // Load the compiled sampled loops (#APEX-6 pipeline) and hand them to the port.
  // Non-blocking and best-effort: while it resolves (and if it ever fails) the
  // mix is silent but the race runs. Decoded buffers are started by `unlock()`
  // (or immediately if the player already gestured).
  const loadGameAudio = async (): Promise<void> => {
    try {
      const manifestUrl = resolveAudioUrl("assets/manifest.json", document.baseURI);
      const response = await fetch(manifestUrl);
      if (!response.ok) return;
      const manifest = (await response.json()) as AudioManifest;
      const busAssets = await loadAudioBusAssets(manifest, (data) => audio.decode(data), {
        base: document.baseURI,
      });
      audio.setAssets(busAssets);
    } catch {
      // No manifest/assets or offline: stay silent, never break the boot.
    }
  };
  void loadGameAudio();

  /**
   * The car-derived mix inputs. #APEX-47: the stage path feeds the in-world
   * car's own speed, slip and resolved surface; the `?race=` CPU scene (no player
   * car) still derives rpm/load/slip from ground speed. Shared by both.
   */
  const carAudioState = (
    speed01: number,
    surface: CarAudioState["surface"],
    slip01 = Math.min(1, speed01 * 0.7),
  ): CarAudioState => ({
    rpm01: speed01,
    load01: Math.min(1, speed01 * 1.2),
    speed01,
    // In-world tyre slip (#APEX-47) on the stage path; speed-scaled on the CPU path.
    slip01,
    surface,
    impact01: 0,
  });

  /**
   * Audio for the `?race=` CPU scene. The race has no player car, so the leader
   * drives the engine/tyre bus (and thus the mix `level`); every other car is an
   * HRTF opponent positioned each frame. The listener is the chase camera facing
   * the leader, so 3D attenuation tracks the car and the camera.
   */
  const updateAiRaceAudio = (dt: number): void => {
    if (!aiRace) return;
    const snap = aiRace.snapshot();
    const leader = snap.cars.find((car) => car.id === aiRace.leaderId) ?? snap.cars[0];
    if (!leader) return;
    const speed01 = speed01FromKmh(kmhFromMetresPerSecond(leader.speed));
    const surface = aiCircuit ? physicsSurfaceAt(aiCircuit, leader.progress).id : "tarmac";
    const mix = audioMixer.step(carAudioState(speed01, surface), audioEnv, dt);
    const camera = aiRace.camera.position;
    const listener = listenerFromCar(
      { x: leader.x, z: leader.z },
      { x: camera.x, y: camera.y, z: camera.z },
    );
    audio.setOpponents(
      snap.cars
        .filter((car) => car.id !== leader.id)
        .map((car) => ({ id: car.id, x: car.x, z: car.z })),
    );
    audio.update(mix, listener);
  };

  const syncVoice = (): void => {
    race?.hud.setVoice({
      available: voice.available,
      enabled: voiceEnabled,
      onToggle: (enabled) => {
        voiceEnabled = enabled;
        if (!enabled) voice.cancel();
      },
    });
  };
  if (race && paceTracker) {
    race.hud.setPaceNotes(() => paceTracker!.view());
    syncVoice();
  }

  // Settings surfaces: #APEX-12's panel (bindings/a11y) and #APEX-11's menu
  // (game prefs). Both write the ONE shared store; this fans a change out to
  // every consumer (document, bindings, menu, panel, co-driver voice).
  let menu: MenuHandle | null = null;
  let settingsPanel: SettingsPanelHandle | null = null;
  const onSettingsChange = (next: GameSettings): void => {
    applySettings(next);
    menu?.setSettings(next);
    settingsPanel?.update(next);
    voiceEnabled = next.game.voice && voice.available;
    syncVoice();
    if (!voiceEnabled) voice.cancel();
  };

  // Keep the minimap, gate detector and car spawn in sync when stage select
  // swaps circuit (#APEX-46: gate transforms belong to the new stage).
  let currentCircuitId = stageScene?.current.id ?? "";
  const syncMinimap = (): void => {
    if (!race || !stageScene) return;
    if (stageScene.current.id !== currentCircuitId) {
      currentCircuitId = stageScene.current.id;
      paceSpline = splineFor(stageScene);
      paceTracker = new PaceNoteTracker(notesFor(stageScene));
      race.hud.setMinimap(stageScene.world.minimap);
      race.setGates(toRaceGates(stageScene.world.gates));
      spawnAtStart(stageScene);
    }
  };

  // First-run tutorial (#APEX-11): optional driving lessons gated on the player
  // performing each action. Pure `TutorialModel` + a thin DOM overlay.
  let tutorial: TutorialModel | null = null;
  let tutorialOverlay: TutorialOverlayHandle | null = null;
  let tutorialInput: InputSource | null = null;
  let tutorialActive = false;
  let tutorialFinishing = false;

  function endTutorial(markSeen = true): void {
    if (!tutorialActive && !tutorialFinishing) return;
    tutorialActive = false;
    tutorialFinishing = false;
    tutorialInput?.dispose();
    tutorialInput = null;
    tutorialOverlay?.dispose();
    tutorialOverlay = null;
    if (markSeen) {
      onSettingsChange({
        ...settings,
        game: { ...settings.game, tutorialSeen: true },
      });
    }
    if (menu) {
      menu.element.hidden = false;
      menu.showScreen("home");
    }
  }

  function startTutorial(): void {
    if (aiRace || !menu) return;
    tutorial = new TutorialModel();
    tutorialOverlay = mountTutorialOverlay(document.body, () => endTutorial());
    tutorialInput = createKeyboardInput(window as unknown as KeyboardTarget);
    tutorialActive = true;
    tutorialFinishing = false;
    menu.element.hidden = true;
    tutorialOverlay.update(tutorial);
    tutorialOverlay.focus();
  }

  // #APEX-13: in-game frame-budget instrument + adaptive quality. The monitor
  // summarises the same `FrameStats` the CI perf smoke asserts; the overlay
  // reports it, and a sustained miss spends the renderer's mutable preset fields
  // (pixel-ratio cap + shadow mode) instead of staying at a preset the hardware
  // cannot hold.
  const frameMonitor = new FrameMonitor({
    // 1 ms of tolerance absorbs 60 Hz vsync quantisation: rAF deltas regularly
    // land a hair over 16.667 ms, and degrading a display that IS holding 60 fps
    // is a false positive. A real dropped frame (~33 ms) still trips the policy.
    budget: { targetMs: FRAME_BUDGET_MS, toleranceMs: 1 },
    initialPreset: quality.id,
  });
  const frameOverlay = mountFrameOverlay(document.body, document);
  frameOverlay.setVisible(
    params.get("perf") === "1" || params.get("perf") === "on" || params.get("debug") === "1",
  );
  const frameClock = (): number =>
    typeof performance !== "undefined" ? performance.now() : Date.now();
  let lastFrameAt = frameClock();
  // #APEX-87 review B1/R4: ONE runtime preset writer for every writer AFTER
  // boot (the boot path above sets the attrs directly — no app exists yet).
  // The governor's step-down and the evidence hook both go through here, so a
  // step-down always moves the renderer, the scene's AAA purchases, the canvas
  // sizing and both data-quality surfaces together.
  const applyQualityPreset = (preset: QualityPreset): void => {
    app.renderer.setQuality?.(preset);
    // The scene bought its own AAA passes (CSM lights patched into every
    // material, baked GI, the reflection rig, the smoke pool). Stepping only
    // the renderer leaves the "cheapest" preset paying the AAA bill.
    stageScene?.setQuality(preset.id);
    // The pixel ratio changed, so the drawing buffer must be re-measured.
    app.resize();
    document.body.setAttribute("data-quality", preset.id);
    canvas.setAttribute("data-quality", preset.id);
  };
  const sampleFrame = (elapsedMs?: number): void => {
    const now = frameClock();
    const frameMs = elapsedMs ?? now - lastFrameAt;
    lastFrameAt = now;
    const window = frameMonitor.push(frameMs);
    if (!window) return;
    frameOverlay.update(window.stats, window.preset, rendererCounters());
    if (!window.degraded) return;
    applyQualityPreset(QUALITY_PRESETS[window.preset]);
  };
  const toggleFrameOverlay = (event: KeyboardEvent): void => {
    if (event.code !== "F3") return;
    event.preventDefault();
    frameOverlay.setVisible(!frameOverlay.visible);
  };
  window.addEventListener("keydown", toggleFrameOverlay);

  // #APEX-64: the first painted frame retires the loading scrim so the game is
  // never a black flash. Idempotent.
  let firstFramePainted = false;
  const markPainted = (): void => {
    if (firstFramePainted) return;
    firstFramePainted = true;
    loading.hide();
  };

  // Race vs CPU (#APEX-63): lazily built when the player starts a vs-CPU run from
  // the menu, swapped in as the active scene, and disposed on quit. The solo race
  // loop and the `?race=` scene each own their clock and remain untouched.
  let vsCpu: { scene: RaceVsCpuScene; hud: VsCpuHud } | null = null;

  /** Audio for the vs-CPU scene: the player car drives the engine bus, CPU cars are HRTF opponents. */
  const updateVsCpuAudio = (dt: number): void => {
    if (!vsCpu) return;
    const playerState = vsCpu.scene.controller.playerVehicle.getState();
    const speed = Math.hypot(playerState.vLong, playerState.vLat);
    const mix = audioMixer.step(
      carAudioState(speed01FromKmh(kmhFromMetresPerSecond(speed)), "tarmac"),
      audioEnv,
      dt,
    );
    audio.setOpponents(
      vsCpu.scene.controller.drivers.map((driver) => {
        const state = driver.vehicle.getState();
        return { id: driver.id, x: state.x, z: state.z };
      }),
    );
    const camera = vsCpu.scene.camera.position;
    audio.update(mix, { x: camera.x, y: camera.y, z: camera.z, yaw: 0 });
  };

  const app: EngineApp = createEngine(canvas, {
    sceneHandle,
    renderer: { quality, maxPixelRatio: quality.maxPixelRatio },
    onUpdate: (dt) => {
      if (aiRace) {
        updateAiRaceAudio(dt);
        return;
      }
      if (vsCpu) {
        updateVsCpuAudio(dt);
        return;
      }
      // #APEX-87: camera FX for the drivable stage scene — DOF auto-focuses on
      // the car the player drives (camera→car distance) and the afterimage
      // smear scales with ground speed. Both are no-ops on `low`, where the
      // composer (and therefore these passes) does not exist.
      if (stageScene) {
        const fxCar = playerCar();
        if (fxCar) {
          const p = fxCar.position();
          const camPos = stageScene.camera.position;
          const planar = Math.hypot(p.x - camPos.x, p.z - camPos.z);
          app.renderer.setFocusDistance?.(planar + 1.4);
          app.renderer.setMotionBlurScale?.(Math.min(1, fxCar.speedKmh() / 220));
        }
      }
      if (!race) return;
      // #APEX-64: a paused shell stops the race clock and the sim step; the
      // scene keeps rendering the frozen world behind the pause overlay.
      if (paused) return;
      race.update(dt);
      if (tutorialActive && tutorial && tutorialInput && tutorialOverlay) {
        const advanced = tutorial.observe(tutorialInput.read(), telemetry.read().speedKmh);
        if (advanced) {
          tutorialOverlay.update(tutorial);
          // Let the "Tutorial complete" state paint before closing.
          if (tutorial.complete && !tutorialFinishing) {
            tutorialFinishing = true;
            window.setTimeout(() => endTutorial(), 1200);
          }
        }
      }
      if (paceTracker && race.session.phase === "countdown") paceTracker.reset();
      if (paceTracker && paceSpline && telemetry.position) {
        const position = telemetry.position();
        if (position) {
          // #APEX-47: the car's own position drives the pace-note scheduler.
          paceTracker.setDistance(nearestDistanceOnSpline(paceSpline, position.x, position.z));
        }
      }
      // #APEX-47: drive the mix from the in-world car — speed, the resolved
      // physics surface under it and its tyre slip — all through the telemetry
      // port, so the audio bus follows the same surface the player is on.
      // Environment state defaults dry until #APEX-29.
      const speed01 = speed01FromKmh(telemetry.read().speedKmh);
      const surface = telemetry.surface?.().id ?? "tarmac";
      const slip01 = telemetry.slip?.() ?? Math.min(1, speed01 * 0.7);
      const mix = audioMixer.step(carAudioState(speed01, surface, slip01), audioEnv, dt);
      const carPosition = telemetry.position?.() ?? null;
      audio.update(mix, carPosition ? listenerFromCar(carPosition) : { x: 0, y: 0, z: 0, yaw: 0 });
    },
    onRender: () => {
      if (aiRace) {
        // Speed motion blur (#APEX-12); hidden by CSS under reduced motion.
        motionBlur?.setStrength(aiRace.cameraEffects().blur);
        markPainted();
        sampleFrame();
        return;
      }
      if (vsCpu) {
        vsCpu.hud.render(vsCpu.scene.controller);
        markPainted();
        sampleFrame();
        return;
      }
      if (!race) {
        markPainted();
        sampleFrame();
        return;
      }
      syncMinimap();
      race.render();
      markPainted();
      if (voiceEnabled && race.session.phase === "racing") {
        const note = paceTracker?.pollAnnouncement();
        if (note) voice.speak(note.call);
      }
      sampleFrame();
    },
  });
  // #APEX-106: resolve and apply the per-biome grade look once the renderer
  // exists (the composer builds lazily on the first composed frame, so this is a
  // config-level write ahead of construction — no rebuild, no clock state).
  app.renderer.setGradeLook?.(resolveGradeLook());
  // The overlay reports the counters the epic names (#APEX-43), read from the
  // renderer that just drew the frame. `info` is optional on the handle (test
  // fakes), so a missing info object reads as zero rather than throwing.
  const rendererCounters = (): FrameCounters => {
    const info = app.renderer.info;
    return {
      drawCalls: info?.render.calls ?? 0,
      triangles: info?.render.triangles ?? 0,
      geometries: info?.memory.geometries ?? 0,
      textures: info?.memory.textures ?? 0,
    };
  };
  app.start();

  // #APEX-83: attach HDR image-based lighting to the active scene so PBR metalness/
  // clearcoat reflect an environment (best-effort; no-op without a real renderer).
  applyHdrEnvironment(app.renderer.raw, activeScene.scene);
  // #APEX-87: the renderer now exists — hand it to the stage scene, which rebuilds
  // the player car once with the cube-camera reflection rig attached. No-op on
  // `low` (the rig is not built there) and when `raw` is absent (test fakes).
  stageScene?.attachRenderer(app.renderer.raw);

  // #APEX-65: load the real visual asset pack (hero-car GLB, biome ground + sky
  // textures, the raster-free SVG UI logo) and skin the placeholder scene in
  // place. Non-blocking and best-effort, exactly like `loadGameAudio`: until (or
  // if never) the assets arrive the procedural art stays and the race runs.
  const heroCarColors = CAR_COLORS;
  let heroTemplate: Object3D | null = null;
  let groundTextures: GroundTextures = {};
  let groundNormals: GroundTextures = {};
  let logoUrl: string | null = null;

  const usage: AssetUsageHandle = {
    loaded: false,
    heroCarLoaded: false,
    lod1Loaded: false,
    groundTextures: [],
    sky: false,
    logo: false,
    // Settles when the boot-time `loadVisualAssets()` finishes (success OR the
    // catch on failure): `applyVisuals()` runs at most once, at the end of that
    // load, so evidence that must capture the un-skinned procedural world
    // (#APEX-71) awaits this before rebuilding the stage — no in-place skinning
    // can land between the rebuild and the screenshot. Reassigned when the load
    // actually starts, below.
    ready: Promise.resolve(),
    get count() {
      return (
        (this.loaded ? 1 : 0) +
        (this.heroCarLoaded ? 1 : 0) +
        (this.lod1Loaded ? 1 : 0) +
        this.groundTextures.length +
        (this.sky ? 1 : 0) +
        (this.logo ? 1 : 0)
      );
    },
  };
  window.apexAssetUsage = usage;

  // #APEX-80: the anisotropy each bound texture samples at is the GPU's own max,
  // capped by the ACTIVE preset. `renderer.capabilities.getMaxAnisotropy()`
  // reports 0 when the extension is missing; the resolver in `apply.ts` floors
  // that to the legal value 1. Read live (not from boot) so an adaptive preset
  // step-down is honoured the next time the field is skinned.
  const anisotropyBounds = (): AnisotropyBounds => ({
    max: app.renderer.raw?.capabilities.getMaxAnisotropy() ?? 1,
    cap: (app.renderer.quality ?? quality).anisotropy,
  });

  const applyVisuals = (): void => {
    // #APEX-78: resolve the LIVE field once so the one binding covers every path —
    // the playable vs-CPU race, the attract-mode AI race, or the solo stage player.
    // `startVsCpu()` re-invokes this right after swapping the scene in, and the
    // boot-time load re-invokes it when the assets finally land, so whichever order
    // they happen in, the scene that is actually rendering gets skinned (not a copy).
    const liveCars: readonly Object3D[] = vsCpu
      ? vsCpu.scene.carMeshes
      : aiRace
        ? aiRace.carMeshes
        : stageScene?.player
          ? [(stageScene.player as PlayerCar).mesh]
          : [];
    if (heroTemplate) {
      liveCars.forEach((car, i) => {
        if (skinCarWithHero(car, heroTemplate!, heroCarColors[i % heroCarColors.length]!)) {
          usage.heroCarLoaded = true;
        }
      });
    }
    // Biome ground textures on the current world (terrain + road surfaces). The
    // player and every CPU share the ONE vs-CPU world, so skinning it once here
    // gives the whole field textured ground + normals.
    if (Object.keys(groundTextures).length > 0) {
      const world = vsCpu ? vsCpu.scene.world : aiRace ? aiRace.world : stageScene?.world;
      if (world) skinWorldGround(world, groundTextures, groundNormals, anisotropyBounds());
      usage.groundTextures = GROUND_SURFACES.filter((s) => !!groundTextures[s]);
    }
  };

  const loadVisualAssets = async (): Promise<void> => {
    try {
      const loader = await createAssetLoader({ renderer: app.renderer });
      usage.loaded = loader.manifest !== null;

      const textures = await Promise.all(
        GROUND_SURFACES.map(
          async (surface) => [surface, await loader.loadTexture(surface)] as const,
        ),
      );
      const kept: GroundTextures = {};
      for (const [surface, texture] of textures) {
        if (texture) kept[surface] = texture;
      }
      const normals = await Promise.all(
        GROUND_SURFACES.map(
          async (surface) => [surface, await loader.loadTexture(`${surface}-normal`)] as const,
        ),
      );
      const keptNormals: GroundTextures = {};
      for (const [surface, normal] of normals) {
        if (normal) keptNormals[surface] = normal;
      }
      const [hero, lod1, clouds] = await Promise.all([
        loader.loadModel("car-hero"),
        loader.loadModel("car-hero-lod1"),
        loader.loadTexture("clouds"),
      ]);
      heroTemplate = hero;
      logoUrl = loader.resolve("apex-logo") ?? null;
      groundTextures = kept;
      groundNormals = keptNormals;
      usage.lod1Loaded = lod1 !== null;

      if (clouds) {
        (aiRace ? aiRace.scene : stageScene!.scene).add(createCloudLayer(clouds, 1400, 150, anisotropyBounds()));
        usage.sky = true;
      }
      usage.logo = injectLogoImage(logoUrl, document) > 0;
      applyVisuals();
    } catch {
      // Assets unavailable: stay procedural, never break the boot.
    }
  };
  // #APEX-71: keep the settle signal for the boot-time load so the screenshot
  // evidence script can wait for the ONE `applyVisuals()` call (above) to have
  // already fired — and therefore never fire again mid-"before" capture — instead
  // of racing it on the first stage. `loadVisualAssets` never rejects (the catch
  // above), so `ready` resolves on success and failure alike.
  usage.ready = loadVisualAssets();

  // #APEX-13: expose the frame-budget instrument for evidence scripts and the
  // browser smoke. The monitor owns the preset, the overlay is the display.
  window.apexFrameBudget = {
    monitor: frameMonitor,
    overlay: frameOverlay,
    get stats() {
      return frameMonitor.stats;
    },
    get counters() {
      return rendererCounters();
    },
    setVisible: (visible: boolean) => frameOverlay.setVisible(visible),
    // Evidence hook: feed a measured frame through the production sampling path
    // (the browser gate uses it to prove the step-down actually reaches the
    // renderer). Normal frames come from `onRender` above.
    sampleFrame: (frameMs: number) => sampleFrame(frameMs),
    // #APEX-87 review R4: force a tier through the production writer and teach
    // the monitor the new floor, so the step-down a gate forces is REAL (an
    // out-of-band body flip would leave the monitor at `low` and the forced
    // windows would spend nothing).
    setQuality: (id: QualityPresetId) => {
      // Shape predicate, not a truthiness guard: QUALITY_PRESETS["toString"] is
      // truthy via the prototype and would push `id: undefined` into every
      // quality surface (the #PLT-671 class this file's own rule refuses).
      if (!isQualityPresetId(id)) return;
      frameMonitor.setPreset(id);
      applyQualityPreset(QUALITY_PRESETS[id]);
    },
    postFxPasses: () => app.renderer.postFxPasses?.() ?? [],
  };

  // Accessibility + controls settings surface (#APEX-12). Mounted on both paths;
  // changes are persisted and applied live (palette, motion, text scale, bindings).
  settingsPanel = mountSettingsPanel(document.body, {
    settings,
    onChange: onSettingsChange,
    // #APEX-70: opening Settings while a run is racing pauses first — the pill is the
    // reachable touch control, so a phone player pauses (and can Resume/Restart/Quit
    // from the pause overlay) instead of the car running while they change bindings.
    onBeforeOpen: () => {
      if (paused) return false;
      const racing =
        (race !== null && race.session.phase === "racing") ||
        (vsCpu !== null && vsCpu.scene.controller.phase === "racing");
      if (racing) {
        setPaused(true);
        return true;
      }
      return false;
    },
  });

  // #APEX-64 pause/quit overlay + stage-transition loading (stage path only).
  const restartRace = (): void => {
    if (!race || !stageScene) return;
    spawnAtStart(stageScene);
    race.setGates(toRaceGates(stageScene.world.gates));
    race.session.restart();
  };
  const quitRace = (): void => {
    if (!race) return;
    setPaused(false);
    race.session.quit();
  };
  // Race vs CPU lifecycle (#APEX-63): boot the standalone vs-CPU scene, swap it in
  // as the active scene, and return to the stage scene on quit. Declared here (not
  // inside the menu block) so the pause overlay can dispatch Restart/Quit to the
  // active run — solo or vs-CPU — instead of always touching the solo race (#APEX-70).
  const startVsCpu = (id: string, tier: DifficultyTier): void => {
    if (!stageScene) return;
    vsCpu?.hud.dispose();
    vsCpu?.scene.dispose();
    const scene = createRaceVsCpuScene(library.load(id), {
      tier,
      motion,
      input: () => input.read(),
      // #APEX-87 R3: same threading as the attract race — the shipped
      // playable route must not arm three.js' transmission pass at `low`.
      quality: quality.id,
    });
    const hud = new VsCpuHud({
      // R restarts, Q quits (#APEX-63). Reset the paused flag first so the shell
      // pause overlay (now reachable mid-run, #APEX-70) is not left open if R/Q is
      // pressed while paused.
      onRestart: () => {
        setPaused(false);
        scene.controller.restart();
      },
      onQuit: () => quitVsCpu(),
    });
    hud.mount(document.body);
    vsCpu = { scene, hud };
    activeScene = scene;
    // #APEX-83: give the freshly built scene the HDR image-based environment so the
    // car PBR reads reflections; the cached PMREM is shared across scene objects.
    applyHdrEnvironment(app.renderer.raw, scene.scene);
    // #APEX-78: skin the freshly built vs-CPU scene with the shared visual binding.
    // A no-op until the asset pack has loaded (the boot-time `applyVisuals()` then
    // skins this scene on arrival), and idempotent on a Restart (the meshes are
    // reused, not rebuilt, so the hero clone survives).
    applyVisuals();
    scene.controller.start();
    app.resize();
    if (menu) menu.element.hidden = true;
  };
  const quitVsCpu = (): void => {
    if (!vsCpu) return;
    setPaused(false);
    vsCpu.hud.dispose();
    vsCpu.scene.dispose();
    vsCpu = null;
    activeScene = stageScene!;
    app.resize();
    menu?.reset();
    if (menu) menu.element.hidden = false;
  };
  const pause: PauseHandle | null = aiRace
    ? null
    : mountPause(
        document.body,
        {
          onResume: () => setPaused(false),
          onRestart: () => {
            setPaused(false);
            if (vsCpu) vsCpu.scene.controller.restart();
            else restartRace();
          },
          onSettings: () => {
            // #APEX-70: keep the race paused while the sheet opens above the scrim,
            // so the car never runs while the player changes bindings.
            const toggle = document.querySelector(".apex-settings__toggle");
            if (toggle instanceof HTMLElement) toggle.click();
          },
          onQuit: () => {
            setPaused(false);
            if (vsCpu) quitVsCpu();
            else quitRace();
          },
        },
        document,
      );

  function setPaused(next: boolean): void {
    if (!pause) return;
    paused = next;
    if (paused) {
      loading.hide();
      pause.open();
    } else {
      pause.close();
    }
  }

  // Escape toggles; P pauses only. Handled in ONE listener so an Escape press that
  // pauses is not instantly un-paused by a second Escape listener firing on the
  // same `keydown` (#APEX-70: Escape-to-pause was a no-op, only P could pause).
  const onPauseKey = (event: KeyboardEvent): void => {
    if (tutorialActive) return;
    const isEscape = event.key === "Escape";
    if (!isEscape && event.key.toLowerCase() !== "p") return;
    if (event.repeat) return;

    // Escape while paused resumes (the overlay hint: "Esc resumes").
    if (paused) {
      if (isEscape) {
        event.preventDefault();
        setPaused(false);
      }
      return;
    }

    // #APEX-70: pause also works during a vs-CPU run (the solo session is idle
    // there), and is unchanged for the solo race.
    const racing =
      (race !== null && race.session.phase === "racing") ||
      (vsCpu !== null && vsCpu.scene.controller.phase === "racing");
    if (!racing) return;
    event.preventDefault();
    setPaused(true);
  };
  if (!aiRace) {
    window.addEventListener("keydown", onPauseKey);
  }

  if (!aiRace) {
    // Race vs CPU lifecycle (#APEX-63): `startVsCpu`/`quitVsCpu` are declared
    // above so the pause overlay can dispatch to them; this branch only wires the
    // menu entry that reaches them.
    const menuHost = document.getElementById("menu") ?? document.body;
    menu = mountMenu(menuHost, catalog, settings, {
      onStageSelected: (id) =>
        withLoading("Loading stage…", () => {
          stageScene!.load(id);
          applyVisuals();
        }),
      onRace: (id) => {
        withLoading("Starting race…", () => {
          stageScene!.load(id);
          applyVisuals();
          spawnAtStart(stageScene!);
          race!.setGates(toRaceGates(stageScene!.world.gates));
          race!.session.startWith(raceDefinitionFor(id));
        });
      },
      onRaceVsCpu: (id, tier) => startVsCpu(id, tier),
      onSettingsChange: (next) => onSettingsChange(next),
      onTutorial: () => startTutorial(),
    });

    // #APEX-66 / #APEX-67: gameplay chrome — the persistent Settings pill (#APEX-12)
    // and the on-screen touch controls (#APEX-12) — may only paint over a live run.
    // While the full-screen shell menu is visible it must hide, or on a phone the
    // steering pad swallows the tap on the Race button and the Settings pill overlaps
    // the stage-select header. ONE predicate (`gameplayChromeVisible`, keyed on the
    // menu's `hidden` attribute) rules both surfaces, so they can never drift apart.
    // The session subscribe toggles `menu.element.hidden` to `true` exactly for
    // countdown/racing/finished, so this single observer follows every show/hide path
    // (session subscribe, tutorial, vs-CPU start/quit) without touching each call site.
    const syncGameplayChromeWithMenu = (): void => {
      if (!menu) return;
      const visible = gameplayChromeVisible(menu.element.hidden);
      settingsPanel.element.hidden = !visible;
      touch?.setVisible(visible);
    };
    syncGameplayChromeWithMenu();
    new MutationObserver(syncGameplayChromeWithMenu).observe(menu.element, {
      attributes: true,
      attributeFilter: ["hidden"],
    });

    // #APEX-62: the default entry shows the menus. The session is left at its
    // initial `stage_select` phase, so the home menu is visible over the already
    // rendered world and #APEX-45 player car — the world/car are ready behind it
    // (no reload, no loading screen) and a single Play → pick card → Race action
    // starts the chosen stage. The menu is hidden exactly while a run is counting
    // down / racing / showing results; Quit returns here. Per #APEX-11/L2 the menu
    // resets to home and clears the prior selection rather than showing stale
    // state. Every (re)start respawns the #APEX-45 player car on the start line,
    // so a fresh run — from Menu -> Race or R — needs no page reload.
    race!.session.subscribe((controller) => {
      if (!menu || tutorialActive) return;
      // #APEX-64: leaving the racing phase (finish / quit) must never strand the
      // pause overlay open.
      if (controller.phase !== "racing" && paused) setPaused(false);
      race!.hud.setKeyboardEnabled(controller.phase !== "stage_select");
      if (controller.phase === "countdown") {
        (stageScene?.player as PlayerCar | null)?.reset();
      }
      if (controller.phase === "stage_select") {
        menu.reset();
        menu.element.hidden = false;
      } else {
        menu.element.hidden = true;
      }
    });

    window.apexStage = {
      library,
      scene: stageScene!,
      app,
      race: race!,
      support: assessment,
      quality,
      /** Input abstraction (#APEX-12), exposed for tooling + evidence. */
      input,
      /** Drivable player car (#APEX-45), exposed for tooling + evidence. */
      get player() {
        return (stageScene?.player as PlayerCar | null) ?? null;
      },
      pace: { get tracker() { return paceTracker; }, voice },
      menu,
      get settings() { return settings; },
      startTutorial,
      get tutorial() { return tutorial; },
      audio: audioDebug,
      /** #APEX-46: place the player car (x/z/yaw) — evidence + tooling hook. */
      placeCar,
      /** #APEX-64: shell overlays (loading/pause) for evidence + e2e. */
      shell: {
        loading,
        pause,
        setPaused,
        get paused() {
          return paused;
        },
        restartRace,
        quitRace,
      },
      /** The active Race-vs-CPU scene (#APEX-63), exposed for tooling + evidence. */
      get vsCpu(): RaceVsCpuScene | null {
        return vsCpu?.scene ?? null;
      },
    };
  } else {
    window.apexRace = { library, scene: aiRace, app, audio: audioDebug };
  }

  // Vite HMR: release GPU + overlay resources before the module is replaced.
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
      window.removeEventListener("keydown", toggleFrameOverlay);
      window.removeEventListener("keydown", onPauseKey);
      frameOverlay.dispose();
      audio.dispose();
      voice.cancel();
      tutorialInput?.dispose();
      tutorialOverlay?.dispose();
      loading.dispose();
      pause?.dispose();
      menu?.dispose();
      race?.dispose();
      vsCpu?.hud.dispose();
      vsCpu?.scene.dispose();
      settingsPanel?.dispose();
      motionBlur?.dispose();
      input.dispose();
      app.dispose();
    });
  }
}

const assessment = resolveAssessment();
if (assessment.level === "unsupported") {
  showUnsupported(assessment);
} else {
  try {
    bootGame(assessment);
  } catch (error) {
    showUnsupported({
      ...assessment,
      level: "unsupported",
      reason: `Apex Rally failed to start: ${String(error)}`,
      missing: ["WebGL2"],
    });
  }
}

declare global {
  /** Frame-budget instrument (#APEX-13), exposed for tooling + evidence. */
  interface FrameBudgetDebugHandle {
    monitor: FrameMonitor;
    overlay: FrameOverlayHandle;
    readonly stats: import("./engine/frame-budget").FrameStats | null;
    /** Renderer counters reported by this window (#APEX-43). */
    readonly counters: FrameCounters;
    setVisible(visible: boolean): void;
    /** Feed a measured frame through the production sampling path (evidence). */
    sampleFrame(frameMs: number): void;
    /**
     * #APEX-87 review R4: raise/replace the active tier through the PRODUCTION
     * writer (renderer + scene AAA + sizing + both data-quality surfaces) and
     * sync the governor's floor, so a gate on a `low`-booting CI can force a
     * real medium→low step-down. The governor still never steps up by itself.
     */
    setQuality(id: QualityPresetId): void;
    /** Names of the CONSTRUCTED composer passes (#APEX-87): the gate asserts
     *  the chain was built at the raised tier and freed by the step-down. */
    postFxPasses(): string[];
  }
  /** #APEX-65: live visual-asset usage snapshot, exposed for tooling + evidence. */
  interface AssetUsageHandle {
    loaded: boolean;
    heroCarLoaded: boolean;
    lod1Loaded: boolean;
    groundTextures: string[];
    sky: boolean;
    logo: boolean;
    /**
     * Settles when the boot-time visual-asset load finishes (success OR failure):
     * `applyVisuals()` runs at most once, at the end of that load, so evidence that
     * must capture the un-skinned procedural world awaits this before rebuilding.
     */
    ready: Promise<void>;
    /** Number of visuals applied (manifest + hero + LOD1 + ground + sky + logo). */
    count: number;
  }
  /** Debug/evidence handle for the dynamic audio mix (#APEX-17). */
  interface AudioDebugHandle {
    port: AudioPort;
    mixer: AudioMixer;
    env: EnvironmentAudioState;
    controls: {
      readonly settings: AudioSettings;
      setMuted(muted: boolean): AudioSettings;
      setVolume(volume: number): AudioSettings;
    };
  }
  interface Window {
    /** Exposed for tooling, the smoke test and screenshot evidence scripts. */
    apexStage?: {
      library?: StageLibrary;
      scene?: StageSceneHandle;
      app?: EngineApp;
      race?: ReturnType<typeof bootRace>;
      support: SupportAssessment;
      quality?: ReturnType<typeof resolveQualityPreset>;
      /** Input abstraction (#APEX-12), exposed for tooling + evidence. */
      input?: InputManager;
      /** Drivable player car on the default route (#APEX-45). */
      player?: PlayerCar | null;
      /** Co-driver pace-note state (#APEX-18), exposed for tooling + evidence. */
      pace?: { tracker: PaceNoteTracker | null; voice: Voice };
      /** Menus (#APEX-11), exposed for the smoke test + screenshot evidence. */
      menu?: MenuHandle;
      /** Live settings snapshot (#APEX-11), exposed for evidence scripts. */
      settings?: GameSettings;
      /** Start the first-run tutorial (#APEX-11). */
      startTutorial?: () => void;
      /** Live tutorial state (#APEX-11), exposed for evidence scripts. */
      tutorial?: TutorialModel | null;
      /** Dynamic car/environment audio mix (#APEX-17), exposed for tooling + evidence. */
      audio?: AudioDebugHandle;
      /** #APEX-46: place the player car (world x/z, yaw) for tooling/evidence. */
      placeCar?: (x: number, z: number, yaw?: number) => void;
      /** #APEX-64: shell overlays (loading/pause) for tooling + evidence. */
      shell?: {
        loading: LoadingHandle;
        pause: PauseHandle | null;
        setPaused(next: boolean): void;
        readonly paused: boolean;
        restartRace(): void;
        quitRace(): void;
      };
      /** The active Race-vs-CPU scene (#APEX-63), exposed for tooling + evidence. */
      vsCpu?: RaceVsCpuScene | null;
    };
    /** Exposed when running the visible CPU race (`?race=<id>`). */
    apexRace?: { library: StageLibrary; scene: AiRaceScene; app: EngineApp; audio?: AudioDebugHandle } | null;
    /** Frame-budget instrumentation + adaptive quality (#APEX-13). */
    apexFrameBudget?: FrameBudgetDebugHandle;
    /** #APEX-65: live visual-asset usage snapshot (evidence + screenshots). */
    apexAssetUsage?: AssetUsageHandle;
  }
}
