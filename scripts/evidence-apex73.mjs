// APEX-73 evidence: hero-car contact sheet + in-race chase-camera frames.
//
// Two artifacts the ticket asks for:
//
//   1. A rendered hero-car **contact sheet** — front 3/4, rear 3/4 and side views
//      at the 1440 (desktop) and 390 (phone) viewports. The car is the hero GLB
//      (skinned in place over the boxy placeholder), framed by a turntable camera
//      so the tapered body / cabin / wheels / livery are verifiable in the frame.
//   2. **In-race frames** from the REAL chase camera (behind the car, driven by
//      the live fixed-step loop) in all six shipped biomes, captured mid-throttle
//      so the frame shows the car racing rather than sitting on the start line.
//
//   bun run build && bun scripts/evidence-apex73.mjs
//
// Output under docs/evidence/: APEX-73-contact-{front34,rear34,side}-{1440,390}.png,
// APEX-73-race-<stage>.png, APEX-73-contact-sheet.png (montage) and
// APEX-73-evidence.json.
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve, normalize, sep } from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import { waitForFunction } from "../e2e/wait.ts";

const distRoot = resolve(process.cwd(), "dist");
const outDir = resolve(process.cwd(), "docs/evidence");
const PREFIX = "APEX-73";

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
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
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

async function newPage(viewport, problems) {
  const page = await browser.newPage({ viewport });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
  });
  return page;
}

/** Browser-side: freeze the chase-camera driver and place the hero at yaw 0. */
const FREEZE_DRIVER = () => {
  const sc = window.apexStage.scene;
  const player = window.apexStage.player;
  if (!sc || !player) return null;
  if (!sc._apex73Frozen) {
    sc._apex73Frozen = true;
    sc.update = () => {};
    sc.interpolate = () => {};
  }
  const p = player.mesh.position;
  player.place(p.x, p.z, 0); // yaw 0 => forward +z (nose +z, rear -z)
  return { x: p.x, y: p.y, z: p.z };
};

/** Browser-side: aim a turntable camera and return the car's projected NDC box. */
const AIM_VIEW = (view) => {
  const camera = window.apexStage.scene.camera;
  const base = window.__apex73CarBase;
  const corners = window.__apex73CarCorners;
  const d = window.__apex73CamDist;
  const cy = base.y + 0.6;
  let eye;
  if (view === "side") eye = [base.x + d, cy + 0.4, base.z];
  else if (view === "front34") eye = [base.x + d * 0.8, cy + 0.75, base.z + d * 0.8];
  else eye = [base.x - d * 0.8, cy + 0.75, base.z - d * 0.8]; // rear34
  camera.position.set(eye[0], eye[1], eye[2]);
  camera.lookAt(base.x, cy, base.z);
  camera.updateMatrixWorld(true);

  const ndc = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  const V3 = camera.position.constructor; // THREE.Vector3 (bundled, reachable via the camera)
  const v = new V3();
  for (const [x, y, z] of corners) {
    v.set(x, y, z).project(camera);
    ndc.minX = Math.min(ndc.minX, v.x);
    ndc.maxX = Math.max(ndc.maxX, v.x);
    ndc.minY = Math.min(ndc.minY, v.y);
    ndc.maxY = Math.max(ndc.maxY, v.y);
  }
  return { xMin: +ndc.minX.toFixed(3), xMax: +ndc.maxX.toFixed(3), yMin: +ndc.minY.toFixed(3), yMax: +ndc.maxY.toFixed(3) };
};

/** The hero car's authoritative local AABB corners about a world base (yaw 0). */
function carCorners(base) {
  const xs = [base.x - 1.3, base.x + 1.3];
  const ys = [base.y, base.y + 1.6];
  const zs = [base.z - 2.1, base.z + 2.0];
  const out = [];
  for (const x of xs) for (const y of ys) for (const z of zs) out.push([x, y, z]);
  return out;
}

/** Assert the car is in frame and framed large enough to be recognisable. */
function framing(n) {
  const inFrame = n.xMin > -1.1 && n.xMax < 1.1 && n.yMin > -1.1 && n.yMax < 1.1;
  const fracW = Math.min(1, Math.max((n.xMax - n.xMin) / 2, 0));
  const fracH = Math.min(1, Math.max((n.yMax - n.yMin) / 2, 0));
  const ok = inFrame && fracW >= 0.12 && fracH >= 0.12;
  return { inFrame, fracW: +fracW.toFixed(2), fracH: +fracH.toFixed(2), ok };
}

