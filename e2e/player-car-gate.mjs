// #APEX-49 — the drivable-car CI gate.
//
//   bun run build && bun run test:player-car
//   bun run build && bun run test:player-car -- --stub-car   # negative control
//
// Serves the built bundle, opens the default route (`/`) in headless Chromium
// with software WebGL2, and fails unless the RUNNING game:
//
//   1. exposes a player-car scene  (window.apexStage.player, mesh on the road),
//   2. moves the car's world position under real throttle input (KeyW, driven
//      through the shared InputManager into the shipped fixed Vehicle step), and
//   3. drives the car across at least one in-world gate (player.progress past a
//      gate's arc-length fraction, still inside the road corridor).
//
// `--stub-car` boots the same bundle but replaces the player handles with `null`
// and runs the SAME assertions. That run MUST report `ok: false` and exit
// non-zero: it is the negative control that proves the gate actually fails when
// the car boot is dropped (the exact regression that shipped this epic's
// problem — a cancelled integration ticket leaving no car behind).
//
// Output: docs/evidence/APEX-49-gate.json        (default)
//         docs/evidence/APEX-49-gate-stub.json   (--stub-car)
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "./serve-dist.mjs";
import { waitForFunction } from "./wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const stubCar = process.argv.includes("--stub-car");
const reportFile = join(outDir, stubCar ? "APEX-49-gate-stub.json" : "APEX-49-gate.json");

/** Minimum simulated travel that counts as "the car responds to throttle" (m). */
const MIN_MOVE_M = 3;
/** Fixed steps the deterministic gate-crossing probe may take before giving up. */
const MAX_STEPS = 12_000;

/** Read the player-car observables from the running game. */
const READ_PLAYER = () => {
  const api = window.apexStage;
  const player = api?.player ?? null;
  if (!api || !player) return { player: false };
  const state = player.vehicle.getState();
  const projection = api.scene.world.containment.project(state.x, state.z);
  return {
    player: true,
    stage: api.scene.current?.id ?? null,
    carInScene: api.scene.scene.children.includes(player.mesh),
    meshChildren: player.mesh.children.length,
    x: state.x,
    z: state.z,
    yaw: state.yaw,
    vLong: state.vLong,
    progress: player.progress,
    lateral: Math.abs(projection.lateral),
    halfWidth: api.scene.world.containment.halfWidth,
    gates: api.scene.world.gates.map((gate) => ({ id: gate.id, t: gate.t, kind: gate.kind })),
  };
};

/**
 * Deterministically advance the production fixed step while holding throttle and
 * steering with a pure-pursuit controller toward a look-ahead point on the
 * centreline, until the car's arc-length progress reaches the first gate. Uses
 * the same `scene.update(dt)` fixed step and the same `InputManager` (synthetic
 * keyboard events) the game uses.
 *
 * #APEX-52: the circuits are now long closed loops (~1586–1751 m). Steering to
 * the tangent at the *nearest* sample is unstable on a long loop — a small
 * heading error drives the car wide into the soft barrier, where low speed and
 * saturated steer leave it permanently pinned (observed stalled at lateral 8.5 m,
 * vLong 0.8 m/s). Pure pursuit aims `look` metres ahead along the centreline, so
 * the steering is self-correcting and the car stays on the road.
 */
const DRIVE_TO_GATE = () => {
  const api = window.apexStage;
  const player = api?.player ?? null;
  if (!api || !player) return { driven: false };
  const gates = api.scene.world.gates;
  const first = gates[0] ?? null;
  const containment = api.scene.world.containment;
  const start = player.vehicle.getState();
  const press = (code, down) =>
    window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code }));
  // KeyW is already held by the caller; drive the steer keys from here.
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /** Look-ahead distance for pure pursuit: grows with speed, bounded (m). */
  const lookAhead = (speed) => Math.min(25, Math.max(8, speed * 0.7));
  let leftDown = false;
  let rightDown = false;
  let maxProgress = player.progress;
  let crossed = null;
  let onRoadAtCross = false;
  let steps = 0;
  for (let i = 0; i < 12_000 && crossed === null; i += 1) {
    const state = player.vehicle.getState();
    const projection = containment.project(state.x, state.z);
    // Pure pursuit: aim at a point ahead on the centreline tangent, not at the
    // tangent under the car — see the note on `DRIVE_TO_GATE` (#APEX-52).
    const look = lookAhead(state.vLong);
    const aimX = projection.position.x + Math.sin(projection.heading) * look;
    const aimZ = projection.position.z + Math.cos(projection.heading) * look;
    const desiredYaw = Math.atan2(aimX - state.x, aimZ - state.z);
    const steer = Math.max(-1, Math.min(1, wrap(desiredYaw - state.yaw) * 1.8));
    const wantLeft = steer < -0.03;
    const wantRight = steer > 0.03;
    if (wantLeft !== leftDown) {
      press("KeyA", wantLeft);
      leftDown = wantLeft;
    }
    if (wantRight !== rightDown) {
      press("KeyD", wantRight);
      rightDown = wantRight;
    }
    api.scene.update(1 / 60);
    steps = i + 1;
    maxProgress = Math.max(maxProgress, player.progress);
    if (first && player.progress >= first.t) {
      const next = player.vehicle.getState();
      const after = containment.project(next.x, next.z);
      crossed = { id: first.id, t: first.t, progress: player.progress, step: steps };
      onRoadAtCross = Math.abs(after.lateral) <= containment.halfWidth + 1e-6;
    }
  }
  if (leftDown) press("KeyA", false);
  if (rightDown) press("KeyD", false);
  const end = player.vehicle.getState();
  return {
    driven: true,
    crossed,
    onRoadAtCross,
    maxProgress,
    steps,
    travelled: Math.hypot(end.x - start.x, end.z - start.z),
    firstGate: first ? { id: first.id, t: first.t } : null,
  };
};

