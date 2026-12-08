// APEX-65 asset-pack evidence: before/after per biome.
//
// Renders every shipped stage **from the player camera** (the solo time-trial
// chase camera behind the car), not the `?race=<id>` spectator camera: the REWORK
// measured the start line / water ford / foliage on that player path, and the
// `?race=` camera could sit under the terrain so the frame filled with sky. The
// same build yields both labels:
//
//   before = procedural art  (the stage scene loaded without `applyVisuals`)
//   after  = the asset pack   (the stage selected through the real menu, which
//                          skins the hero car + ground textures in place)
//
//   bun run build && bun scripts/screenshot-assets.mjs --label=after
//
// Output: docs/evidence/APEX-65-<label>-<id>.png and APEX-65-<label>.json.
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve, normalize, sep } from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import { waitForFunction } from "../e2e/wait.ts";

const distRoot = resolve(process.cwd(), "dist");
const outDir = resolve(process.cwd(), "docs/evidence");
const labelArg = process.argv.find((a) => a.startsWith("--label="));
const label = labelArg ? labelArg.slice("--label=".length) : "after";
const STAGES = [
  "alpine-forest",
  "canyon-sprint",
  "coastal-cliffs",
  "desert-dunes",
  "mountain-pass",
  "valley-rally",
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
    res.writeHead(200, {
      "content-type": MIME[extname(filePath)] ?? "application/octet-stream",
      "cache-control": /\/assets\/[^/]+\/[^"]+\.[0-9a-f]{8}\./.test(filePath)
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });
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

const viewport = { width: 1440, height: 900 };

async function newPage(problems) {
  const page = await browser.newPage({ viewport });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
  });
  return page;
}

// Hide the shell menu overlay so the rendered 3D scene (world + player car +
// chase camera) is what the screenshot captures.
const HIDE_MENU = () => {
  const menu = window.apexStage?.menu?.element;
  if (menu) menu.hidden = true;
};

// Load a stage procedurally (the #APEX-4 static-ish world): `scene.load` rebuilds
// the world + player car WITHOUT `applyVisuals`, so this is the honest "before"
// look — no hero clone, no ground textures. Bounce through a different stage when
// the target is already current so the rebuild (and therefore the procedural
// world) is guaranteed even for the boot stage.
//
// #APEX-71: this is only honest if the boot-time `applyVisuals()` can no longer
// fire. `loadVisualAssets()` runs once at boot and skins the CURRENT world when its
// assets resolve, so a "before" rebuild made while that load is still pending can
// be re-skinned in place — the first stage then captured the "after" look
// (committed `APEX-65-before.json` shows `alpine-forest` with `terrainMap:'ground'`).
// `captureBefore` therefore waits for `window.apexAssetUsage.ready` (which settles
// on success AND failure) before the first rebuild, so no skinning can land between
// a rebuild and its screenshot.
const FORCE_PROCEDURAL = (target) => {
  const sc = window.apexStage?.scene;
  if (!sc) return null;
  const other = window.apexStage.library
    .list()
    .find((s) => s.id !== target)?.id;
  if (other && sc.current?.id === target) sc.load(other);
  sc.load(target);
  const c = sc.camera;
  return { id: sc.current.id, cam: [c.position.x, c.position.y, c.position.z] };
};

const readWorld = (stageId, procedural = false) => async (page) => {
  return page.evaluate(({ id, procedural: proceduralFlag }) => {
    const sc = window.apexStage?.scene;
    const world = sc?.world;
    // `window.apexAssetUsage` records whether the PACK *loaded*, not whether the
    // current world is skinned. A procedural world (scene.load without
    // `applyVisuals`) is therefore reported with `asset: null` even after the pack
    // resolves, so the "before" rows stay honest about what is on screen.
    const asset = proceduralFlag ? null : window.apexAssetUsage ?? null;
    const terrainMap = world?.terrain?.mesh?.material?.map ?? null;
    return {
      id,
      biome: world?.circuit?.biome ?? null,
      asset: asset
        ? {
            heroCar: !!asset.heroCarLoaded,
            groundTextures: asset.groundTextures,
            sky: asset.sky,
            logo: asset.logo,
          }
        : null,
      terrainMap: terrainMap ? terrainMap.name ?? "attached" : null,
      carCount: sc?.player ? 1 : 0,
    };
  }, { id: stageId, procedural });
};

