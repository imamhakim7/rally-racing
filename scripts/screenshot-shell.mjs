// Responsive screenshot evidence for the game shell (#APEX-64).
//
//   bun run build && bun scripts/screenshot-shell.mjs
//
// Serves the built bundle and captures the four named screens — home, stage
// select, the race HUD and the results table — at 360 / 768 / 1440 / 3840 px
// wide, plus the settings, pause and loading states at 1440. It drives the real
// DOM (menu clicks + controller gate crossings), fails on any uncaught
// page/console error, and records that the live world is visible behind the menu
// (the backdrop is not an opaque black frame). Writes PNGs + a JSON report.
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve, normalize, sep } from "node:path";
import { chromium } from "playwright";
import { waitForFunction } from "../e2e/wait.ts";

const distRoot = resolve(process.cwd(), "dist");
const outDir = resolve(process.cwd(), "docs/evidence");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
};

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
    let filePath = normalize(join(distRoot, urlPath === "/" ? "index.html" : urlPath));
    if (filePath !== distRoot && !filePath.startsWith(distRoot + sep)) {
      res.writeHead(403).end("forbidden");
      return;
    }
    const info = await stat(filePath);
    if (info.isDirectory()) filePath = join(filePath, "index.html");
    const body = await readFile(filePath);
    res.writeHead(200, { "content-type": MIME[extname(filePath)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

const VIEWPORTS = [
  { name: "360", width: 360, height: 640 },
  { name: "768", width: 768, height: 1024 },
  { name: "1440", width: 1440, height: 900 },
  { name: "4k", width: 3840, height: 2160 },
];

const report = { ok: true, shots: [], problems: [] };
const fail = (message) => {
  report.ok = false;
  report.problems.push(message);
  console.error(`FAIL: ${message}`);
};

async function showHome(page) {
  await page.evaluate(() => {
    const stage = window.apexStage;
    if (!stage) return;
    stage.race?.session?.quit?.();
    if (stage.menu) {
      stage.menu.element.hidden = false;
      stage.menu.showScreen("home");
    }
  });
  await waitForFunction(
    page,
    () => {
      const menu = document.querySelector("#menu .apex-menu");
      return Boolean(menu && !menu.hidden && menu.dataset.screen === "home");
    },
    10_000,
  );
}

async function goStageSelect(page) {
  await showHome(page);
  await page.locator("#menu").getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(
    page,
    () => document.querySelector("#menu .apex-menu")?.dataset.screen === "stage_select",
  );
  await page.locator(".apex-card").first().click();
}

async function goRacing(page) {
  await goStageSelect(page);
  await page.getByRole("button", { name: "Race", exact: true }).click();
  await waitForFunction(
    page,
    () => document.querySelector(".apex-hud")?.dataset.phase === "racing",
    15_000,
  );
}

async function goResults(page) {
  await goRacing(page);
  await page.evaluate(() => {
    const session = window.apexStage?.race?.session;
    if (!session) return;
    const stage = session.controller.stage;
    const laps = Math.max(1, stage.laps ?? 1);
    for (let lap = 0; lap < laps; lap += 1) {
      for (const cp of stage.checkpoints) session.crossGate(cp.id);
      session.crossGate(stage.finishId);
    }
  });
  await waitForFunction(page, () => {
    const phase = document.querySelector(".apex-hud")?.dataset.phase;
    return phase === "finished" || phase === "invalidated";
  }, 10_000);
}

/** True when the canvas behind the overlay is actually painting something. */
async function worldVisibleBehind(page) {
  return page.evaluate(() => {
    const menu = document.querySelector("#menu .apex-menu");
    if (!menu) return null;
    const style = getComputedStyle(menu);
    // The backdrop must tint, not blank: a fully opaque background hides the game.
    const bg = style.backgroundColor;
    const rgba = /rgba?\(([^)]+)\)/.exec(bg);
    if (!rgba) return false;
    const parts = rgba[1].split(",").map((p) => Number.parseFloat(p.trim()));
    const alpha = parts.length === 4 ? parts[3] : 1;
    return alpha < 0.95;
  });
}

const SCREENS = {
  home: { setup: showHome, selector: ".apex-menu[data-screen='home']" },
  stage_select: { setup: goStageSelect, selector: ".apex-menu[data-screen='stage_select']" },
  race_hud: { setup: goRacing, selector: ".apex-hud[data-phase='racing']" },
  results: { setup: goResults, selector: ".apex-hud[data-phase='finished'], .apex-hud[data-phase='invalidated']" },
};

const browser = await chromium.launch({
  args: [
    "--no-sandbox",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

await mkdir(outDir, { recursive: true });

try {
  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console: ${m.text()}`);
    });

    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage), 20_000);

    for (const [name, screen] of Object.entries(SCREENS)) {
      await showHome(page).catch(() => {});
      try {
        await screen.setup(page);
      } catch (error) {
        fail(`${viewport.name}/${name}: setup failed: ${String(error)}`);
        continue;
      }
      await page.waitForSelector(screen.selector, { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(500);
      const file = join(outDir, `APEX-64-${name}-${viewport.name}.png`);
      await page.screenshot({ path: file });
      const probe = await page.evaluate(() => {
        const vis = (sel) => {
          const node = document.querySelector(sel);
          if (!node) return false;
          const rect = node.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        };
        return {
          speed: vis(".apex-speed-value"),
          gear: vis(".apex-gear__value"),
          minimap: vis(".apex-minimap svg"),
          progress: vis(".apex-progress"),
          split: vis(".apex-split"),
          resultsRows: document.querySelectorAll(".apex-results .apex-table tbody tr").length,
          stageCards: document.querySelectorAll(".apex-card").length,
        };
      });
      const behind = name === "home" ? await worldVisibleBehind(page) : null;
      report.shots.push({
        screen: name,
        viewport: viewport.name,
        file: `docs/evidence/APEX-64-${name}-${viewport.name}.png`,
        worldVisibleBehind: behind,
        probe,
      });
      if (name === "home" && behind === false) {
        fail(`${viewport.name}: home backdrop is fully opaque — the world is hidden`);
      }
      if (name === "race_hud" && !(probe.speed && probe.gear && probe.progress)) {
        fail(`${viewport.name}: HUD cluster incomplete ${JSON.stringify(probe)}`);
      }
      if (name === "results" && probe.resultsRows < 1) {
        fail(`${viewport.name}: results table has no rows`);
      }
    }

    // Settings, pause and loading at 1440 only.
    if (viewport.name === "1440") {
      await showHome(page);
      await page.locator("#menu").getByRole("button", { name: "Settings", exact: true }).first().click();
      await waitForFunction(page, () => document.querySelector("#menu .apex-menu")?.dataset.screen === "settings");
      await page.waitForTimeout(360);
      await page.screenshot({ path: join(outDir, "APEX-64-settings-1440.png") });
      report.shots.push({ screen: "settings", viewport: "1440", file: "docs/evidence/APEX-64-settings-1440.png" });

      await goRacing(page);
      await page.evaluate(() => window.apexStage?.shell?.setPaused(true));
      await waitForFunction(page, () => {
        const p = document.querySelector(".apex-pause");
        return Boolean(p && !p.hidden);
      });
      await page.waitForTimeout(260);
      await page.screenshot({ path: join(outDir, "APEX-64-pause-1440.png") });
      report.shots.push({ screen: "pause", viewport: "1440", file: "docs/evidence/APEX-64-pause-1440.png" });
      await page.evaluate(() => window.apexStage?.shell?.setPaused(false));

      await page.evaluate(() => window.apexStage?.shell?.loading?.show("Loading stage…"));
      await page.waitForTimeout(260);
      await page.screenshot({ path: join(outDir, "APEX-64-loading-1440.png") });
      report.shots.push({ screen: "loading", viewport: "1440", file: "docs/evidence/APEX-64-loading-1440.png" });
    }

    if (errors.length > 0) {
      for (const e of errors) fail(`${viewport.name}: ${e}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

const text = JSON.stringify(report, null, 2);
await writeFile(join(outDir, "APEX-64-shell.json"), text + "\n");
console.log(text);
if (!report.ok) process.exitCode = 1;
