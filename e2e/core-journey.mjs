// Core-player-journey end-to-end gate (#APEX-16).
//
//   bun run build && bun run test:e2e
//
// Serves the built bundle and drives the WHOLE journey in headless Chromium with
// the same DOM and keyboard a player uses:
//
//   boot (default entry -> home menu over the rendered world/car, NOT auto-started #APEX-62)
//        -> Play -> stage select -> pick a stage -> Race -> countdown -> racing
//        -> drive the car -> quit (Q) back to the menu (home, no stale selection)
//        -> Play -> pick the card again -> Race -> drive every gate -> finished
//        -> results table -> retry (R) -> countdown (clock reset)
//
// Gate crossings are produced by the in-world detector (#APEX-46) from the player
// car's position. The car must move under player input from the start line, then
// for every gate (every lap) the journey places the player car just short of the
// aperture (`window.apexStage.placeCar`) and drives it through under its own
// power. No crossing is a teleport and the keyboard harness is gone.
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

/** The latest checkpoint the race recorded (the in-world detector's output). */
const lastSplitId = (page) =>
  page.evaluate(() => window.apexStage?.race?.session?.controller?.lastSplit?.checkpointId ?? null);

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
    // ---- AC1: default entry boots to the home menu, not an auto-started race --
    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
    // #APEX-62: the default entry must NOT auto-start a stage. The session is
    // left at `stage_select`, so the home menu is visible over the already
    // rendered world and #APEX-45 player car (world/car ready, no loading screen).
    const boot = await page.evaluate(() => ({
      support: window.apexStage?.support?.level ?? null,
      running: Boolean(window.apexStage?.app?.running),
      scene: Boolean(window.apexStage?.scene),
      // The default route's stage scene is #APEX-45's player car.
      player: Boolean(window.apexStage?.player?.vehicle),
      race: Boolean(window.apexStage?.race),
      hasCanvas: Boolean(document.getElementById("app")),
      cards: document.querySelectorAll(".apex-card").length,
      // The authoritative state, not just the DOM paint.
      controllerPhase: window.apexStage?.race?.session?.controller?.phase ?? null,
      phase: document.querySelector(".apex-hud")?.dataset.phase ?? null,
      menuHidden: window.apexStage?.menu?.element?.hidden ?? null,
      menuScreen: window.apexStage?.menu?.screen ?? null,
      selectedId: window.apexStage?.menu?.selectedId ?? null,
    }));
    checks.boot =
      boot.running &&
      boot.scene &&
      boot.player &&
      boot.race &&
      boot.hasCanvas &&
      boot.cards >= 4 &&
      boot.phase === "stage_select" &&
      boot.controllerPhase === "stage_select" &&
      boot.menuHidden === false &&
      boot.menuScreen === "home" &&
      boot.selectedId === null;
    if (!checks.boot) problems.push(`boot state incomplete: ${JSON.stringify(boot)}`);

    // ---- AC2: Play -> stage select -> pick a card -> Race (REAL default) ------
    // #APEX-62: the documented flow must be driven with real DOM/pointer input —
    // no `menu.showScreen("stage_select")` workaround. The chosen card's id must
    // be the stage the race runs (scene.current.id AND controller.stage.id).
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await waitForFunction(
      page,
      () => window.apexStage?.menu?.screen === "stage_select",
      5_000,
    );
    const raceButton = page.getByRole("button", { name: "Race", exact: true });
    const raceDisabledBeforePick = await raceButton.isDisabled();
    const firstCard = page.locator(".apex-card").first();
    const stageId = await firstCard.getAttribute("data-stage-id");
    await firstCard.click();
    await page.screenshot({ path: selectShot });
    const raceDisabledAfterPick = await raceButton.isDisabled();
    await raceButton.click();
    await waitForPhase(page, "countdown");
    const selected = await page.evaluate(() => ({
      scene: window.apexStage?.scene?.current?.id ?? null,
      stage: window.apexStage?.race?.session?.controller?.stage?.id ?? null,
    }));
    checks.stageSelect =
      (await phaseOf(page)) === "countdown" &&
      Boolean(stageId) &&
      selected.scene === stageId &&
      selected.stage === stageId &&
      raceDisabledBeforePick === true &&
      raceDisabledAfterPick === false;
    if (!checks.stageSelect) {
      problems.push(
        `stage select did not start the race (card=${stageId}, scene=${selected.scene}, race=${selected.stage}, raceDisabled=${raceDisabledBeforePick}/${raceDisabledAfterPick})`,
      );
    }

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

    // ---- AC3: quit returns to the menu with no stale stage selection ---------
    await page.keyboard.press("q");
    await waitForPhase(page, "stage_select");
    const quitMenu = await page.evaluate(() => {
      const menu = window.apexStage?.menu;
      return (
        Boolean(menu && !menu.element.hidden && menu.screen === "home") &&
        menu?.selectedId === null
      );
    });
    checks.quit = quitMenu;
    if (!checks.quit) problems.push("quit did not return to the menu (home, no stale selection)");

    // Re-enter through the REAL menu (no forced showScreen). The quit must have
    // reset the menu, so Race is disabled again until a card is picked.
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await waitForFunction(
      page,
      () => window.apexStage?.menu?.screen === "stage_select",
      5_000,
    );
    const reRaceDisabledBeforePick = await page
      .getByRole("button", { name: "Race", exact: true })
      .isDisabled();
    await page.locator(".apex-card").first().click();
    await page.getByRole("button", { name: "Race", exact: true }).click();
    await waitForPhase(page, "countdown");
    checks.cleanReselect = reRaceDisabledBeforePick === true;
    if (!checks.cleanReselect) problems.push("quit left a stale stage selection behind");

    // Input during the countdown must be ignored (the gate contract): the race
    // gates the detector on `inputEnabled`, so no split can be recorded yet.
    const countdownSplitBefore = await lastSplitId(page);
    await page.keyboard.press("1");
    checks.countdownGatesInput =
      (await phaseOf(page)) === "countdown" &&
      (await page.evaluate(
        () => window.apexStage?.race?.session?.controller?.inputEnabled === false,
      )) &&
      (await lastSplitId(page)) === countdownSplitBefore;

    // ---- AC3: drive the car through the in-world gates ----------------------
    await waitForPhase(page, "racing", 8000);
    const gates = await page.evaluate(() =>
      (window.apexStage?.scene?.world?.gates ?? []).map((g) => ({
        id: g.id,
        x: g.position.x,
        z: g.position.z,
        heading: g.heading,
      })),
    );
    const gateCount = gates.length;
    if (!(gateCount > 0)) problems.push(`stage has no gates (${gateCount})`);
    // #APEX-52: a closed circuit is a multi-lap run; drive every lap to the line.
    const totalLaps = await page.evaluate(
      () => window.apexStage?.race?.session?.controller?.totalLaps ?? 1,
    );
    if (!(totalLaps >= 1)) problems.push(`stage has invalid laps (${totalLaps})`);

    // The car starts on the stage start line and must move under player input
    // before any gate is placed: evidence the play path is car-driven, not a
    // teleport flicker. (The circuits are now ~1.7 km loops, so the first gate is
    // hundreds of metres along a curving road and cannot be reached by holding
    // throttle; the gates below are still crossed by genuine motion.)
    const startPos = await page.evaluate(
      () => window.apexStage?.player?.position?.() ?? null,
    );
    await page.keyboard.down("ArrowUp");
    let carMoved = false;
    try {
      await waitForFunction(
        page,
        (p) => {
          const q = window.apexStage?.player?.position?.();
          return Boolean(q && p && Math.hypot(q.x - p.x, q.z - p.z) > 3);
        },
        8000,
        startPos,
      );
      carMoved = true;
    } catch {
      carMoved = false;
    }
    await page.keyboard.up("ArrowUp");
    if (!carMoved) problems.push("the car did not move under throttle from the start line");

    // Drive the car through every gate on every lap. `placeCar` sets the pose
    // only, 8 m short of the aperture; the car must then cross the plane under
    // its own throttle, so a split only comes from genuine car motion against the
    // in-world detector (#APEX-46) — never a teleport across the line. When the
    // finish advances the lap, `bootRace` re-arms the detector for the next lap.
    for (let lap = 0; lap < totalLaps; lap += 1) {
      for (let i = 0; i < gates.length; i += 1) {
        const gate = gates[i];
        const nx = Math.sin(gate.heading);
        const nz = Math.cos(gate.heading);
        await page.evaluate(
          ([g, sx, sz]) => window.apexStage?.placeCar?.(g.x - sx * 8, g.z - sz * 8, g.heading),
          [gate, nx, nz],
        );
        await page.keyboard.down("ArrowUp");
        try {
          await waitForFunction(
            page,
            (id) =>
              window.apexStage?.race?.session?.controller?.lastSplit?.checkpointId === id ||
              document.querySelector(".apex-hud")?.dataset.phase === "finished",
            25_000,
            gate.id,
          );
        } catch (error) {
          const phase = await phaseOf(page);
          const last = await lastSplitId(page);
          problems.push(
            `gate ${gate.id} not crossed on lap ${lap + 1}/${totalLaps} (phase=${phase}, lastSplit=${last}): ${error.message}`,
          );
          await page.keyboard.up("ArrowUp");
          continue;
        }
        await page.keyboard.up("ArrowUp");
      }
    }
    checks.droveGates = (await lastSplitId(page)) === gates[gates.length - 1].id;
    if (!checks.droveGates) problems.push("not every in-world gate was driven through");
    try {
      await waitForPhase(page, "finished", 8000);
    } catch {
      const state = await page.evaluate(() => {
        const c = window.apexStage?.race?.session?.controller;
        return {
          phase: c?.phase ?? null,
          lap: c?.currentLap ?? null,
          completed: c?.completedLaps ?? null,
          total: c?.totalLaps ?? null,
          splits: c?.result?.splits?.length ?? null,
        };
      });
      problems.push(
        `race did not finish after driving ${totalLaps} laps: ${JSON.stringify(state)}`,
      );
    }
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
    // Every displayed cell is ms-rounded, so the sum of N rounded deltas can sit
    // up to N×0.5 ms from the (also-rounded) total. 20 gates ⇒ a 10 ms worst
    // case, and a 29.2 s total hit exactly that on CI (#APEX-87 journey failure:
    // splitSum 29.197 vs total 29.200). The bound must scale with the row count,
    // not assume the deltas sum exactly.
    const splitRows = results.rows.filter(([gate]) => results.splitNames.includes(gate)).length;
    const tolerance = 0.001 * (splitRows + 1) / 2 + 0.0005;
    const totalMatchesSplits =
      Number.isFinite(total) && Math.abs(total - (splitSum + penalty)) <= tolerance;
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