/**
 * Diagnostic frame statistics over a screenshot (sub-sampled every 2 px). These
 * describe the pixels but do NOT gate: a per-frame WebGL capture is non-deterministic
 * and a margin "blue" pixel cannot distinguish a water ford on the road edge from the
 * ambient-sky blue tint on a shaded shoulder or a distant lake. The geometric
 * regressions the reviewers raised are asserted deterministically in
 * `tests/stage-world.test.ts` / `tests/stage-terrain.test.ts`, not here.
 *
 *   skyRatio      fraction of the frame flagged as overhead sky: a player chase
 *                 camera over the road keeps this well under half, so > 0.5 means
 *                 the capture is looking at the sky instead of the stage.
 *   marginWhite   near-white pixels in the outer 12% side margins, below the sky band.
 *   marginCyan    saturated (non-sky) blue pixels in the same margins.
 */
function frameStats(buf, W, H, C) {
  let lumSum = 0;
  let total = 0;
  let sky = 0;
  let marginWhite = 0;
  let marginCyan = 0;
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const i = (y * W + x) * C;
      const r = buf[i];
      const g = buf[i + 1];
      const b = buf[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      lumSum += lum;
      total += 1;
      // Overhead day sky (#8fc4ff family) is bright, blue-dominant and bluish
      // (b > g); shaded ground/rock is darker than this threshold.
      const isSky = b > 110 && b > r + 20 && b > g + 20 && lum > 150;
      if (isSky) sky += 1;
      if (y >= H * 0.15 && (x < W * 0.12 || x > W * 0.88)) {
        if (r > 205 && g > 205 && b > 205) marginWhite += 1;
        // Saturated non-sky blue (a water ford reads ~0x3d82b8, lum ≈ 120s; sky's
        // lum ≈ 190s is excluded above so the ocean-blue count stays road-only).
        if (!isSky && b > 100 && b > r + 40 && g >= r && lum <= 165) marginCyan += 1;
      }
    }
  }
  return {
    meanLum: total ? lumSum / total : 0,
    skyRatio: total ? sky / total : 0,
    marginWhite,
    marginCyan,
  };
}

/** Captures a player-camera screenshot and reads its diagnostic frame statistics. */
async function pixelReport(stages) {
  const rows = [];
  for (const s of stages) {
    const { data: cur, info } = await sharp(join(outDir, s.png)).raw().toBuffer({
      resolveWithObject: true,
    });
    const metric = frameStats(cur, info.width, info.height, info.channels);
    rows.push({
      id: s.id,
      meanLum: +metric.meanLum.toFixed(1),
      skyRatio: +metric.skyRatio.toFixed(3),
      skyOk: metric.skyRatio <= 0.5,
      marginWhite: metric.marginWhite,
      marginCyan: metric.marginCyan,
    });
  }
  return rows;
}

