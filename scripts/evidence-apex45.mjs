// #APEX-45 browser evidence: a visible, drivable player car on the default route.
//
//   bun run build && bun scripts/evidence-apex45.mjs
//
// Serves the built bundle, boots the default route (`/`) in headless Chromium
// with software WebGL2, and proves from the running game — not a mock — that:
//   * the player car exists on the resolved StageWorld and is on the road,
//   * holding W drives it through the fixed Vehicle step (the pose changes),
//   * the chase camera trails it,
//   * every bundled stage builds a drivable car after a live stage swap.
// It screenshots the default route and a switched stage, and writes
// docs/evidence/APEX-45-evidence.json.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "../e2e/serve-dist.mjs";
import { waitForFunction } from "../e2e/wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-45-evidence.json");
const defaultShot = join(outDir, "APEX-45-default-route.png");
const switchedShot = join(outDir, "APEX-45-stage-switched.png");

const READ_PLAYER = () => {
  const api = window.apexStage;
  const player = api?.player;
  if (!api || !player) return null;
  const state = player.vehicle.getState();
  const camera = api.scene.camera;
  const containment = api.scene.world.containment;
  const projection = containment.project(state.x, state.z);
  return {
    stage: api.scene.current.id,
    x: state.x,
    z: state.z,
    vLong: state.vLong,
    speed: player.telemetry().speed,
    progress: player.progress,
    surface: player.surface?.id ?? null,
    lateral: Math.abs(projection.lateral),
    halfWidth: containment.halfWidth,
    cameraDistance: camera.position.distanceTo(player.mesh.position),
    carInScene: api.scene.scene.children.includes(player.mesh),
    stages: api.library.list().map((s) => s.id),
  };
};

/**
 * Hold W until the car has moved `minDistance` in the *simulation*, then release.
 * Software WebGL renders big stages slowly, so the fixed-step loop absorbs far
 * less wall-clock time there; polling the simulated pose is robust where a fixed
 * key-hold is not. Returns whether the car moved in time.
 */
async function driveUntilMoved(page, from, minDistance = 4, timeoutMs = 20000) {
  await page.keyboard.down("w");
  let moved = true;
  try {
    await waitForFunction(
      page,
      ({ x, z, d }) => {
        const player = window.apexStage?.player;
        if (!player) return false;
        const state = player.vehicle.getState();
        return Math.hypot(state.x - x, state.z - z) > d;
      },
      timeoutMs,
      { x: from.x, z: from.z, d: minDistance },
    );
  } catch {
    moved = false;
  }
  await page.keyboard.up("w");
  await page.waitForTimeout(120);
  return moved;
}

async function run() {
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
    // Let the first frames paint, then reveal the car (the menus cover the canvas).
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      if (window.apexStage?.menu) window.apexStage.menu.element.hidden = true;
    });

    const initial = await page.evaluate(READ_PLAYER);
    await page.screenshot({ path: defaultShot });

    // AC2: holding W drives the car along the road via the fixed physics step.
    const defaultMoved = await driveUntilMoved(page, initial, 4, 25000);
    const driven = await page.evaluate(READ_PLAYER);
    const travelled = Math.hypot(driven.x - initial.x, driven.z - initial.z);

    // AC5: swap through every bundled stage and drive each one.
    await mkdir(outDir, { recursive: true });
    const perStage = [];
    for (const id of initial.stages) {
      await page.evaluate((stageId) => window.apexStage.scene.load(stageId), id);
      await page.waitForTimeout(250);
      const before = await page.evaluate(READ_PLAYER);
      const moving = await driveUntilMoved(page, before, 3, 20000);
      const after = await page.evaluate(READ_PLAYER);
      perStage.push({
        id,
        onRoad: after.lateral <= after.halfWidth + 1e-6,
        carInScene: after.carInScene,
        moved: moving,
        vLong: Number(after.vLong.toFixed(3)),
        beforeZ: Number(before.z.toFixed(2)),
        afterZ: Number(after.z.toFixed(2)),
        moved: Math.hypot(after.x - before.x, after.z - before.z) > 1,
        cameraDistance: Number(after.cameraDistance.toFixed(2)),
      });
    }
    // Capture a switched stage (the last one driven).
    await page.screenshot({ path: switchedShot });

    const onRoad = initial.lateral <= initial.halfWidth + 1e-6;
    const cameraAttached =
      initial.cameraDistance > 0 && initial.cameraDistance < 25 && driven.cameraDistance < 25;
    const allStagesDrivable = perStage.every((s) => s.moved && s.onRoad && s.carInScene);

    const ok =
      problems.length === 0 &&
      Boolean(initial) &&
      initial.carInScene &&
      onRoad &&
      defaultMoved &&
      travelled > 3 &&
      cameraAttached &&
      allStagesDrivable;

    const report = {
      ok,
      generatedAt: new Date().toISOString(),
      origin,
      initial,
      driven,
      defaultMoved,
      travelled: Number(travelled.toFixed(2)),
      onRoad,
      cameraAttached,
      perStage,
      allStagesDrivable,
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

await run();
