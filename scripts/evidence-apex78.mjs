// APEX-78 evidence: Race vs CPU must render the delivered art, not the
// procedural fallback.
//
//   bun run build && bun scripts/evidence-apex78.mjs
//
// Three artefact families the ticket asks for, all against the built bundle and
// the REAL chase camera of the playable vs-CPU scene (never the solo frames):
//
//   1. Async ordering + Restart (1440x900): hold the asset manifest so the asset
//      pack lands AFTER the vs-CPU run has started, assert the field is procedural
//      until then, and — once `window.apexAssetUsage.ready` resolves — assert every
//      car carries the hero material split and the ground holds the biome texture +
//      normal; then Restart and assert both survive.
//   2. In-race material probe (1440x900, 390x844): during a live Race-vs-CPU run,
//      assert the hero material split (paint + glass + tyre/rim, livery present)
//      and the biome ground texture + normal binding (not the flat fallback).
//   3. In-race chase-camera frames at 1440, 390 and 360 in all six biomes.
//
// Output under docs/evidence/: APEX-78-race-<stage>-<width>.png,
// APEX-78-async-restart-1440.png, APEX-78-evidence.json.
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve, normalize, sep } from "node:path";
import { chromium } from "playwright";
import { waitForFunction } from "../e2e/wait.ts";
import { probeVsCpuVisuals } from "../e2e/visual-probe.mjs";

const distRoot = resolve(process.cwd(), "dist");
const outDir = resolve(process.cwd(), "docs/evidence");
const PREFIX = "APEX-78";

// The six shipped stages (== six biomes): data/index.ts order.
const STAGES = [
  "alpine-forest",
  "canyon-sprint",
  "coastal-cliffs",
  "desert-dunes",
  "mountain-pass",
  "valley-rally",
];
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".ktx2": "image/ktx2",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".wasm": "application/wasm",
};

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
    if (urlPath === "/favicon.ico") {
      res.writeHead(204).end();
      return;
    }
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

await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

const browser = await chromium.launch({
  args: [
    "--no-sandbox",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

const problems = [];
const asyncEvidence = {};
const frames = [];

function fail(message) {
  problems.push(message);
  console.error(`FAIL: ${message}`);
}

async function newPage(viewport) {
  const page = await browser.newPage({ viewport });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
  });
  return page;
}

async function waitApp(page) {
  await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
}

/** Navigate the real menu into a Race-vs-CPU countdown for a stage. */
async function startVsCpuRun(page, id, difficulty = "hard") {
  await page.goto(`${origin}/?time=midday`, { waitUntil: "load" });
  await waitApp(page);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(page, () => window.apexStage?.menu?.screen === "stage_select", 5_000);
  await page.locator(`.apex-card[data-stage-id="${id}"]`).click();
  await page.locator('.apex-mode[data-mode="vs-cpu"]').click();
  await page.selectOption("#apex-mode-difficulty", difficulty);
  await page.getByRole("button", { name: "Race", exact: true }).click();
  await waitForFunction(
    page,
    () => document.querySelector('[data-testid="apex-vscpu"]')?.dataset.phase === "countdown",
    8_000,
  );
}

async function waitRacing(page) {
  await waitForFunction(
    page,
    () => document.querySelector('[data-testid="apex-vscpu"]')?.dataset.phase === "racing",
    10_000,
  );
}

async function waitSkinned(page, timeout = 25_000) {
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
    timeout,
  );
}

try {
  await mkdir(outDir, { recursive: true });

  // ---- 1. Async ordering + Restart (deterministic: assets land after start) --
  {
    const width = 1440;
    const height = 900;
    const page = await newPage({ width, height });
    // Hold the asset manifest so the visual pack cannot land until we release it —
    // this forces the "race starts before window.apexAssetUsage.ready resolves" path.
    let releaseAssets;
    const assetGate = new Promise((resolveRelease) => {
      releaseAssets = resolveRelease;
    });
    await page.route("**/assets/manifest.json", async (route) => {
      await assetGate;
      await route.continue();
    });

    await startVsCpuRun(page, STAGES[0]);
    await waitRacing(page);

    const before = await page.evaluate(probeVsCpuVisuals);
    const readyResolvedBeforeRelease = await page.evaluate(() => {
      // `ready` is the boot-time load settle signal; poll-without-await so we can
      // observe "not yet" (Playwright evaluates the promise, which is still pending).
      return (async () => Promise.race([
        window.apexAssetUsage?.ready.then(() => true),
        new Promise((r) => setTimeout(() => r(false), 0)),
      ]))();
    });
    const proceduralBefore = Boolean(before && before.ok === false);
    if (readyResolvedBeforeRelease) {
      fail("async: assets resolved before the race started — the held manifest did not delay the load");
    }
    if (!proceduralBefore) {
      fail(`async: expected the field to be procedural BEFORE the assets landed, got ${JSON.stringify(before)}`);
    }

    releaseAssets();
    await page.evaluate(() => window.apexAssetUsage?.ready);
    await waitSkinned(page);
    const after = await page.evaluate(probeVsCpuVisuals);
    if (!after?.ok) {
      fail(`async: field not skinned after ready resolved: ${JSON.stringify(after)}`);
    } else {
      await page.keyboard.down("ArrowUp");
      await page.waitForTimeout(1200);
      await page.screenshot({ path: join(outDir, `${PREFIX}-async-restart-${width}.png`) });
      await page.keyboard.up("ArrowUp");
    }

    // Restart keeps the hero skin: the meshes are reused, not rebuilt.
    await page.evaluate(() => window.apexStage?.vsCpu?.controller?.restart());
    await waitForFunction(
      page,
      () => document.querySelector('[data-testid="apex-vscpu"]')?.dataset.phase === "countdown",
      8_000,
    );
    const restarted = await page.evaluate(probeVsCpuVisuals);
    if (!restarted?.ok) {
      fail(`async: field lost the skin on Restart: ${JSON.stringify(restarted)}`);
    }
    Object.assign(asyncEvidence, {
      viewport: `${width}x${height}`,
      proceduralBefore,
      readyResolvedBeforeRelease,
      after: after,
      afterRestart: restarted,
    });
    await page.close();
  }

  // ---- 2 + 3. In-race probe (1440x900, 390x844) and chase frames (1440/390/360) --
  for (const id of STAGES) {
    for (const { width, height } of VIEWPORTS) {
      const page = await newPage({ width, height });
      await startVsCpuRun(page, id);
      await waitRacing(page);
      await waitSkinned(page);

      const visuals = await page.evaluate(probeVsCpuVisuals);
      // Drive a moment so the frame shows the hero car racing, not parked on the line.
      await page.keyboard.down("ArrowUp");
      await page.waitForTimeout(1200);
      const png = `${PREFIX}-race-${id}-${width}.png`;
      await page.screenshot({ path: join(outDir, png) });
      await page.keyboard.up("ArrowUp");

      const biome = await page.evaluate(() => window.apexStage?.vsCpu?.world?.circuit?.biome ?? null);
      frames.push({ id, biome, width, png, probes: visuals });
      if (visuals?.ok !== true) {
        fail(`${id}@${width}: ${JSON.stringify(visuals)}`);
      }
      await page.close();
    }
  }

  const report = {
    ok: problems.length === 0,
    origin,
    async: asyncEvidence,
    frames,
    problems,
  };
  await writeFile(join(outDir, `${PREFIX}-evidence.json`), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  server.close();
}
