// Race-vs-CPU end-to-end gate (#APEX-63).
//
//   bun run build && bun run test:e2e:race
//
// Serves the built bundle and drives the *playable* Race-vs-CPU journey in
// headless Chromium, the same DOM/pointer/keyboard a player uses:
//
//   boot -> home menu -> Play -> stage select -> pick a stage
//        -> choose "Race vs CPU" + a difficulty -> Race -> countdown -> racing
//        -> player car moves under input, CPU cars move (not watch-only),
//           live standings list player + every CPU
//        -> drive every gate -> finished -> results list player + every CPU
//
// The gate crossings are produced by the controller's in-world detector from the
// player's own Vehicle position (fed by the shared InputManager), so a mode that
// is watch-only or menu-unreachable fails here. It fails on any uncaught
// page/console error and writes docs/evidence/APEX-63-e2e.json.
//
// Output: docs/evidence/APEX-63-e2e.json
//         docs/evidence/APEX-63-e2e-results.png
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "./serve-dist.mjs";
import { waitForFunction } from "./wait.ts";
import { probeVsCpuVisuals } from "./visual-probe.mjs";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-63-e2e.json");
const resultsShot = join(outDir, "APEX-63-e2e-results.png");

const vsCpuPhase = (page) =>
  page.evaluate(() => document.querySelector('[data-testid="apex-vscpu"]')?.dataset.phase ?? null);

async function waitForVsCpuPhase(page, phase, timeout = 10_000) {
  await waitForFunction(
    page,
    (wanted) => document.querySelector('[data-testid="apex-vscpu"]')?.dataset.phase === wanted,
    timeout,
    phase,
  );
}

