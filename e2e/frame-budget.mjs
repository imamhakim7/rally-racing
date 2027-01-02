// In-game frame-budget browser gate (#APEX-13).
//
//   bun run build && xvfb-run -a bun run frame:e2e
//
// Serves the built bundle in headless Chromium (SwiftShader WebGL2, the same
// harness as the #APEX-16 journey) and proves two things the unit suite cannot:
//
//   1. `?perf=1` mounts the overlay on the real boot path and, after a window
//      closes, it reports the same `FrameStats` the monitor holds.
//   2. A sustained over-budget sequence fed through the PRODUCTION sampling path
//      steps the preset all the way to `low`, and the real `RendererHandle`
//      carries that preset (`app.renderer.quality.id`), not just the overlay.
//
// Exits non-zero on any failed assertion, console/page error. Writes
// docs/evidence/APEX-13-frame-budget.json and APEX-13-overlay.png.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "./serve-dist.mjs";
import { waitForFunction } from "./wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-13-frame-budget.json");
const screenshot = join(outDir, "APEX-13-overlay.png");

const readState = (page) =>
  page.evaluate(() => {
    const handle = window.apexFrameBudget;
    const element = document.querySelector('[data-testid="apex-frame-budget"]');
    return {
      visible: element ? !element.hidden : false,
      text: element?.textContent ?? null,
      preset: element?.getAttribute("data-preset") ?? null,
      state: element?.getAttribute("data-frame-budget") ?? null,
      drawCalls: element?.getAttribute("data-draw-calls") ?? null,
      triangles: element?.getAttribute("data-triangles") ?? null,
      geometries: element?.getAttribute("data-memory-geometries") ?? null,
      textures: element?.getAttribute("data-memory-textures") ?? null,
      spikes: element?.getAttribute("data-spikes") ?? null,
      spikeRatio: element?.getAttribute("data-spike-ratio") ?? null,
      spikeState: element?.getAttribute("data-spike-budget") ?? null,
      bodyQuality: document.body.getAttribute("data-quality"),
      canvasQuality: document.getElementById("app")?.getAttribute("data-quality") ?? null,
      rendererQuality: window.apexStage?.app?.renderer?.quality?.id ?? null,
      stats: handle?.stats ?? null,
      handleBudgetMs: handle?.monitor?.budgetMs ?? null,
    };
  });

