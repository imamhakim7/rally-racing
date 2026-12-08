// Race-vs-CPU pause + pill-overlap probe (#APEX-70).
//
//   bun run build && bun scripts/qa-apex70-race-pause.mjs
//
// Drives the built bundle in headless Chromium at 390x844 (touch) and 1440x900
// (desktop): start a Race-vs-CPU run, then assert
//
//   - the standings panel and the floating Settings pill never intersect, and
//     elementFromPoint at the standings' four corners + centre is never the pill;
//   - tapping the pill during the race pauses first (pause overlay opens, sheet
//     stays closed) and the standings + player vehicle freeze (unchanged after
//     1.5 s); Quit returns to the menu;
//   - desktop Escape toggles pause/resume and P pauses;
//   - Settings opened from the pause overlay: the floating sheet opens above the
//     scrim while the race stays paused and frozen; Escape closes it and the race
//     is still paused (a second Escape resumes).
//
// The sheet is located ONLY by its floating identity (`section.apex-settings`
// inside `.apex-settings-root`) — never by the bare `.apex-settings` class, which
// the menu's settings form also carries (#APEX-70 rework 2).
//
// Output: docs/evidence/APEX-70-pause.json
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "../e2e/serve-dist.mjs";
import { waitForFunction } from "../e2e/wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-70-pause.json");

const VIEWPORTS = [
  { name: "390", width: 390, height: 844, touch: true },
  { name: "360", width: 360, height: 640, touch: true },
  { name: "1440", width: 1440, height: 900, touch: false },
];

async function waitForRacing(page) {
  await waitForFunction(
    page,
    () => document.querySelector('[data-testid="apex-vscpu"]')?.dataset.phase === "racing",
    15_000,
  );
}

async function startRace(page) {
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(page, () => window.apexStage?.menu?.screen === "stage_select", 5_000);
  const card = page.locator(".apex-card").first();
  await card.click();
  await page.locator('.apex-mode[data-mode="vs-cpu"]').click();
  await page.getByRole("button", { name: "Race", exact: true }).click();
  await waitForVsCpuPhase(page, "countdown", 8_000);
  await waitForRacing(page);
}

const waitForVsCpuPhase = (page, phase, timeout = 10_000) =>
  waitForFunction(
    page,
    (wanted) => document.querySelector('[data-testid="apex-vscpu"]')?.dataset.phase === wanted,
    timeout,
    phase,
  );

/** Non-intersection + elementFromPoint sample of the standings panel vs the pill. */
const overlapSample = (page) =>
  page.evaluate(() => {
    const pill = document.querySelector(".apex-settings__toggle");
    const standings = document.querySelector('[data-testid="apex-vscpu"] .standings');
    if (!pill || !standings) return { ok: false, missing: true };
    const a = pill.getBoundingClientRect();
    const b = standings.getBoundingClientRect();
    const intersects =
      Math.max(a.left, b.left) < Math.min(a.right, b.right) &&
      Math.max(a.top, b.top) < Math.min(a.bottom, b.bottom);
    const points = [
      [b.left + 1, b.top + 1],
      [b.right - 1, b.top + 1],
      [b.left + 1, b.bottom - 1],
      [b.right - 1, b.bottom - 1],
      [(b.left + b.right) / 2, (b.top + b.bottom) / 2],
    ];
    const hits = points.map(([x, y]) => {
      const e = document.elementFromPoint(x, y);
      return e instanceof Element && e.closest(".apex-settings__toggle") ? "pill" : "other";
    });
    return {
      ok: !intersects && hits.every((h) => h !== "pill"),
      intersects,
      pillRect: { left: a.left, right: a.right, top: a.top, bottom: a.bottom },
      standingsRect: { left: b.left, right: b.right, top: b.top, bottom: b.bottom },
      hits,
    };
  });

const frozenSample = (page) =>
  page.evaluate(() => {
    const c = window.apexStage?.vsCpu?.controller;
    if (!c) return null;
    const state = c.playerVehicle.getState();
    const standings = c.standings.map((s) => ({ id: s.id, distance: s.distance, gap: s.gap }));
    return { x: state.x, z: state.z, standings };
  });