async function run() {
  const problems = [];
  const checks = {};
  const { origin, close } = await startDistServer();
  const browser = await launchChromium();
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
  });

  try {
    // ---- AC1: reachable from the menu ---------------------------------------
    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await waitForFunction(
      page,
      () => window.apexStage?.menu?.screen === "stage_select",
      5_000,
    );
    const firstCard = page.locator(".apex-card").first();
    const stageId = await firstCard.getAttribute("data-stage-id");
    await firstCard.click();

    // Choose "Race vs CPU" + a difficulty (the menu's vs-CPU entry, AC1).
    await page.locator('.apex-mode[data-mode="vs-cpu"]').click();
    await page.selectOption("#apex-mode-difficulty", "hard");
    const raceButton = page.getByRole("button", { name: "Race", exact: true });
    const raceDisabledAfterPick = await raceButton.isDisabled();
    await raceButton.click();
    await waitForVsCpuPhase(page, "countdown", 8000);

    const started = await page.evaluate(() => ({
      vsCpu: Boolean(window.apexStage?.vsCpu),
      menuHidden: window.apexStage?.menu?.element?.hidden ?? null,
      phase: window.apexStage?.vsCpu?.controller?.phase ?? null,
      driverCount: window.apexStage?.vsCpu?.controller?.drivers?.length ?? 0,
    }));
    checks.menuReachable =
      started.vsCpu &&
      started.menuHidden === true &&
      started.phase === "countdown" &&
      started.driverCount >= 1 &&
      raceDisabledAfterPick === false;
    if (!checks.menuReachable) {
      problems.push(`vs-CPU did not start from the menu: ${JSON.stringify(started)}`);
    }

    // ---- AC2: player + CPU race, standligs show every car ---------------------
    await waitForVsCpuPhase(page, "racing", 8000);
    const racing = await page.evaluate(() => {
      const controller = window.apexStage?.vsCpu?.controller;
      const driverCount = controller?.drivers?.length ?? 0;
      const standings = [...document.querySelectorAll('[data-testid="apex-vscpu"] .standings li')].map(
        (li) => li.textContent ?? "",
      );
      return { phase: controller?.phase ?? null, driverCount, standings };
    });
    checks.standings =
      racing.phase === "racing" &&
      racing.driverCount >= 1 &&
      racing.standings.length === racing.driverCount + 1;
    if (!checks.standings) {
      problems.push(`standings missing cars: ${JSON.stringify(racing)}`);
    }

    // The player drives the in-world car under shared input (AC5).
    const driveBefore = await page.evaluate(() => {
      const s = window.apexStage?.vsCpu?.controller?.playerVehicle?.getState();
      return s ? { x: s.x, z: s.z } : null;
    });
    await page.keyboard.down("ArrowUp");
    await page.waitForTimeout(1200);
    await page.keyboard.up("ArrowUp");
    const driveAfter = await page.evaluate(() => {
      const s = window.apexStage?.vsCpu?.controller?.playerVehicle?.getState();
      return s ? { x: s.x, z: s.z, speed: Math.hypot(s.vLong, s.vLat) } : null;
    });
    checks.playerDrives =
      driveBefore !== null &&
      driveAfter !== null &&
      Math.hypot(driveAfter.x - driveBefore.x, driveAfter.z - driveBefore.z) > 0.5 &&
      driveAfter.speed > 0.5;
    if (!checks.playerDrives) {
      problems.push(`player did not move under input: ${JSON.stringify({ driveBefore, driveAfter })}`);
    }

    // The CPU field is live, not a parked/watch-only scene: cars move over time.
    const cpuBefore = await page.evaluate(() =>
      window.apexStage?.vsCpu?.controller?.drivers.map((d) => {
        const s = d.vehicle.getState();
        return { x: s.x, z: s.z };
      }),
    );
    await page.waitForTimeout(1500);
    const cpuAfter = await page.evaluate(() =>
      window.apexStage?.vsCpu?.controller?.drivers.map((d) => {
        const s = d.vehicle.getState();
        return { x: s.x, z: s.z };
      }),
    );
    const cpuMoved =
      Array.isArray(cpuBefore) &&
      cpuBefore.some(
        (p, i) =>
          p && cpuAfter?.[i] && Math.hypot(cpuAfter[i].x - p.x, cpuAfter[i].z - p.z) > 2,
      );
    checks.cpuDrive = cpuMoved;
    if (!checks.cpuDrive) problems.push("CPU cars did not move (watch-only mode)");

    // ---- AC: the vs-CPU field must be skinned with the delivered art ---------
    // The asset pack lands async (GLB + KTX2); `applyVisuals()` skins the live
    // vs-CPU scene whenever it finally arrives (boot-time load OR the start call).
    // Wait until a car carries the hero "livery" material, then assert every car
    // holds the hero split and the ground holds the biome texture + normal.
    try {
      await waitForFunction(
        page,
        () => {
          const first = window.apexStage?.vsCpu?.carMeshes?.[0];
          if (!first) return false;
          let skinned = false;
          first.traverse((object) => {
            const material = object.material;
            if (material && material.name === "livery") skinned = true;
          });
          return skinned;
        },
        20_000,
      );
      const visuals = await page.evaluate(probeVsCpuVisuals);
      checks.heroVisuals =
        visuals != null &&
        visuals.ok === true &&
        visuals.carCount === started.driverCount + 1;
      if (!checks.heroVisuals) {
        problems.push(`vs-CPU field not skinned with the hero car + ground: ${JSON.stringify(visuals)}`);
      }
    } catch (error) {
      checks.heroVisuals = false;
      problems.push(`vs-CPU hero visuals never arrived: ${error.message}`);
    }

    // ---- AC3: drive the single lap to the finish via the player's own car -----
    // Same in-world gate contract as the solo race (#APEX-46): teleport the real
    // player vehicle 8 m short of each aperture, then drive it through under its
    // own throttle. `lastGateId` is the controller's evidence hook — a crossing
    // only fires from genuine car motion against the detector.
    const gates = await page.evaluate(() =>
      (window.apexStage?.vsCpu?.world?.gates ?? []).map((g) => ({
        id: g.id,
        x: g.position.x,
        z: g.position.z,
        heading: g.heading,
      })),
    );
    if (!(gates.length > 0)) problems.push("vs-CPU scene exposes no gates");
    for (const gate of gates) {
      const nx = Math.sin(gate.heading);
      const nz = Math.cos(gate.heading);
      await page.evaluate(
        ([g, sx, sz]) =>
          window.apexStage?.vsCpu?.controller?.playerVehicle?.reset({
            x: g.x - sx * 8,
            z: g.z - sz * 8,
            yaw: g.heading,
          }),
        [gate, nx, nz],
      );
      await page.keyboard.down("ArrowUp");
      try {
        await waitForFunction(
          page,
          (id) =>
            window.apexStage?.vsCpu?.controller?.lastGateId === id ||
            window.apexStage?.vsCpu?.controller?.phase === "finished",
          25_000,
          gate.id,
        );
      } catch (error) {
        const c = window.apexStage?.vsCpu?.controller;
        problems.push(
          `gate ${gate.id} not crossed (phase=${c?.phase ?? null}, lastGateId=${c?.lastGateId ?? null}): ${error.message}`,
        );
        await page.keyboard.up("ArrowUp");
        continue;
      }
      await page.keyboard.up("ArrowUp");
    }
    checks.droveGates = await page.evaluate(
      () => window.apexStage?.vsCpu?.controller?.lastGateId === "finish",
    );
    if (!checks.droveGates) problems.push("player did not cross the finish gate");
    try {
      await waitForVsCpuPhase(page, "finished", 10_000);
    } catch {
      problems.push(
        `race did not finish after the finish gate (phase=${await vsCpuPhase(page)})`,
      );
    }
    await page.screenshot({ path: resultsShot });

    const results = await page.evaluate(() => {
      const controller = window.apexStage?.vsCpu?.controller;
      const result = controller?.result;
      return {
        phase: controller?.phase ?? null,
        rows: [...document.querySelectorAll('[data-testid="apex-vscpu"] .results tbody tr')].map((tr) =>
          [...tr.children].map((td) => td.textContent ?? ""),
        ),
        finishOrder: result?.finishOrder ?? null,
        driverCount: controller?.drivers?.length ?? 0,
      };
    });
    checks.results =
      results.phase === "finished" &&
      results.rows.length === results.driverCount + 1 &&
      Array.isArray(results.finishOrder) &&
      results.finishOrder.length === results.driverCount + 1 &&
      new Set(results.finishOrder).size === results.driverCount + 1;
    if (!checks.results) {
      problems.push(`results incomplete: ${JSON.stringify(results)}`);
    }

    const ok = problems.length === 0 && Object.values(checks).every(Boolean);
    return {
      ok,
      generatedAt: new Date().toISOString(),
      origin,
      stage: stageId,
      opponentCount: results.driverCount,
      finishOrder: results.finishOrder,
      checks,
      problems,
    };
  } finally {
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