async function run() {
  const problems = [];
  const checks = {};
  const { origin, close } = await startDistServer();
  let browser = null;
  let page = null;
  try {
    browser = await launchChromium();
    page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    // Boot on the capability verdict (no `?quality=` pin). The gate itself
    // RAISES the tier later via the production writer and forces a real
    // step-down — pinning a composer preset at boot would hang CI's software
    // rasterizer on continuous full-pipeline frames before the governor ever
    // sees one (#APEX-87 review R4).
    await page.goto(`${origin}/?perf=1`);

    // A window is 120 frames (~2 s at 60 fps); CI's SwiftShader under load can
    // take >30 s for the first window (#APEX-87 journey failure: the 30 s bound
    // was met locally and blown on a loaded runner), so the wait is held to the
    // harness-wide 120 s used by the other browser gates.
    await waitForFunction(page, () => window.apexFrameBudget?.stats != null, 120_000);
    const boot = await readState(page);

    checks.overlayVisible = boot.visible === true;
    if (!checks.overlayVisible) problems.push("?perf=1 did not show the frame-budget overlay");

    checks.overlayReportsBudget = typeof boot.text === "string" && boot.text.includes("frame budget");
    if (!checks.overlayReportsBudget) problems.push(`overlay text missing the budget: ${boot.text}`);

    checks.statsPresent = boot.stats !== null && boot.stats.samples > 0;
    if (!checks.statsPresent) problems.push("no closed FrameStats window was recorded");

    // #APEX-43: the overlay must report draw calls and memory, not just timing.
    checks.overlayReportsCounters =
      Number(boot.drawCalls) > 0 && Number(boot.geometries) + Number(boot.textures) > 0;
    if (!checks.overlayReportsCounters) {
      problems.push(
        `overlay counters missing: calls=${boot.drawCalls} geo=${boot.geometries} tex=${boot.textures}`,
      );
    }
    checks.overlayTextReportsCounters =
      typeof boot.text === "string" && boot.text.includes("calls ") && boot.text.includes("geo ");
    if (!checks.overlayTextReportsCounters) problems.push(`overlay text missing counters: ${boot.text}`);

    // #APEX-13 AC: "draw calls and triangles under budget" — the overlay must
    // show the triangle count the criterion names, not only the static budget.
    checks.overlayReportsTriangles = Number(boot.triangles) > 0;
    if (!checks.overlayReportsTriangles) {
      problems.push(`overlay triangle counter missing: tris=${boot.triangles}`);
    }
    checks.overlayTextReportsTriangles = typeof boot.text === "string" && boot.text.includes("tris ");
    if (!checks.overlayTextReportsTriangles) problems.push(`overlay text missing triangles: ${boot.text}`);

    // #APEX-44: the tail rule is measured, not inferred from p95.
    checks.spikeMetricReported =
      boot.spikes !== null &&
      boot.spikeRatio !== null &&
      Number.isFinite(Number(boot.spikeRatio)) &&
      Number(boot.spikes) <= Number(boot.stats?.samples ?? 0);
    if (!checks.spikeMetricReported) {
      problems.push(`spike metric missing: spikes=${boot.spikes} ratio=${boot.spikeRatio}`);
    }

    // The in-game budget is the 60 fps target plus a 1 ms vsync tolerance; it is
    // still derived from FRAME_BUDGET_MS, not a second guess.
    const expectedBudget = 1000 / 60 + 1;
    checks.budgetIsTargetPlusTolerance = Math.abs((boot.handleBudgetMs ?? 0) - expectedBudget) < 1e-9;
    if (!checks.budgetIsTargetPlusTolerance) {
      problems.push(`in-game budget ${boot.handleBudgetMs} != ${expectedBudget}`);
    }

    checks.presetAgrees =
      boot.preset !== null && boot.preset === boot.bodyQuality && boot.preset === boot.rendererQuality;
    if (!checks.presetAgrees) {
      problems.push(
        `preset drift: overlay=${boot.preset} body=${boot.bodyQuality} renderer=${boot.rendererQuality}`,
      );
    }

    await page.screenshot({ path: screenshot });

    // #APEX-87 review R4/B1/B2: on CI the software rasterizer boots `low`, so
    // the step-down used to be satisfied AT BOOT and nothing ever proved the
    // shipping pipeline could be bought AND freed. Raise the tier through the
    // PRODUCTION writer (renderer + scene AAA + governor sync), render one real
    // composed frame (the composer chain builds lazily), and assert the
    // purchases exist — the next forced windows then make a REAL medium→low
    // step-down whose teardown the block below asserts.
    // #APEX-87 A-2: a missing/renamed seam must fail as "seam missing", not as
    // a misleading "built no composer chain" — no optional chaining past the
    // handle itself.
    await page.evaluate(() => {
      const handle = window.apexFrameBudget;
      if (!handle || typeof handle.setQuality !== "function") {
        throw new Error("apexFrameBudget.setQuality seam is missing");
      }
      handle.setQuality("medium");
    });
    await page.evaluate(() => {
      const stage = window.apexStage;
      if (typeof stage?.app?.tick !== "function") throw new Error("apexStage.app.tick seam is missing");
      stage.app.tick(0.1);
    });
    // The sun is a scene child too, so CSM lights are counted as "directional
    // lights that are not the sky's sun" — unambiguous on both sides of the
    // step-down (a castShadow filter would count the restored sun as a cascade).
    const raised = await page.evaluate(() => {
      const handle = window.apexFrameBudget;
      if (!handle || typeof handle.postFxPasses !== "function") {
        throw new Error("apexFrameBudget.postFxPasses seam is missing");
      }
      const sceneHandle = window.apexStage?.scene;
      const sun = sceneHandle?.sky?.sun;
      return {
        body: document.body.getAttribute("data-quality"),
        passes: handle.postFxPasses(),
        cascadeLights:
          sceneHandle?.scene?.children.filter((o) => o.isDirectionalLight && o !== sun).length ?? -1,
        sunShadow: sun?.castShadow ?? null,
      };
    });
    checks.presetRaised = raised.body === "medium";
    if (!checks.presetRaised) problems.push(`setQuality("medium") did not reach data-quality (body=${raised.body})`);

    checks.composerBuiltAtMedium =
      raised.passes.includes("RenderPass") && raised.passes.includes("UnrealBloomPass");
    if (!checks.composerBuiltAtMedium) {
      problems.push(`medium composed frame built no composer chain: ${raised.passes.join(", ") || "(empty)"}`);
    }

    // #APEX-106 AC4: the filmic grade pass is part of the medium chain, and it
    // compiles + runs inside the same composed frame the governor holds on budget
    // (`frame:check` asserts the mid tier stays under FRAME_BUDGET_MS).
    checks.gradePassAtMedium =
      raised.passes.includes("GradePass") && raised.passes.includes("SRGBOutputPass");
    if (!checks.gradePassAtMedium) {
      problems.push(`medium composed frame missing the grade pass: ${raised.passes.join(", ") || "(empty)"}`);
    }

    checks.cascadesAtMedium = raised.cascadeLights === 2 && raised.sunShadow === false;
    if (!checks.cascadesAtMedium) problems.push(`medium CSM wiring wrong: ${JSON.stringify(raised)}`);

    // Drive the production sampling path with sustained over-budget frames.
    // 600 = five 120-sample windows, enough for two step-downs from any preset.
    const forced = await page.evaluate(() => {
      const handle = window.apexFrameBudget;
      for (let i = 0; i < 600; i += 1) handle.sampleFrame(30);
      return document.body.getAttribute("data-quality");
    });
    const degraded = await readState(page);

    checks.degradesToLow = degraded.bodyQuality === "low" && forced === "low";
    if (!checks.degradesToLow) problems.push(`governor did not reach low (body=${degraded.bodyQuality})`);

    // #APEX-87 review B1/B2: the step-down must UNDO what the raise bought —
    // the composed chain disposed (EffectComposer alone leaks its passes), and
    // the CSM lights patched into every material gone with the sun's legacy
    // shadow path restored (pre-fix, stepping down to `low` left zero shadows
    // and 2 extra lights in every fragment shader).
    const tornDown = await page.evaluate(() => {
      const handle = window.apexFrameBudget;
      if (!handle || typeof handle.postFxPasses !== "function") {
        throw new Error("apexFrameBudget.postFxPasses seam is missing");
      }
      const sceneHandle = window.apexStage?.scene;
      const sun = sceneHandle?.sky?.sun;
      return {
        passes: handle.postFxPasses(),
        cascadeLights:
          sceneHandle?.scene?.children.filter((o) => o.isDirectionalLight && o !== sun).length ?? -1,
        sunShadow: sun?.castShadow ?? null,
      };
    });
    checks.composerFreedOnStepDown = tornDown.passes.length === 0;
    if (!checks.composerFreedOnStepDown) {
      problems.push(`step-down left the composer chain built: ${tornDown.passes.join(", ")}`);
    }
    checks.cascadesFreedOnStepDown = tornDown.cascadeLights === 0 && tornDown.sunShadow === true;
    if (!checks.cascadesFreedOnStepDown) {
      problems.push(`step-down left CSM ownership of the lights: ${JSON.stringify(tornDown)}`);
    }

    checks.rendererCarriesPreset = degraded.rendererQuality === "low";
    if (!checks.rendererCarriesPreset) {
      problems.push(`renderer preset is ${degraded.rendererQuality}, expected low`);
    }

    checks.bothSurfacesAgree = degraded.canvasQuality === "low" && degraded.preset === "low";
    if (!checks.bothSurfacesAgree) {
      problems.push(`canvas/overlay preset drift: canvas=${degraded.canvasQuality} overlay=${degraded.preset}`);
    }

    checks.overlayShowsOverBudget = degraded.state === "over" && (degraded.text ?? "").includes("OVER");
    if (!checks.overlayShowsOverBudget) problems.push(`overlay did not paint the miss: ${degraded.text}`);

    // Drive two full windows of spikes (>2x budget = 35.3ms here) through the
    // same production path; the tail metric must report it, not just the mean.
    // Two windows, because a real rendered frame may already sit in the buffer:
    // the *last* closed window is then entirely forced spikes.
    await page.evaluate(() => {
      for (let i = 0; i < 240; i += 1) window.apexFrameBudget.sampleFrame(60);
    });
    const spiked = await readState(page);
    checks.spikeMetricCountsTail =
      spiked.spikes === "120" && spiked.spikeRatio === "1.0000" && spiked.spikeState === "over";
    if (!checks.spikeMetricCountsTail) {
      problems.push(
        `spike metric did not count the tail: spikes=${spiked.spikes} ratio=${spiked.spikeRatio} state=${spiked.spikeState}`,
      );
    }
    checks.overlayTextShowsSpikes = (spiked.text ?? "").includes("spikes");
    if (!checks.overlayTextShowsSpikes) problems.push(`overlay text missing spikes: ${spiked.text}`);

    checks.noPageErrors = errors.length === 0;
    if (!checks.noPageErrors) problems.push(`page errors: ${errors.join(" | ")}`);

    return {
      ok: problems.length === 0 && Object.values(checks).every(Boolean),
      generatedAt: new Date().toISOString(),
      origin,
      checks,
      boot: {
        preset: boot.preset,
        stats: boot.stats,
        counters: {
          drawCalls: boot.drawCalls,
          triangles: boot.triangles,
          geometries: boot.geometries,
          textures: boot.textures,
        },
      },
      degraded: { preset: degraded.preset, rendererQuality: degraded.rendererQuality, stats: degraded.stats },
      stepDown: {
        raised: { body: raised.body, passes: raised.passes, cascadeLights: raised.cascadeLights },
        tornDown,
      },
      spiked: { spikeRatio: spiked.spikeRatio, spikeState: spiked.spikeState, stats: spiked.stats },
      problems,
    };
  } finally {
    await page?.close().catch(() => {});
    await browser?.close().catch(() => {});
    await close();
  }
}

await mkdir(outDir, { recursive: true });
let report;
try {
  report = await run();
} catch (error) {
  report = {
    ok: false,
    generatedAt: new Date().toISOString(),
    checks: {},
    problems: [`fatal: ${error?.stack ?? String(error)}`],
  };
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (!report.ok) process.exitCode = 1;
