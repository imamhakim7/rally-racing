import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// #APEX-26 — the boot wiring is the one file no unit test imports, so a rebase
// resolution could take "theirs" for src/main.ts and silently revert merged
// features while typecheck, tests and the build stayed green (observed on
// #APEX-7: the capability/support-screen boot path from #9/#APEX-14 and the
// HUD telemetry/minimap from #8 disappeared). The browser gate
// (`scripts/smoke-browsers.mjs`) proves the real bundle boots; this test is the
// fast, always-run half that pins every wiring seam by name.
const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
const sceneSrc = readFileSync(new URL("../src/stage/scene.ts", import.meta.url), "utf8");

describe("src/main.ts boot wiring", () => {
  it("keeps the WebGL2 capability gate and the unsupported screen (#9/#APEX-14)", () => {
    expect(main).toMatch(/getWebGL2Context\(/);
    expect(main).toMatch(/assessSupport\(/);
    expect(main).toMatch(/resolveQualityPreset\(/);
    expect(main).toMatch(/mountSupportScreen\(/);
  });

  it("keeps the menus, settings and three-action flow (#APEX-11)", () => {
    expect(main).toMatch(/mountMenu\(/);
    expect(main).toMatch(/settingsStore\.load\(\)/);
    expect(main).toMatch(/settingsStore\.save\(/);
    expect(main).toMatch(/mountTutorialOverlay\(/);
    expect(main).toMatch(/onRace:/);
    expect(main).toMatch(/stageSelect: false/);
    expect(main).toMatch(/session\.startWith\(/);
  });

  it("keeps the HUD telemetry/minimap loop and the race boot (#8, #APEX-47)", () => {
    // #APEX-47: the HUD/minimap/pace/audio read the ONE in-world car through the
    // telemetry port; the standalone keyboard harness is gone from the play path.
    // #APEX-46: the telemetry is sourced from the in-world player car, never a
    // shadow keyboard/vehicle harness.
    expect(main).toMatch(/createVehicleTelemetryFeed\(/);
    expect(main).not.toMatch(/createTelemetryHarness\(/);
    expect(main).not.toMatch(/new Vehicle\(/);
    expect(main).toMatch(/bootRace\(\s*\{/);
    expect(main).toMatch(/setMinimap\(/);
  });

  it("keeps the ?race=<stageId> CPU scene on the same engine clock (#APEX-7)", () => {
    expect(main).toMatch(/get\("race"\)/);
    expect(main).toMatch(/createAiRaceScene\(/);
    expect(main).toMatch(/window\.apexRace\s*=/);
  });

  it("boots the documented ?time=/?weather= environment (#APEX-29/#APEX-42)", () => {
    expect(main).toMatch(/params\.get\("time"\)/);
    expect(main).toMatch(/params\.get\("weather"\)/);
    expect(main).toMatch(/isWeatherPreset\(weatherParam\)/);
    expect(main).toMatch(/timeOfDay:\s*bootTime/);
    expect(main).toMatch(/weather:\s*bootWeather/);
    expect(main).toMatch(/stageScene\.sky\.setWeather\(/);
  });

  it("keeps the input abstraction + accessibility wiring (#APEX-12)", () => {
    expect(main).toMatch(/createInputManager\(/);
    expect(main).toMatch(/createLocalStorageStore\(/);
    expect(main).toMatch(/applySettingsToDocument\(/);
    expect(main).toMatch(/mountSettingsPanel\(/);
    expect(main).toMatch(/motionPolicy\(/);
  });

  it("keeps the dynamic audio mix wired on both scene paths (#APEX-17)", () => {
    expect(main).toMatch(/createWebAudioPort\(/);
    expect(main).toMatch(/audio\.setAssets\(/);
    expect(main).toMatch(/audio\.update\(/);
    // The `?race=` CPU scene must drive the mixer and position opponents too,
    // not just the stage race (the #APEX-17 review found it unlocked silent).
    expect(main).toMatch(/updateAiRaceAudio\(/);
    expect(main).toMatch(/audio\.setOpponents\(/);
    expect(main).toMatch(/apexRace\s*=\s*\{\s*library,\s*scene:\s*aiRace,\s*app,\s*audio:\s*audioDebug\s*\}/);
    // One speed unit scale for both scene paths (#APEX-17 review): the `?race=`
    // cars report m/s, the stage harness reports km/h. A raw `/ 200` on
    // `leader.speed` is the bug that made the CPU scene ~4x too quiet.
    expect(main).toMatch(/speed01FromKmh\(kmhFromMetresPerSecond\(leader\.speed\)\)/);
    expect(main).toMatch(/speed01FromKmh\(telemetry\.read\(\)\.speedKmh\)/);
    expect(main).not.toMatch(/leader\.speed\s*\/\s*200/);
    expect(main).not.toMatch(/speedKmh\s*\/\s*200/);
  });

  it("keeps the adaptive frame-budget instrument wired (#APEX-13)", () => {
    expect(main).toMatch(/FRAME_BUDGET_MS/);
    expect(main).toMatch(/new FrameMonitor\(/);
    expect(main).toMatch(/mountFrameOverlay\(/);
    expect(main).toMatch(/frameMonitor\.push\(/);
    expect(main).toMatch(/renderer\.setQuality\?\.\(/);
    expect(main).toMatch(/apexFrameBudget\s*=/);
    expect(main).toMatch(/data-quality/);
    // The overlay must not be gated behind the race scene: sampling happens on
    // every rendered frame, including stage select.
    expect(main).toMatch(/sampleFrame\(\);/);
    // The counters the epic names are read from the renderer, not fabricated
    // (#APEX-43).
    expect(main).toMatch(/renderer\.info/);
    expect(main).toMatch(/frameOverlay\.update\(window\.stats, window\.preset, rendererCounters\(\)\)/);
  });

  it("wires the drivable player car onto the default route (#APEX-45)", () => {
    // The default (`/`) scene must build a player car from the shared input
    // manager (#APEX-12) on the resolved StageWorld, and expose it for tooling.
    expect(main).toMatch(/createPlayerCar\(/);
    expect(main).toMatch(/createInputManager\(/);
    expect(main).toMatch(/createStageScene\([\s\S]*?player:\s*\(context\)\s*=>\s*createPlayerCar\(/);
    expect(main).toMatch(/get player\(\)\s*\{/);
  });

  it("makes the in-world player car the single telemetry source (#APEX-47)", () => {
    // The feed projects the CURRENT player car (pulled lazily, so a stage swap
    // rebuild follows) and every consumer reads it: HUD speed, minimap progress,
    // pace-note position and the audio surface/slip/listener.
    expect(main).toMatch(
      /createVehicleTelemetryFeed\([\s\S]*?\(\)\s*=>\s*\(stageScene\?\.player as PlayerCar \| null\) \?\? null/,
    );
    expect(main).toMatch(/telemetry\.surface\?\.\(\)\.id/);
    expect(main).toMatch(/telemetry\.slip\?\.\(\)/);
    expect(main).toMatch(/nearestDistanceOnSpline\(paceSpline, position\.x, position\.z\)/);
    expect(main).toMatch(/listenerFromCar\(carPosition\)/);
    // No second, invisible vehicle: the old harness factory must not reappear.
    expect(main).not.toMatch(/createTelemetryHarness|TelemetryHarnessOptions/);
  });

  it("never ships conflict markers", () => {
    expect(main).not.toMatch(/^(<<<<<<<|=======|>>>>>>>)/m);
  });
});

// #APEX-63 — the playable Race-vs-CPU mode must stay reachable from the menu and
// must not be replaced by the watch-only `?race=` scene. These seams pin the
// composition controller wiring so a rebase cannot refund it (mirrors #APEX-26).
describe("#APEX-63 Race vs CPU wiring", () => {
  it("boots a RaceVsCpuController-backed scene from the menu", () => {
    // The menu entry ("Race vs CPU" + difficulty) reaches the standalone scene,
    // which owns the pure controller (never the solo `AiRaceScene`).
    expect(main).toMatch(/onRaceVsCpu:/);
    expect(main).toMatch(/createRaceVsCpuScene\(/);
    expect(main).toMatch(/new VsCpuHud\(/);
    expect(main).toMatch(/scene\.controller\.start\(\)/);
    expect(main).toMatch(/scene\.controller\.restart\(\)/);
  });

  it("swaps the active scene so a vs-CPU run renders, not the solo stage", () => {
    // The engine holds a stable proxy; the menu swaps `activeScene` in/out so the
    // fixed-step loop renders the vs-CPU world during a run and the stage on quit.
    expect(main).toMatch(/activeScene = scene/);
    expect(main).toMatch(/activeScene = stageScene/);
    expect(main).toMatch(/app\.resize\(\)/);
  });

  it("feeds the shared input manager into the vs-CPU player (AC5)", () => {
    expect(main).toMatch(/input:\s*\(\)\s*=>\s*input\.read\(\)/);
  });

  it("keeps ?race= as the attract-mode AiRaceScene, not the playable mode (AC6)", () => {
    expect(main).toMatch(/get\("race"\)/);
    expect(main).toMatch(/createAiRaceScene\(/);
    // The playable controller is constructed inside the scene, never at boot.
    expect(main).not.toMatch(/createRaceVsCpuController\(/);
    // The vs-CPU branch is gated behind the menu (never reachable on ?race=).
    expect(main).toMatch(/if \(!aiRace\) \{[\s\S]*?onRaceVsCpu:/);
  });
});

// #APEX-78 — the vs-CPU scene must receive the same delivered art as the solo /
// attract paths. These pins guarantee a rebase cannot re-introduce the shipped
// defect (a race scene built by `createRaceVsCpuScene(...)` that `applyVisuals()`
// never reaches), while the browser probe proves it in the real bundle.
describe("#APEX-78 Race vs CPU visual binding", () => {
  it("startVsCpu() applies the shared visual binding to the scene it builds (AC1)", () => {
    // The one `applyVisuals()` must run between swapping the scene in and starting
    // the controller, so a brand-new vs-CPU scene is skinned the moment it exists.
    expect(main).toMatch(
      /const startVsCpu[\s\S]*?activeScene = scene;[\s\S]*?applyVisuals\(\);[\s\S]*?scene\.controller\.start\(\)/,
    );
  });

  it("applyVisuals() skins the live vs-CPU cars and its one shared world (AC1)", () => {
    // The shared binding resolves the vs-CPU field (player + CPU meshes) and the
    // vs-CPU world — not the solo `stageScene` — when a run is active, so the
    // "whichever scene is active" contract holds with no second copy of the logic.
    expect(main).toMatch(/vsCpu\s*\?\s*vsCpu\.scene\.carMeshes/);
    expect(main).toMatch(/vsCpu\s*\?\s*vsCpu\.scene\.world/);
  });
});

// #APEX-48 — the entry slice over #APEX-45's player car. APEX-48 must not
// re-compose a car/chase camera/gate sweep of its own (the #APEX-45 review's C1);
// it only owns the default-entry boot, Menu -> Race and Quit-to-menu wiring.
describe("#APEX-48 default entry and menu Start Race boot a playable car run", () => {
  it("shows the home menu on boot instead of auto-starting a stage (#APEX-62)", () => {
    // The #APEX-48 regression auto-started the first stage on boot
    // (`session.startWith(raceDefinitionFor(stageScene!.current.id))`), hiding the
    // menu for every phase except stage_select. The session must stay at its
    // initial `stage_select` so the home menu is visible at boot.
    expect(main).not.toMatch(/session\.startWith\(raceDefinitionFor\(stageScene!\.current\.id\)\)/);
  });

  it("respawns the #APEX-45 player car on every (re)start", () => {
    expect(main).toMatch(/controller\.phase === "countdown"[\s\S]*?\.reset\(\)/);
  });

  it("quits back to the menu without a reload (stage_select resets it)", () => {
    expect(main).toMatch(/controller\.phase === "stage_select"\)\s*\{\s*menu\.reset\(\)/);
    expect(main).toMatch(/menu\.element\.hidden = false/);
  });

  it("reuses #APEX-45's createStageScene player hook instead of a private scene", () => {
    expect(main).toMatch(/createStageScene\([\s\S]*?player:\s*\(context\)\s*=>\s*createPlayerCar\(/);
    expect(main).not.toMatch(/createPlayerRaceScene\(/);
    expect(main).not.toMatch(/src\/scenes\/playerRaceScene/);
  });

  it("feeds Menu -> Race into the same player scene (#APEX-11 seam intact)", () => {
    expect(main).toMatch(/onRace:\s*\(id\)\s*=>\s*\{[\s\S]*?stageScene!\.load\(id\)[\s\S]*?startWith\(/);
  });

  it("drives BOTH halves of the runtime quality writer (#APEX-87 review R-3)", () => {
    // A rebase that silently drops the SCENE half (or the governor sync) keeps
    // typecheck/unit/build green and regresses only in the slow browser gates:
    // the "cheapest" preset pays the AAA bill and the forced step-down stops
    // being real. Pin every leg of the single writer by name.
    expect(main).toMatch(/const applyQualityPreset = \(preset: QualityPreset\)/);
    expect(main).toMatch(/app\.renderer\.setQuality\?\.\(preset\)/);
    expect(main).toMatch(/stageScene\?\.setQuality\(preset\.id\)/);
    expect(main).toMatch(/document\.body\.setAttribute\("data-quality", preset\.id\)/);
    // Definition is `= (`; the two call sites are the governor step-down and
    // the evidence hook. Losing either call site breaks the writer invariant.
    expect(main.match(/applyQualityPreset\(/g) ?? []).toHaveLength(2);
    // The evidence hook must sync the governor floor — an out-of-band raise
    // would make the gate's "forced step-down" spend nothing (R4 class).
    expect(main).toMatch(/frameMonitor\.setPreset\(id\)/);
    expect(main).toMatch(/isQualityPresetId\(id\)/);
    // The drive-carry contract (C1): scene rebuilds must not reset the sim.
    expect(sceneSrc).toMatch(/const drive = player\?\.driveSnapshot\?\.\(\)/);
    expect(sceneSrc).toMatch(/player\?\.restoreDrive\?\.\(drive\)/);
  });
});