try {
  await mkdir(outDir, { recursive: true });
  const problems = [];

  // ---- before (procedural, player camera) --------------------------------
  const beforePage = await newPage(problems);
  await beforePage.goto(`${origin}/`, { waitUntil: "load" });
  await waitForFunction(beforePage, () => Boolean(window.apexStage?.app), 15_000);
  await beforePage.evaluate(HIDE_MENU);
  // #APEX-71: wait for the boot-time visual-asset load to *settle* before any
  // "before" capture. `applyVisuals()` runs exactly once, at the end of
  // `loadVisualAssets()`, so a procedural rebuild while that promise is pending
  // can still be re-skinned in place afterwards — the first stage's "before" would
  // then show the "after" look. Once `ready` is settled no further skinning can
  // happen, so `FORCE_PROCEDURAL` below stays procedural through the screenshot.
  await beforePage.evaluate(async () => {
    try {
      await window.apexAssetUsage?.ready;
    } catch {
      // Unreachable: `loadVisualAssets` catches its own failures, so `ready`
      // resolves empty-handed and the world simply stays procedural.
    }
  });

  // ---- after (asset pack, player camera) --------------------------------
  const captureAfter = async (id) => {
    const page = await newPage(problems);
    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
    // Drive the REAL menu: Play -> stage select -> pick the card. The card click
    // calls `onStageSelected` → `scene.load(id)` + `applyVisuals()`, so the hero
    // car + ground textures are skinned before the capture.
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await waitForFunction(page, () => window.apexStage?.menu?.screen === "stage_select", 5_000);
    await page.locator(`.apex-card[data-stage-id="${id}"]`).click();
    await waitForFunction(
      page,
      (wanted) =>
        window.apexStage?.scene?.current?.id === wanted &&
        (window.apexAssetUsage?.groundTextures?.length ?? 0) > 0,
      15_000,
      id,
    );
    await page.evaluate(HIDE_MENU);
    return page;
  };

  const staging = [];
  const stages = [];
  for (const id of STAGES) {
    // before
    await beforePage.evaluate(FORCE_PROCEDURAL, id);
    await beforePage.waitForTimeout(500);
    const beforeShot = `APEX-65-before-${id}.png`;
    await beforePage.screenshot({ path: join(outDir, beforeShot) });
    staging.push({ ...(await readWorld(id, true)(beforePage)), png: beforeShot });

    // after
    const afterPage = await captureAfter(id);
    await afterPage.waitForTimeout(500);
    const world = await readWorld(id, false)(afterPage);
    const png = `APEX-65-${label}-${id}.png`;
    await afterPage.screenshot({ path: join(outDir, png) });
    await afterPage.close();
    world.png = png;
    stages.push(world);
  }
  await beforePage.close();

  // ---- vs-CPU player camera (the second player path, not `?race=`) ------
  // Navigation is done with the menu VISIBLE (the vs-CPU choice + Race button live
  // on the stage-select screen), so this is its own flow rather than `captureAfter`
  // which hides the menu for the screenshot.
  const vsCpu = await newPage(problems);
  await vsCpu.goto(`${origin}/`, { waitUntil: "load" });
  await waitForFunction(vsCpu, () => Boolean(window.apexStage?.app), 15_000);
  await vsCpu.getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(vsCpu, () => window.apexStage?.menu?.screen === "stage_select", 5_000);
  await vsCpu.locator('.apex-card[data-stage-id="coastal-cliffs"]').click();
  await waitForFunction(
    vsCpu,
    () =>
      window.apexStage?.scene?.current?.id === "coastal-cliffs" &&
      (window.apexAssetUsage?.groundTextures?.length ?? 0) > 0,
    15_000,
  );
  await vsCpu.locator('.apex-mode[data-mode="vs-cpu"]').click();
  await vsCpu.getByRole("button", { name: "Race", exact: true }).click();
  await waitForFunction(vsCpu, () => Boolean(window.apexStage?.vsCpu), 8_000);
  await vsCpu.waitForTimeout(800);
  const vsCpuShot = `APEX-65-${label}-vs-cpu.png`;
  await vsCpu.screenshot({ path: join(outDir, vsCpuShot) });
  await vsCpu.close();

  // ---- menu logo (AC2 "UI art wired and used") --------------------------
  const menu = await browser.newPage({ viewport });
  menu.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  await menu.goto(`${origin}/?time=midday`, { waitUntil: "load" });
  await waitForFunction(menu, () => document.querySelectorAll("img.apex-logo").length > 0, 15_000);
  await menu.waitForTimeout(500);
  const logo = {
    count: await menu.evaluate(() => document.querySelectorAll("img.apex-logo").length),
    png: `APEX-65-${label}-menu.png`,
  };
  await menu.screenshot({ path: join(outDir, logo.png) });
  await menu.close();

  const pixel = await pixelReport(stages);

  const ok =
    problems.length === 0 &&
    stages.length === STAGES.length &&
    stages.every(
      (s) =>
        s.biome !== null &&
        s.asset?.heroCar === true &&
        (s.asset?.groundTextures?.length ?? 0) > 0 &&
        s.terrainMap !== null &&
        s.carCount === 1,
    ) &&
    pixel.every((row) => row.skyOk);
  // #APEX-71: the "before" capture is only honest if every stage is still the
  // procedural world — no ground `terrainMap` and (by construction) `asset:null`.
  // The released race let `alpine-forest` capture `terrainMap:'ground'` while still
  // reporting `ok:true`, so the invariant is now asserted instead of assumed.
  const beforeOk =
    staging.length === STAGES.length &&
    staging.every((s) => s.terrainMap === null) &&
    problems.length === 0;
  const beforeReport = { ok: beforeOk, label: "before", origin, stages: staging, problems };
  const report = {
    ok,
    label,
    origin,
    stages,
    menu: logo,
    vsCpu: vsCpuShot,
    pixel,
    beforeProcedural: beforeOk,
    problems,
  };
  await writeFile(join(outDir, "APEX-65-before.json"), `${JSON.stringify(beforeReport, null, 2)}\n`);
  await writeFile(join(outDir, `APEX-65-${label}.json`), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok || !beforeOk) process.exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  server.close();
}
