// Race-vs-CPU live-standings probe (#APEX-69).
//
//   bun run build && bun scripts/qa-apex69-standings.mjs
//
// Drives the built bundle in headless Chromium at 390x844 and 1440x900: start a
// Race-vs-CPU run on coastal-cliffs, hold throttle, and sample
// `window.apexStage.vsCpu.controller.standings` and the exposed racing line at
// 5/10/20/30 s. It asserts:
//
//   - every non-null gap < line.referenceTime at every sample (bounded, not the
//     exploded `elapsed/progress` values),
//   - the player's arc distance grows past the grid by >= 30 m and their
//     position/gap stops matching the start snapshot (the "always 5th, no gap"
//     bug is gone).
//
// Output: docs/evidence/APEX-69-standings.json
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "../e2e/serve-dist.mjs";
import { waitForFunction } from "../e2e/wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-69-standings.json");

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];
const SAMPLE_AT = [5, 10, 20, 30];

// Read everything we need in one trip through the page; every value is fetched
// from the live controller so the probe reflects the same source the HUD reads.
const snapshot = (page) =>
  page.evaluate(() => {
    const c = window.apexStage?.vsCpu?.controller;
    if (!c) return null;
    const standings = c.standings.map((s) => ({
      id: s.id,
      isPlayer: s.isPlayer,
      distance: s.distance,
      gap: s.gap,
      finished: s.finished,
    }));
    return {
      phase: c.phase,
      referenceTime: c.line.referenceTime,
      lineLength: c.line.length,
      referencePace: c.line.referenceTime > 0 ? c.line.length / c.line.referenceTime : 0,
      standings,
    };
  });

async function startRace(page) {
  await page.goto(`${await page._origin}/`, { waitUntil: "load" });
  await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(page, () => window.apexStage?.menu?.screen === "stage_select", 5_000);
  // Coastal cliffs per the ticket; first card as a fallback.
  const card =
    (await page.locator('.apex-card[data-stage-id="coastal-cliffs"]').count()) > 0
      ? page.locator('.apex-card[data-stage-id="coastal-cliffs"]').first()
      : page.locator(".apex-card").first();
  const stageId = await card.getAttribute("data-stage-id");
  await card.click();
  await page.locator('.apex-mode[data-mode="vs-cpu"]').click();
  const race = page.getByRole("button", { name: "Race", exact: true });
  await race.click();
  await waitForFunction(
    page,
    () => document.querySelector('[data-testid="apex-vscpu"]')?.dataset.phase === "racing",
    12_000,
  );
  return stageId;
}

async function runViewport(viewport) {
  const context = await viewport.browser.newContext({ viewport });
  const page = await context.newPage();
  page._origin = viewport.origin;
  const problems = [];
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));

  const stageId = await startRace(page);
  // Hold throttle from GO so the player accelerates the whole time.
  await page.keyboard.down("ArrowUp");

  const t0 = Date.now();
  const start = await snapshot(page);

  const samples = [];
  for (const target of SAMPLE_AT) {
    let snap = await snapshot(page);
    while (Date.now() - t0 < target * 1000) {
      await page.waitForTimeout(200);
      snap = await snapshot(page);
    }
    samples.push({ at: target, ...snap });
  }

  await page.keyboard.up("ArrowUp");
  await context.close().catch(() => {});

  const referenceTime = start.referenceTime;
  // The player drove >= 30 m past their grid distance and the position/gap moved.
  const startPlayer = start.standings.find((s) => s.isPlayer);
  const maxPlayerDistance = Math.max(
    startPlayer?.distance ?? 0,
    ...samples.map((s) => s.standings.find((r) => r.isPlayer)?.distance ?? 0),
  );
  const startPlayerKey = startPlayer ? `${startPlayer.distance}|${startPlayer.gap}` : null;
  const responded = samples.some((s) => {
    const p = s.standings.find((r) => r.isPlayer);
    return p && `${p.distance}|${p.gap}` !== startPlayerKey;
  });
  const dripped30m =
    startPlayer && maxPlayerDistance - startPlayer.distance >= 30;
  const boundedEverySample = samples.every((s) =>
    s.standings.every((row) => row.gap === null || Math.abs(row.gap) < referenceTime),
  );
  const respondedAfter30m =
    dripped30m &&
    samples.some((s) => {
      const p = s.standings.find((r) => r.isPlayer);
      return p && p.distance - startPlayer.distance >= 30 && `${p.distance}|${p.gap}` !== startPlayerKey;
    });

  const ok =
    problems.length === 0 &&
    referenceTime > 0 &&
    boundedEverySample &&
    responded &&
    respondedAfter30m;
  if (!boundedEverySample) problems.push("a non-null gap reached/exceeded the reference lap time");
  if (!responded) problems.push("player position/gap never changed from the start snapshot");
  if (!respondedAfter30m) problems.push("player position/gap did not respond after driving 30 m");

  return {
    viewport,
    ok,
    referenceTime,
    lineLength: start.lineLength,
    referencePace: start.referencePace,
    stageId,
    start: { player: startPlayer ?? null, standings: start.standings },
    samples: samples.map((s) => ({
      at: s.at,
      maxAbsGap: Math.max(...s.standings.map((r) => (r.gap === null ? 0 : Math.abs(r.gap)))),
      standings: s.standings,
    })),
    problems,
  };
}

async function main() {
  const { origin, close } = await startDistServer();
  const browser = await launchChromium();
  const results = [];
  for (const viewport of VIEWPORTS) {
    results.push(await runViewport({ ...viewport, origin, browser }));
  }
  await browser.close().catch(() => {});
  await close();
  const ok = results.every((r) => r.ok);
  const report = {
    ok,
    generatedAt: new Date().toISOString(),
    viewports: results,
  };
  await mkdir(outDir, { recursive: true });
  await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (!ok) process.exitCode = 1;
}

await main();