/**
 * State of the *floating* settings sheet only. Scoped to `section.apex-settings`
 * (inside `.apex-settings-root`) so the menu's settings form — which also carries
 * the bare `.apex-settings` class — can never satisfy these lookups (#APEX-70
 * rework 2). `open === false && closed === true` is the negative control: the
 * scoped `:not([hidden])` selector resolves to nothing when the sheet is closed.
 */
const sheetState = (page) =>
  page.evaluate(() => {
    const open = document.querySelector(".apex-settings-root section.apex-settings:not([hidden])");
    const closed = document.querySelector(".apex-settings-root section.apex-settings[hidden]");
    return {
      open: open instanceof Element,
      closed: closed instanceof Element,
      paused: window.apexStage?.shell?.paused ?? null,
    };
  });

const waitForFloatingSheet = (page, open) =>
  waitForFunction(
    page,
    (want) => {
      const sheet = document.querySelector(".apex-settings-root section.apex-settings");
      return sheet ? sheet.hidden === !want : !want;
    },
    5_000,
    open,
  );

async function runTouch(viewport) {
  const problems = [];
  const context = await viewport.browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));

  await page.goto(`${viewport.origin}/`, { waitUntil: "load" });
  await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
  await startRace(page);

  const overlap = await overlapSample(page);
  if (!overlap.ok) problems.push(`overlap failed: ${JSON.stringify(overlap)}`);

  // Negative control: the floating sheet is closed (scoped selector resolves to
  // nothing) while the race runs.
  const sheetBefore = await sheetState(page);

  // Tap the pill -> pause first (the reachable touch control); the sheet must NOT
  // open — pausing first is the whole point of onBeforeOpen.
  await page.tap(".apex-settings__toggle");
  await waitForFunction(page, () => Boolean(document.querySelector(".apex-pause") && !document.querySelector(".apex-pause").hidden), 5_000);
  const pausedVisible = await page.evaluate(() => Boolean(window.apexStage?.shell?.paused));
  const sheetAfterPause = await sheetState(page);

  const before = await frozenSample(page);
  await page.waitForTimeout(1500);
  const after = await frozenSample(page);
  const frozen = JSON.stringify(before) === JSON.stringify(after);

  // Quit returns to the menu.
  await page.getByRole("button", { name: "Quit to menu", exact: true }).click();
  await waitForFunction(page, () => window.apexStage?.menu?.element?.hidden === false, 5_000);
  const quitToMenu = await page.evaluate(() => window.apexStage?.menu?.element?.hidden === false);

  const ok =
    overlap.ok &&
    sheetBefore.closed === true &&
    sheetBefore.open === false &&
    pausedVisible &&
    sheetAfterPause.open === false &&
    frozen &&
    quitToMenu &&
    problems.length === 0;
  if (sheetBefore.closed !== true) problems.push(`pre-race floating sheet not in closed state (${JSON.stringify(sheetBefore)})`);
  if (sheetBefore.open !== false) problems.push(`floating sheet open before the tap (${JSON.stringify(sheetBefore)})`);
  if (pausedVisible !== true) problems.push(`pill tap did not pause (paused=${pausedVisible})`);
  if (sheetAfterPause.open !== false) problems.push(`pill tap opened the sheet instead of pausing first (${JSON.stringify(sheetAfterPause)})`);
  if (!frozen) problems.push(`standings/clock moved while paused: ${JSON.stringify({ before, after })}`);
  if (!quitToMenu) problems.push("Quit to menu did not return to the menu");

  await context.close().catch(() => {});
  return {
    viewport: viewport.name,
    kind: "touch",
    ok,
    overlap,
    sheetBefore,
    sheetAfterPause,
    pausedVisible,
    frozen,
    before,
    after,
    quitToMenu,
    problems,
  };
}