/** Poll the running engine until the car's simulated pose has moved `min` metres. */
async function driveUntilMoved(page, from, min = MIN_MOVE_M, timeoutMs = 20_000) {
  await page.keyboard.down("w");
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
      { x: from.x, z: from.z, d: min },
    );
    return true;
  } catch {
    return false;
  }
}

async function run() {
  const problems = [];
  const checks = {};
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
    await waitForFunction(page, () => Boolean(window.apexStage?.app), 20_000);

    // Negative control: simulate a build whose car boot was dropped. Both the
    // window handle and the scene handle report no player, exactly as they would
    // if `createPlayerCar` were never wired in `src/main.ts`.
    if (stubCar) {
      await page.evaluate(() => {
        const api = window.apexStage;
        if (api) {
          Object.defineProperty(api, "player", { configurable: true, get: () => null });
          Object.defineProperty(api.scene, "player", { configurable: true, get: () => null });
        }
      });
    } else {
      await waitForFunction(page, () => Boolean(window.apexStage?.player), 20_000);
    }
    // Let the first frames paint before reading the pose.
    await page.waitForTimeout(600);

    // ---- AC1: a player-car scene is exposed on the default route -------------
    const initial = await page.evaluate(READ_PLAYER);
    checks.exposed =
      initial.player === true &&
      initial.carInScene === true &&
      (initial.meshChildren ?? 0) > 0 &&
      Number.isFinite(initial.x) &&
      Number.isFinite(initial.z) &&
      initial.lateral <= initial.halfWidth + 1e-6;
    if (!checks.exposed) problems.push(`player car not exposed on the road: ${JSON.stringify(initial)}`);

    // ---- AC2: the car moves under real throttle input ------------------------
    let moved = false;
    if (checks.exposed) {
      moved = await driveUntilMoved(page, initial, MIN_MOVE_M, 20_000);
    }
    await page.keyboard.up("w");
    const throttled = checks.exposed ? await page.evaluate(READ_PLAYER) : { vLong: 0 };
    const travelled = checks.exposed
      ? Math.hypot(throttled.x - initial.x, throttled.z - initial.z)
      : 0;
    checks.throttle = moved && travelled >= MIN_MOVE_M && throttled.vLong > 0;
    if (!checks.throttle) {
      problems.push(
        `car did not respond to throttle (moved=${moved}, travelled=${travelled.toFixed(2)}m, vLong=${throttled.vLong})`,
      );
    }

    // ---- AC3: at least one in-world gate can be crossed ----------------------
    let gate = { driven: false };
    if (checks.exposed) {
      await page.keyboard.down("w");
      gate = await page.evaluate(DRIVE_TO_GATE);
      await page.keyboard.up("w");
    }
    const gateFound = gate.driven === true && Boolean(gate.crossed) && gate.onRoadAtCross === true;
    checks.gateCrossed = gateFound;
    if (!gateFound) {
      problems.push(
        `no in-world gate crossed (first=${JSON.stringify(gate.firstGate)}, maxProgress=${gate.maxProgress}, steps=${gate.steps})`,
      );
    }

    // ---- AC5: no uncaught/browser errors on the playable path ----------------
    checks.noErrors = problems.length === 0;

    const ok = Object.values(checks).every(Boolean);
    return {
      ok,
      mode: stubCar ? "stub-car" : "good",
      generatedAt: new Date().toISOString(),
      origin,
      checks,
      observations: { initial, travelled, throttled: { vLong: throttled.vLong }, gate },
      problems,
    };
  } finally {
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
    mode: stubCar ? "stub-car" : "good",
    generatedAt: new Date().toISOString(),
    checks: {},
    problems: [`fatal: ${error?.stack ?? String(error)}`],
  };
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (!report.ok) process.exitCode = 1;