/** Navigate the real menu to a stage so the hero car + ground are skinned. */
async function openStage(page, id, timeout = 20_000) {
  await page.goto(`${origin}/?time=midday`, { waitUntil: "load" });
  await waitForFunction(page, () => Boolean(window.apexStage?.app), 15_000);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(page, () => window.apexStage?.menu?.screen === "stage_select", 5_000);
  await page.locator(`.apex-card[data-stage-id="${id}"]`).click();
  await waitForFunction(
    page,
    (wanted) =>
      window.apexStage?.scene?.current?.id === wanted &&
      window.apexStage?.player != null &&
      window.apexAssetUsage?.heroCarLoaded === true,
    timeout,
    id,
  );
}

const HIDE_MENU = () => {
  const menu = window.apexStage?.menu?.element;
  if (menu) menu.hidden = true;
};

const waitForPhase = async (page, phase, timeout = 10_000) => {
  await waitForFunction(
    page,
    (wanted) => document.querySelector(".apex-hud")?.dataset.phase === wanted,
    timeout,
    phase,
  );
};

try {
  await mkdir(outDir, { recursive: true });
  const problems = [];
  const contact = [];
  const races = [];

  // ---- contact sheet ---------------------------------------------------
  const sheetViews = ["front34", "rear34", "side"];
  for (const width of [1440, 390]) {
    const page = await newPage({ width, height: width === 1440 ? 900 : 844 }, problems);
    await openStage(page, "alpine-forest");
    await page.evaluate(HIDE_MENU);
    const base = await page.evaluate(FREEZE_DRIVER);
    if (!base) problems.push(`contact ${width}: hero car not found after skin`);
    const safeBase = base ?? { x: 0, y: 0, z: 0 };
    await page.evaluate(
      (b) => {
        window.__apex73CarBase = b;
        window.__apex73CarCorners = b._corners;
        window.__apex73CamDist = b.w === 1440 ? 8 : 11;
      },
      { x: safeBase.x, y: safeBase.y, z: safeBase.z, _corners: carCorners(safeBase), w: width },
    );
    for (const view of sheetViews) {
      await page.waitForTimeout(120);
      const ndc = await page.evaluate(AIM_VIEW, view);
      const png = `${PREFIX}-contact-${view}-${width}.png`;
      await page.screenshot({ path: join(outDir, png) });
      const frame = framing(ndc);
      contact.push({ view, width, png, ndc, ...frame });
      if (!frame.ok) problems.push(`contact ${view}@${width} framing: ${JSON.stringify(frame)}`);
    }
    await page.close();
  }

  // ---- in-race chase-camera frames ------------------------------------
  for (const id of STAGES) {
    const page = await newPage({ width: 1280, height: 720 }, problems);
    await openStage(page, id);
    await page.getByRole("button", { name: "Race", exact: true }).click();
    await waitForPhase(page, "racing");
    await page.keyboard.down("ArrowUp");
    await page.waitForTimeout(1400);
    const png = `${PREFIX}-race-${id}.png`;
    await page.screenshot({ path: join(outDir, png) });
    await page.keyboard.up("ArrowUp");
    const speed = await page.evaluate(() => window.apexStage?.player?.speedKmh?.() ?? 0);
    const biome = await page.evaluate(
      (wanted) =>
        window.apexStage?.scene?.current?.id === wanted
          ? window.apexStage.scene.world.circuit.biome
          : null,
      id,
    );
    races.push({ id, biome, png, speedKmh: +speed.toFixed(1) });
    if (speed <= 0.2) problems.push(`race ${id}: car not moving (speed ${speed.toFixed(1)} km/h)`);
    await page.close();
  }

  // ---- montage (contact sheet) ----------------------------------------
  const sheetPaths = sheetViews.flatMap((view) =>
    [1440, 390].map((width) => join(outDir, `${PREFIX}-contact-${view}-${width}.png`)),
  );
  const cells = [];
  for (const p of sheetPaths) {
    cells.push(await sharp(p).resize(720, 450, { fit: "fill" }).png().toBuffer());
  }
  await sharp({
    create: { width: 720 * 3, height: 450 * 2, channels: 4, background: "#000000" },
  })
    .composite(cells.map((buf, i) => ({ input: buf, left: (i % 3) * 720, top: Math.floor(i / 3) * 450 })))
    .png()
    .toFile(join(outDir, `${PREFIX}-contact-sheet.png`));

  const report = { ok: problems.length === 0, origin, contact, races, problems };
  await writeFile(join(outDir, `${PREFIX}-evidence.json`), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
} finally {
  await browser.close().catch(() => {});
  server.close();
}
