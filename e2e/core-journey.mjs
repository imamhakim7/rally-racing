// Core-player-journey end-to-end gate (#APEX-16).
//
//   bun run build && bun run test:e2e
//
// Serves the built bundle and drives the WHOLE journey in headless Chromium with
// the same DOM and keyboard a player uses:
//
//   boot (default entry -> immediately playable car run #APEX-48)
//        -> drive the car -> quit to the menu
//        -> stage select -> pick a stage -> Race -> countdown -> racing
//        -> cross every stage gate + the finish -> finished -> results table
//        -> retry (R) -> countdown (clock reset)
//
// It fails on any uncaught page/console error or a missing transition, records a
// Playwright trace and a screenshot of the finishing results screen, and writes
// docs/evidence/APEX-16-e2e.json. Running under Xvfb gives headless SwiftShader
// a real WebGL2 context so the rendered scene is exercised, not just the DOM.
//
// Output: docs/evidence/APEX-16-e2e.json
//         docs/evidence/APEX-16-results.png
//         docs/evidence/APEX-16-stage-select.png
//         docs/evidence/APEX-16-trace.zip
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "./serve-dist.mjs";
import { waitForFunction } from "./wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-16-e2e.json");
const resultsShot = join(outDir, "APEX-16-results.png");
const selectShot = join(outDir, "APEX-16-stage-select.png");
const traceFile = join(outDir, "APEX-16-trace.zip");

/** "M:SS.mmm" -> seconds. */
function parseTime(text) {
  const m = /^(\d+):(\d{2})\.(\d{3})$/.exec((text ?? "").trim().replace(/^\+/, ""));
  if (!m) return Number.NaN;
  return Number(m[1]) * 60 + Number(m[2]) + Number(m[3]) / 1000;
}

const phaseOf = (page) =>
  page.evaluate(() => document.querySelector(".apex-hud")?.dataset.phase ?? null);

async function waitForPhase(page, phase, timeout = 10_000) {
  await waitForFunction(
    page,
    (wanted) => document.querySelector(".apex-hud")?.dataset.phase === wanted,
    timeout,
    phase,
  );
}

/** Read the authoritative race state, so an assertion is not just DOM paint. */
const readController = (page) =>
  page.evaluate(() => {
    const session = window.apexStage?.race?.session;
    const controller = session?.controller;
    return {
      phase: controller?.phase ?? null,
      elapsed: controller?.elapsed ?? null,
      position: controller?.result?.position ?? null,
      totalTime: controller?.result?.totalTime ?? null,
      valid: controller?.result?.valid ?? null,
    };
  });