async function runDesktop(viewport) {
  const problems = [];
  const context = await viewport.browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));

  await page.goto(`${viewport.origin}/`, { waitUntil: "load" });
  await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
  await startRace(page);

  const overlap = await overlapSample(page);
  if (!overlap.ok) problems.push(`overlap failed: ${JSON.stringify(overlap)}`);

  // Desktop Escape pauses.
  await page.keyboard.press("Escape");
  await waitForFunction(page, () => Boolean(document.querySelector(".apex-pause") && !document.querySelector(".apex-pause").hidden), 5_000);
  const before = await frozenSample(page);
  await page.waitForTimeout(1500);
  const after = await frozenSample(page);
  const frozen = JSON.stringify(before) === JSON.stringify(after);

  // Escape resumes.
  await page.keyboard.press("Escape");
  await waitForFunction(page, () => Boolean(document.querySelector(".apex-pause")?.hidden), 5_000);
  const resumed = await page.evaluate(() => window.apexStage?.shell?.paused === false);

  // P pauses too.
  await page.keyboard.press("p");
  await waitForFunction(page, () => Boolean(window.apexStage?.shell?.paused), 5_000);
  const pPauses = await page.evaluate(() => window.apexStage?.shell?.paused === true);

  // Settings from the pause overlay: the floating sheet opens above the scrim
  // while the race stays paused and frozen.
  const sheetBefore = await sheetState(page);
  await page.getByTestId("apex-pause").getByRole("button", { name: "Settings", exact: true }).click();
  await waitForFloatingSheet(page, true);
  const sheetOpenWhilePaused = await sheetState(page);
  const frozenBefore = await frozenSample(page);
  await page.waitForTimeout(1500);
  const frozenAfter = await frozenSample(page);
  const frozenWhileSheetOpen = JSON.stringify(frozenBefore) === JSON.stringify(frozenAfter);

  // Escape closes the sheet and the race stays paused (rework 2: no resume-first);
  // a second Escape then resumes.
  await page.keyboard.press("Escape");
  await waitForFloatingSheet(page, false);
  const escapeKeepsPaused = await sheetState(page);
  await page.keyboard.press("Escape");
  await waitForFunction(page, () => window.apexStage?.shell?.paused === false, 5_000);
  const resumedAfterSheet = await page.evaluate(() => window.apexStage?.shell?.paused === false);

  const ok =
    overlap.ok &&
    sheetBefore.closed === true &&
    sheetBefore.open === false &&
    sheetOpenWhilePaused.open === true &&
    sheetOpenWhilePaused.paused === true &&
    frozenWhileSheetOpen &&
    escapeKeepsPaused.open === false &&
    escapeKeepsPaused.closed === true &&
    escapeKeepsPaused.paused === true &&
    resumedAfterSheet &&
    frozen &&
    resumed &&
    pPauses &&
    problems.length === 0;
  if (sheetBefore.closed !== true || sheetBefore.open !== false)
    problems.push(`pre-settings floating sheet not closed (${JSON.stringify(sheetBefore)})`);
  if (sheetOpenWhilePaused.open !== true) problems.push(`floating sheet did not open from the pause overlay (${JSON.stringify(sheetOpenWhilePaused)})`);
  if (sheetOpenWhilePaused.paused !== true) problems.push(`race unpaused while Settings open (${JSON.stringify(sheetOpenWhilePaused)})`);
  if (!frozenWhileSheetOpen) problems.push(`clock moved while Settings open: ${JSON.stringify({ frozenBefore, frozenAfter })}`);
  if (escapeKeepsPaused.open !== false || escapeKeepsPaused.paused !== true)
    problems.push(`Escape did not keep the race paused after closing Settings (${JSON.stringify(escapeKeepsPaused)})`);
  if (!resumedAfterSheet) problems.push("Escape did not resume after Settings closed");
  if (!frozen) problems.push(`clock moved while paused: ${JSON.stringify({ before, after })}`);
  if (!resumed) problems.push("Escape did not resume");
  if (!pPauses) problems.push("P did not pause");

  await context.close().catch(() => {});
  return {
    viewport: viewport.name,
    kind: "desktop",
    ok,
    overlap,
    frozen,
    resumed,
    pPauses,
    sheetBefore,
    sheetOpenWhilePaused,
    frozenWhileSheetOpen,
    escapeKeepsPaused,
    resumedAfterSheet,
    before,
    after,
    problems,
  };
}

async function main() {
  const { origin, close } = await startDistServer();
  const browser = await launchChromium();
  const results = [];
  for (const v of VIEWPORTS) {
    results.push(v.touch ? await runTouch({ ...v, browser, origin }) : await runDesktop({ ...v, browser, origin }));
  }
  await browser.close().catch(() => {});
  await close();
  const ok = results.every((r) => r.ok);
  const report = { ok, generatedAt: new Date().toISOString(), viewports: results };
  await mkdir(outDir, { recursive: true });
  await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (!ok) process.exitCode = 1;
}

await main();
