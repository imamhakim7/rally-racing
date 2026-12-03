// QA independent browser probe for #APEX-41 (temporary; not committed).
// Loads the built bundle in headless Chromium (SwiftShader WebGL2), and for each
// shipped stage measures the ACTUAL scene-graph geometry (instance-aware), then
// checks the combined foliage+terrain cost against the documented budget.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "../e2e/serve-dist.mjs";
import { waitForFunction } from "../e2e/wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const { origin, close } = await startDistServer();
const browser = await launchChromium();
const context = await browser.newContext({ viewport: { width: 960, height: 600 } });
const page = await context.newPage();
const problems = [];
page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
page.on("console", (m) => {
  if (m.type() === "error") problems.push(`console: ${m.text()}`);
});

async function measure(stageId, time) {
  const url = `${origin}/?race=${encodeURIComponent(stageId)}`;
  await page.goto(url, { waitUntil: "load" });
  await waitForFunction(page, () => Boolean(window.apexRace?.scene?.world), 20_000);
  if (time) {
    await page.evaluate((t) => window.apexRace.scene.sky.setTimeOfDay(t), time);
  }
  return page.evaluate(() => {
    const scene = window.apexRace.scene;
    const world = scene.world;
    const tri = (g) =>
      (g.index ? g.index.count : g.getAttribute("position").count) / 3;
    let foliage = 0;
    let terrain = 0;
    let otherMeshes = 0;
    const perMesh = [];
    world.group.traverse((o) => {
      if (o.isInstancedMesh) {
        const t = tri(o.geometry) * o.count;
        if (o.name.startsWith("foliage:")) {
          foliage += t;
          perMesh.push({ name: o.name, kind: "foliage", instances: o.count, triangles: t });
        } else {
          otherMeshes += t;
        }
      } else if (o.isMesh) {
        const t = tri(o.geometry);
        if (o.name === "terrain") {
          terrain += t;
          perMesh.push({ name: o.name, kind: "terrain", triangles: t });
        } else {
          otherMeshes += t;
        }
      }
    });
    const stats = world.foliage.stats;
    const tstats = world.terrain.stats;
    const report = window.apexRace.library;
    return {
      id: world.circuit.id,
      biome: world.circuit.biome,
      actual: { foliage, terrain, combined: foliage + terrain, otherMeshes },
      stats: { foliage: stats, terrain: tstats },
      perMesh,
      hasLibrary: Boolean(report),
    };
  });
}

try {
  const ids = await page.evaluate(() => null).then(async () => {
    await page.goto(`${origin}/?race=alpine-forest`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexRace?.library), 20_000);
    return page.evaluate(() => window.apexRace.library.list().map((e) => e.id));
  });

  const rows = [];
  for (const id of ids) {
    rows.push({ time: "midday", ...(await measure(id, "midday")) });
    rows.push({ time: "dusk", ...(await measure(id, "dusk")) });
  }
  await mkdir(outDir, { recursive: true });
  const out = join(outDir, "APEX-41-browser-budget.json");
  await writeFile(out, `${JSON.stringify({ origin, problems, rows }, null, 2)}\n`);

  let ok = problems.length === 0;
  const byStage = new Map();
  for (const r of rows) {
    const combined = r.actual.combined;
    const within = combined <= 16000 && r.actual.terrain <= 16000 && r.actual.foliage <= 16000;
    if (!within) ok = false;
    const key = r.id;
    if (!byStage.has(key)) byStage.set(key, []);
    byStage.get(key).push(r);
    const instantiated = r.actual.foliage === r.stats.foliage.triangles;
    const terrainMatch = r.actual.terrain === r.stats.terrain.triangles;
    if (!instantiated || !terrainMatch) ok = false;
    console.log(
      `[${r.time}] ${r.id.padEnd(15)} actual foliage=${String(r.actual.foliage).padStart(6)} ` +
        `terrain=${String(r.actual.terrain).padStart(6)} combined=${String(combined).padStart(6)}/16000 ` +
        `match(stats)=${instantiated && terrainMatch} ok=${within}`,
    );
  }
  for (const [id, rs] of byStage) {
    const midday = rs.find((r) => r.time === "midday").actual;
    const dusk = rs.find((r) => r.time === "dusk").actual;
    const same = JSON.stringify(midday) === JSON.stringify(dusk);
    if (!same) ok = false;
    console.log(`time-invariant ${id}: ${same}`);
  }
  console.log(problems.length ? `PROBLEMS: ${problems.join(" | ")}` : "no page/console errors");
  console.log(`EVIDENCE: ${out}`);
  console.log(ok ? "RESULT: PASS" : "RESULT: FAIL");
  process.exitCode = ok ? 0 : 1;
} finally {
  await context.close().catch(() => {});
  await browser.close().catch(() => {});
  await close();
}