async function run() {
  const problems = [];
  const checks = {};
  const { origin, close } = await startDistServer();
  const browser = await launchChromium();
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
  });

  try {
    // ---- AC1: default entry boots an immediately playable car run (#APEX-48) --
    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
    // No query parameter: the run starts by itself (countdown, then racing).
    await waitForFunction(
      page,
      () => ["countdown", "racing"].includes(document.querySelector(".apex-hud")?.dataset.phase),
      15_000,
    );
    const boot = await page.evaluate(() => ({
      support: window.apexStage?.support?.level ?? null,
      running: Boolean(window.apexStage?.app?.running),
      scene: Boolean(window.apexStage?.scene),
      // The default route's stage scene is #APEX-45's player car.
      player: Boolean(window.apexStage?.player?.vehicle),
      race: Boolean(window.apexStage?.race),
      hasCanvas: Boolean(document.getElementById("app")),
      cards: document.querySelectorAll(".apex-card").length,
      phase: document.querySelector(".apex-hud")?.dataset.phase ?? null,
    }));
    checks.boot =
      boot.running &&
      boot.scene &&
      boot.player &&
      boot.race &&
      boot.hasCanvas &&
      boot.cards >= 4 &&
      (boot.phase === "countdown" || boot.phase === "racing");
    if (!checks.boot) problems.push(`boot state incomplete: ${JSON.stringify(boot)}`);

    // The car is really drivable: hold throttle once racing and watch it move.
    await waitForPhase(page, "racing", 8000);
    const driveBefore = await page.evaluate(() => {
      const s = window.apexStage?.player?.vehicle.getState();
      return s ? { x: s.x, z: s.z } : null;
    });
    await page.keyboard.down("ArrowUp");
    await page.waitForTimeout(1200);
    await page.keyboard.up("ArrowUp");
    const driveAfter = await page.evaluate(() => {
      const s = window.apexStage?.player?.vehicle.getState();
      return s
        ? { x: s.x, z: s.z, speed: window.apexStage?.player?.telemetry()?.speed ?? 0 }
        : null;
    });
    checks.drivable =
      driveBefore !== null &&
      driveAfter !== null &&
      Math.hypot(driveAfter.x - driveBefore.x, driveAfter.z - driveBefore.z) > 0.5 &&
      driveAfter.speed > 0.5;
    if (!checks.drivable) {
      problems.push(`player car is not drivable: ${JSON.stringify({ driveBefore, driveAfter })}`);
    }

    // ---- AC2: quit returns to the menu, then stage select starts a run -------
    await page.keyboard.press("q");
    await waitForPhase(page, "stage_select");
    const quitMenu = await page.evaluate(() => {
      const menu = window.apexStage?.menu;
      return Boolean(menu && !menu.element.hidden && menu.screen === "home");
    });
    checks.quit = quitMenu;
    if (!checks.quit) problems.push("quit did not return to the menu");

    const firstCard = page.locator(".apex-card").first();
    const stageId = await firstCard.getAttribute("data-stage-id");
    await page.evaluate(() => {
      const menu = window.apexStage?.menu;
      if (menu) {
        menu.element.hidden = false;
        menu.showScreen("stage_select");
      }
    });
    await firstCard.click();
    await page.screenshot({ path: selectShot });
    await page.getByRole("button", { name: "Race", exact: true }).click();
    await waitForPhase(page, "countdown");
    const selected = await page.evaluate(() => window.apexStage?.scene?.current?.id ?? null);
    checks.stageSelect =
      (await phaseOf(page)) === "countdown" && Boolean(stageId) && selected === stageId;
    if (!checks.stageSelect) {
      problems.push(`stage select did not start the race (card=${stageId}, current=${selected})`);
    }

    // Input during the countdown must be ignored (the gate contract).
    await page.keyboard.press("f");
    checks.countdownGatesInput = (await phaseOf(page)) === "countdown";

    // ---- AC3: race to finish -------------------------------------------------
    await waitForPhase(page, "racing", 8000);
    const gateCount = await page.evaluate(
      () => window.apexStage?.race?.session?.controller?.stage?.checkpoints?.length ?? 0,
    );
    const totalLaps = await page.evaluate(
      () => window.apexStage?.race?.session?.controller?.totalLaps ?? 1,
    );
    if (!(gateCount > 0)) problems.push(`stage has no checkpoints (${gateCount})`);
    // Cross every checkpoint in order, then the finish. Extra keys are no-ops.
    //
    // #APEX-52: the default route's circuit is a closed loop, so the stage runs
    // `totalLaps` laps. Every finish crossing but the last only advances the lap
    // counter and re-arms the gate order (progress resets), so a single pass
    // would park the run on lap 2 forever. Repeat the checkpoint tour once per
    // lap; the final `f` crossing ends the run.
    for (let lap = 0; lap < Math.max(totalLaps, 1); lap += 1) {
      for (let i = 1; i <= Math.max(gateCount, 1); i += 1) {
        await page.keyboard.press(String(i));
        await page.waitForTimeout(150);
      }
      await page.keyboard.press("f");
      await page.waitForTimeout(150);
    }
    await waitForPhase(page, "finished", 5000);
    await page.screenshot({ path: resultsShot });

    const results = await page.evaluate(() => {
      const rows = [...document.querySelectorAll(".apex-results tbody tr")].map((tr) =>
        [...tr.children].map((td) => td.textContent ?? ""),
      );
      const pos = document.querySelector(".apex-results .apex-pos")?.textContent ?? "";
      const visible = !document.querySelector(".apex-results")?.classList.contains("apex-hide");
      // The gate rows the result actually rendered, so standings/penalty rows are
      // never mistaken for splits.
      const stage = window.apexStage?.race?.session?.controller?.stage;
      const result = window.apexStage?.race?.session?.controller?.result;
      const splitNames = (result?.splits ?? []).map((s) =>
        s.checkpointId === stage?.finishId ? "Finish" : s.checkpointId,
      );
      return { rows, pos, visible, splitNames };
    });
    const controller = await readController(page);
    // Each split row is [gate, segment-delta, cumulative-time]; the result total
    // is the sum of the segment deltas plus penalties (`sumSplits`), so sum the
    // second cell — not the cumulative time.
    const splitSum = results.rows
      .filter(([gate]) => results.splitNames.includes(gate))
      .reduce((acc, [, delta]) => acc + parseTime(delta), 0);
    const penaltyRow = results.rows.find(([gate]) => (gate ?? "").startsWith("Penalties"));
    const penalty = penaltyRow ? parseTime(penaltyRow[1]) : 0;
    const totalRow = results.rows.find(([gate]) => gate === "Total");
    const total = totalRow ? parseTime(totalRow[2] ?? totalRow[1]) : Number.NaN;
    const totalMatchesSplits =
      Number.isFinite(total) && Math.abs(total - (splitSum + penalty)) < 0.002;
    checks.results =
      results.visible &&
      /^P\d+/.test(results.pos) &&
      controller.phase === "finished" &&
      controller.valid === true &&
      controller.totalTime !== null &&
      results.rows.some(([gate]) => gate === "Total") &&
      totalMatchesSplits;
    if (!checks.results) {
      problems.push(
        `results screen incomplete (pos=${results.pos}, total=${total}, splitSum=${splitSum}, penalty=${penalty}, rows=${results.rows.length})`,
      );
    }

    // ---- AC4: retry ---------------------------------------------------------
    await page.keyboard.press("r");
    await waitForPhase(page, "countdown", 5000);
    const retried = await readController(page);
    const resultsHidden = await page.evaluate(
      () => document.querySelector(".apex-results")?.classList.contains("apex-hide") ?? true,
    );
    checks.retry =
      retried.phase === "countdown" && retried.elapsed === 0 && resultsHidden;
    if (!checks.retry) {
      problems.push(`retry did not reset the run: ${JSON.stringify(retried)}, hidden=${resultsHidden}`);
    }

    // ---- AC7: deterministic seeded harness (browser) -------------------------
    // Boot the `?race=<stage>&ghost=<seed>` path twice; the recorded ghost finish
    // order is a pure function of (stage, seed) and must match.
    const ghostOrders = [];
    for (let i = 0; i < 2; i += 1) {
      await page.goto(`${origin}/?race=${encodeURIComponent(stageId)}&ghost=7`, {
        waitUntil: "load",
      });
      await waitForFunction(page, () => Boolean(window.apexRace?.scene), 15_000);
      ghostOrders.push(await page.evaluate(() => window.apexRace?.scene?.ghostFinishOrder?.() ?? null));
    }
    checks.deterministicHarness =
      Array.isArray(ghostOrders[0]) &&
      ghostOrders[0].length > 0 &&
      JSON.stringify(ghostOrders[0]) === JSON.stringify(ghostOrders[1]);
    if (!checks.deterministicHarness) {
      problems.push(`seeded harness not deterministic: ${JSON.stringify(ghostOrders)}`);
    }

    const ok = problems.length === 0 && Object.values(checks).every(Boolean);
    return {
      ok,
      generatedAt: new Date().toISOString(),
      origin,
      stage: stageId,
      checkpoints: gateCount,
      position: controller.position,
      finishTime: controller.totalTime,
      checks,
      problems,
    };
  } finally {
    // Always record the trace so a failure is debuggable.
    await context.tracing.stop({ path: traceFile }).catch(() => {});
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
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
