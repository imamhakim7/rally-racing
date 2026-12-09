// APEX-80 evidence: every ground surface must sample at the preset's anisotropy
// cap, not three.js's default 1 — prove the cap is applied and the grazing-angle
// mip banding is measurably reduced.
//
//   bun run build && bun scripts/evidence-apex80.mjs
//
// Against the built bundle and the REAL playable Race-vs-CPU chase camera:
//
//   1. Read the per-texture anisotropy off the live terrain/road map + normalMap
//      and prove it equals min(renderer.capabilities.getMaxAnisotropy(),
//      preset.anisotropy) — the fix applies the declared caps, it does not leave
//      a supporting GPU at 1.
//   2. Reproduce the bug in the SAME build by forcing those textures to
//      anisotropy 1 ("before"), screenshot the hillside, restore the resolved
//      value ("after") and screenshot again, at 1440x900 and 390x844.
//   3. Report a simple streak metric (row-to-row vs column-to-column gradient
//      energy) + a side-by-side, then assert the banding drops after the fix.
//
// Output under docs/evidence/: APEX-80-hill-1440-before.png,
// APEX-80-hill-1440-after.png, APEX-80-hill-1440-side-by-side.png, the 390 pair,
// and APEX-80-evidence.json. The low tier skips the visual delta by design
// (anisotropy 1 is a legal value); it is covered headlessly by the unit tests.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { launchChromium, startDistServer } from "../e2e/serve-dist.mjs";
import { waitForFunction } from "../e2e/wait.ts";
import { probeTerrainAnisotropy, setTerrainAnisotropy } from "../e2e/visual-probe.mjs";

const outDir = resolve(process.cwd(), "docs/evidence");
const PREFIX = "APEX-80";
const STAGE = "alpine-forest";
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

async function startVsCpuRun(page, origin, id) {
  await page.goto(`${origin}/?time=midday`, { waitUntil: "load" });
  await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(page, () => window.apexStage?.menu?.screen === "stage_select", 5_000);
  await page.locator(`.apex-card[data-stage-id="${id}"]`).click();
  await page.locator('.apex-mode[data-mode="vs-cpu"]').click();
  await page.selectOption("#apex-mode-difficulty", "hard");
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

async function waitSkinned(page) {
  await waitForFunction(
    page,
    () => window.apexStage?.vsCpu?.world?.terrain?.mesh?.material?.map != null,
    25_000,
  );
}

/** Streakiness of the terrain band: horizontal mip bands are strong row-to-row
 * edges with weak column-to-column edges, so a high gradient ratio == banding. */
async function streakMetric(pngPath) {
  const { width, height } = await sharp(pngPath).metadata();
  const left = Math.round(width * 0.05);
  const top = Math.round(height * 0.4);
  const bandW = Math.round(width * 0.9);
  const bandH = Math.round(height * 0.45);
  const { data, info } = await sharp(pngPath)
    .extract({ left, top, width: bandW, height: bandH })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  let vertical = 0;
  let horizontal = 0;
  const n = W * H;
  for (let y = 1; y < H; y++) {
    for (let x = 0; x < W; x++) vertical += Math.abs(data[y * W + x] - data[(y - 1) * W + x]);
  }
  for (let y = 0; y < H; y++) {
    for (let x = 1; x < W; x++) horizontal += Math.abs(data[y * W + x] - data[y * W + x - 1]);
  }
  const v = vertical / n;
  const h = horizontal / n;
  return { vertical: v, horizontal: h, banding: v / (h + 1e-3) };
}

async function sideBySide(before, after, out) {
  const { width, height } = await sharp(before).metadata();
  await sharp(before)
    .resize({ width: Math.ceil(width / 2), height: Math.ceil(height / 2) })
    .extend({ right: Math.ceil(width / 2), bottom: 0, background: { r: 255, g: 255, b: 255 } })
    .composite([
      { input: await sharp(after).resize({ width: Math.ceil(width / 2), height: Math.ceil(height / 2) }).toBuffer(), left: Math.ceil(width / 2), top: 0 },
    ])
    .toFile(out);
  return out;
}

const { origin, close } = await startDistServer();
const browser = await launchChromium();
const problems = [];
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

try {
  await mkdir(outDir, { recursive: true });

  for (const viewport of VIEWPORTS) {
    const page = await newPage(viewport);
    await startVsCpuRun(page, origin, STAGE);
    await waitRacing(page);
    await waitSkinned(page);

    const live = await page.evaluate(probeTerrainAnisotropy);
    const resolved = live.gpuMax != null && live.presetCap != null
      ? Math.max(1, Math.min(live.gpuMax, live.presetCap))
      : live.terrainMap ?? 1;

    // The fix's own invariant, read off the live materials (no GPU-side sampler
    // readback): each texture equals min(gpuMax, presetCap), floored at 1.
    const applied =
      (live.terrainMap ?? null) === resolved &&
      (live.roadMap ?? null) === resolved &&
      (live.terrainNormal ?? null) === resolved &&
      (live.roadNormal ?? null) === resolved;
    if (!applied) {
      fail(`${viewport.width}: live anisotropy ${JSON.stringify(live)} != resolved ${resolved}`);
    }

    // A STATIC frame (no input): the chase camera settles behind the parked car,
    // so "before" and "after" differ only in the sampler, never the camera.
    await page.waitForTimeout(500);

    // "Before" = the bug: force 1 (what the old code left on every surface).
    await page.evaluate(setTerrainAnisotropy, 1);
    await page.waitForTimeout(250);
    const beforePng = `${PREFIX}-hill-${viewport.width}-before.png`;
    await page.screenshot({ path: join(outDir, beforePng) });

    // "After" = the fix: restore the resolved value.
    await page.evaluate(setTerrainAnisotropy, resolved);
    await page.waitForTimeout(250);
    const afterPng = `${PREFIX}-hill-${viewport.width}-after.png`;
    await page.screenshot({ path: join(outDir, afterPng) });

    const beforeMetric = await streakMetric(join(outDir, beforePng));
    const afterMetric = await streakMetric(join(outDir, afterPng));
    const sidePng = `${PREFIX}-hill-${viewport.width}-side-by-side.png`;
    await sideBySide(join(outDir, beforePng), join(outDir, afterPng), join(outDir, sidePng));

    frames.push({
      stage: STAGE,
      viewport,
      gpuMax: live.gpuMax,
      presetCap: live.presetCap,
      resolved,
      live,
      applied,
      before: { png: beforePng, metric: beforeMetric },
      after: { png: afterPng, metric: afterMetric },
      sideBySide: sidePng,
      bandingReduced: afterMetric.banding < beforeMetric.banding,
    });

    // A software-GL GPU that reports 0 max anisotropy cannot show a visual delta
    // (1 is the floor); on a supporting GPU the banding must drop.
    if ((live.gpuMax ?? 0) > 1 && !(afterMetric.banding < beforeMetric.banding)) {
      fail(`${viewport.width}: banding metric did not drop (${beforeMetric.banding} -> ${afterMetric.banding})`);
    }

    await page.close();
  }

  const report = {
    ok: problems.length === 0,
    origin,
    stage: STAGE,
    frames,
    problems,
  };
  await writeFile(join(outDir, `${PREFIX}-evidence.json`), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  await close();
}
