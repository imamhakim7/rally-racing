// #APEX-47 browser evidence: one in-world car drives HUD, minimap, pace notes and audio.
//
//   bun run build && bun scripts/evidence-apex47.mjs
//
// Serves the built bundle, boots the default route (`/`) in headless Chromium with
// software WebGL2, starts the stage race and drives the car. It proves from the
// running game — not a mock — that the readouts are projections of ONE in-world car:
//   * the HUD speed equals the in-world Vehicle's own speedKmh,
//   * the minimap dot sits at the car's own arc-length progress (it tracks the car),
//   * the audio mixer's surface input equals the car's resolved physics surface
//     (and its slip input is the car's own slip),
//   * a live stage swap re-points the feed at the rebuilt car.
// Writes docs/evidence/APEX-47-evidence.json.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "../e2e/serve-dist.mjs";
import { waitForFunction } from "../e2e/wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-47-evidence.json");

/** Install the audio-mixer probe once; it records the inputs the boot feeds it. */
const INSTALL_PROBE = () => {
  const mixer = window.apexStage?.audio?.mixer;
  if (!mixer || mixer.__apex47) return Boolean(mixer);
  const original = mixer.step.bind(mixer);
  const probe = { lastSurface: null, lastSlip: null, calls: 0 };
  mixer.step = (car, env, dt) => {
    probe.lastSurface = car?.surface ?? null;
    probe.lastSlip = car?.slip01 ?? null;
    probe.calls += 1;
    return original(car, env, dt);
  };
  mixer.__apex47 = probe;
  return true;
};

/** One sample of the live game: car source vs each consumer's view. */
const READ_SAMPLE = () => {
  const api = window.apexStage;
  const player = api?.player;
  if (!api || !player) return null;
  const telemetry = player.telemetry();
  const points = api.scene?.world?.minimap?.points ?? [];
  const dot = document.querySelector(".apex-map-dot");
  const rawCx = dot?.getAttribute("cx") ?? null;
  const rawCy = dot?.getAttribute("cy") ?? null;
  // The dot the HUD actually painted, and where the car's progress maps on the
  // resolved minimap path (the same mapping `buildHudState` uses).
  const ratio = Math.min(1, Math.max(0, player.progress));
  const expected =
    points.length > 0 ? points[Math.round(ratio * (points.length - 1))] : null;
  const probe = api.audio?.mixer?.__apex47 ?? null;
  return {
    stage: api.scene?.current?.id ?? null,
    speedKmh: telemetry.speedKmh,
    hudSpeedText: document.querySelector(".apex-speed-value")?.textContent ?? null,
    progress: player.progress,
    carSurface: player.surface?.id ?? null,
    audioSurface: probe?.lastSurface ?? null,
    audioSlip: probe?.lastSlip ?? null,
    audioCalls: probe?.calls ?? 0,
    dot: rawCx !== null && rawCy !== null ? { x: Number(rawCx), y: Number(rawCy) } : null,
    expectedDot: expected ?? null,
    dotHidden: dot?.classList.contains("apex-hide") ?? true,
  };
};

/** Hold W until the car has advanced `minProgress` in the simulation. */
async function driveUntilProgress(page, from, minProgress = 0.08, timeoutMs = 25000) {
  await page.keyboard.down("w");
  let moved = true;
  try {
    await waitForFunction(
      page,
      ({ p }) => {
        const player = window.apexStage?.player;
        return Boolean(player) && player.progress >= p;
      },
      timeoutMs,
      { p: from.progress + minProgress },
    );
  } catch {
    moved = false;
  }
  await page.keyboard.up("w");
  await page.waitForTimeout(150);
  return moved;
}

async function main() {
  const problems = [];
  const { origin, close } = await startDistServer();
  const browser = await launchChromium();

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
    });

    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage?.player), 20000);
    await page.waitForTimeout(600);
    expectProbe(await page.evaluate(INSTALL_PROBE));
    await page.evaluate(() => {
      if (window.apexStage?.menu) window.apexStage.menu.element.hidden = true;
      window.apexStage?.race?.session.start();
    });
    await waitForFunction(
      page,
      () => window.apexStage?.race?.session.phase === "racing",
      15000,
    );

    const before = await page.evaluate(READ_SAMPLE);
    const drove = await driveUntilProgress(page, before);
    const after = await page.evaluate(READ_SAMPLE);

    await mkdir(outDir, { recursive: true });
    const swapped = await swapStageAndRead(page);

    const hudTracksCar =
      after.hudSpeedText === String(Math.round(after.speedKmh)) ||
      Math.abs(Number(after.hudSpeedText) - after.speedKmh) <= 1;
    const dotTracksCar =
      !after.dotHidden &&
      after.dot !== null &&
      after.expectedDot !== null &&
      Math.abs(after.dot.x - after.expectedDot.x) < 1e-6 &&
      Math.abs(after.dot.y - after.expectedDot.y) < 1e-6 &&
      (before.dot === null || after.dot.x !== before.dot.x || after.dot.y !== before.dot.y);
    const audioFollowsSurface =
      after.audioCalls > before.audioCalls &&
      after.audioSurface !== null &&
      after.audioSurface === after.carSurface &&
      typeof after.audioSlip === "number";
    const feedFollowsSwap =
      swapped !== null && swapped.carSurface === swapped.audioSurface && swapped.audioCalls > 0;

    const ok =
      problems.length === 0 &&
      drove &&
      hudTracksCar &&
      dotTracksCar &&
      audioFollowsSurface &&
      feedFollowsSwap;

    const report = {
      ok,
      generatedAt: new Date().toISOString(),
      origin,
      checks: { drove, hudTracksCar, dotTracksCar, audioFollowsSurface, feedFollowsSwap },
      before,
      after,
      swapped,
      problems,
    };
    await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);
    console.log(JSON.stringify(report, null, 2));
    if (!ok) process.exitCode = 1;
  } finally {
    await browser.close();
    await close();
  }
}

function expectProbe(installed) {
  if (!installed) throw new Error("audio mixer probe could not be installed");
}

/** Swap to a different bundled stage and prove the feed re-points at the new car. */
async function swapStageAndRead(page) {
  const ids = await page.evaluate(() => window.apexStage?.library?.list().map((s) => s.id) ?? []);
  const next = ids.find((id) => id !== "alpine-forest") ?? ids[0];
  if (!next) return null;
  await page.evaluate((id) => window.apexStage?.scene?.load(id), next);
  await page.waitForTimeout(400);
  return page.evaluate(READ_SAMPLE);
}

await main();
